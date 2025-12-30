# Coding Standards - Quadrant

## Core Principles

1. **Clarity over cleverness** - Code should be obvious to read
2. **Consistency** - Follow established patterns throughout
3. **Documentation** - Every complex piece needs explanation
4. **Testability** - Design for easy testing and mocking

## File Organization

### Directory Structure
```
src/
├── core/           # Core engine (Game, GameLoop, StateManager)
├── systems/        # Feature systems (Combat, Economy, Multiplayer)
├── entities/       # Game objects (Player, Enemy, World)
├── components/     # Reusable components (UI elements, utilities)
├── utils/          # Pure utility functions
├── config/         # Configuration and balance data
└── assets/         # Game assets and resources
```

### File Naming
- **Classes**: `ClassName.js` (matches class name)
- **Utilities**: `utilityName.js` (descriptive function name)
- **Configs**: `configName.js` or `configName.json`
- **Tests**: `ClassName.test.js`

## Code Style

### Class Structure
```javascript
/**
 * Manages [specific responsibility].
 * [Detailed description of what this class does]
 *
 * @class ClassName
 */
export class ClassName {
  /**
   * Creates a new instance.
   * @param {Object} config - Configuration object
   */
  constructor(config) {
    // Initialize properties with clear names
    this.propertyName = config.propertyName || DEFAULT_VALUE;
  }

  /**
   * [Method purpose].
   * @param {Type} paramName - What this parameter does
   * @returns {Type} What is returned
   */
  methodName(paramName) {
    // Method implementation
  }
}
```

### Method Organization
1. **Public API methods** first (most important)
2. **Private/helper methods** second (implementation details)
3. **Static methods** at bottom (utility functions)

### Variable Naming
- **Properties**: `camelCase` (e.g., `playerHealth`, `combatCooldown`)
- **Constants**: `UPPER_SNAKE_CASE` (e.g., `MAX_LEVEL`, `BASE_DAMAGE`)
- **Private properties**: `_camelCase` (e.g., `_internalState`)

### Error Handling
```javascript
try {
  const result = riskyOperation();
  if (!result) {
    throw new Error('Operation failed: specific reason');
  }
  return result;
} catch (error) {
  console.error('ClassName.methodName failed:', error.message);
  // Handle gracefully - don't crash the game
  return DEFAULT_VALUE;
}
```

## Documentation Standards

### Class Documentation
Every class needs a JSDoc comment explaining:
- What it does (single sentence)
- How it fits into the larger system
- Key responsibilities
- Important dependencies

### Method Documentation
Every public method needs:
- What it does
- Parameters with types and descriptions
- Return value with type
- Side effects or state changes
- Usage examples for complex methods

### Inline Comments
- Explain **why** not **what** (code should be self-explanatory)
- Comment complex algorithms or business logic
- Mark TODOs and FIXMEs with context

## System Design Patterns

### Event-Driven Systems
```javascript
// Emit events for state changes
this.events.emit('player:damaged', {
  playerId: this.id,
  damage: amount,
  source: attacker
});

// Listen for events in other systems
this.events.on('player:damaged', (event) => {
  this.updateUI(event);
});
```

### Configuration-Driven Behavior
```javascript
// Don't hardcode values
const DAMAGE_MULTIPLIER = 1.5;

// Use configuration
const damage = baseDamage * this.config.damageMultiplier;
```

### Dependency Injection
```javascript
// Accept dependencies in constructor
constructor(renderer, inputManager, audioSystem) {
  this.renderer = renderer;
  this.input = inputManager;
  this.audio = audioSystem;
}
```

## Testing Standards

### Test File Structure
```javascript
describe('CombatSystem', () => {
  let combatSystem;
  let mockPlayer;
  let mockEnemy;

  beforeEach(() => {
    mockPlayer = createMockPlayer();
    mockEnemy = createMockEnemy();
    combatSystem = new CombatSystem();
  });

  describe('calculateDamage', () => {
    it('should calculate basic damage correctly', () => {
      const damage = combatSystem.calculateDamage(mockPlayer, mockEnemy, 'melee');
      expect(damage).toBe(10);
    });
  });
});
```

### Mocking Strategy
- Mock external dependencies (WebGL, network, etc.)
- Test one system at a time
- Use realistic test data

## Performance Guidelines

- **60 FPS target** - Keep frame time under 16.67ms
- **Memory conscious** - Clean up unused objects
- **Mobile optimized** - Minimize battery drain
- **Network efficient** - Minimize data transfer

## Configuration Management

### Balance Configuration
```javascript
// config/combatBalance.js
export const COMBAT_BALANCE = {
  BASE_DAMAGE: 10,
  CRITICAL_MULTIPLIER: 2.0,
  COOLDOWN_REDUCTION: 0.1,
  // ... all balance values documented here
};
```

### Environment Configuration
```javascript
// config/environment.js
export const ENVIRONMENT = {
  WEBSOCKET_URL: process.env.WS_URL || 'ws://localhost:3000',
  API_URL: process.env.API_URL || 'http://localhost:3000/api',
  DEBUG_MODE: process.env.NODE_ENV === 'development'
};
```

This standards document ensures consistency across the codebase and makes it easier for AI (and humans) to understand and contribute to the project.
