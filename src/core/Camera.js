/**
 * Camera system that follows the player and manages viewport.
 * Handles world-to-screen coordinate conversion and smooth following.
 *
 * @class Camera
 */
export class Camera {
  /**
   * Creates a new camera instance.
   * @param {number} viewportWidth - Viewport width in pixels
   * @param {number} viewportHeight - Viewport height in pixels
   */
  constructor(viewportWidth, viewportHeight) {
    // Camera position in world space (center of viewport)
    this.x = 0;
    this.y = 0;
    this.prevX = 0;
    this.prevY = 0;
    
    // Viewport dimensions
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;
    
    // Smooth following settings
    this.followSpeed = 0.1; // 0-1, higher = faster following
    this.targetX = 0;
    this.targetY = 0;
  }

  /**
   * Sets the camera target (usually player position).
   * @param {number} x - Target X position in world space
   * @param {number} y - Target Y position in world space
   */
  setTarget(x, y) {
    this.targetX = x;
    this.targetY = y;
  }

  /**
   * Updates camera position to smoothly follow target.
   * @param {number} deltaTime - Time since last update in milliseconds
   */
  update(deltaTime) {
    // Store previous position for interpolation
    this.prevX = this.x;
    this.prevY = this.y;
    
    // Smoothly interpolate toward target
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    
    this.x += dx * this.followSpeed;
    this.y += dy * this.followSpeed;
  }

  /**
   * Gets interpolated camera position for smooth rendering.
   * @param {number} interpolation - Interpolation factor (0-1)
   * @returns {{x: number, y: number}} Interpolated camera position
   */
  getInterpolatedPosition(interpolation) {
    return {
      x: this.prevX + (this.x - this.prevX) * interpolation,
      y: this.prevY + (this.y - this.prevY) * interpolation
    };
  }

  /**
   * Converts world coordinates to screen coordinates.
   * @param {{x: number, y: number}} worldPos - Position in world space
   * @returns {{x: number, y: number}} Position in screen space
   */
  worldToScreen(worldPos) {
    const camPos = this.getInterpolatedPosition(1.0);
    return {
      x: worldPos.x - camPos.x + this.viewportWidth / 2,
      y: worldPos.y - camPos.y + this.viewportHeight / 2
    };
  }

  /**
   * Converts screen coordinates to world coordinates.
   * @param {{x: number, y: number}} screenPos - Position in screen space
   * @returns {{x: number, y: number}} Position in world space
   */
  screenToWorld(screenPos) {
    const camPos = this.getInterpolatedPosition(1.0);
    return {
      x: screenPos.x + camPos.x - this.viewportWidth / 2,
      y: screenPos.y + camPos.y - this.viewportHeight / 2
    };
  }

  /**
   * Updates viewport dimensions (for window resize).
   * @param {number} width - New viewport width
   * @param {number} height - New viewport height
   */
  setViewportSize(width, height) {
    this.viewportWidth = width;
    this.viewportHeight = height;
  }

  /**
   * Gets camera position.
   * @returns {{x: number, y: number}} Camera position in world space
   */
  getPosition() {
    return { x: this.x, y: this.y };
  }
}
