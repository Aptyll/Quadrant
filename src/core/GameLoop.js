/**
 * Main game loop managing update and render cycles.
 * Maintains consistent 60 FPS timing across all devices.
 *
 * @class GameLoop
 */
export class GameLoop {
  /**
   * Creates a new game loop instance.
   * @param {Renderer} renderer - The WebGL renderer
   * @param {InputSystem} inputSystem - The input system
   * @param {Player} player - The player entity
   * @param {Camera} camera - The camera system
   * @param {World} world - The world system
   * @param {Minimap} minimap - The minimap component
   */
  constructor(renderer, inputSystem, player, camera, world, minimap) {
    this.renderer = renderer;
    this.inputSystem = inputSystem;
    this.player = player;
    this.camera = camera;
    this.world = world;
    this.minimap = minimap;
    this.targetFPS = 60;
    this.frameTime = 1000 / this.targetFPS; // 16.67ms
    this.lastTime = 0;
    this.accumulator = 0;
    this.isRunning = false;
    this.animationFrameId = null;
  }

  /**
   * Starts the game loop.
   */
  start() {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.lastTime = performance.now();
    this._update();
  }

  /**
   * Stops the game loop.
   */
  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  /**
   * Main update loop using requestAnimationFrame.
   * @private
   */
  _update() {
    if (!this.isRunning) {
      return;
    }

    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Fixed timestep accumulation
    this.accumulator += deltaTime;

    // Process fixed updates
    while (this.accumulator >= this.frameTime) {
      this.fixedUpdate(this.frameTime);
      this.accumulator -= this.frameTime;
    }

    // Calculate interpolation for smooth rendering
    const interpolation = this.accumulator / this.frameTime;
    this.render(interpolation);

    this.animationFrameId = requestAnimationFrame(() => this._update());
  }

  /**
   * Fixed update called at consistent 60 FPS intervals.
   * @param {number} deltaTime - Fixed timestep (16.67ms)
   */
  fixedUpdate(deltaTime) {
    // Update order: InputSystem first (as per architecture docs)
    if (this.inputSystem) {
      this.inputSystem.update(deltaTime);
    }
    
    // Update player movement based on input
    if (this.player && this.inputSystem) {
      const moveDirection = this.inputSystem.getMoveDirection();
      this.player.update(moveDirection, deltaTime, this.world);
    }
    
    // Update camera to follow player
    if (this.camera && this.player) {
      this.camera.setTarget(this.player.x, this.player.y);
      this.camera.update(deltaTime);
    }
  }

  /**
   * Render frame with interpolation for smooth motion.
   * @param {number} interpolation - Interpolation factor between updates
   */
  render(interpolation) {
    if (this.renderer) {
      this.renderer.render(interpolation);
    }
    
    // Render minimap
    if (this.minimap) {
      this.minimap.render(interpolation);
    }
  }
}
