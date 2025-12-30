/**
 * Quadrant - Main Entry Point
 * Initializes the game and starts the game loop.
 */

import { Game } from './core/Game.js';

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  
  if (!canvas) {
    console.error('Game canvas not found');
    return;
  }

  try {
    const game = new Game(canvas);
    game.start();
  } catch (error) {
    console.error('Failed to initialize game:', error);
  }
});
