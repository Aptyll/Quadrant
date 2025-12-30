import { Renderer } from './Renderer.js';
import { GameLoop } from './GameLoop.js';
import { InputSystem } from '../systems/InputSystem.js';
import { Player } from '../entities/Player.js';
import { World } from '../systems/World.js';
import { Camera } from './Camera.js';
import { Minimap } from '../components/Minimap.js';

/**
 * Main game class managing all systems and initialization.
 * Coordinates game loop, rendering, and system updates.
 *
 * @class Game
 */
export class Game {
  /**
   * Creates a new game instance.
   * @param {HTMLCanvasElement} canvas - The WebGL canvas element
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = null;
    this.gameLoop = null;
    this.renderer = null;
    this.inputSystem = null;
    this.player = null;
    this.world = null;
    this.camera = null;
    this.minimap = null;
    
    this._initializeWebGL();
    this._initializeSystems();
  }

  /**
   * Initializes WebGL context and basic rendering setup.
   * @private
   */
  _initializeWebGL() {
    // Get WebGL context
    this.gl = this.canvas.getContext('webgl') || this.canvas.getContext('experimental-webgl');
    
    if (!this.gl) {
      throw new Error('WebGL not supported');
    }

    // Set canvas size
    this._resizeCanvas();
    window.addEventListener('resize', () => this._resizeCanvas());

    // Set clear color (dark background)
    this.gl.clearColor(0.1, 0.1, 0.1, 1.0);
  }

  /**
   * Resizes canvas to match display size.
   * @private
   */
  _resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    
    // Update camera viewport size
    if (this.camera) {
      this.camera.setViewportSize(rect.width, rect.height);
    }
  }

  /**
   * Initializes game systems.
   * @private
   */
  _initializeSystems() {
    // Create world (10k x 10k pixels)
    this.world = new World(10000, 10000);
    
    // Create input system
    this.inputSystem = new InputSystem(this.canvas);
    
    // Create camera
    const rect = this.canvas.getBoundingClientRect();
    this.camera = new Camera(rect.width, rect.height);
    
    // Create player at world center
    const worldCenterX = this.world.width / 2;
    const worldCenterY = this.world.height / 2;
    this.player = new Player(worldCenterX, worldCenterY);
    
    // Set camera to follow player
    this.camera.setTarget(this.player.x, this.player.y);
    this.camera.x = this.player.x;
    this.camera.y = this.player.y;
    
    // Create renderer with camera
    this.renderer = new Renderer(this.gl, this.player, this.camera, this.world);
    
    // Create minimap
    const minimapCanvas = document.getElementById('minimap-canvas');
    if (minimapCanvas) {
      this.minimap = new Minimap(minimapCanvas, this.world, this.player, this.camera);
    }
    
    // Create game loop with all systems
    this.gameLoop = new GameLoop(this.renderer, this.inputSystem, this.player, this.camera, this.world, this.minimap);
  }

  /**
   * Starts the game loop.
   */
  start() {
    if (this.gameLoop) {
      this.gameLoop.start();
    }
  }
}
