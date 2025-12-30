# Testing Strategy - Quadrant

## Overview

Quadrant uses comprehensive testing to ensure code quality, prevent regressions, and serve as living documentation for system behavior.

## Testing Principles

1. **Tests as Documentation** - Tests explain what code does
2. **Fast Feedback** - Quick test runs during development
3. **Realistic Scenarios** - Test actual usage patterns
4. **Isolation** - Each test independent of others
5. **Maintainability** - Tests easy to understand and update

## Test Structure

### Directory Organization
```
tests/
├── unit/              # Individual system tests
│   ├── combat/
│   ├── economy/
│   ├── multiplayer/
│   └── ui/
├── integration/       # System interaction tests
├── e2e/              # End-to-end game flow tests
└── performance/      # Performance regression tests
```

### Test File Naming
- **Unit tests**: `SystemName.test.js`
- **Integration tests**: `featureName.integration.test.js`
- **E2E tests**: `userFlow.e2e.test.js`

## Unit Testing

### Combat System Tests
```javascript
describe('CombatSystem', () => {
  let combatSystem;
  let mockPlayer;
  let mockEnemy;

  beforeEach(() => {
    // Fresh instance for each test
    combatSystem = new CombatSystem(COMBAT_CONFIG);

    // Realistic test data
    mockPlayer = {
      id: 'player1',
      level: 5,
      baseDamage: 10,
      position: { x: 0, y: 0 }
    };

    mockEnemy = {
      id: 'enemy1',
      level: 3,
      health: 100,
      defense: 5,
      position: { x: 10, y: 0 }
    };
  });

  describe('calculateDamage', () => {
    it('should calculate basic melee damage correctly', () => {
      const damage = combatSystem.calculateDamage(
        mockPlayer,
        mockEnemy,
        'melee'
      );

      // Expected: 10 * 1.2 * (1 + 5 * 0.1) * (1 / (1 + 5 * 0.05))
      // = 12 * 1.5 * 0.8 = ~14.4
      expect(damage).toBeGreaterThan(10);
      expect(damage).toBeLessThan(20);
    });

    it('should apply level scaling', () => {
      const highLevelPlayer = { ...mockPlayer, level: 10 };
      const lowLevelPlayer = { ...mockPlayer, level: 1 };

      const highDamage = combatSystem.calculateDamage(highLevelPlayer, mockEnemy, 'melee');
      const lowDamage = combatSystem.calculateDamage(lowLevelPlayer, mockEnemy, 'melee');

      expect(highDamage).toBeGreaterThan(lowDamage);
    });

    it('should respect defense values', () => {
      const weakEnemy = { ...mockEnemy, defense: 0 };
      const strongEnemy = { ...mockEnemy, defense: 20 };

      const weakDamage = combatSystem.calculateDamage(mockPlayer, weakEnemy, 'melee');
      const strongDamage = combatSystem.calculateDamage(mockPlayer, strongEnemy, 'melee');

      expect(weakDamage).toBeGreaterThan(strongDamage);
    });
  });

  describe('initiateCombat', () => {
    it('should create combat instance with correct initial state', () => {
      const combat = combatSystem.initiateCombat(mockPlayer, mockEnemy);

      expect(combat).toHaveProperty('id');
      expect(combat.player).toBe(mockPlayer);
      expect(combat.enemy).toBe(mockEnemy);
      expect(combat.state).toBe('positioning');
      expect(combat.startTime).toBeDefined();
    });

    it('should emit combat started event', () => {
      const eventSpy = jest.fn();
      combatSystem.events.on('combat:started', eventSpy);

      combatSystem.initiateCombat(mockPlayer, mockEnemy);

      expect(eventSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          player: mockPlayer,
          enemy: mockEnemy
        })
      );
    });
  });
});
```

### Economy System Tests
```javascript
describe('EconomySystem', () => {
  let economySystem;
  let mockStorage;

  beforeEach(() => {
    mockStorage = {
      save: jest.fn(),
      load: jest.fn()
    };

    economySystem = new EconomySystem(ECONOMY_CONFIG, mockStorage);
  });

  describe('addGold', () => {
    it('should increase player gold correctly', () => {
      economySystem.addGold('player1', 100, 'combat');

      const resources = economySystem.getPlayerResources('player1');
      expect(resources.gold).toBe(100);
    });

    it('should persist changes to storage', () => {
      economySystem.addGold('player1', 50, 'exploration');

      expect(mockStorage.save).toHaveBeenCalledWith(
        'player_economy',
        'player1',
        expect.objectContaining({ gold: 50 })
      );
    });

    it('should emit gold changed event', () => {
      const eventSpy = jest.fn();
      economySystem.events.on('economy:gold_changed', eventSpy);

      economySystem.addGold('player1', 25, 'achievement');

      expect(eventSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          playerId: 'player1',
          amount: 25,
          source: 'achievement'
        })
      );
    });
  });

  describe('calculateLevel', () => {
    it('should calculate correct level from XP', () => {
      // XP = level^2 * BASE_XP (100)
      expect(economySystem.calculateLevel(0)).toBe(0);    // 0 XP
      expect(economySystem.calculateLevel(100)).toBe(1);  // 1^2 * 100
      expect(economySystem.calculateLevel(400)).toBe(2);  // 2^2 * 100
      expect(economySystem.calculateLevel(900)).toBe(3);  // 3^2 * 100
    });
  });
});
```

## Integration Testing

### Combat-Economy Integration
```javascript
describe('Combat-Economy Integration', () => {
  let combatSystem;
  let economySystem;
  let mockPlayer;
  let mockEnemy;

  beforeEach(() => {
    economySystem = new EconomySystem(ECONOMY_CONFIG);
    combatSystem = new CombatSystem(COMBAT_CONFIG);

    // Connect systems
    combatSystem.events.on('combat:resolved', (event) => {
      const rewards = economySystem.calculateCombatRewards(event.combat);
      economySystem.addGold(event.playerId, rewards.gold, 'combat');
      economySystem.addExperience(event.playerId, rewards.xp, 'combat');
    });

    mockPlayer = createMockPlayer({ level: 5 });
    mockEnemy = createMockEnemy({ level: 3, goldValue: 20, xpValue: 50 });
  });

  it('should reward gold and XP after combat victory', () => {
    // Start combat
    const combat = combatSystem.initiateCombat(mockPlayer, mockEnemy);

    // Simulate victory
    combatSystem.resolveCombat(combat, 'victory');

    // Check rewards applied
    const resources = economySystem.getPlayerResources(mockPlayer.id);
    expect(resources.gold).toBeGreaterThan(0);
    expect(resources.xp).toBeGreaterThan(0);
  });
});
```

## Performance Testing

### Frame Rate Testing
```javascript
describe('Performance Tests', () => {
  it('should maintain 60 FPS under load', async () => {
    const gameLoop = new GameLoop();

    // Simulate 1000 entities
    const entities = Array.from({ length: 1000 }, createMockEntity);

    const startTime = performance.now();

    // Run 60 frames
    for (let i = 0; i < 60; i++) {
      gameLoop.update(16.67); // 60 FPS
    }

    const endTime = performance.now();
    const totalTime = endTime - startTime;
    const averageFrameTime = totalTime / 60;

    // Should be under 16.67ms per frame
    expect(averageFrameTime).toBeLessThan(16.67);
  });
});
```

## Test Utilities

### Mock Factories
```javascript
// testUtils.js
export function createMockPlayer(overrides = {}) {
  return {
    id: 'player1',
    level: 1,
    baseDamage: 10,
    health: 100,
    position: { x: 0, y: 0 },
    gold: 0,
    xp: 0,
    ...overrides
  };
}

export function createMockEnemy(overrides = {}) {
  return {
    id: 'enemy1',
    level: 1,
    health: 50,
    defense: 0,
    goldValue: 10,
    xpValue: 25,
    position: { x: 10, y: 0 },
    ...overrides
  };
}
```

## Continuous Integration

### Test Commands
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:performance": "jest --testPathPattern=performance",
    "test:integration": "jest --testPathPattern=integration"
  }
}
```

### Coverage Requirements
- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 85%
- **Lines**: > 80%

## Test-Driven Development Workflow

1. **Write test first** - Define expected behavior
2. **Run test** - Confirm it fails
3. **Implement feature** - Make test pass
4. **Refactor** - Improve code while keeping tests green
5. **Add documentation** - Tests serve as examples

This testing strategy ensures Quadrant remains stable, performant, and well-documented throughout development.
