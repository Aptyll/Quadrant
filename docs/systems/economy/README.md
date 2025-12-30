# Economy System Documentation

## Overview

The Economy System manages all resource mechanics in Quadrant. It handles gold and experience point (XP) accumulation, spending, and progression systems.

## Core Components

### EconomySystem Class
Central manager for all economic transactions:

```javascript
/**
 * Manages player resources, progression, and economic balance.
 * Handles gold/XP transactions, upgrades, and persistent storage.
 *
 * @class EconomySystem
 */
class EconomySystem {
  constructor(config, storage) {
    this.config = config;
    this.storage = storage;
    this.playerResources = new Map();
  }
}
```

### Key Responsibilities
- **Resource Tracking**: Monitor gold and XP for all players
- **Transaction Processing**: Handle earning and spending
- **Progression Calculation**: Level ups and ability unlocks
- **Balance Enforcement**: Prevent exploits and maintain fairness
- **Persistence**: Save/load economic state

## Resource Types

### Gold
Primary currency earned through combat and exploration:

```javascript
interface GoldTransaction {
  playerId: string;
  amount: number;
  source: 'combat' | 'exploration' | 'achievement';
  timestamp: number;
}
```

### Experience Points (XP)
Progression currency that drives level advancement:

```javascript
interface XPTransaction {
  playerId: string;
  amount: number;
  source: 'combat' | 'exploration' | 'quest';
  levelBefore: number;
  levelAfter: number;
}
```

## Transaction Processing

### Gold Transactions
```javascript
addGold(playerId, amount, source) {
  this.validateTransaction(playerId, amount, source);

  const currentGold = this.getPlayerGold(playerId);
  const newGold = currentGold + amount;

  // Update local state
  this.playerResources.set(playerId, {
    ...this.getPlayerResources(playerId),
    gold: newGold
  });

  // Persist to storage
  this.storage.savePlayerResources(playerId, this.playerResources.get(playerId));

  // Emit for UI updates
  this.events.emit('economy:gold_changed', {
    playerId,
    amount,
    newTotal: newGold,
    source
  });
}
```

### XP Transactions
```javascript
addExperience(playerId, amount, source) {
  const player = this.getPlayerResources(playerId);
  const newXP = player.xp + amount;
  const newLevel = this.calculateLevel(newXP);

  // Check for level up
  if (newLevel > player.level) {
    this.processLevelUp(playerId, player.level, newLevel);
  }

  // Update state
  this.playerResources.set(playerId, {
    ...player,
    xp: newXP,
    level: newLevel
  });

  // Emit events
  this.events.emit('economy:xp_gained', {
    playerId,
    amount,
    newTotal: newXP,
    newLevel,
    source
  });
}
```

## Progression System

### Level Calculation
```javascript
calculateLevel(totalXP) {
  // Exponential scaling: Level = floor(sqrt(XP / BASE_XP))
  return Math.floor(Math.sqrt(totalXP / this.config.BASE_XP_PER_LEVEL));
}

calculateXPForLevel(level) {
  // XP required = (level^2) * BASE_XP
  return Math.pow(level, 2) * this.config.BASE_XP_PER_LEVEL;
}
```

### Level Up Processing
```javascript
processLevelUp(playerId, oldLevel, newLevel) {
  const rewards = this.calculateLevelRewards(oldLevel, newLevel);

  // Grant rewards
  this.addGold(playerId, rewards.gold, 'level_up');
  this.unlockAbilities(playerId, rewards.abilities);

  // Emit level up event
  this.events.emit('economy:level_up', {
    playerId,
    oldLevel,
    newLevel,
    rewards
  });
}
```

## Spending Mechanics

### Upgrade Purchases
```javascript
purchaseUpgrade(playerId, upgradeId) {
  const upgrade = this.config.upgrades[upgradeId];
  const player = this.getPlayerResources(playerId);

  // Check requirements
  if (!this.canAfford(player, upgrade.cost)) {
    throw new Error('Insufficient funds');
  }

  if (player.level < upgrade.requiredLevel) {
    throw new Error('Level requirement not met');
  }

  // Deduct cost
  this.spendGold(playerId, upgrade.cost, `upgrade_${upgradeId}`);

  // Apply upgrade
  this.applyUpgrade(playerId, upgrade);

  // Emit success
  this.events.emit('economy:upgrade_purchased', {
    playerId,
    upgradeId,
    cost: upgrade.cost
  });
}
```

### Cost Validation
```javascript
canAfford(player, cost) {
  return player.gold >= cost.gold &&
         player.xp >= (cost.xp || 0) &&
         player.level >= (cost.level || 0);
}
```

## Reward Calculation

### Combat Rewards
```javascript
calculateCombatRewards(combat) {
  const { player, enemy, duration } = combat;

  const baseGold = enemy.goldValue;
  const baseXP = enemy.xpValue;

  // Time bonus (faster combat = more rewards)
  const timeMultiplier = Math.max(0.5, 2 - (duration / this.config.IDEAL_COMBAT_TIME));

  // Level scaling (higher level enemies = more rewards)
  const levelMultiplier = 1 + (enemy.level - player.level) * this.config.LEVEL_REWARD_SCALING;

  // Difficulty multiplier
  const difficultyMultiplier = enemy.difficulty || 1;

  return {
    gold: Math.floor(baseGold * timeMultiplier * levelMultiplier * difficultyMultiplier),
    xp: Math.floor(baseXP * timeMultiplier * levelMultiplier * difficultyMultiplier)
  };
}
```

### Exploration Rewards
```javascript
calculateExplorationRewards(playerId, areaExplored) {
  const player = this.getPlayerResources(playerId);
  const baseReward = areaExplored.size * this.config.EXPLORATION_REWARD_PER_UNIT;

  // Level scaling
  const levelMultiplier = 1 + player.level * this.config.EXPLORATION_LEVEL_SCALING;

  // Discovery bonus for new areas
  const discoveryBonus = areaExplored.isNewDiscovery ?
    this.config.NEW_DISCOVERY_BONUS : 1;

  return {
    gold: Math.floor(baseReward * levelMultiplier * discoveryBonus),
    xp: Math.floor(baseReward * levelMultiplier * discoveryBonus * 0.5)
  };
}
```

## Balance Configuration

### Economic Balance Constants
```javascript
export const ECONOMY_CONFIG = {
  BASE_XP_PER_LEVEL: 100,
  LEVEL_REWARD_SCALING: 0.1,
  EXPLORATION_REWARD_PER_UNIT: 5,
  NEW_DISCOVERY_BONUS: 2.0,
  IDEAL_COMBAT_TIME: 30000, // 30 seconds
  COMBAT_TIME_SCALING: 0.5,

  // Upgrade costs scale with level
  UPGRADE_COST_SCALING: 1.5,

  // Resource caps
  MAX_GOLD: 999999,
  MAX_LEVEL: 100
};
```

### Upgrade Definitions
```javascript
export const UPGRADES = {
  health_boost: {
    name: 'Health Boost',
    cost: { gold: 100, level: 1 },
    effect: { health: 20 }
  },
  damage_boost: {
    name: 'Damage Boost',
    cost: { gold: 150, level: 2 },
    effect: { damage: 5 }
  }
};
```

## Persistence and Recovery

### State Persistence
```javascript
savePlayerState(playerId) {
  const state = this.playerResources.get(playerId);
  this.storage.save('player_economy', playerId, state);
}

loadPlayerState(playerId) {
  const state = this.storage.load('player_economy', playerId);
  if (state) {
    this.playerResources.set(playerId, state);
  } else {
    this.initializeNewPlayer(playerId);
  }
}
```

### Data Validation
```javascript
validatePlayerState(state) {
  // Check for exploits
  if (state.gold > this.config.MAX_GOLD) {
    console.warn(`Invalid gold amount for player: ${state.gold}`);
    state.gold = this.config.MAX_GOLD;
  }

  // Validate level progression
  const expectedLevel = this.calculateLevel(state.xp);
  if (state.level !== expectedLevel) {
    console.warn('Level/XP mismatch, correcting');
    state.level = expectedLevel;
  }

  return state;
}
```

## Integration Points

### Combat System Integration
The economy system receives events from combat resolution:

```javascript
// Listen for combat events
this.events.on('combat:resolved', (event) => {
  const rewards = this.calculateCombatRewards(event.combat);
  this.addGold(event.playerId, rewards.gold, 'combat');
  this.addExperience(event.playerId, rewards.xp, 'combat');
});
```

### UI System Integration
Provides data for resource displays and upgrade interfaces:

```javascript
getPlayerDisplayData(playerId) {
  const resources = this.getPlayerResources(playerId);
  return {
    gold: resources.gold,
    xp: resources.xp,
    level: resources.level,
    xpToNext: this.calculateXPForLevel(resources.level + 1) - resources.xp,
    availableUpgrades: this.getAvailableUpgrades(playerId)
  };
}
```

This system creates meaningful progression through balanced resource management and clear upgrade paths.
