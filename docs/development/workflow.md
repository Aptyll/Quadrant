# Development Workflow - Quadrant

## Overview

This workflow ensures consistent, high-quality development that AI can easily understand and contribute to. Follow these patterns for all new features.

## 1. Feature Planning

### Create Feature Specification
Before writing code, document the feature:

```markdown
# Feature: Auto-Combat Positioning

## Overview
Implement intelligent positioning for optimal damage during auto-combat.

## Requirements
- Calculate optimal attack positions based on enemy type
- Consider player abilities and enemy weaknesses
- Maintain minimum distance constraints
- Update position smoothly (no teleporting)

## API Design
```javascript
// New method in CombatSystem
calculateOptimalPosition(player, enemy) => Position

// Event emitted when position changes
'combat:position_changed' { playerId, oldPosition, newPosition }
```

## Acceptance Criteria
- Positions calculated within 100ms
- Damage increased by 15% vs random positioning
- No position changes during ability cooldowns
```

### Update Roadmap
Add the feature to `README.md` development roadmap with specific milestones.

## 2. System Design

### Identify System Boundaries
Determine which systems are involved and their interfaces:

```javascript
// CombatSystem - Core positioning logic
class CombatSystem {
  calculateOptimalPosition(player, enemy) {
    // Pure calculation, no side effects
  }

  updateCombatPosition(combatId) {
    // Applies position, emits events
  }
}

// Integration with other systems
combatSystem.events.on('combat:position_changed', (event) => {
  multiplayerSystem.syncPosition(event.playerId, event.newPosition);
  uiSystem.updatePositionIndicator(event.newPosition);
});
```

### Define Data Contracts
Specify exact data structures:

```javascript
interface Position {
  x: number;
  y: number;
}

interface CombatPositionEvent {
  combatId: string;
  playerId: string;
  oldPosition: Position;
  newPosition: Position;
  reason: 'optimal_positioning' | 'retreat' | 'ability_setup';
}
```

## 3. Implementation

### Follow Coding Standards
- Use established naming conventions
- Add comprehensive JSDoc comments
- Keep methods focused on single responsibilities
- Use configuration for balance values

### Write Tests First
```javascript
describe('calculateOptimalPosition', () => {
  it('should find position maximizing damage', () => {
    const position = combatSystem.calculateOptimalPosition(mockPlayer, mockEnemy);
    const damage = combatSystem.calculateDamage(mockPlayer, mockEnemy, 'melee');

    // Assert position improves damage
    expect(damage).toBeGreaterThan(baseDamage * 1.1);
  });
});
```

### Implement Incrementally
- Start with basic functionality
- Add complexity in small steps
- Test after each change
- Update documentation as you go

## 4. Integration

### Connect Systems
Use event-driven architecture for loose coupling:

```javascript
// In CombatSystem
this.events.emit('combat:position_changed', {
  combatId: this.currentCombat.id,
  playerId: player.id,
  oldPosition: player.position,
  newPosition: optimalPosition,
  reason: 'optimal_positioning'
});

// In subscribing systems
multiplayerSystem.events.on('combat:position_changed', (event) => {
  // Sync with server
});

uiSystem.events.on('combat:position_changed', (event) => {
  // Update UI indicators
});
```

### Test Integration
Write integration tests for system interactions:

```javascript
describe('Combat-Multiplayer Integration', () => {
  it('should sync position changes to server', () => {
    // Trigger position change
    combatSystem.updateCombatPosition(combatId);

    // Verify network call
    expect(mockNetwork.send).toHaveBeenCalledWith(
      'combat:position_update',
      expect.objectContaining({
        position: expectedPosition
      })
    );
  });
});
```

## 5. Documentation

### Update System Docs
Add new features to relevant documentation:

```markdown
## Positioning Logic

### calculateOptimalPosition(player, enemy)
Calculates the best attack position considering:
- Enemy type and weaknesses
- Player abilities and cooldowns
- Terrain obstacles
- Minimum/maximum range constraints

**Returns**: `Position` object with optimal coordinates
**Complexity**: O(n) where n = available position options
```

### Update API Contracts
Document any new events or data structures in `docs/api/client-server.md`.

## 6. Validation

### Performance Testing
Ensure new features don't impact 60 FPS target:

```javascript
describe('Performance Impact', () => {
  it('should not exceed frame time budget', () => {
    const startTime = performance.now();

    // Execute feature 1000 times
    for (let i = 0; i < 1000; i++) {
      combatSystem.calculateOptimalPosition(mockPlayer, mockEnemy);
    }

    const endTime = performance.now();
    const averageTime = (endTime - startTime) / 1000;

    // Should be well under 16.67ms
    expect(averageTime).toBeLessThan(1.0);
  });
});
```

### Balance Testing
Verify game balance with realistic scenarios:

```javascript
describe('Balance Validation', () => {
  it('should provide reasonable damage improvement', () => {
    const scenarios = [
      { playerLevel: 1, enemyLevel: 1, expectedImprovement: 1.05 },
      { playerLevel: 5, enemyLevel: 3, expectedImprovement: 1.15 },
      { playerLevel: 10, enemyLevel: 12, expectedImprovement: 1.08 }
    ];

    scenarios.forEach(scenario => {
      // Test positioning improvement
    });
  });
});
```

## 7. Deployment

### Update Changelog
Document changes for release notes:

```markdown
## [Unreleased]

### Added
- Auto-combat positioning system
- Optimal damage calculation
- Position change synchronization

### Performance
- Position calculations: < 1ms average
- Memory usage: +2KB per combat instance
```

### Feature Flags
Use feature flags for gradual rollout:

```javascript
const FEATURES = {
  AUTO_POSITIONING: process.env.ENABLE_AUTO_POSITIONING === 'true'
};

if (FEATURES.AUTO_POSITIONING) {
  combatSystem.enableAutoPositioning();
}
```

## Quality Checklist

- [ ] Feature specification complete
- [ ] Unit tests written and passing
- [ ] Integration tests written and passing
- [ ] Performance requirements met
- [ ] Documentation updated
- [ ] Balance validated
- [ ] Code reviewed (self-review)
- [ ] Feature flag implemented

This workflow ensures every feature is thoroughly planned, tested, and documented for reliable AI-assisted development.
