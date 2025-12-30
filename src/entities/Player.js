/**
 * Player entity representing the player's square character.
 * Handles position, movement, and basic player state.
 *
 * @class Player
 */
export class Player {
  /**
   * Creates a new player instance.
   * @param {number} x - Initial X position
   * @param {number} y - Initial Y position
   */
  constructor(x = 0, y = 0) {
    // Position
    this.x = x;
    this.y = y;
    this.prevX = x;
    this.prevY = y;
    
    // Movement properties
    this.speed = 200; // pixels per second
    this.size = 50; // square size in pixels
    
    // Player stats
    this.health = 100;
    this.maxHealth = 100;
    this.level = 1;
    this.gold = 0;
    this.experience = 0;
  }

  /**
   * Updates player position based on movement direction.
   * @param {{x: number, y: number}} moveDirection - Normalized movement vector
   * @param {number} deltaTime - Time since last update in milliseconds
   * @param {World} world - World system for bounds checking
   */
  update(moveDirection, deltaTime, world = null) {
    // Store previous position for interpolation
    this.prevX = this.x;
    this.prevY = this.y;
    
    // Calculate movement
    const deltaSeconds = deltaTime / 1000;
    const moveX = moveDirection.x * this.speed * deltaSeconds;
    const moveY = moveDirection.y * this.speed * deltaSeconds;
    
    // Update position
    this.x += moveX;
    this.y += moveY;
    
    // Clamp to world bounds if world is provided
    if (world) {
      const clamped = world.clampPosition({ x: this.x, y: this.y }, this.size);
      this.x = clamped.x;
      this.y = clamped.y;
    }
  }

  /**
   * Gets current position.
   * @returns {{x: number, y: number}} Current position
   */
  getPosition() {
    return { x: this.x, y: this.y };
  }

  /**
   * Gets interpolated position for smooth rendering.
   * @param {number} interpolation - Interpolation factor (0-1)
   * @returns {{x: number, y: number}} Interpolated position
   */
  getInterpolatedPosition(interpolation) {
    return {
      x: this.prevX + (this.x - this.prevX) * interpolation,
      y: this.prevY + (this.y - this.prevY) * interpolation
    };
  }

  /**
   * Gets player size.
   * @returns {number} Size in pixels
   */
  getSize() {
    return this.size;
  }
}
