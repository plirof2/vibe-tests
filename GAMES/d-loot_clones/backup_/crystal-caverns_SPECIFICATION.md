# Crystal Caverns - Gem Mining & Power Combos
## Technical Specification for Game Generation

## Game Overview
A turn-based grid-based mining game where players mine and combine magical crystals in underground caverns, creating powerful combinations and unlocking ancient powers.

## Technical Stack
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend (Optional):** PHP for server-side saves, combo sharing, leaderboard
- **Storage:** LocalStorage (client) + MySQL (server for combo sharing)
- **Graphics:** CSS3 animations, SVG icons, crystal effects

## File Structure
```
crystal-caverns/
├── index.html              # Main game interface
├── css/
│   ├── main.css           # Main styling
│   ├── crystals.css       # Crystal animations and effects
│   ├── cavern.css         # Cavern styling
│   └── combos.css        # Combo interface styles
├── js/
│   ├── game.js            # Core game logic
│   ├── cavern.js          # Cavern generation and management
│   ├── crystals.js        # Crystal system
│   ├── mining.js          # Mining mechanics
│   ├── combos.js          # Combination system
│   ├── powers.js          # Power system
│   ├── ui.js              # UI rendering
│   └── storage.js         # Save/load functionality
└── php/                   # Optional server-side
    ├── save_game.php      # Game save endpoint
    ├── load_game.php      # Game load endpoint
    ├── combo_share.php    # Combo sharing
    └── config.php         # Database configuration
```

## Core Game Classes (JavaScript)

### Crystal Class
```javascript
class Crystal {
  constructor(type, quality = 'common') {
    this.id = Date.now() + Math.random();
    this.type = type;
    this.quality = quality;
    this.power = this.calculatePower();
    this.color = this.getColor();
    this.shape = this.getShape();
    this.size = Math.floor(Math.random() * 3) + 1; // 1-3
    this.clarity = Math.floor(Math.random() * 100) + 1;
    this.luminosity = Math.floor(Math.random() * 100) + 1;
    this.magicalEnergy = Math.floor(Math.random() * 100) + 1;
    this.rarity = this.calculateRarity();
    this.compatibility = this.calculateCompatibility();
    this.discoveredAt = null;
    this minedAt = null;
    this.uses = 0;
    this.maxUses = this.calculateMaxUses();
    this.effects = this.generateEffects();
  }

  calculatePower() {
    const basePower = {
      'fire': 50,
      'water': 45,
      'earth': 60,
      'air': 40,
      'light': 55,
      'shadow': 50,
      'void': 70,
      'cosmic': 80
    };
    
    let power = basePower[this.type] || 50;
    
    // Quality modifier
    const qualityMultipliers = {
      'common': 1,
      'uncommon': 1.5,
      'rare': 2,
      'epic': 3,
      'legendary': 5
    };
    
    power *= qualityMultipliers[this.quality] || 1;
    
    // Random variation
    power *= (0.9 + Math.random() * 0.2); // 90-110%
    
    return Math.floor(power);
  }

  getColor() {
    const colors = {
      'fire': ['#FF4500', '#FF6347', '#FF0000', '#FF8C00', '#FFD700'],
      'water': ['#4169E1', '#00CED1', '#1E90FF', '#00BFFF', '#6495ED'],
      'earth': ['#8B4513', '#A0522D', '#CD853F', '#DEB887', '#D2691E'],
      'air': ['#87CEEB', '#B0C4DE', '#ADD8E6', '#E0FFFF', '#F0FFFF'],
      'light': ['#FFD700', '#FFFACD', '#F0E68C', '#FFF8DC', '#FFFFE0'],
      'shadow': ['#2F4F4F', '#483D8B', '#696969', '#778899', '#2C3E50'],
      'void': ['#0F0F0F', '#1A1A1A', '#2D2D2D', '#404040', '#505050'],
      'cosmic': ['#8A2BE2', '#9932CC', '#BA55D3', '#DA70D6', '#EE82EE']
    };
    
    const colorArray = colors[this.type] || ['#808080'];
    return colorArray[Math.floor(Math.random() * colorArray.length)];
  }

  getShape() {
    const shapes = ['octahedron', 'prism', 'pyramid', 'sphere', 'irregular', 'cluster', 'geode', 'shard'];
    return shapes[Math.floor(Math.random() * shapes.length)];
  }

  calculateRarity() {
    let rarity = 'common';
    const qualityRoll = Math.random();
    
    if (this.quality === 'legendary') {
      rarity = 'legendary';
    } else if (this.quality === 'epic') {
      rarity = 'epic';
    } else if (this.quality === 'rare') {
      rarity = 'rare';
    } else if (this.quality === 'uncommon') {
      rarity = 'uncommon';
    } else if (this.qualityRoll < 0.1) {
      rarity = 'rare';
    } else if (qualityRoll < 0.3) {
      rarity = 'uncommon';
    }
    
    return rarity;
  }

  calculateCompatibility() {
    const compatibilities = {
      'fire': ['earth', 'light', 'void'],
      'water': ['air', 'shadow', 'cosmic'],
      'earth': ['fire', 'water', 'shadow'],
      'air': ['water', 'light', 'cosmic'],
      'light': ['fire', 'air', 'void'],
      'shadow': ['water', 'earth', 'void'],
      'void': ['fire', 'light', 'shadow'],
      'cosmic': ['water', 'air', 'void']
    };
    
    return compatibilities[this.type] || [];
  }

  calculateMaxUses() {
    const baseUses = {
      'common': 5,
      'uncommon': 8,
      'rare': 12,
      'epic': 20,
      'legendary': 30
    };
    
    return baseUses[this.quality] || 5;
  }

  generateEffects() {
    const effects = [];
    const possibleEffects = {
      'fire': ['burn', 'melt', 'ignite', 'explosion'],
      'water': ['freeze', 'drown', 'heal', 'cleanse'],
      'earth': ['crush', 'shield', 'stabilize', 'grow'],
      'air': ['blow', 'lift', 'fly', 'disperse'],
      'light': ['illuminate', 'reveal', 'blind', 'heal'],
      'shadow': ['conceal', 'drain', 'curse', 'vanish'],
      'void': ['destroy', 'absorb', 'erase', 'annihilate'],
      'cosmic': ['transform', 'create', 'evolve', 'ascend']
    };
    
    const typeEffects = possibleEffects[this.type] || possibleEffects.light;
    const numEffects = Math.floor(Math.random() * 2) + 1; // 1-2 effects
    
    for (let i = 0; i < numEffects; i++) {
      const effect = typeEffects[Math.floor(Math.random() * typeEffects.length)];
      if (!effects.includes(effect)) {
        effects.push(effect);
      }
    }
    
    return effects;
  }

  use() {
    if (this.uses < this.maxUses) {
      this.uses++;
      return { success: true, usesRemaining: this.maxUses - this.uses };
    }
    return { success: false, reason: 'Crystal depleted' };
  }

  canCombineWith(otherCrystal) {
    return this.compatibility.includes(otherCrystal.type) || 
           otherCrystal.compatibility.includes(this.type);
  }

  combineWith(otherCrystal) {
    if (!this.canCombineWith(otherCrystal)) {
      return { success: false, reason: 'Incompatible crystals' };
    }
    
    // Calculate combination power
    const combinedPower = this.power + otherCrystal.power;
    
    // Determine result type
    const resultType = this.determineCombinationType(this, otherCrystal);
    
    // Determine quality
    const resultQuality = this.determineCombinationQuality(this, otherCrystal);
    
    // Create new crystal
    const combinedCrystal = new Crystal(resultType, resultQuality);
    combinedCrystal.power = Math.floor(combinedPower * 1.5); // 50% bonus
    combinedCrystal.size = Math.floor((this.size + otherCrystal.size) / 2);
    combinedCrystal.clarity = Math.floor((this.clarity + otherCrystal.clarity) / 2);
    combinedCrystal.luminosity = Math.floor((this.luminosity + otherCrystal.luminosity) / 2);
    
    return {
      success: true,
      result: combinedCrystal,
      used: [this, otherCrystal]
    };
  }

  determineCombinationType(crystal1, crystal2) {
    const combinations = {
      'fire+earth': 'void',
      'fire+light': 'cosmic',
      'fire+void': 'shadow',
      'water+air': 'light',
      'water+shadow': 'void',
      'water+cosmic': 'air',
      'earth+water': 'shadow',
      'earth+shadow': 'void',
      'air+light': 'cosmic',
      'air+cosmic': 'water',
      'light+void': 'fire',
      'shadow+void': 'earth'
    };
    
    const key1 = `${crystal1.type}+${crystal2.type}`;
    const key2 = `${crystal2.type}+${crystal1.type}`;
    
    const resultType = combinations[key1] || combinations[key2];
    
    if (resultType) {
      return resultType;
    }
    
    // Default: return the stronger type
    return crystal1.power > crystal2.power ? crystal1.type : crystal2.type;
  }

  determineCombinationQuality(crystal1, crystal2) {
    const qualityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
    const index1 = qualityOrder.indexOf(crystal1.quality);
    const index2 = qualityOrder.indexOf(crystal2.quality);
    
    const maxIndex = Math.max(index1, index2);
    
    // Small chance to improve quality
    if (Math.random() < 0.3 && maxIndex < qualityOrder.length - 1) {
      return qualityOrder[maxIndex + 1];
    }
    
    return qualityOrder[maxIndex];
  }

  upgrade() {
    const upgradeCost = this.power * 2;
    
    // Improve properties
    this.power = Math.floor(this.power * 1.2);
    this.clarity = Math.min(100, this.clarity + 10);
    this.luminosity = Math.min(100, this.luminosity + 10);
    this.magicalEnergy = Math.min(100, this.magicalEnergy + 15);
    this.maxUses = this.calculateMaxUses();
    
    // Maybe upgrade quality
    if (Math.random() < 0.2) {
      const qualityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
      const currentIndex = qualityOrder.indexOf(this.quality);
      
      if (currentIndex < qualityOrder.length - 1) {
        this.quality = qualityOrder[currentIndex + 1];
      }
    }
    
    return { success: true, upgraded: true, cost: upgradeCost };
  }

  getDisplayInfo() {
    return {
      id: this.id,
      type: this.type,
      quality: this.quality,
      power: this.power,
      color: this.color,
      shape: this.shape,
      size: this.size,
      clarity: this.clarity,
      luminosity: this.luminosity,
      magicalEnergy: this.magicalEnergy,
      rarity: this.rarity,
      compatibility: this.compatibility,
      uses: `${this.uses}/${this.maxUses}`,
      effects: this.effects
    };
  }
}
```

### Cavern Class
```javascript
class Cavern {
  constructor(level, gridSize) {
    this.id = Date.now() + Math.random();
    this.level = level;
    this.gridSize = gridSize;
    this.cells = [];
    this.crystals = [];
    this.depth = this.calculateDepth();
    this.difficulty = this.calculateDifficulty();
    this.crystalDensity = this.calculateCrystalDensity();
    this.dangerLevel = this.calculateDangerLevel();
    this.discoveredCells = new Set();
    this.minedCells = new Set();
    this.resources = { gold: 0, experience: 0, materials: 0 };
    this.secrets = [];
    this.boss = null;
    this.completed = false;
    this.explored = false;
    this.initializeGrid();
    this.populateCrystals();
    this.createSecrets();
    this.generateBoss();
  }

  calculateDepth() {
    return this.level * 50; // meters
  }

  calculateDifficulty() {
    return Math.min(10, 1 + this.level * 0.5);
  }

  calculateCrystalDensity() {
    return Math.min(0.8, 0.2 + this.level * 0.05);
  }

  calculateDangerLevel() {
    return Math.min(5, Math.floor(this.level / 3) + 1);
  }

  initializeGrid() {
    this.cells = [];
    
    for (let y = 0; y < this.gridSize.rows; y++) {
      for (let x = 0; x < this.gridSize.cols; x++) {
        const cell = {
          x: x,
          y: y,
          rockType: this.generateRockType(),
          hardness: this.generateHardness(),
          crystalVein: false,
          crystal: null,
          mineral: null,
          water: Math.random() < 0.1,
          dangerous: false,
          dangerType: null,
          dangerLevel: 0,
          discovered: false,
          mined: false,
          stability: Math.floor(Math.random() * 40) + 60 // 60-100%
        };
        
        this.cells.push(cell);
      }
    }
  }

  generateRockType() {
    const rockTypes = ['granite', 'basalt', 'sandstone', 'limestone', 'marble', 'obsidian'];
    const weights = [0.3, 0.2, 0.15, 0.15, 0.1, 0.1];
    
    let random = Math.random();
    for (let i = 0; i < rockTypes.length; i++) {
      if (random < weights[i]) {
        return rockTypes[i];
      }
      random -= weights[i];
    }
    
    return 'granite';
  }

  generateHardness() {
    const baseHardness = Math.floor(Math.random() * 5) + 1; // 1-5
    const levelModifier = Math.floor(this.difficulty / 2);
    
    return Math.min(10, baseHardness + levelModifier);
  }

  populateCrystals() {
    this.cells.forEach(cell => {
      if (Math.random() < this.crystalDensity) {
        cell.crystalVein = true;
        cell.crystal = this.generateCrystal();
        this.crystals.push(cell.crystal);
      } else if (Math.random() < 0.15) {
        // Generate mineral
        cell.mineral = this.generateMineral();
      }
    });
  }

  generateCrystal() {
    const crystalTypes = ['fire', 'water', 'earth', 'air', 'light', 'shadow'];
    
    // Higher levels have rarer crystals
    const availableTypes = this.getAvailableCrystalTypes();
    const type = availableTypes[Math.floor(Math.random() * availableTypes.length)];
    
    // Quality based on depth and rarity
    const quality = this.determineCrystalQuality();
    
    return new Crystal(type, quality);
  }

  getAvailableCrystalTypes() {
    const basicTypes = ['fire', 'water', 'earth', 'air', 'light', 'shadow'];
    
    if (this.level >= 10) {
      return [...basicTypes, 'void'];
    } else if (this.level >= 20) {
      return [...basicTypes, 'void', 'cosmic'];
    }
    
    return basicTypes;
  }

  determineCrystalQuality() {
    let qualityRoll = Math.random();
    
    // Deeper = better quality
    qualityRoll -= (this.depth / 1000) * 0.2;
    
    if (qualityRoll < 0.6) return 'common';
    if (qualityRoll < 0.8) return 'uncommon';
    if (qualityRoll < 0.9) return 'rare';
    if (qualityRoll < 0.97) return 'epic';
    return 'legendary';
  }

  generateMineral() {
    const minerals = [
      { name: 'coal', value: 5, power: 0 },
      { name: 'iron', value: 15, power: 5 },
      { name: 'gold', value: 50, power: 10 },
      { name: 'silver', value: 30, power: 8 },
      { name: 'platinum', value: 80, power: 15 },
      { name: 'diamond', value: 100, power: 20 }
    ];
    
    const levelFilteredMinerals = minerals.filter(m => {
      const minLevels = {
        'coal': 1,
        'iron': 3,
        'gold': 7,
        'silver': 5,
        'platinum': 15,
        'diamond': 20
      };
      
      return this.level >= (minLevels[m.name] || 1);
    });
    
    const mineral = levelFilteredMinerals[Math.floor(Math.random() * levelFilteredMinerals.length)];
    
    return {
      id: Date.now() + Math.random(),
      name: mineral.name,
      value: mineral.value,
      power: mineral.power,
      amount: Math.floor(Math.random() * 5) + 1
    };
  }

  createSecrets() {
    const numSecrets = Math.floor(Math.random() * 2) + 1;
    
    for (let i = 0; i < numSecrets; i++) {
      const secretCellIndex = Math.floor(Math.random() * this.cells.length);
      const secretCell = this.cells[secretCellIndex];
      
      if (!secretCell.crystal && !secretCell.mineral) {
        const secretTypes = ['treasure_chest', 'ancient_relic', 'power_shrine', 'hidden_tunnel'];
        const secretType = secretTypes[Math.floor(Math.random() * secretTypes.length)];
        
        secretCell.secret = {
          type: secretType,
          discovered: false,
          value: this.calculateSecretValue(secretType)
        };
        
        this.secrets.push({ x: secretCell.x, y: secretCell.y });
      }
    }
  }

  calculateSecretValue(secretType) {
    const values = {
      'treasure_chest': 100 + this.level * 20,
      'ancient_relic': 200 + this.level * 30,
      'power_shrine': 150 + this.level * 25,
      'hidden_tunnel': 0 // Special case
    };
    
    return values[secretType] || 100;
  }

  generateBoss() {
    if (this.level % 10 === 0) { // Boss every 10 levels
      const bossTypes = [
        { name: 'Crystal Guardian', type: 'earth', power: 500 + this.level * 50 },
        { name: 'Void Beast', type: 'void', power: 600 + this.level * 60 },
        { name: 'Cosmic Entity', type: 'cosmic', power: 700 + this.level * 70 }
      ];
      
      const bossType = bossTypes[Math.floor(Math.random() * bossTypes.length)];
      
      this.boss = {
        id: Date.now() + Math.random(),
        name: bossType.name,
        type: bossType.type,
        power: bossType.power,
        health: bossType.power,
        maxHealth: bossType.power,
        rewards: this.calculateBossRewards()
      };
    }
  }

  calculateBossRewards() {
    return {
      gold: 500 + this.level * 100,
      experience: 1000 + this.level * 200,
      crystals: Math.floor(this.level / 5),
      legendaryCrystal: Math.random() < 0.3
    };
  }

  getCellAt(x, y) {
    return this.cells.find(cell => cell.x === x && cell.y === y);
  }

  discoverCell(x, y) {
    const cell = this.getCellAt(x, y);
    
    if (!cell || cell.discovered) {
      return { success: false, reason: 'Cell not found or already discovered' };
    }
    
    cell.discovered = true;
    this.discoveredCells.add(`${x},${y}`);
    
    const discoveries = [];
    
    if (cell.crystal) {
      discoveries.push({ type: 'crystal', item: cell.crystal });
    }
    
    if (cell.mineral) {
      discoveries.push({ type: 'mineral', item: cell.mineral });
    }
    
    if (cell.secret) {
      discoveries.push({ type: 'secret', item: cell.secret });
    }
    
    if (cell.dangerous) {
      discoveries.push({ type: 'danger', item: { type: cell.dangerType, level: cell.dangerLevel }});
    }
    
    return { success: true, cell: cell, discoveries: discoveries };
  }

  mineCell(x, y, toolPower) {
    const cell = this.getCellAt(x, y);
    
    if (!cell) {
      return { success: false, reason: 'Cell not found' };
    }
    
    if (!cell.discovered) {
      return { success: false, reason: 'Cell not discovered' };
    }
    
    if (cell.mined) {
      return { success: false, reason: 'Cell already mined' };
    }
    
    const miningPower = toolPower / cell.hardness;
    const successChance = Math.min(1, miningPower);
    
    if (Math.random() < successChance) {
      cell.mined = true;
      this.minedCells.add(`${x},${y}`);
      
      const results = {
        success: true,
        mined: true,
        cell: cell,
        items: []
      };
      
      // Collect crystal
      if (cell.crystal) {
        cell.crystal.minedAt = Date.now();
        cell.crystal.discoveredAt = Date.now();
        results.items.push({ type: 'crystal', item: cell.crystal });
      }
      
      // Collect mineral
      if (cell.mineral) {
        results.items.push({ type: 'mineral', item: cell.mineral });
      }
      
      // Collect resources
      const resources = this.calculateMiningRewards(cell);
      results.resources = resources;
      this.resources.gold += resources.gold;
      this.resources.experience += resources.experience;
      this.resources.materials += resources.materials;
      
      return results;
    } else {
      return { success: false, reason: 'Mining failed', cell: cell };
    }
  }

  calculateMiningRewards(cell) {
    let gold = Math.floor(Math.random() * 20) + 10;
    let experience = Math.floor(Math.random() * 15) + 5;
    let materials = Math.floor(Math.random() * 10) + 5;
    
    // Crystal bonus
    if (cell.crystal) {
      gold += cell.crystal.power;
      experience += cell.crystal.power * 2;
      materials += cell.crystal.size * 5;
    }
    
    // Mineral bonus
    if (cell.mineral) {
      gold += cell.mineral.value * cell.mineral.amount;
      experience += cell.mineral.power * 2;
    }
    
    // Depth bonus
    gold += Math.floor(this.depth / 100);
    experience += Math.floor(this.depth / 50);
    
    return { gold, experience, materials };
  }

  triggerDanger(x, y) {
    const cell = this.getCellAt(x, y);
    
    if (!cell || !cell.dangerous) {
      return { success: false, reason: 'No danger at this location' };
    }
    
    const dangers = {
      'cave_in': { damage: 20, recoveryCost: 30 },
      'gas_leak': { damage: 15, recoveryCost: 20 },
      'earthquake': { damage: 30, recoveryCost: 50 },
      'flash_flood': { damage: 25, recoveryCost: 40 },
      'magma_eruption': { damage: 40, recoveryCost: 60 }
    };
    
    const danger = dangers[cell.dangerType] || dangers.cave_in;
    
    return {
      success: true,
      danger: cell.dangerType,
      damage: danger.damage * cell.dangerLevel,
      recoveryCost: danger.recoveryCost * cell.dangerLevel
    };
  }

  discoverSecret(x, y) {
    const cell = this.getCellAt(x, y);
    
    if (!cell || !cell.secret) {
      return { success: false, reason: 'No secret at this location' };
    }
    
    cell.secret.discovered = true;
    
    const rewards = {
      gold: cell.secret.value,
      experience: cell.secret.value * 2,
      special: this.determineSecretReward(cell.secret.type)
    };
    
    this.resources.gold += rewards.gold;
    this.resources.experience += rewards.experience;
    
    return { success: true, secret: cell.secret, rewards: rewards };
  }

  determineSecretReward(secretType) {
    const rewards = {
      'treasure_chest': { type: 'random_crystal', quality: 'rare' },
      'ancient_relic': { type: 'knowledge', points: 100 },
      'power_shrine': { type: 'power_boost', amount: 25 },
      'hidden_tunnel': { type: 'level_skip', levels: 1 }
    };
    
    return rewards[secretType] || rewards.treasure_chest;
  }

  checkCompletion() {
    const totalCells = this.gridSize.rows * this.gridSize.cols;
    const discoveredPercentage = (this.discoveredCells.size / totalCells) * 100;
    const minedPercentage = (this.minedCells.size / totalCells) * 100;
    
    // Boss defeated check
    const bossDefeated = this.boss && this.boss.health <= 0;
    
    // Secret discovery check
    const secretsFound = this.secrets.filter(s => {
      const cell = this.getCellAt(s.x, s.y);
      return cell && cell.secret && cell.secret.discovered;
    }).length;
    
    this.completed = bossDefeated || (discoveredPercentage >= 80 && minedPercentage >= 60 && secretsFound >= this.secrets.length);
    this.explored = discoveredPercentage >= 100;
    
    return {
      completed: this.completed,
      explored: this.explored,
      discoveredPercentage: Math.floor(discoveredPercentage),
      minedPercentage: Math.floor(minedPercentage),
      secretsFound: secretsFound,
      totalSecrets: this.secrets.length,
      bossDefeated: bossDefeated
    };
  }

  complete() {
    const completionData = this.checkCompletion();
    
    if (completionData.completed) {
      const completionBonus = this.calculateCompletionBonus(completionData);
      this.resources.gold += completionBonus.gold;
      this.resources.experience += completionBonus.experience;
      
      return {
        success: true,
        data: completionData,
        bonus: completionBonus
      };
    }
    
    return { success: false, reason: 'Cavern not yet completed' };
  }

  calculateCompletionBonus(completionData) {
    let goldBonus = this.level * 100;
    let expBonus = this.level * 200;
    
    // Exploration bonus
    goldBonus += completionData.discoveredPercentage * 5;
    expBonus += completionData.discoveredPercentage * 10;
    
    // Mining bonus
    goldBonus += completionData.minedPercentage * 3;
    expBonus += completionData.minedPercentage * 8;
    
    // Secret bonus
    if (completionData.secretsFound >= completionData.totalSecrets) {
      goldBonus += 500;
      expBonus += 1000;
    }
    
    // Boss bonus
    if (completionData.bossDefeated) {
      goldBonus += this.boss.rewards.gold;
      expBonus += this.boss.rewards.experience;
    }
    
    return { gold: Math.floor(goldBonus), experience: Math.floor(expBonus) };
  }

  getStatistics() {
    const totalCells = this.gridSize.rows * this.gridSize.cols;
    
    return {
      level: this.level,
      depth: this.depth,
      difficulty: this.difficulty,
      totalCells: totalCells,
      discoveredCells: this.discoveredCells.size,
      minedCells: this.minedCells.size,
      crystals: this.crystals.length,
      secrets: this.secrets.length,
      dangerLevel: this.dangerLevel,
      boss: this.boss,
      completed: this.completed,
      explored: this.explored,
      resources: { ...this.resources }
    };
  }
}
```

### ComboSystem Class
```javascript
class ComboSystem {
  constructor() {
    this.knownCombos = [];
    this.discoveredCombos = [];
    this.comboHistory = [];
    this.specialCombos = [];
    this.generateBaseCombos();
    this.generateSpecialCombos();
  }

  generateBaseCombos() {
    const baseCombos = [
      {
        id: 'fire+earth',
        components: ['fire', 'earth'],
        result: 'void',
        powerMultiplier: 1.5,
        effect: 'annihilate',
        rarity: 'rare'
      },
      {
        id: 'fire+light',
        components: ['fire', 'light'],
        result: 'cosmic',
        powerMultiplier: 1.8,
        effect: 'transform',
        rarity: 'epic'
      },
      {
        id: 'fire+water',
        components: ['fire', 'water'],
        result: 'steam',
        powerMultiplier: 1.2,
        effect: 'blind',
        rarity: 'uncommon'
      },
      {
        id: 'water+air',
        components: ['water', 'air'],
        result: 'light',
        powerMultiplier: 1.6,
        effect: 'illuminate',
        rarity: 'rare'
      },
      {
        id: 'water+earth',
        components: ['water', 'earth'],
        result: 'shadow',
        powerMultiplier: 1.4,
        effect: 'conceal',
        rarity: 'uncommon'
      },
      {
        id: 'air+light',
        components: ['air', 'light'],
        result: 'cosmic',
        powerMultiplier: 1.7,
        effect: 'fly',
        rarity: 'epic'
      },
      {
        id: 'air+earth',
        components: ['air', 'earth'],
        result: 'lightning',
        powerMultiplier: 1.5,
        effect: 'shock',
        rarity: 'rare'
      },
      {
        id: 'light+shadow',
        components: ['light', 'shadow'],
        result: 'twilight',
        powerMultiplier: 1.9,
        effect: 'balance',
        rarity: 'epic'
      },
      {
        id: 'void+cosmic',
        components: ['void', 'cosmic'],
        result: 'creation',
        powerMultiplier: 2.5,
        effect: 'create',
        rarity: 'legendary'
      }
    ];
    
    this.knownCombos = baseCombos;
  }

  generateSpecialCombos() {
    const specialCombos = [
      {
        id: 'legendary_triple',
        name: 'Triple Legendary',
        description: 'Combine three legendary crystals',
        components: [{ quality: 'legendary', count: 3 }],
        result: { type: 'cosmic', quality: 'legendary' },
        powerMultiplier: 3,
        effect: 'ascend',
        rarity: 'legendary'
      },
      {
        id: 'elemental_balance',
        name: 'Elemental Balance',
        description: 'Combine one of each basic element',
        components: [{ types: ['fire', 'water', 'earth', 'air'] }],
        result: { type: 'void', quality: 'rare' },
        powerMultiplier: 2,
        effect: 'harmonize',
        rarity: 'epic'
      },
      {
        id: 'light_shadow_merge',
        name: 'Light Shadow Merge',
        description: 'Combine legendary light and shadow',
        components: [
          { type: 'light', quality: 'legendary' },
          { type: 'shadow', quality: 'legendary' }
        ],
        result: { type: 'cosmic', quality: 'legendary' },
        powerMultiplier: 2.2,
        effect: 'transcend',
        rarity: 'legendary'
      }
    ];
    
    this.specialCombos = specialCombos;
  }

  canCombine(crystals) {
    if (crystals.length < 2) {
      return { success: false, reason: 'Need at least 2 crystals' };
    }
    
    // Check basic combos
    if (crystals.length === 2) {
      const types = crystals.map(c => c.type).sort().join('+');
      const combo = this.knownCombos.find(c => c.id === types);
      
      if (combo) {
        return { success: true, combo: combo, crystals: crystals };
      }
    }
    
    // Check special combos
    for (const specialCombo of this.specialCombos) {
      if (this.checkSpecialComboRequirements(specialCombo, crystals)) {
        return { success: true, combo: specialCombo, crystals: crystals };
      }
    }
    
    // Default combination
    if (crystals.length === 2) {
      return { success: true, combo: null, crystals: crystals };
    }
    
    return { success: false, reason: 'No valid combination found' };
  }

  checkSpecialComboRequirements(specialCombo, crystals) {
    if (specialCombo.components.length > crystals.length) {
      return false;
    }
    
    for (const requirement of specialCombo.components) {
      let matchingCount = 0;
      
      for (const crystal of crystals) {
        let matches = true;
        
        if (requirement.types) {
          matches = requirement.types.includes(crystal.type);
        }
        
        if (requirement.type) {
          matches = matches && crystal.type === requirement.type;
        }
        
        if (requirement.quality) {
          matches = matches && crystal.quality === requirement.quality;
        }
        
        if (matches) {
          matchingCount++;
        }
      }
      
      if (requirement.count && matchingCount < requirement.count) {
        return false;
      }
    }
    
    return true;
  }

  combine(crystals) {
    const comboCheck = this.canCombine(crystals);
    
    if (!comboCheck.success) {
      return comboCheck;
    }
    
    const combo = comboCheck.combo;
    const result = this.createResult(crystals, combo);
    
    // Record combo history
    this.comboHistory.push({
      crystals: crystals.map(c => c.id),
      result: result.id,
      timestamp: Date.now(),
      combo: combo ? combo.id : 'custom'
    });
    
    // Check if combo was newly discovered
    if (combo && !this.discoveredCombos.find(c => c.id === combo.id)) {
      this.discoveredCombos.push(combo);
    }
    
    return {
      success: true,
      result: result,
      combo: combo,
      newDiscovery: combo && !this.discoveredCombos.includes(combo.id)
    };
  }

  createResult(crystals, combo) {
    let resultType, resultQuality, powerMultiplier, effect;
    
    if (combo) {
      resultType = combo.result.type || combo.components[0].type;
      resultQuality = combo.result.quality || this.determineResultQuality(crystals);
      powerMultiplier = combo.powerMultiplier;
      effect = combo.effect;
    } else {
      // Default combination
      const sortedCrystals = [...crystals].sort((a, b) => b.power - a.power);
      resultType = sortedCrystals[0].type;
      resultQuality = this.determineResultQuality(crystals);
      powerMultiplier = 1.2;
      effect = 'combine';
    }
    
    const result = new Crystal(resultType, resultQuality);
    
    // Calculate power
    const totalPower = crystals.reduce((sum, c) => sum + c.power, 0);
    result.power = Math.floor(totalPower * powerMultiplier);
    
    // Modify properties
    result.size = Math.floor(crystals.reduce((sum, c) => sum + c.size, 0) / crystals.length);
    result.clarity = Math.floor(crystals.reduce((sum, c) => sum + c.clarity, 0) / crystals.length);
    result.luminosity = Math.floor(crystals.reduce((sum, c) => sum + c.luminosity, 0) / crystals.length);
    result.magicalEnergy = Math.min(100, Math.floor(crystals.reduce((sum, c) => sum + c.magicalEnergy, 0) / crystals.length) + 10);
    
    // Add combination effects
    if (effect) {
      result.effects.push(effect);
    }
    
    return result;
  }

  determineResultQuality(crystals) {
    const qualityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
    
    let maxIndex = 0;
    for (const crystal of crystals) {
      const index = qualityOrder.indexOf(crystal.quality);
      if (index > maxIndex) {
        maxIndex = index;
      }
    }
    
    // Small chance to improve quality
    if (Math.random() < 0.2 && maxIndex < qualityOrder.length - 1) {
      return qualityOrder[maxIndex + 1];
    }
    
    return qualityOrder[maxIndex];
  }

  getCombosForCrystal(crystal) {
    const possibleCombos = [];
    
    this.knownCombos.forEach(combo => {
      if (combo.components.includes(crystal.type)) {
        possibleCombos.push(combo);
      }
    });
    
    this.specialCombos.forEach(combo => {
      if (this.canCrystalParticipateInSpecialCombo(combo, crystal)) {
        possibleCombos.push(combo);
      }
    });
    
    return possibleCombos;
  }

  canCrystalParticipateInSpecialCombo(combo, crystal) {
    for (const requirement of combo.components) {
      if (requirement.type && requirement.type === crystal.type) {
        return true;
      }
      if (requirement.quality && requirement.quality === crystal.quality) {
        return true;
      }
      if (requirement.types && requirement.types.includes(crystal.type)) {
        return true;
      }
    }
    return false;
  }

  suggestCombination(crystals) {
    const suggestions = [];
    
    // Check all possible 2-crystal combinations
    for (let i = 0; i < crystals.length; i++) {
      for (let j = i + 1; j < crystals.length; j++) {
        const comboCheck = this.canCombine([crystals[i], crystals[j]]);
        
        if (comboCheck.success) {
          const powerEstimate = Math.floor((crystals[i].power + crystals[j].power) * (comboCheck.combo ? comboCheck.combo.powerMultiplier : 1.2));
          
          suggestions.push({
            crystals: [crystals[i], crystals[j]],
            combo: comboCheck.combo,
            estimatedPower: powerEstimate,
            priority: this.calculateComboPriority(comboCheck.combo)
          });
        }
      }
    }
    
    // Check special combinations
    for (const specialCombo of this.specialCombos) {
      if (this.checkSpecialComboRequirements(specialCombo, crystals)) {
        const participatingCrystals = this.getParticipatingCrystals(specialCombo, crystals);
        const powerEstimate = Math.floor(participatingCrystals.reduce((sum, c) => sum + c.power, 0) * specialCombo.powerMultiplier);
        
        suggestions.push({
          crystals: participatingCrystals,
          combo: specialCombo,
          estimatedPower: powerEstimate,
          priority: this.calculateComboPriority(specialCombo)
        });
      }
    }
    
    // Sort by priority and power
    suggestions.sort((a, b) => {
      if (a.priority !== b.priority) {
        return b.priority - a.priority;
      }
      return b.estimatedPower - a.estimatedPower;
    });
    
    return suggestions.slice(0, 5); // Top 5 suggestions
  }

  calculateComboPriority(combo) {
    if (!combo) return 1;
    
    const priorityMap = {
      'legendary': 10,
      'epic': 8,
      'rare': 6,
      'uncommon': 4,
      'common': 2
    };
    
    return priorityMap[combo.rarity] || 1;
  }

  getParticipatingCrystals(combo, crystals) {
    const participating = [];
    const usedIndices = new Set();
    
    for (const requirement of combo.components) {
      for (let i = 0; i < crystals.length; i++) {
        if (usedIndices.has(i)) continue;
        
        const crystal = crystals[i];
        let matches = true;
        
        if (requirement.types) {
          matches = requirement.types.includes(crystal.type);
        }
        if (requirement.type) {
          matches = matches && crystal.type === requirement.type;
        }
        if (requirement.quality) {
          matches = matches && crystal.quality === requirement.quality;
        }
        
        if (matches) {
          participating.push(crystal);
          usedIndices.add(i);
          break;
        }
      }
    }
    
    return participating;
  }

  getStatistics() {
    return {
      totalCombos: this.knownCombos.length + this.specialCombos.length,
      discoveredCombos: this.discoveredCombos.length,
      totalAttempts: this.comboHistory.length,
      successfulCombos: this.comboHistory.filter(h => h.combo !== 'custom').length,
      mostUsedCombo: this.getMostUsedCombo()
    };
  }

  getMostUsedCombo() {
    const comboCounts = {};
    
    this.comboHistory.forEach(history => {
      const comboId = history.combo;
      comboCounts[comboId] = (comboCounts[comboId] || 0) + 1;
    });
    
    const mostUsed = Object.entries(comboCounts).sort((a, b) => b[1] - a[1])[0];
    
    if (mostUsed) {
      return { id: mostUsed[0], count: mostUsed[1] };
    }
    
    return null;
  }
}
```

## HTML Structure (index.html)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Crystal Caverns</title>
  <link rel="stylesheet" href="css/main.css">
  <link rel="stylesheet" href="css/crystals.css">
  <link rel="stylesheet" href="css/cavern.css">
  <link rel="stylesheet" href="css/combos.css">
</head>
<body>
  <div id="game-container">
    <div id="header">
      <div class="stats-bar">
        <div class="stat">
          <span class="icon">⛏️</span>
          <span id="level">1</span>
        </div>
        <div class="stat">
          <span class="icon">⭐</span>
          <span id="experience">0/100</span>
        </div>
        <div class="stat">
          <span class="icon">💰</span>
          <span id="gold">100</span>
        </div>
        <div class="stat">
          <span class="icon">🔮</span>
          <span id="crystals">0</span>
        </div>
      </div>
      <div class="depth-display">
        <span class="icon">📏</span>
        <span id="depth">0m</span>
        <span>Depth</span>
      </div>
    </div>

    <div id="main-tabs">
      <button class="tab-btn active" data-tab="cavern">🔮 Cavern</button>
      <button class="tab-btn" data-tab="crystals">💎 Crystals</button>
      <button class="tab-btn" data-tab="combos">✨ Combos</button>
      <button class="tab-btn" data-tab="powers">⚡ Powers</button>
    </div>

    <div id="main-content">
      <div id="cavern-tab" class="tab-content active">
        <div id="cavern-map">
          <!-- Cavern grid generated by JavaScript -->
        </div>
      </div>

      <div id="crystals-tab" class="tab-content">
        <div id="crystal-inventory">
          <!-- Crystals generated by JavaScript -->
        </div>
      </div>

      <div id="combos-tab" class="tab-content">
        <div id="combo-workspace">
          <div id="combo-slots"></div>
          <div id="combo-suggestions"></div>
          <div id="combo-results"></div>
        </div>
      </div>

      <div id="powers-tab" class="tab-content">
        <div id="powers-list">
          <!-- Powers generated by JavaScript -->
        </div>
      </div>
    </div>

    <div id="action-buttons">
      <button id="next-level-btn">⏭️ Next Level</button>
      <button id="shop-btn">🏪 Shop</button>
      <button id="achievements-btn">🏆 Achievements</button>
      <button id="settings-btn">⚙️ Settings</button>
    </div>
  </div>

  <!-- Modal Templates -->
  <div id="crystal-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>💎 Crystal Details</h2>
      <div id="crystal-details"></div>
      <div id="crystal-actions"></div>
    </div>
  </div>

  <div id="shop-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏪 Mining Shop</h2>
      <div id="shop-items"></div>
    </div>
  </div>

  <script src="js/crystals.js"></script>
  <script src="js/cavern.js"></script>
  <script src="js/mining.js"></script>
  <script src="js/combos.js"></script>
  <script src="js/powers.js"></script>
  <script src="js/storage.js"></script>
  <script src="js/game.js"></script>
  <script src="js/ui.js"></script>
</body>
</html>
```

## CSS Styling Requirements (main.css)

```css
/* Core Layout */
body {
  font-family: 'Arial', sans-serif;
  margin: 0;
  padding: 0;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 30%, #0f3460 60%, #1a1a2e 100%);
  min-height: 100vh;
  color: #e0e0e0;
}

#game-container {
  max-width: 950px;
  margin: 20px auto;
  padding: 20px;
  background: rgba(0, 0, 0, 0.7);
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 191, 255, 0.3);
  border: 2px solid rgba(0, 191, 255, 0.4);
}

/* Stats Bars */
.stats-bar, .depth-display {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.stat, .depth-display {
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(0, 50, 100, 0.8);
  padding: 10px 15px;
  border-radius: 10px;
  border: 1px solid rgba(0, 191, 255, 0.3);
}

/* Tabs */
#main-tabs {
  display: flex;
  gap: 5px;
  margin: 20px 0;
  border-bottom: 2px solid rgba(0, 191, 255, 0.5);
}

.tab-btn {
  flex: 1;
  padding: 12px 15px;
  border: none;
  border-radius: 10px 10px 0 0;
  background: rgba(0, 100, 150, 0.5);
  color: #e0e0e0;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
}

.tab-btn:hover {
  background: rgba(0, 150, 200, 0.6);
}

.tab-btn.active {
  background: rgba(0, 200, 250, 0.5);
  border-bottom: 3px solid #00e5ff;
}

/* Tab Content */
.tab-content {
  display: none;
  padding: 20px;
  background: rgba(0, 20, 40, 0.9);
  border-radius: 0 0 10px 10px;
  min-height: 400px;
}

.tab-content.active {
  display: block;
}

/* Cavern Map */
#cavern-map {
  display: grid;
  gap: 2px;
  margin: 20px 0;
  background: rgba(0, 10, 20, 0.9);
  padding: 10px;
  border-radius: 10px;
  border: 2px solid rgba(0, 191, 255, 0.3);
}

.cavern-cell {
  aspect-ratio: 1;
  background: #2c2c54;
  border-radius: 3px;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.cavern-cell:hover {
  transform: scale(1.05);
  box-shadow: 0 0 15px rgba(0, 191, 255, 0.5);
  background: #3a3a6e;
}

.cavern-cell.discovered {
  background: #4a4a8a;
}

.cavern-cell.mined {
  background: #6a6aaa;
}

.cavern-cell.crystal {
  background: #2a2a5a;
  animation: glow 2s infinite;
}

@keyframes glow {
  0%, 100% { box-shadow: 0 0 5px rgba(0, 191, 255, 0.3); }
  50% { box-shadow: 0 0 15px rgba(0, 191, 255, 0.8); }
}

/* Crystal Cards */
.crystal-card {
  background: rgba(20, 30, 50, 0.9);
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 15px;
  border: 2px solid rgba(0, 191, 255, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
}

.crystal-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 191, 255, 0.5);
}

.crystal-card.legendary {
  border-color: #ffd700;
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.4);
}

.crystal-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 10px;
}

.crystal-name {
  font-size: 1.3rem;
  color: #00bcd4;
  font-weight: bold;
}

.crystal-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-top: 10px;
}

.crystal-stat {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
}

/* Combo Workspace */
.combo-slots {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-bottom: 20px;
}

.combo-slot {
  width: 80px;
  height: 80px;
  background: rgba(0, 30, 60, 0.8);
  border: 2px dashed rgba(0, 191, 255, 0.5);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.combo-slot:hover {
  border-color: #00e5ff;
  background: rgba(0, 50, 100, 0.8);
}

.combo-slot.occupied {
  border-style: solid;
  border-color: #00bcd4;
}

.combo-btn {
  width: 100px;
  height: 80px;
  background: linear-gradient(135deg, #00bcd4, #0097a7);
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.combo-btn:hover {
  background: linear-gradient(135deg, #00e5ff, #00bcd4);
  transform: scale(1.05);
}

/* Action Buttons */
#action-buttons {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
  margin-top: 20px;
}

.action-btn {
  padding: 15px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #4a148c, #7b1fa2);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
  font-weight: bold;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.4);
}

/* Modal Styles */
.modal {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  z-index: 1000;
}

.modal.hidden {
  display: none;
}

.modal-content {
  background: rgba(10, 20, 40, 0.95);
  max-width: 700px;
  margin: 50px auto;
  padding: 30px;
  border-radius: 15px;
  position: relative;
  border: 3px solid rgba(0, 191, 255, 0.4);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8);
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 20px;
  font-size: 32px;
  cursor: pointer;
  color: #00bcd4;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #00e5ff;
}

/* Responsive Design */
@media (max-width: 600px) {
  #game-container {
    margin: 10px;
    padding: 10px;
  }
  
  .stat, .depth-display {
    padding: 8px 12px;
    font-size: 0.9rem;
  }
  
  .tab-btn {
    font-size: 0.9rem;
    padding: 10px;
  }
  
  .cavern-cell {
    font-size: 1rem;
  }
  
  .combo-slots {
    flex-wrap: wrap;
  }
}
```

## Implementation Priority

### Phase 1: Core Crystal System (Week 1-2)
- Create Crystal class with properties
- Implement crystal generation
- Add quality and rarity system
- Create crystal effects
- Implement crystal usage

### Phase 2: Cavern System (Week 2-3)
- Create Cavern class
- Implement cavern generation
- Add mining mechanics
- Create danger system
- Implement secret discovery

### Phase 3: Combo System (Week 3-4)
- Create ComboSystem class
- Implement combination logic
- Add combo discovery
- Create combo suggestions
- Implement special combos

### Phase 4: Powers & Progression (Week 4-5)
- Create power system
- Implement power upgrades
- Add progression system
- Create achievement system
- Implement boss battles

### Phase 5: Polish & Backend (Week 5-6)
- Add crystal animations
- Implement PHP backend
- Create combo sharing
- Add achievement system
- Performance optimization

## Testing Requirements

1. **Unit Tests:**
   - Crystal property calculations
   - Combo logic and validation
   - Cavern generation
   - Mining mechanics

2. **Integration Tests:**
   - Complete gameplay loop
   - Combo discovery workflow
   - Mining and combination
   - Save/load functionality

3. **User Testing:**
   - Mining satisfying
   - Combo system intuitive
   - Progression rewarding
   - Mobile touch controls responsive

## Performance Considerations

- Efficient cavern rendering with virtual scrolling
- Optimized combo calculations
- Lazy loading of crystal models
- Debounced save operations
- Smooth animations without blocking UI

## Accessibility Features

- High contrast mode for dark theme
- Large touch targets (min 44px)
- Keyboard navigation support
- Screen reader compatibility
- Color-blind friendly crystal types

## Launch Checklist

- [ ] All crystal mechanics implemented
- [ ] Cavern system fully functional
- [ ] Combo system working
- [ ] Powers complete
- [ ] Save/load system operational
- [ ] Mobile responsive design
- [ ] Tutorial system implemented
- [ ] No critical bugs
- [ ] Performance optimized
- [ ] Accessibility tested
- [ ] Backend (if used) deployed