/**
 * WebGL renderer managing shaders and rendering pipeline.
 * Handles all WebGL drawing operations.
 *
 * @class Renderer
 */
export class Renderer {
  /**
   * Creates a new renderer instance.
   * @param {WebGLRenderingContext} gl - WebGL context
   * @param {Player} player - The player entity to render
   * @param {Camera} camera - The camera system
   * @param {World} world - The world system
   */
  constructor(gl, player, camera, world) {
    this.gl = gl;
    this.player = player;
    this.camera = camera;
    this.world = world;
    this.shaderProgram = null;
    
    // Cache for square vertices (reused each frame)
    this.squareBuffer = null;
    
    // Grid configuration
    this.gridSize = 100; // pixels between grid lines
    this.gridColor = [0.15, 0.15, 0.15, 1.0]; // Very subtle dark gray
    
    this._initializeShaders();
    this._createSquareBuffer();
  }

  /**
   * Initializes WebGL shaders for basic rendering.
   * @private
   */
  _initializeShaders() {
    const vertexShaderSource = `
      attribute vec2 a_position;
      uniform vec2 u_resolution;
      uniform vec2 u_translation;
      uniform vec2 u_scale;
      
      void main() {
        vec2 position = (a_position * u_scale + u_translation) / u_resolution * 2.0 - 1.0;
        position.y = -position.y;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fragmentShaderSource = `
      precision mediump float;
      uniform vec4 u_color;
      
      void main() {
        gl_FragColor = u_color;
      }
    `;

    const vertexShader = this._createShader(this.gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = this._createShader(this.gl.FRAGMENT_SHADER, fragmentShaderSource);
    
    this.shaderProgram = this._createProgram(vertexShader, fragmentShader);
  }

  /**
   * Creates and compiles a shader.
   * @param {number} type - Shader type (VERTEX_SHADER or FRAGMENT_SHADER)
   * @param {string} source - Shader source code
   * @returns {WebGLShader} Compiled shader
   * @private
   */
  _createShader(type, source) {
    const shader = this.gl.createShader(type);
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);

    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      const error = this.gl.getShaderInfoLog(shader);
      this.gl.deleteShader(shader);
      throw new Error(`Shader compilation error: ${error}`);
    }

    return shader;
  }

  /**
   * Creates a shader program from vertex and fragment shaders.
   * @param {WebGLShader} vertexShader - Compiled vertex shader
   * @param {WebGLShader} fragmentShader - Compiled fragment shader
   * @returns {WebGLProgram} Shader program
   * @private
   */
  _createProgram(vertexShader, fragmentShader) {
    const program = this.gl.createProgram();
    this.gl.attachShader(program, vertexShader);
    this.gl.attachShader(program, fragmentShader);
    this.gl.linkProgram(program);

    if (!this.gl.getProgramParameter(program, this.gl.LINK_STATUS)) {
      const error = this.gl.getProgramInfoLog(program);
      this.gl.deleteProgram(program);
      throw new Error(`Program linking error: ${error}`);
    }

    return program;
  }

  /**
   * Creates a reusable buffer for square vertices.
   * @private
   */
  _createSquareBuffer() {
    const positions = new Float32Array([
      0, 0,
      1, 0,
      0, 1,
      0, 1,
      1, 0,
      1, 1,
    ]);
    
    this.squareBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.squareBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, positions, this.gl.STATIC_DRAW);
  }

  /**
   * Clears the canvas.
   */
  clear() {
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
  }

  /**
   * Renders the background grid in world space.
   * @param {number} interpolation - Interpolation factor for smooth rendering
   * @private
   */
  _renderGrid(interpolation) {
    const positionLocation = this.gl.getAttribLocation(this.shaderProgram, 'a_position');
    const resolutionLocation = this.gl.getUniformLocation(this.shaderProgram, 'u_resolution');
    const translationLocation = this.gl.getUniformLocation(this.shaderProgram, 'u_translation');
    const scaleLocation = this.gl.getUniformLocation(this.shaderProgram, 'u_scale');
    const colorLocation = this.gl.getUniformLocation(this.shaderProgram, 'u_color');

    this.gl.useProgram(this.shaderProgram);
    this.gl.uniform2f(resolutionLocation, this.gl.canvas.width, this.gl.canvas.height);

    // Get camera position for world-to-screen conversion
    const camPos = this.camera.getInterpolatedPosition(interpolation);
    const dpr = window.devicePixelRatio || 1;
    const viewportWidth = this.gl.canvas.width;
    const viewportHeight = this.gl.canvas.height;
    
    // Calculate visible world bounds (in world space)
    const worldLeft = camPos.x - viewportWidth / (2 * dpr);
    const worldRight = camPos.x + viewportWidth / (2 * dpr);
    const worldTop = camPos.y - viewportHeight / (2 * dpr);
    const worldBottom = camPos.y + viewportHeight / (2 * dpr);
    
    // Find grid lines within visible area
    const gridStartX = Math.floor(worldLeft / this.gridSize) * this.gridSize;
    const gridEndX = Math.ceil(worldRight / this.gridSize) * this.gridSize;
    const gridStartY = Math.floor(worldTop / this.gridSize) * this.gridSize;
    const gridEndY = Math.ceil(worldBottom / this.gridSize) * this.gridSize;
    
    // Create grid line vertices (convert world to screen coordinates)
    const gridLines = [];
    
    // Vertical lines
    for (let x = gridStartX; x <= gridEndX; x += this.gridSize) {
      const screenX = (x - camPos.x) * dpr + viewportWidth / 2;
      gridLines.push(screenX, 0, screenX, viewportHeight);
    }
    
    // Horizontal lines
    for (let y = gridStartY; y <= gridEndY; y += this.gridSize) {
      const screenY = (y - camPos.y) * dpr + viewportHeight / 2;
      gridLines.push(0, screenY, viewportWidth, screenY);
    }

    if (gridLines.length === 0) {
      return;
    }

    // Create buffer for grid lines
    const gridBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, gridBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(gridLines), this.gl.STATIC_DRAW);

    // Set up attribute
    this.gl.enableVertexAttribArray(positionLocation);
    this.gl.vertexAttribPointer(positionLocation, 2, this.gl.FLOAT, false, 0, 0);

    // Set uniforms for grid lines
    this.gl.uniform2f(translationLocation, 0, 0);
    this.gl.uniform2f(scaleLocation, 1.0, 1.0);
    this.gl.uniform4f(colorLocation, ...this.gridColor);

    // Draw grid lines
    this.gl.drawArrays(this.gl.LINES, 0, gridLines.length / 2);
  }

  /**
   * Renders a frame.
   * @param {number} interpolation - Interpolation factor for smooth rendering
   */
  render(interpolation) {
    this.clear();
    
    // Render grid background first
    this._renderGrid(interpolation);
    
    if (!this.player || !this.camera) {
      return;
    }
    
    // Get attribute and uniform locations
    const positionLocation = this.gl.getAttribLocation(this.shaderProgram, 'a_position');
    const resolutionLocation = this.gl.getUniformLocation(this.shaderProgram, 'u_resolution');
    const translationLocation = this.gl.getUniformLocation(this.shaderProgram, 'u_translation');
    const scaleLocation = this.gl.getUniformLocation(this.shaderProgram, 'u_scale');
    const colorLocation = this.gl.getUniformLocation(this.shaderProgram, 'u_color');

    // Use shader program
    this.gl.useProgram(this.shaderProgram);

    // Set resolution uniform
    this.gl.uniform2f(resolutionLocation, this.gl.canvas.width, this.gl.canvas.height);

    // Get interpolated player position in world space
    const playerPos = this.player.getInterpolatedPosition(interpolation);
    const playerSize = this.player.getSize();
    
    // Convert world position to screen position using camera
    const camPos = this.camera.getInterpolatedPosition(interpolation);
    const dpr = window.devicePixelRatio || 1;
    const screenX = (playerPos.x - camPos.x) * dpr + this.gl.canvas.width / 2;
    const screenY = (playerPos.y - camPos.y) * dpr + this.gl.canvas.height / 2;
    const sizeScaled = playerSize * dpr;

    // Bind square buffer
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.squareBuffer);

    // Set up attribute
    this.gl.enableVertexAttribArray(positionLocation);
    this.gl.vertexAttribPointer(positionLocation, 2, this.gl.FLOAT, false, 0, 0);

    // Set uniforms for player square (golden color)
    this.gl.uniform2f(translationLocation, screenX - sizeScaled / 2, screenY - sizeScaled / 2);
    this.gl.uniform2f(scaleLocation, sizeScaled, sizeScaled);
    this.gl.uniform4f(colorLocation, 1.0, 0.84, 0.0, 1.0); // Gold color

    // Draw
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);
  }
}
