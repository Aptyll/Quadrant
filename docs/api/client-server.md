# Client-Server API Contracts

## Overview

Quadrant uses a clear separation between client and server responsibilities. The client handles rendering and input, while the server manages game state and validation.

## Communication Architecture

### WebSocket Events
Real-time communication uses typed events with clear schemas:

```javascript
// Client → Server events
{
  type: 'player:move',
  data: {
    playerId: string,
    position: { x: number, y: number },
    timestamp: number
  }
}

// Server → Client events
{
  type: 'world:update',
  data: {
    players: PlayerState[],
    enemies: EnemyState[],
    timestamp: number
  }
}
```

### REST API Endpoints
Configuration and non-real-time data uses REST:

```
GET  /api/player/:id     - Get player data
POST /api/player/:id     - Update player (validation only)
GET  /api/world/state    - Get current world state
POST /api/game/join      - Join game session
```

## State Synchronization

### Client State Management
Client maintains optimistic local state with server reconciliation:

```javascript
class StateManager {
  constructor() {
    this.localState = new Map();
    this.serverState = new Map();
    this.pendingChanges = new Set();
  }

  // Apply local change optimistically
  applyOptimisticChange(change) {
    this.localState.set(change.id, change.data);
    this.pendingChanges.add(change);

    // Send to server for validation
    this.network.send('state:change', change);
  }

  // Reconcile with server state
  reconcileServerState(serverUpdate) {
    // Resolve conflicts, apply server-authoritative changes
    this.mergeServerState(serverUpdate);
    this.pendingChanges.clear();
  }
}
```

### Server State Authority
Server maintains single source of truth:

```javascript
class ServerStateManager {
  constructor() {
    this.gameState = new Map();
    this.connectedClients = new Set();
  }

  // Validate and apply client changes
  handleClientChange(clientId, change) {
    if (this.validateChange(clientId, change)) {
      this.applyChange(change);
      this.broadcastChange(change);
    } else {
      // Reject invalid change
      this.sendRejection(clientId, change);
    }
  }
}
```

## Data Schemas

### Player State
```javascript
interface PlayerState {
  id: string;
  position: { x: number, y: number };
  health: number;
  level: number;
  gold: number;
  experience: number;
  abilities: AbilityState[];
  inventory: ItemState[];
}
```

### Enemy State
```javascript
interface EnemyState {
  id: string;
  type: 'triangle' | 'boss';
  position: { x: number, y: number };
  health: number;
  damage: number;
  aiState: 'idle' | 'chasing' | 'attacking';
}
```

### World State
```javascript
interface WorldState {
  players: PlayerState[];
  enemies: EnemyState[];
  events: WorldEvent[];
  timestamp: number;
  version: number;
}
```

## Validation Rules

### Client-Side Validation
Fast feedback, not security:

```javascript
validateMove(player, newPosition) {
  // Check basic bounds
  if (newPosition.x < 0 || newPosition.x > WORLD_WIDTH) {
    return false;
  }

  // Check collision with static obstacles
  if (this.world.hasCollision(newPosition)) {
    return false;
  }

  return true;
}
```

### Server-Side Validation
Authoritative validation for security:

```javascript
validatePlayerMove(playerId, moveData) {
  const player = this.getPlayer(playerId);

  // Check movement speed (anti-speedhack)
  const distance = calculateDistance(player.position, moveData.position);
  const maxDistance = player.speed * TIME_DELTA;
  if (distance > maxDistance) {
    return false;
  }

  // Check collision with server-known obstacles
  if (this.world.collisionAt(moveData.position)) {
    return false;
  }

  return true;
}
```

## Error Handling

### Network Errors
Graceful degradation on network issues:

```javascript
handleNetworkError(error) {
  switch (error.type) {
    case 'disconnect':
      this.enterOfflineMode();
      break;
    case 'timeout':
      this.retryWithBackoff();
      break;
    case 'invalid_data':
      this.requestFullStateSync();
      break;
  }
}
```

### State Conflicts
Resolve conflicts between client and server:

```javascript
resolveConflict(localState, serverState) {
  // Use server state for critical values
  if (Math.abs(localState.health - serverState.health) > 1) {
    return serverState.health;
  }

  // Interpolate for smooth correction
  return lerp(localState.health, serverState.health, 0.1);
}
```

## Performance Optimization

### Delta Compression
Only send changed data:

```javascript
createDeltaUpdate(previousState, currentState) {
  const delta = {};

  for (const key in currentState) {
    if (currentState[key] !== previousState[key]) {
      delta[key] = currentState[key];
    }
  }

  return delta;
}
```

### Interest Management
Only sync relevant entities:

```javascript
getRelevantEntities(playerPosition) {
  return this.entities.filter(entity => {
    const distance = calculateDistance(playerPosition, entity.position);
    return distance < INTEREST_RADIUS;
  });
}
```

This contract ensures reliable synchronization while maintaining performance and security across the client-server architecture.
