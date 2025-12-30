# Quadrant - Technical Documentation

## Overview

This documentation provides a comprehensive technical reference for the Quadrant codebase. Designed to be AI-readable, it follows consistent patterns and clear naming conventions to minimize the need for external explanations.

## Documentation Structure

```
docs/
├── README.md                 # This file - technical overview
├── architecture/            # System architecture and design docs
│   ├── game-loop.md         # Main game loop and state management
│   ├── rendering.md         # WebGL rendering pipeline
│   ├── networking.md        # Multiplayer and WebSocket architecture
│   └── state-sync.md        # Client/server state synchronization
├── systems/                 # Individual system documentation
│   ├── combat/              # Auto-combat system specs
│   ├── economy/             # Gold/XP economy mechanics
│   ├── multiplayer/         # Real-time multiplayer features
│   └── ui/                  # User interface components
├── api/                     # API specifications
│   ├── client-server.md     # Frontend/backend communication
│   ├── websocket-events.md  # Real-time event definitions
│   └── rest-api.md          # REST API endpoints
└── development/             # Development process and patterns
    ├── coding-standards.md  # Code style and conventions
    ├── testing.md           # Testing strategies
    └── deployment.md        # Build and deployment process
```

## Code Organization Principles

### File Structure Convention
```
src/
├── core/                   # Core engine systems
│   ├── Game.js             # Main game class
│   ├── GameLoop.js         # Game loop management
│   └── StateManager.js     # Global state management
├── systems/                # Feature systems
│   ├── combat/             # Combat system
│   ├── economy/            # Economy system
│   ├── multiplayer/        # Multiplayer system
│   └── ui/                 # UI system
├── entities/               # Game entities
│   ├── Player.js           # Player entity
│   ├── Enemy.js            # Enemy entities
│   └── World.js            # World management
├── utils/                  # Utility functions
└── config/                 # Configuration files
```

### Naming Conventions

**Classes**: PascalCase (e.g., `CombatSystem`, `PlayerEntity`)
**Methods**: camelCase (e.g., `calculateDamage()`, `updatePosition()`)
**Constants**: UPPER_SNAKE_CASE (e.g., `MAX_HEALTH`, `COMBAT_COOLDOWN`)
**Files**: PascalCase matching class name (e.g., `CombatSystem.js`)

### Code Documentation Standards

Every class, method, and complex function includes:
- **Purpose statement** in docblock
- **Parameters and return types**
- **Usage examples** for complex APIs
- **Dependencies and side effects**

```javascript
/**
 * Manages player combat mechanics and damage calculations.
 * Handles auto-combat positioning, cooldowns, and ability execution.
 *
 * @class CombatSystem
 */
class CombatSystem {
  /**
   * Calculates damage for an attack considering all modifiers.
   *
   * @param {Object} attacker - Entity performing attack
   * @param {Object} target - Entity receiving attack
   * @param {string} attackType - Type of attack ('melee', 'ranged', 'ability')
   * @returns {number} Final damage amount
   */
  calculateDamage(attacker, target, attackType) {
    // Implementation with clear variable names
  }
}
```

## System Design Principles

### 1. Single Responsibility
Each class has one clear purpose. `CombatSystem` handles only combat, `EconomySystem` handles only resources.

### 2. Clear Interfaces
Systems communicate through well-defined APIs, not direct property access.

### 3. Event-Driven Architecture
Systems emit events for state changes, allowing loose coupling.

### 4. Configuration-Driven
Game balance and behavior defined in configuration files, not hardcoded.

### 5. Testable Design
Every system designed to be unit testable with mocked dependencies.

## Development Workflow

1. **System Specification**: Write detailed system docs before implementation
2. **API Contracts**: Define clear interfaces between systems
3. **Implementation**: Follow established patterns and naming conventions
4. **Documentation**: Update docs as code evolves
5. **Testing**: Write tests that serve as additional documentation

## AI-Friendly Patterns

The codebase is designed to be understandable by AI through:

- **Consistent patterns** that repeat across systems
- **Self-documenting code** with clear naming and comments
- **Comprehensive documentation** at multiple levels
- **Configuration files** that explain game balance
- **Test files** that demonstrate expected behavior

This approach ensures AI can understand the codebase by reading the documentation and code structure, without requiring external explanations.
