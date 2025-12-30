# Game Loop Architecture

## Overview

Quadrant uses a fixed timestep game loop optimized for 60 FPS gameplay on mobile devices. The loop manages all game systems, rendering, and network synchronization.

## Core Components

### GameLoop Class
```javascript
/**
 * Main game loop managing update and render cycles.
 * Maintains consistent 60 FPS timing across all devices.
 *
 * @class GameLoop
 */
class GameLoop {
  constructor() {
    this.targetFPS = 60;
    this.frameTime = 1000 / this.targetFPS; // 16.67ms
    this.lastTime = 0;
    this.accumulator = 0;
  }
}
```

### Update Loop
The update loop runs at fixed 60 FPS regardless of render performance:

```javascript
update(currentTime) {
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
}
```

### Fixed Update Method
All game logic runs in fixed 16.67ms intervals:

```javascript
fixedUpdate(deltaTime) {
  // Update order matters - dependencies first
  this.inputSystem.update(deltaTime);
  this.combatSystem.update(deltaTime);
  this.economySystem.update(deltaTime);
  this.multiplayerSystem.update(deltaTime);
  this.worldSystem.update(deltaTime);
}
```

## System Update Order

Critical dependencies determine update order:

1. **InputSystem** - Process user input first
2. **CombatSystem** - Calculate damage and state changes
3. **EconomySystem** - Update resources based on combat results
4. **MultiplayerSystem** - Sync state with server
5. **WorldSystem** - Update world state last

## Render Loop

Rendering happens as fast as possible, interpolated between fixed updates:

```javascript
render(interpolation) {
  // Clear previous frame
  this.renderer.clear();

  // Render with interpolation for smooth motion
  this.worldRenderer.render(interpolation);
  this.entityRenderer.render(interpolation);
  this.uiRenderer.render(interpolation);

  // UI overlays last
  this.hudRenderer.render();
}
```

## Performance Monitoring

Built-in performance tracking ensures 60 FPS target:

```javascript
monitorPerformance() {
  const fps = this.calculateFPS();
  if (fps < 50) {
    console.warn(`Low FPS detected: ${fps}`);
    // Enable performance optimizations
    this.enableLowPowerMode();
  }
}
```

## Mobile Optimizations

Mobile-specific optimizations for battery life and performance:

- **Frame rate limiting** - Prevents unnecessary rendering
- **Power management** - Reduces updates when app is backgrounded
- **Memory pooling** - Reuses objects to reduce garbage collection
- **Touch input batching** - Processes multiple touches efficiently

## Error Handling

Game loop includes error boundaries to prevent crashes:

```javascript
try {
  this.fixedUpdate(deltaTime);
} catch (error) {
  console.error('Game loop error:', error);
  // Continue running - don't crash the game
  this.handleGameError(error);
}
```

## Testing Integration

Game loop designed for easy testing:

```javascript
// Mock time for deterministic testing
gameLoop.testUpdate(testDeltaTime);
// Assert system states after update
expect(combatSystem.playerHealth).toBe(expectedHealth);
```

This architecture ensures smooth, consistent gameplay across all target devices while maintaining clear separation of concerns between game systems.
