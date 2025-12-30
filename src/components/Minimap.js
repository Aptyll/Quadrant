/**
 * Minimap component displaying player position in the world.
 * Shows a small overview map in the corner of the screen.
 *
 * @class Minimap
 */
export class Minimap {
  /**
   * Creates a new minimap instance.
   * @param {HTMLCanvasElement} canvas - The minimap canvas element
   * @param {World} world - The world system
   * @param {Player} player - The player entity
   * @param {Camera} camera - The camera system
   */
  constructor(canvas, world, player, camera) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.world = world;
    this.player = player;
    this.camera = camera;
    
    // Minimap configuration
    this.size = 150; // Size in pixels
    this.margin = 20; // Margin from corner
    this.borderWidth = 2;
    
    this._setupCanvas();
  }

  /**
   * Sets up the minimap canvas.
   * @private
   */
  _setupCanvas() {
    this.canvas.width = this.size;
    this.canvas.height = this.size;
    this.canvas.style.width = `${this.size}px`;
    this.canvas.style.height = `${this.size}px`;
    this.canvas.style.position = 'absolute';
    this.canvas.style.bottom = `${this.margin}px`;
    this.canvas.style.right = `${this.margin}px`;
    this.canvas.style.border = `${this.borderWidth}px solid rgba(255, 255, 255, 0.2)`;
    this.canvas.style.borderRadius = '4px';
    this.canvas.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
  }

  /**
   * Renders the minimap.
   * @param {number} interpolation - Interpolation factor for smooth rendering
   */
  render(interpolation) {
    const ctx = this.ctx;
    const worldDims = this.world.getDimensions();
    const playerPos = this.player.getInterpolatedPosition(interpolation);
    
    // Clear minimap
    ctx.clearRect(0, 0, this.size, this.size);
    
    // Calculate scale to fit world in minimap
    const scaleX = this.size / worldDims.width;
    const scaleY = this.size / worldDims.height;
    const scale = Math.min(scaleX, scaleY);
    
    // Draw world bounds
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, worldDims.width * scale, worldDims.height * scale);
    
    // Draw grid lines (simplified)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 0.5;
    const gridSize = 100;
    const gridSpacing = gridSize * scale;
    
    for (let x = 0; x <= worldDims.width * scale; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, worldDims.height * scale);
      ctx.stroke();
    }
    
    for (let y = 0; y <= worldDims.height * scale; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(worldDims.width * scale, y);
      ctx.stroke();
    }
    
    // Draw camera viewport indicator
    if (this.camera) {
      const camPos = this.camera.getInterpolatedPosition(interpolation);
      const viewportWidth = this.camera.viewportWidth * scale;
      const viewportHeight = this.camera.viewportHeight * scale;
      const camX = camPos.x * scale - viewportWidth / 2;
      const camY = camPos.y * scale - viewportHeight / 2;
      
      ctx.strokeStyle = 'rgba(100, 150, 255, 0.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(camX, camY, viewportWidth, viewportHeight);
    }
    
    // Draw player position
    const playerX = playerPos.x * scale;
    const playerY = playerPos.y * scale;
    const playerSize = 4;
    
    ctx.fillStyle = '#ffd700'; // Gold color
    ctx.beginPath();
    ctx.arc(playerX, playerY, playerSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw player direction indicator (small line)
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(playerX, playerY);
    // Could add direction indicator here if player has rotation
    ctx.stroke();
  }
}
