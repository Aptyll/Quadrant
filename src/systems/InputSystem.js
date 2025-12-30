/**
 * Handles all user input including touch and keyboard controls.
 * Optimized for mobile one-handed gameplay with desktop fallback.
 *
 * @class InputSystem
 */
export class InputSystem {
  /**
   * Creates a new input system instance.
   * @param {HTMLCanvasElement} canvas - The game canvas element
   */
  constructor(canvas) {
    this.canvas = canvas;
    
    // Movement state
    this.moveDirection = { x: 0, y: 0 };
    this.isMoving = false;
    
    // Touch state
    this.touchStartPos = null;
    this.touchCurrentPos = null;
    this.isTouching = false;
    
    // Keyboard state
    this.keys = new Set();
    
    this._setupEventListeners();
  }

  /**
   * Sets up event listeners for touch and keyboard input.
   * @private
   */
  _setupEventListeners() {
    // Touch events
    this.canvas.addEventListener('touchstart', (e) => this._handleTouchStart(e), { passive: true });
    this.canvas.addEventListener('touchmove', (e) => this._handleTouchMove(e), { passive: true });
    this.canvas.addEventListener('touchend', (e) => this._handleTouchEnd(e), { passive: true });
    this.canvas.addEventListener('touchcancel', (e) => this._handleTouchEnd(e), { passive: true });
    
    // Keyboard events
    window.addEventListener('keydown', (e) => this._handleKeyDown(e));
    window.addEventListener('keyup', (e) => this._handleKeyUp(e));
    
    // Prevent context menu on long press (mobile)
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /**
   * Handles touch start event.
   * @param {TouchEvent} e - Touch event
   * @private
   */
  _handleTouchStart(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    
    this.touchStartPos = {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top
    };
    this.touchCurrentPos = { ...this.touchStartPos };
    this.isTouching = true;
  }

  /**
   * Handles touch move event.
   * @param {TouchEvent} e - Touch event
   * @private
   */
  _handleTouchMove(e) {
    e.preventDefault();
    if (!this.isTouching) return;
    
    const touch = e.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    
    this.touchCurrentPos = {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top
    };
    
    // Calculate movement direction from touch start
    const dx = this.touchCurrentPos.x - this.touchStartPos.x;
    const dy = this.touchCurrentPos.y - this.touchStartPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Dead zone to prevent accidental movement
    const deadZone = 10;
    if (distance > deadZone) {
      // Normalize direction
      this.moveDirection.x = dx / distance;
      this.moveDirection.y = dy / distance;
      this.isMoving = true;
    } else {
      this.moveDirection.x = 0;
      this.moveDirection.y = 0;
      this.isMoving = false;
    }
  }

  /**
   * Handles touch end event.
   * @param {TouchEvent} e - Touch event
   * @private
   */
  _handleTouchEnd(e) {
    e.preventDefault();
    this.isTouching = false;
    this.isMoving = false;
    this.moveDirection.x = 0;
    this.moveDirection.y = 0;
    this.touchStartPos = null;
    this.touchCurrentPos = null;
  }

  /**
   * Handles key down event.
   * @param {KeyboardEvent} e - Keyboard event
   * @private
   */
  _handleKeyDown(e) {
    this.keys.add(e.key.toLowerCase());
    this._updateKeyboardMovement();
  }

  /**
   * Handles key up event.
   * @param {KeyboardEvent} e - Keyboard event
   * @private
   */
  _handleKeyUp(e) {
    this.keys.delete(e.key.toLowerCase());
    this._updateKeyboardMovement();
  }

  /**
   * Updates movement direction based on keyboard input.
   * @private
   */
  _updateKeyboardMovement() {
    if (this.isTouching) {
      // Touch input takes priority
      return;
    }
    
    let x = 0;
    let y = 0;
    
    if (this.keys.has('w') || this.keys.has('arrowup')) y -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) y += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) x += 1;
    
    // Normalize diagonal movement
    if (x !== 0 || y !== 0) {
      const length = Math.sqrt(x * x + y * y);
      this.moveDirection.x = x / length;
      this.moveDirection.y = y / length;
      this.isMoving = true;
    } else {
      this.moveDirection.x = 0;
      this.moveDirection.y = 0;
      this.isMoving = false;
    }
  }

  /**
   * Updates input system (called each frame).
   * @param {number} deltaTime - Time since last update in milliseconds
   */
  update(deltaTime) {
    // Input state is updated via event listeners
    // This method can be used for input smoothing or other processing
  }

  /**
   * Gets the current movement direction.
   * @returns {{x: number, y: number}} Normalized movement vector
   */
  getMoveDirection() {
    return { ...this.moveDirection };
  }

  /**
   * Checks if player is currently moving.
   * @returns {boolean} True if moving
   */
  isPlayerMoving() {
    return this.isMoving;
  }
}
