# Combat System Documentation

## Overview

The Combat System manages all battle mechanics in Quadrant. It handles auto-combat positioning, damage calculation, cooldowns, and ability execution.

## Core Components

### CombatSystem Class
Main orchestrator of combat mechanics:

```javascript
/**
 * Manages all combat mechanics including auto-combat, damage calculation,
 * and ability cooldowns. Coordinates between player positioning and enemy AI.
 *
 * @class CombatSystem
 */
class CombatSystem {
  constructor(config) {
    this.config = config;
    this.activeCombats = new Map();
    this.cooldowns = new Map();
  }
}
```

### Key Responsibilities
- **Damage Calculation**: Compute attack damage with modifiers
- **Positioning Logic**: Determine optimal attack positions
- **Cooldown Management**: Track ability and attack timers
- **Combat Resolution**: Process attack sequences and outcomes
- **State Synchronization**: Keep combat state consistent across clients

## Combat Flow

### 1. Combat Initiation
```javascript
initiateCombat(player, enemy) {
  const combatId = generateCombatId(player.id, enemy.id);

  const combat = {
    id: combatId,
    player: player,
    enemy: enemy,
    startTime: Date.now(),
    state: 'positioning'
  };

  this.activeCombats.set(combatId, combat);
  this.events.emit('combat:started', combat);
}
```

### 2. Positioning Phase
Player positions for optimal damage:

```javascript
calculateOptimalPosition(player, enemy) {
  // Find position that maximizes damage while minimizing risk
  const positions = this.generatePositionOptions(player, enemy);

  return positions.reduce((best, current) => {
    const score = this.scorePosition(current, player, enemy);
    return score > best.score ? { position: current, score } : best;
  }, { score: 0 });
}
```

### 3. Attack Execution
Auto-combat handles attack timing:

```javascript
executeAttack(combat) {
  const { player, enemy } = combat;

  // Check cooldowns
  if (this.isOnCooldown(player.activeAbility)) {
    return;
  }

  // Calculate damage
  const damage = this.calculateDamage(player, enemy, 'ability');

  // Apply damage
  enemy.health -= damage;

  // Start cooldown
  this.startCooldown(player.activeAbility);

  // Emit events
  this.events.emit('combat:damage', {
    combatId: combat.id,
    damage,
    source: player,
    target: enemy
  });
}
```

## Damage Calculation

### Base Damage Formula
```javascript
calculateDamage(attacker, target, attackType) {
  let damage = attacker.baseDamage;

  // Apply attack type modifiers
  switch (attackType) {
    case 'melee':
      damage *= this.config.MELEE_MULTIPLIER;
      break;
    case 'ranged':
      damage *= this.config.RANGED_MULTIPLIER;
      break;
    case 'ability':
      damage *= attacker.abilityPower;
      break;
  }

  // Apply level scaling
  damage *= (1 + attacker.level * this.config.LEVEL_DAMAGE_SCALING);

  // Apply target defenses
  damage *= this.calculateDefenseMultiplier(target);

  // Apply random variance (±10%)
  const variance = 1 + (Math.random() - 0.5) * 0.2;
  damage *= variance;

  return Math.floor(damage);
}
```

### Defense Multiplier
```javascript
calculateDefenseMultiplier(target) {
  const defense = target.defense || 0;
  return 1 / (1 + defense * this.config.DEFENSE_SCALING);
}
```

## Cooldown System

### Cooldown Management
```javascript
class CooldownManager {
  constructor() {
    this.cooldowns = new Map();
  }

  startCooldown(abilityId, duration) {
    this.cooldowns.set(abilityId, {
      startTime: Date.now(),
      duration: duration
    });
  }

  isOnCooldown(abilityId) {
    const cooldown = this.cooldowns.get(abilityId);
    if (!cooldown) return false;

    return Date.now() - cooldown.startTime < cooldown.duration;
  }

  getCooldownProgress(abilityId) {
    const cooldown = this.cooldowns.get(abilityId);
    if (!cooldown) return 0;

    const elapsed = Date.now() - cooldown.startTime;
    return Math.min(elapsed / cooldown.duration, 1);
  }
}
```

## Combat States

### State Machine
```javascript
const COMBAT_STATES = {
  POSITIONING: 'positioning',    // Finding optimal position
  APPROACHING: 'approaching',    // Moving to attack position
  ATTACKING: 'attacking',        // Executing attacks
  COOLDOWN: 'cooldown',          // Waiting for abilities
  RETREATING: 'retreating'       // Moving to safety
};
```

### State Transitions
```javascript
updateCombatState(combat) {
  switch (combat.state) {
    case COMBAT_STATES.POSITIONING:
      if (this.isInOptimalPosition(combat.player, combat.enemy)) {
        combat.state = COMBAT_STATES.ATTACKING;
      }
      break;

    case COMBAT_STATES.ATTACKING:
      if (this.shouldRetreat(combat.player)) {
        combat.state = COMBAT_STATES.RETREATING;
      } else if (this.isOnCooldown(combat.player.activeAbility)) {
        combat.state = COMBAT_STATES.COOLDOWN;
      }
      break;
  }
}
```

## Integration with Other Systems

### Economy System Integration
```javascript
// After combat resolution
resolveCombatRewards(combat) {
  const rewards = this.calculateRewards(combat);

  // Send to economy system
  this.economySystem.addGold(combat.player.id, rewards.gold);
  this.economySystem.addExperience(combat.player.id, rewards.xp);

  // Emit for UI updates
  this.events.emit('combat:rewards', {
    playerId: combat.player.id,
    rewards
  });
}
```

### Multiplayer Synchronization
```javascript
syncCombatState(combat) {
  // Send combat state to server for validation
  this.network.send('combat:update', {
    combatId: combat.id,
    state: combat.state,
    playerPosition: combat.player.position,
    enemyHealth: combat.enemy.health
  });
}
```

## Configuration

### Combat Balance Config
```javascript
export const COMBAT_CONFIG = {
  MELEE_MULTIPLIER: 1.2,
  RANGED_MULTIPLIER: 0.8,
  LEVEL_DAMAGE_SCALING: 0.1,
  DEFENSE_SCALING: 0.05,
  BASE_ABILITY_COOLDOWN: 2000, // ms
  POSITIONING_RADIUS: 50,
  RETREAT_HEALTH_THRESHOLD: 0.3
};
```

This system provides tactical depth through positioning and timing while maintaining accessibility through auto-combat mechanics.
