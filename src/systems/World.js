/**
 * Manages the game world space and coordinates.
 * Handles world bounds, world-to-screen coordinate conversion, and world state.
 *
 * @class World
 */
export class World {
  /**
   * Creates a new world instance.
   * @param {number} width - World width in pixels
   * @param {number} height - World height in pixels
   */
  constructor(width = 10000, height = 10000) {
    this.width = width;
    this.height = height;
    
    // World bounds
    this.minX = 0;
    this.minY = 0;
    this.maxX = width;
    this.maxY = height;
  }

  /**
   * Clamps a position to world bounds.
   * @param {{x: number, y: number}} position - Position to clamp
   * @param {number} entitySize - Size of the entity (for bounds checking)
   * @returns {{x: number, y: number}} Clamped position
   */
  clampPosition(position, entitySize = 0) {
    const halfSize = entitySize / 2;
    return {
      x: Math.max(this.minX + halfSize, Math.min(this.maxX - halfSize, position.x)),
      y: Math.max(this.minY + halfSize, Math.min(this.maxY - halfSize, position.y))
    };
  }

  /**
   * Checks if a position is within world bounds.
   * @param {{x: number, y: number}} position - Position to check
   * @returns {boolean} True if position is valid
   */
  isValidPosition(position) {
    return position.x >= this.minX && position.x <= this.maxX &&
           position.y >= this.minY && position.y <= this.maxY;
  }

  /**
   * Gets world dimensions.
   * @returns {{width: number, height: number}} World dimensions
   */
  getDimensions() {
    return { width: this.width, height: this.height };
  }
}
