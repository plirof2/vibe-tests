# Ocean Depths - Underwater Exploration & Sea Creature Collection
## Technical Specification for Game Generation

## Game Overview
A turn-based grid-based ocean exploration game where players dive deep into the ocean, discover and collect sea creatures, and build a research station while managing resources and avoiding dangers.

## Technical Stack
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend (Optional):** PHP for server-side saves, creature sharing, leaderboards
- **Storage:** LocalStorage (client) + MySQL (server for creature sharing)
- **Graphics:** CSS3 animations, SVG icons, underwater effects

## File Structure
```
ocean-depths/
├── index.html              # Main game interface
├── css/
│   ├── main.css           # Main styling
│   ├── ocean.css          # Underwater effects
│   ├── creatures.css      # Creature styling
│   └── station.css       # Research station styling
├── js/
│   ├── game.js            # Core game logic
│   ├── ocean.js           # Ocean generation and management
│   ├── creatures.js       # Creature system
│   ├── submarine.js       # Submarine control
│   ├── station.js         # Research station management
│   ├── research.js        # Research system
│   ├── ui.js              # UI rendering
│   └── storage.js         # Save/load functionality
└── php/                   # Optional server-side
    ├── save_game.php      # Game save endpoint
    ├── load_game.php      # Game load endpoint
    ├── creature_share.php # Creature sharing
    └── config.php         # Database configuration
```

## Core Game Classes (JavaScript)

### SeaCreature Class
```javascript
class SeaCreature {
  constructor(type, depth, rarity = 'common') {
    this.id = Date.now() + Math.random();
    this.type = type;
    this.depth = depth;
    this.rarity = rarity;
    this.health = this.generateHealth();
    this.maxHealth = this.health;
    this.energy = 100;
    this.maxEnergy = 100;
    this.mood = 50; // 0-100
    this.hunger = 0; // 0-100
    this.discovered = false;
    this.collected = false;
    this.inResearch = false;
    this.researchProgress = 0;
    this.size = Math.floor(Math.random() * 3) + 1; // 1-3
    this.age = Math.floor(Math.random() * 50); // years
    this.speed = Math.floor(Math.random() * 10) + 5; // 5-15
    this.specialTraits = this.generateTraits();
    this.abilities = this.generateAbilities();
    this.discoveredAt = null;
    this.collectedAt = null;
    this.location = null;
  }

  generateHealth() {
    const baseHealth = 50;
    const sizeBonus = this.size * 20;
    const rarityBonus = {
      'common': 0,
      'uncommon': 20,
      'rare': 50,
      'epic': 100,
      'legendary': 200
    };
    
    return baseHealth + sizeBonus + (rarityBonus[this.rarity] || 0);
  }

  generateTraits() {
    const traits = [];
    const possibleTraits = [
      'bioluminescent', 'camouflaged', 'aggressive', 'peaceful',
      'social', 'solitary', 'fast', 'slow', 'intelligent', 'primal'
    ];
    
    const numTraits = Math.floor(Math.random() * 2) + 1; // 1-2 traits
    for (let i = 0; i < numTraits; i++) {
      const trait = possibleTraits[Math.floor(Math.random() * possibleTraits.length)];
      if (!traits.includes(trait)) {
        traits.push(trait);
      }
    }
    
    return traits;
  }

  generateAbilities() {
    const abilities = [];
    const possibleAbilities = {
      'bioluminescent': ['light_beam', 'hypnotic_glow'],
      'camouflaged': ['invisibility', 'ambush'],
      'aggressive': ['bite', 'charge', 'frenzy'],
      'peaceful': ['heal', 'shield', 'soothe'],
      'social': ['call_allies', 'group_defense'],
      'solitary': ['lone_wolf', 'stealth'],
      'fast': ['speed_boost', 'dash', 'dodge'],
      'slow': ['hard_shell', 'regenerate'],
      'intelligent': ['strategy', 'learn', 'communicate'],
      'primal': ['roar', 'intimidate', 'rage']
    };
    
    this.specialTraits.forEach(trait => {
      const traitAbilities = possibleAbilities[trait] || [];
      if (traitAbilities.length > 0) {
        const ability = traitAbilities[Math.floor(Math.random() * traitAbilities.length)];
        if (!abilities.includes(ability)) {
          abilities.push(ability);
        }
      }
    });
    
    return abilities;
  }

  canBeCollected() {
    return !this.collected && 
           !this.inResearch && 
           this.health > 0 &&
           this.energy > 20 &&
           this.hunger < 70;
  }

  collect() {
    if (this.canBeCollected()) {
      this.collected = true;
      this.collectedAt = Date.now();
      return true;
    }
    return false;
  }

  canBeResearched() {
    return this.collected && !this.inResearch;
  }

  startResearch() {
    if (this.canBeResearched()) {
      this.inResearch = true;
      this.researchProgress = 0;
      return true;
    }
    return false;
  }

  advanceResearch(amount) {
    if (this.inResearch) {
      this.researchProgress += amount;
      
      if (this.researchProgress >= 100) {
        this.inResearch = false;
        this.discovered = true;
        this.discoveredAt = Date.now();
        return { completed: true, newDiscoveries: this.generateDiscoveries() };
      }
      
      return { completed: false, progress: this.researchProgress };
    }
    return { success: false };
  }

  generateDiscoveries() {
    const discoveries = [];
    const possibleDiscoveries = [
      'diet', 'habitat', 'behavior', 'reproduction', 
      'communication', 'predators', 'prey', 'migration'
    ];
    
    const numDiscoveries = Math.floor(Math.random() * 3) + 2; // 2-4 discoveries
    for (let i = 0; i < numDiscoveries; i++) {
      const discovery = possibleDiscoveries[Math.floor(Math.random() * possibleDiscoveries.length)];
      if (!discoveries.includes(discovery)) {
        discoveries.push(discovery);
      }
    }
    
    return discoveries;
  }

  care(careType) {
    switch(careType) {
      case 'feed':
        this.hunger = Math.max(0, this.hunger - 30);
        this.mood = Math.min(100, this.mood + 10);
        break;
      case 'play':
        this.mood = Math.min(100, this.mood + 20);
        this.energy -= 15;
        break;
      case 'rest':
        this.energy = Math.min(this.maxEnergy, this.energy + 30);
        break;
      case 'heal':
        this.health = Math.min(this.maxHealth, this.health + 25);
        break;
    }
    
    return this.getStatus();
  }

  getStatus() {
    return {
      health: this.health,
      energy: this.energy,
      mood: this.mood,
      hunger: this.hunger,
      collected: this.collected,
      inResearch: this.inResearch,
      researchProgress: this.researchProgress
    };
  }

  getDisplayInfo() {
    return {
      id: this.id,
      type: this.type,
      depth: this.depth,
      rarity: this.rarity,
      size: this.size,
      age: this.age,
      speed: this.speed,
      traits: this.specialTraits,
      abilities: this.abilities,
      health: `${this.health}/${this.maxHealth}`,
      energy: `${this.energy}/${this.maxEnergy}`,
      mood: this.mood,
      hunger: this.hunger,
      discovered: this.discovered,
      collected: this.collected,
      inResearch: this.inResearch,
      researchProgress: this.researchProgress
    };
  }
}
```

### Ocean Class
```javascript
class Ocean {
  constructor(gridSize) {
    this.id = Date.now();
    this.gridSize = gridSize;
    this.cells = [];
    this.depthLayers = this.generateDepthLayers();
    this.creatures = [];
    this.discoveredSectors = new Set();
    this.dangerousSectors = new Set();
    this.treasureLocations = [];
    this.currentDepth = 0;
    this.maxDepth = 1000; // meters
    this.visibility = 10; // sectors
    this.storms = [];
    this.events = [];
    this.initializeGrid();
    this.populateCreatures();
    this.placeTreasures();
    this.generateEvents();
  }

  generateDepthLayers() {
    return [
      { depth: 0, name: 'Surface', visibility: 'high', pressure: 'normal' },
      { depth: 200, name: 'Sunlight Zone', visibility: 'high', pressure: 'low' },
      { depth: 1000, name: 'Twilight Zone', visibility: 'medium', pressure: 'medium' },
      { depth: 4000, name: 'Midnight Zone', visibility: 'low', pressure: 'high' },
      { depth: 6000, name: 'Abyssal Zone', visibility: 'very_low', pressure: 'extreme' },
      { depth: 10000, name: 'Hadal Zone', visibility: 'none', pressure: 'lethal' }
    ];
  }

  initializeGrid() {
    this.cells = [];
    
    for (let y = 0; y < this.gridSize.rows; y++) {
      for (let x = 0; x < this.gridSize.cols; x++) {
        const depth = this.calculateCellDepth(x, y);
        const depthLayer = this.getDepthLayer(depth);
        
        this.cells.push({
          x: x,
          y: y,
          depth: depth,
          layer: depthLayer,
          terrain: this.generateTerrain(depthLayer),
          visibility: this.calculateVisibility(depthLayer),
          danger: this.calculateDanger(depthLayer),
          resources: this.generateResources(depthLayer),
          discovered: false,
          creatures: [],
          treasures: []
        });
      }
    }
  }

  calculateCellDepth(x, y) {
    const centerDepth = this.gridSize.rows * 50; // meters per row
    const depthVariation = Math.sin(x / 5) * 100 + Math.cos(y / 5) * 50;
    return Math.floor(centerDepth + depthVariation);
  }

  getDepthLayer(depth) {
    for (let i = this.depthLayers.length - 1; i >= 0; i--) {
      if (depth >= this.depthLayers[i].depth) {
        return this.depthLayers[i];
      }
    }
    return this.depthLayers[0];
  }

  generateTerrain(layer) {
    const terrains = {
      'Surface': ['sand', 'coral_reef', 'open_water'],
      'Sunlight Zone': ['sand', 'coral_reef', 'seagrass', 'rocky'],
      'Twilight Zone': ['sand', 'rocky', 'abyssal_plain'],
      'Midnight Zone': ['abyssal_plain', 'hydrothermal_vents', 'rocky'],
      'Abyssal Zone': ['abyssal_plain', 'hydrothermal_vents', 'cold_seeps'],
      'Hadal Zone': ['trench', 'deep_vents']
    };
    
    const layerTerrains = terrains[layer.name] || ['sand'];
    return layerTerrains[Math.floor(Math.random() * layerTerrains.length)];
  }

  calculateVisibility(layer) {
    const visibilityMap = {
      'high': 100,
      'medium': 60,
      'low': 30,
      'very_low': 15,
      'none': 5
    };
    return visibilityMap[layer.visibility] || 50;
  }

  calculateDanger(layer) {
    const dangerMap = {
      'normal': 5,
      'low': 15,
      'medium': 30,
      'high': 50,
      'extreme': 80
    };
    return dangerMap[layer.pressure] || 10;
  }

  generateResources(layer) {
    const resources = {
      'Surface': { food: 50, light: 100, oxygen: 100 },
      'Sunlight Zone': { food: 40, light: 80, oxygen: 90 },
      'Twilight Zone': { food: 30, light: 40, oxygen: 70 },
      'Midnight Zone': { food: 20, light: 10, oxygen: 50 },
      'Abyssal Zone': { food: 10, light: 0, oxygen: 30 },
      'Hadal Zone': { food: 5, light: 0, oxygen: 10 }
    };
    
    return { ...resources[layer.name] };
  }

  populateCreatures() {
    this.cells.forEach(cell => {
      const numCreatures = Math.floor(Math.random() * 3) + 1;
      
      for (let i = 0; i < numCreatures; i++) {
        const creature = this.generateCreature(cell);
        if (creature) {
          this.creatures.push(creature);
          cell.creatures.push(creature);
        }
      }
    });
  }

  generateCreature(cell) {
    const creatureTypes = this.getCreatureTypesForLayer(cell.layer);
    if (creatureTypes.length === 0) return null;
    
    const type = creatureTypes[Math.floor(Math.random() * creatureTypes.length)];
    const rarity = this.calculateCreatureRarity(cell);
    
    const creature = new SeaCreature(type, cell.depth, rarity);
    creature.location = { x: cell.x, y: cell.y };
    
    return creature;
  }

  getCreatureTypesForLayer(layer) {
    const types = {
      'Surface': ['tropical_fish', 'sea_turtle', 'dolphin', 'whale_shark'],
      'Sunlight Zone': ['tropical_fish', 'sea_turtle', 'dolphin', 'shark', 'manta_ray'],
      'Twilight Zone': ['giant_squid', 'anglerfish', 'vampire_squid', 'cookiecutter_shark'],
      'Midnight Zone': ['blobfish', 'giant_isopod', 'sea_cucumber', 'deep_sea_jellyfish'],
      'Abyssal Zone': ['dumbo_octopus', 'giant_tube_worm', 'deep_sea_crab', 'abyssal_fish'],
      'Hadal Zone': ['hadal_snailfish', 'deep_sea_urchin', 'extremophile_bacteria', 'alien_fish']
    };
    
    return types[layer.name] || [];
  }

  calculateCreatureRarity(cell) {
    let baseRarity = Math.random();
    
    // Deeper creatures are rarer
    if (cell.depth > 500) baseRarity -= 0.2;
    if (cell.depth > 2000) baseRarity -= 0.2;
    if (cell.depth > 5000) baseRarity -= 0.2;
    
    const rarityThresholds = [
      { name: 'common', threshold: 0.7 },
      { name: 'uncommon', threshold: 0.85 },
      { name: 'rare', threshold: 0.95 },
      { name: 'epic', threshold: 0.98 },
      { name: 'legendary', threshold: 1.0 }
    ];
    
    for (const level of rarityThresholds) {
      if (baseRarity < level.threshold) {
        return level.name;
      }
    }
    
    return 'common';
  }

  placeTreasures() {
    const numTreasures = Math.floor(this.cells.length * 0.05); // 5% of cells
    
    for (let i = 0; i < numTreasures; i++) {
      const cellIndex = Math.floor(Math.random() * this.cells.length);
      const cell = this.cells[cellIndex];
      
      if (!cell.treasures.length) {
        const treasure = this.generateTreasure(cell);
        cell.treasures.push(treasure);
        this.treasureLocations.push({ x: cell.x, y: cell.y });
      }
    }
  }

  generateTreasure(cell) {
    const treasureTypes = {
      'Surface': ['shell', 'pearl', 'coral'],
      'Sunlight Zone': ['sunken_coin', 'ancient_artifact', 'shipwreck_debris'],
      'Twilight Zone': ['bioluminescent_pearl', 'deep_sea_crystal', 'unknown_relic'],
      'Midnight Zone': ['abyssal_gem', 'extremophile_sample', 'dark_energy'],
      'Abyssal Zone': ['void_crystal', 'primordial_life', 'deep_core_sample'],
      'Hadal Zone': ['tesserae', 'ancient_remnant', 'ultimate_treasure']
    };
    
    const types = treasureTypes[cell.layer.name] || ['shell'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    return {
      id: Date.now() + Math.random(),
      type: type,
      value: this.calculateTreasureValue(cell, type),
      rarity: this.calculateTreasureRarity(cell),
      description: this.generateTreasureDescription(type)
    };
  }

  calculateTreasureValue(cell, type) {
    let baseValue = 10;
    baseValue += cell.depth / 100;
    baseValue *= cell.layer.depth / 500;
    
    const typeMultipliers = {
      'shell': 1,
      'pearl': 2,
      'coral': 1.5,
      'sunken_coin': 3,
      'ancient_artifact': 5,
      'shipwreck_debris': 2,
      'bioluminescent_pearl': 4,
      'deep_sea_crystal': 6,
      'unknown_relic': 8,
      'abyssal_gem': 10,
      'extremophile_sample': 7,
      'dark_energy': 15,
      'void_crystal': 20,
      'primordial_life': 25,
      'deep_core_sample': 18,
      'tesserae': 30,
      'ancient_remnant': 40,
      'ultimate_treasure': 50
    };
    
    return Math.floor(baseValue * (typeMultipliers[type] || 1));
  }

  calculateTreasureRarity(cell) {
    const rarityRoll = Math.random();
    
    if (rarityRoll < 0.6) return 'common';
    if (rarityRoll < 0.85) return 'uncommon';
    if (rarityRoll < 0.95) return 'rare';
    if (rarityRoll < 0.98) return 'epic';
    return 'legendary';
  }

  generateTreasureDescription(type) {
    const descriptions = {
      'shell': 'A beautiful sea shell',
      'pearl': 'A lustrous pearl',
      'coral': 'A piece of colorful coral',
      'sunken_coin': 'An ancient coin from a lost civilization',
      'ancient_artifact': 'A mysterious artifact from the deep',
      'shipwreck_debris': 'Debris from an old shipwreck',
      'bioluminescent_pearl': 'A pearl that glows in the dark',
      'deep_sea_crystal': 'A crystal formed under extreme pressure',
      'unknown_relic': 'A relic of unknown origin',
      'abyssal_gem': 'A gem from the deepest parts',
      'extremophile_sample': 'A sample of extremophile life',
      'dark_energy': 'Pure dark energy',
      'void_crystal': 'A crystal from the void',
      'primordial_life': 'Primordial life form',
      'deep_core_sample': 'Sample from the planet\'s core',
      'tesserae': 'Ancient tesserae',
      'ancient_remnant': 'Remnant of ancient civilization',
      'ultimate_treasure': 'The ultimate treasure'
    };
    
    return descriptions[type] || 'A mysterious treasure';
  }

  generateEvents() {
    const possibleEvents = [
      { type: 'storm', description: 'Underwater storm approaching', effect: 'reduce_visibility' },
      { type: 'migration', description: 'Great migration of sea creatures', effect: 'increase_creatures' },
      { type: 'upwelling', description: 'Rich upwelling brings food', effect: 'increase_resources' },
      { type: 'predator_swarm', description: 'Predator swarm detected', effect: 'increase_danger' },
      { type: 'bioluminescence', description: 'Bioluminescence event', effect: 'increase_discovery' }
    ];
    
    for (let i = 0; i < 3; i++) {
      const event = possibleEvents[Math.floor(Math.random() * possibleEvents.length)];
      event.active = false;
      event.startTime = 0;
      event.duration = 300; // minutes
      this.events.push(event);
    }
  }

  exploreSectors(centerX, centerY, radius) {
    const newDiscoveries = [];
    
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = centerX + dx;
        const ny = centerY + dy;
        const key = `${nx},${ny}`;
        
        if (nx >= 0 && nx < this.gridSize.cols && 
            ny >= 0 && ny < this.gridSize.rows &&
            !this.discoveredSectors.has(key)) {
          
          this.discoveredSectors.add(key);
          const cell = this.getCellAt(nx, ny);
          cell.discovered = true;
          
          newDiscoveries.push(cell);
        }
      }
    }
    
    return newDiscoveries;
  }

  getCellAt(x, y) {
    return this.cells.find(cell => cell.x === x && cell.y === y);
  }

  getVisibleCreatures(playerX, playerY, visionRange) {
    return this.creatures.filter(creature => {
      const distance = Math.sqrt(
        Math.pow(creature.location.x - playerX, 2) +
        Math.pow(creature.location.y - playerY, 2)
      );
      return distance <= visionRange;
    });
  }

  getCreaturesAt(x, y) {
    return this.creatures.filter(c => c.location && c.location.x === x && c.location.y === y);
  }

  removeCreature(creatureId) {
    const index = this.creatures.findIndex(c => c.id === creatureId);
    if (index !== -1) {
      const creature = this.creatures[index];
      
      // Remove from cell
      if (creature.location) {
        const cell = this.getCellAt(creature.location.x, creature.location.y);
        if (cell) {
          const cellIndex = cell.creatures.indexOf(creature);
          if (cellIndex !== -1) {
            cell.creatures.splice(cellIndex, 1);
          }
        }
      }
      
      this.creatures.splice(index, 1);
      return true;
    }
    return false;
  }

  nextTurn() {
    // Generate random events
    if (Math.random() < 0.1) {
      this.triggerRandomEvent();
    }
    
    // Update creature positions
    this.updateCreaturePositions();
    
    // Regenerate resources in cells
    this.cells.forEach(cell => {
      if (cell.discovered) {
        cell.resources.food = Math.min(100, cell.resources.food + 5);
        cell.resources.light = Math.min(100, cell.resources.light + 3);
        cell.resources.oxygen = Math.min(100, cell.resources.oxygen + 4);
      }
    });
    
    return {
      eventTriggered: this.getActiveEvent() !== null,
      creaturesMoved: true,
      resourcesRegenerated: true
    };
  }

  triggerRandomEvent() {
    const inactiveEvents = this.events.filter(e => !e.active);
    
    if (inactiveEvents.length > 0) {
      const event = inactiveEvents[Math.floor(Math.random() * inactiveEvents.length)];
      event.active = true;
      event.startTime = Date.now();
      
      return event;
    }
    
    return null;
  }

  getActiveEvent() {
    return this.events.find(e => e.active) || null;
  }

  updateCreaturePositions() {
    this.creatures.forEach(creature => {
      if (!creature.collected && creature.location) {
        const moveChance = creature.traits.includes('fast') ? 0.3 : 0.1;
        
        if (Math.random() < moveChance) {
          const newX = creature.location.x + (Math.random() < 0.5 ? -1 : 1);
          const newY = creature.location.y + (Math.random() < 0.5 ? -1 : 1);
          
          // Check if new position is valid
          const newCell = this.getCellAt(newX, newY);
          if (newCell) {
            // Remove from old cell
            const oldCell = this.getCellAt(creature.location.x, creature.location.y);
            const oldIndex = oldCell.creatures.indexOf(creature);
            if (oldIndex !== -1) {
              oldCell.creatures.splice(oldIndex, 1);
            }
            
            // Add to new cell
            creature.location = { x: newX, y: newY };
            newCell.creatures.push(creature);
          }
        }
      }
    });
  }

  getStatistics() {
    return {
      totalCells: this.cells.length,
      discoveredCells: this.discoveredSectors.size,
      totalCreatures: this.creatures.length,
      discoveredCreatures: this.creatures.filter(c => c.discovered).length,
      collectedCreatures: this.creatures.filter(c => c.collected).length,
      currentDepth: this.currentDepth,
      maxDepth: this.maxDepth,
      activeEvent: this.getActiveEvent(),
      treasureLocations: this.treasureLocations.length
    };
  }
}
```

### Submarine Class
```javascript
class Submarine {
  constructor() {
    this.id = Date.now();
    this.x = Math.floor(Math.random() * 10); // Start position
    this.y = Math.floor(Math.random() * 10);
    this.level = 1;
    this.depth = 0;
    this.health = 100;
    this.maxHealth = 100;
    this.energy = 100;
    this.maxEnergy = 100;
    this.oxygen = 100;
    this.maxOxygen = 100;
    this.cargo = [];
    this.maxCargo = 20;
    this.speed = 10;
    this.visionRange = 5;
    this.scanningRange = 3;
    this.upgrades = [];
    this.modules = [];
    this.equipment = {
      nets: 1,
      traps: 2,
      baits: 5,
      medical_kits: 2
    };
    this.status = 'active'; // active, damaged, destroyed
  }

  move(dx, dy) {
    const newX = this.x + dx;
    const newY = this.y + dy;
    
    // Check if move is possible
    const energyCost = Math.abs(dx) + Math.abs(dy);
    
    if (this.energy >= energyCost && this.status === 'active') {
      this.x = newX;
      this.y = newY;
      this.energy -= energyCost;
      return { success: true, x: this.x, y: this.y };
    }
    
    return { success: false, reason: 'Not enough energy or submarine damaged' };
  }

  dive(amount) {
    if (this.status !== 'active') {
      return { success: false, reason: 'Submarine damaged' };
    }
    
    const depthCost = amount / 10;
    
    if (this.energy >= depthCost && this.oxygen >= 5) {
      this.depth += amount;
      this.energy -= depthCost;
      this.oxygen -= 5;
      return { success: true, newDepth: this.depth };
    }
    
    return { success: false, reason: 'Not enough energy or oxygen' };
  }

  surface() {
    this.depth = 0;
    this.oxygen = Math.min(this.maxOxygen, this.oxygen + 50);
    return { success: true, currentDepth: this.depth };
  }

  scan() {
    const scanCost = 20;
    
    if (this.energy >= scanCost && this.status === 'active') {
      this.energy -= scanCost;
      return { success: true, range: this.scanningRange };
    }
    
    return { success: false, reason: 'Not enough energy' };
  }

  catchCreature(creature) {
    if (this.status !== 'active') {
      return { success: false, reason: 'Submarine damaged' };
    }
    
    if (this.cargo.length >= this.maxCargo) {
      return { success: false, reason: 'Cargo full' };
    }
    
    if (this.equipment.nets > 0) {
      this.equipment.nets--;
      this.cargo.push(creature);
      return { success: true, creature: creature };
    }
    
    return { success: false, reason: 'No nets available' };
  }

  collectTreasure(treasure) {
    if (this.status !== 'active') {
      return { success: false, reason: 'Submarine damaged' };
    }
    
    if (this.cargo.length >= this.maxCargo) {
      return { success: false, reason: 'Cargo full' };
    }
    
    this.cargo.push(treasure);
    return { success: true, treasure: treasure };
  }

  unloadCargo() {
    const unloaded = [...this.cargo];
    this.cargo = [];
    return unloaded;
  }

  repair() {
    if (this.equipment.medical_kits > 0 && this.health < this.maxHealth) {
      this.equipment.medical_kits--;
      this.health = Math.min(this.maxHealth, this.health + 50);
      
      if (this.health === this.maxHealth) {
        this.status = 'active';
      }
      
      return { success: true, newHealth: this.health };
    }
    
    return { success: false, reason: 'No medical kits or submarine at full health' };
  }

  recharge(amount) {
    this.energy = Math.min(this.maxEnergy, this.energy + amount);
    return { success: true, newEnergy: this.energy };
  }

  refillOxygen(amount) {
    this.oxygen = Math.min(this.maxOxygen, this.oxygen + amount);
    return { success: true, newOxygen: this.oxygen };
  }

  addUpgrade(upgrade) {
    this.upgrades.push(upgrade);
    this.applyUpgrade(upgrade);
    return true;
  }

  applyUpgrade(upgrade) {
    switch(upgrade.type) {
      case 'better_engine':
        this.speed += 5;
        this.maxEnergy += 20;
        break;
      case 'better_sonar':
        this.scanningRange += 2;
        this.visionRange += 2;
        break;
      case 'stronger_hull':
        this.maxHealth += 50;
        this.health = this.maxHealth;
        break;
      case 'larger_cargo':
        this.maxCargo += 10;
        break;
      case 'advanced_life_support':
        this.maxOxygen += 30;
        this.oxygen = this.maxOxygen;
        break;
    }
  }

  addModule(module) {
    this.modules.push(module);
    return true;
  }

  nextTurn() {
    // Natural energy regeneration
    this.energy = Math.min(this.maxEnergy, this.energy + 5);
    
    // Oxygen consumption
    this.oxygen = Math.max(0, this.oxygen - 2);
    
    // Check for critical conditions
    if (this.oxygen <= 0) {
      this.health -= 10;
    }
    
    if (this.health <= 0) {
      this.status = 'destroyed';
    } else if (this.health < 30) {
      this.status = 'damaged';
    }
    
    return {
      energyRegenerated: 5,
      oxygenConsumed: 2,
      status: this.status
    };
  }

  getStatistics() {
    return {
      level: this.level,
      depth: this.depth,
      health: `${this.health}/${this.maxHealth}`,
      energy: `${this.energy}/${this.maxEnergy}`,
      oxygen: `${this.oxygen}/${this.maxOxygen}`,
      cargo: `${this.cargo.length}/${this.maxCargo}`,
      speed: this.speed,
      visionRange: this.visionRange,
      scanningRange: this.scanningRange,
      status: this.status,
      upgrades: this.upgrades.length,
      modules: this.modules.length
    };
  }
}
```

### ResearchStation Class
```javascript
class ResearchStation {
  constructor() {
    this.id = Date.now();
    this.level = 1;
    this.creatures = [];
    this.tanks = []; // Creature tanks
    this.laboratories = [];
    this.exhibits = [];
    this.staff = [];
    this.resources = {
      food: 100,
      oxygen: 100,
      electricity: 100,
      research: 0
    };
    this.discoveries = [];
    this.researchProgress = 0;
    this.visitors = 0;
    this.funding = 1000;
    this.reputation = 50; // 0-100
  }

  addCreature(creature) {
    if (this.hasTankSpace()) {
      this.creatures.push(creature);
      return true;
    }
    return false;
  }

  hasTankSpace() {
    const totalTankSpace = this.tanks.reduce((sum, tank) => sum + tank.capacity, 0);
    return this.creatures.length < totalTankSpace;
  }

  addTank(size = 'medium') {
    const tankSizes = {
      'small': { capacity: 5, cost: 200 },
      'medium': { capacity: 10, cost: 500 },
      'large': { capacity: 20, cost: 1000 }
    };
    
    const tankData = tankSizes[size] || tankSizes.medium;
    
    if (this.funding >= tankData.cost) {
      this.tanks.push({
        id: Date.now() + Math.random(),
        size: size,
        capacity: tankData.capacity,
        occupied: 0,
        condition: 100
      });
      
      this.funding -= tankData.cost;
      return true;
    }
    
    return false;
  }

  addLaboratory(type) {
    const labTypes = {
      'biology': { cost: 800, efficiency: 1 },
      'genetics': { cost: 1200, efficiency: 1.5 },
      'marine_archaeology': { cost: 1000, efficiency: 1.2 },
      'deep_sea_research': { cost: 1500, efficiency: 2 }
    };
    
    const labData = labTypes[type] || labTypes.biology;
    
    if (this.funding >= labData.cost) {
      this.laboratories.push({
        id: Date.now() + Math.random(),
        type: type,
        efficiency: labData.efficiency,
        active: true,
        currentResearch: null
      });
      
      this.funding -= labData.cost;
      return true;
    }
    
    return false;
  }

  addStaffMember(type) {
    const staffTypes = {
      'researcher': { cost: 200, efficiency: 1, specialization: 'research' },
      'veterinarian': { cost: 300, efficiency: 1, specialization: 'care' },
      'guide': { cost: 150, efficiency: 1, specialization: 'tours' },
      'technician': { cost: 250, efficiency: 1, specialization: 'maintenance' }
    };
    
    const staffData = staffTypes[type] || staffTypes.researcher;
    
    if (this.funding >= staffData.cost) {
      const staff = {
        id: Date.now() + Math.random(),
        type: type,
        specialization: staffData.specialization,
        efficiency: staffData.efficiency,
        energy: 100,
        skills: this.generateSkills(type),
        salary: staffData.cost / 10
      };
      
      this.staff.push(staff);
      this.funding -= staffData.cost;
      return staff;
    }
    
    return null;
  }

  generateSkills(type) {
    const skillSets = {
      'researcher': { research: 10, analysis: 8, writing: 6 },
      'veterinarian': { healing: 10, diagnosis: 8, care: 9 },
      'guide': { communication: 10, knowledge: 8, showmanship: 7 },
      'technician': { maintenance: 10, repair: 9, electronics: 8 }
    };
    
    return skillSets[type] || skillSets.researcher;
  }

  startResearch(creatureId) {
    const creature = this.creatures.find(c => c.id === creatureId);
    
    if (!creature || !creature.canBeResearched()) {
      return { success: false, reason: 'Creature not available for research' };
    }
    
    const availableLab = this.laboratories.find(lab => !lab.currentResearch);
    
    if (!availableLab) {
      return { success: false, reason: 'No available laboratory' };
    }
    
    creature.startResearch();
    availableLab.currentResearch = creature.id;
    
    return { success: true, creature: creature, laboratory: availableLab };
  }

  advanceResearch() {
    const researchResults = [];
    
    this.laboratories.forEach(lab => {
      if (lab.currentResearch) {
        const creature = this.creatures.find(c => c.id === lab.currentResearch);
        
        if (creature && creature.inResearch) {
          const researchAmount = lab.efficiency * 5;
          const result = creature.advanceResearch(researchAmount);
          
          if (result.completed) {
            researchResults.push(result);
            lab.currentResearch = null;
            this.discoveries.push(...result.newDiscoveries);
          }
        }
      }
    });
    
    return researchResults;
  }

  careForCreature(creatureId, careType) {
    const creature = this.creatures.find(c => c.id === creatureId);
    
    if (!creature || !creature.collected) {
      return { success: false, reason: 'Creature not available' };
    }
    
    // Find appropriate staff
    const appropriateStaff = this.staff.find(s => 
      s.energy > 20 && (
        (careType === 'feed' && s.specialization === 'care') ||
        (careType === 'research' && s.specialization === 'research') ||
        s.energy > 50
      )
    );
    
    if (!appropriateStaff) {
      return { success: false, reason: 'No available staff' };
    }
    
    appropriateStaff.energy -= 10;
    const status = creature.care(careType);
    
    // Consume resources
    this.resources.food -= 5;
    this.resources.oxygen -= 3;
    
    return { success: true, creature: creature, status: status };
  }

  createExhibit(creatureId) {
    const creature = this.creatures.find(c => c.id === creatureId);
    
    if (!creature || !creature.discovered) {
      return { success: false, reason: 'Creature not yet fully researched' };
    }
    
    const exhibit = {
      id: Date.now() + Math.random(),
      creatureId: creatureId,
      creature: creature,
      name: `${creature.type} Exhibit`,
      popularity: 50,
      visitors: 0,
      revenue: 0
    };
    
    this.exhibits.push(exhibit);
    return { success: true, exhibit: exhibit };
  }

  receiveVisitors() {
    let totalVisitors = 0;
    let totalRevenue = 0;
    
    this.exhibits.forEach(exhibit => {
      const exhibitPopularity = exhibit.popularity;
      const baseVisitors = Math.floor(exhibitPopularity / 10);
      const visitors = Math.max(1, baseVisitors + Math.floor(Math.random() * 5));
      
      exhibit.visitors += visitors;
      const revenue = visitors * 10;
      exhibit.revenue += revenue;
      
      totalVisitors += visitors;
      totalRevenue += revenue;
      
      // Update popularity
      exhibit.popularity += Math.floor(Math.random() * 3) - 1;
      exhibit.popularity = Math.max(0, Math.min(100, exhibit.popularity));
    });
    
    this.visitors += totalVisitors;
    this.funding += totalRevenue;
    this.reputation = Math.min(100, this.reputation + Math.floor(totalVisitors / 100));
    
    return { visitors: totalVisitors, revenue: totalRevenue };
  }

  nextTurn() {
    // Advance research
    const researchResults = this.advanceResearch();
    
    // Receive visitors
    const visitorResults = this.receiveVisitors();
    
    // Regenerate resources
    this.resources.food = Math.min(200, this.resources.food + 10);
    this.resources.oxygen = Math.min(200, this.resources.oxygen + 15);
    this.resources.electricity = Math.min(200, this.resources.electricity + 20);
    this.resources.research += 5;
    
    // Staff energy regeneration
    this.staff.forEach(staff => {
      staff.energy = Math.min(100, staff.energy + 10);
    });
    
    // Pay salaries
    const salaries = this.staff.reduce((sum, s) => sum + s.salary, 0);
    this.funding -= salaries;
    
    return {
      researchResults: researchResults,
      visitorResults: visitorResults,
      resourcesRegenerated: true,
      salariesPaid: salaries
    };
  }

  getStatistics() {
    return {
      level: this.level,
      creatures: this.creatures.length,
      tanks: this.tanks.length,
      laboratories: this.laboratories.length,
      staff: this.staff.length,
      exhibits: this.exhibits.length,
      discoveries: this.discoveries.length,
      visitors: this.visitors,
      funding: this.funding,
      reputation: this.reputation,
      resources: this.resources
    };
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
  <title>Ocean Depths</title>
  <link rel="stylesheet" href="css/main.css">
  <link rel="stylesheet" href="css/ocean.css">
  <link rel="stylesheet" href="css/creatures.css">
  <link rel="stylesheet" href="css/station.css">
</head>
<body>
  <div id="game-container">
    <div id="header">
      <div class="submarine-stats">
        <div class="stat">
          <span class="icon">🚢</span>
          <span id="depth">0m</span>
        </div>
        <div class="stat">
          <span class="icon">❤️</span>
          <span id="health">100/100</span>
        </div>
        <div class="stat">
          <span class="icon">⚡</span>
          <span id="energy">100/100</span>
        </div>
        <div class="stat">
          <span class="icon">💨</span>
          <span id="oxygen">100/100</span>
        </div>
      </div>
      <div class="cargo-stats">
        <div class="stat">
          <span class="icon">📦</span>
          <span id="cargo">0/20</span>
        </div>
      </div>
    </div>

    <div id="main-tabs">
      <button class="tab-btn active" data-tab="ocean">🌊 Ocean</button>
      <button class="tab-btn" data-tab="submarine">🚢 Submarine</button>
      <button class="tab-btn" data-tab="creatures">🐟 Creatures</button>
      <button class="tab-btn" data-tab="station">🔬 Station</button>
    </div>

    <div id="main-content">
      <div id="ocean-tab" class="tab-content active">
        <div id="ocean-map">
          <!-- Ocean grid generated by JavaScript -->
        </div>
      </div>

      <div id="submarine-tab" class="tab-content">
        <div id="submarine-controls">
          <div id="equipment-panel"></div>
          <div id="cargo-panel"></div>
          <div id="upgrades-panel"></div>
        </div>
      </div>

      <div id="creatures-tab" class="tab-content">
        <div id="creature-list">
          <!-- Creatures generated by JavaScript -->
        </div>
      </div>

      <div id="station-tab" class="tab-content">
        <div id="station-overview">
          <div id="tanks-panel"></div>
          <div id="laboratories-panel"></div>
          <div id="exhibits-panel"></div>
        </div>
      </div>
    </div>

    <div id="action-buttons">
      <button id="next-turn-btn">⏭️ Next Turn</button>
      <button id="shop-btn">🏪 Shop</button>
      <button id="research-btn">🔬 Research</button>
      <button id="surface-btn">🏠 Surface</button>
    </div>
  </div>

  <!-- Modal Templates -->
  <div id="creature-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🐟 Creature Details</h2>
      <div id="creature-details"></div>
      <div id="creature-actions"></div>
    </div>
  </div>

  <div id="shop-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏪 Ocean Shop</h2>
      <div id="shop-items"></div>
    </div>
  </div>

  <script src="js/creatures.js"></script>
  <script src="js/ocean.js"></script>
  <script src="js/submarine.js"></script>
  <script src="js/station.js"></script>
  <script src="js/research.js"></script>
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
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  margin: 0;
  padding: 0;
  background: linear-gradient(180deg, #001f3f 0%, #003366 30%, #004d80 60%, #006699 100%);
  min-height: 100vh;
  color: #e0f7fa;
}

#game-container {
  max-width: 950px;
  margin: 20px auto;
  padding: 20px;
  background: rgba(0, 30, 60, 0.95);
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  border: 2px solid #00bcd4;
}

/* Submarine Stats */
.submarine-stats, .cargo-stats {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(0, 50, 100, 0.8);
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #00bcd4;
}

/* Tabs */
#main-tabs {
  display: flex;
  gap: 5px;
  margin: 20px 0;
  border-bottom: 2px solid #00bcd4;
}

.tab-btn {
  flex: 1;
  padding: 12px 15px;
  border: none;
  border-radius: 8px 8px 0 0;
  background: rgba(0, 100, 150, 0.5);
  color: #e0f7fa;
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

/* Ocean Map */
#ocean-map {
  display: grid;
  gap: 2px;
  background: rgba(0, 10, 20, 0.9);
  padding: 10px;
  border-radius: 10px;
  border: 2px solid #00bcd4;
}

.ocean-cell {
  aspect-ratio: 1;
  background: rgba(0, 50, 100, 0.8);
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
  font-size: 1rem;
}

.ocean-cell:hover {
  transform: scale(1.05);
  box-shadow: 0 0 15px rgba(0, 188, 212, 0.5);
  background: rgba(0, 100, 150, 0.9);
}

.ocean-cell.discovered {
  background: rgba(0, 100, 150, 0.7);
}

.ocean-cell.current {
  border: 2px solid #00e5ff;
  box-shadow: 0 0 20px rgba(0, 229, 255, 0.7);
}

.depth-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  font-size: 0.6rem;
  background: rgba(0, 0, 0, 0.7);
  padding: 2px 4px;
  border-radius: 3px;
  color: #80deea;
}

/* Creature Cards */
.creature-card {
  background: rgba(0, 40, 80, 0.9);
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 15px;
  border: 2px solid #00bcd4;
  cursor: pointer;
  transition: all 0.3s ease;
}

.creature-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 188, 212, 0.5);
  border-color: #00e5ff;
}

.creature-card.legendary {
  border-color: #ffd700;
  box-shadow: 0 0 15px rgba(255, 215, 0, 0.4);
}

.creature-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 10px;
}

.creature-name {
  font-size: 1.2rem;
  color: #80deea;
  font-weight: bold;
}

.creature-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  font-size: 0.9rem;
}

.creature-stat {
  display: flex;
  justify-content: space-between;
}

/* Station Panels */
.station-panel {
  background: rgba(0, 40, 80, 0.8);
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 15px;
  border: 2px solid #00bcd4;
}

.station-panel h3 {
  margin: 0 0 10px 0;
  color: #00e5ff;
  border-bottom: 1px solid #00bcd4;
  padding-bottom: 5px;
}

/* Action Buttons */
#action-buttons {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
  margin-top: 20px;
}

.action-btn {
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #00838f, #00bcd4);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
  font-weight: bold;
}

.action-btn:hover {
  background: linear-gradient(135deg, #0097a7, #00e5ff);
  transform: translateY(-2px);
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
  background: rgba(0, 30, 60, 0.95);
  max-width: 700px;
  margin: 50px auto;
  padding: 30px;
  border-radius: 15px;
  position: relative;
  border: 3px solid #00bcd4;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8);
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 20px;
  font-size: 32px;
  cursor: pointer;
  color: #00e5ff;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #80deea;
}

/* Responsive Design */
@media (max-width: 600px) {
  #game-container {
    margin: 10px;
    padding: 10px;
  }
  
  .stat {
    padding: 6px 10px;
    font-size: 0.9rem;
  }
  
  .ocean-cell {
    font-size: 0.8rem;
  }
  
  .creature-card {
    padding: 12px;
  }
  
  #main-tabs {
    flex-wrap: wrap;
  }
  
  .tab-btn {
    font-size: 0.9rem;
    padding: 10px;
  }
}
```

## Implementation Priority

### Phase 1: Core Ocean System (Week 1-2)
- Create Ocean class with depth layers
- Implement ocean grid generation
- Add depth-based mechanics
- Create creature spawning
- Implement exploration system

### Phase 2: Submarine Mechanics (Week 2-3)
- Create Submarine class
- Implement movement and diving
- Add cargo system
- Create equipment management
- Implement submarine upgrades

### Phase 3: Creature Collection (Week 3-4)
- Create SeaCreature class
- Implement creature discovery
- Add creature collection
- Create creature care system
- Implement creature research

### Phase 4: Research Station (Week 4-5)
- Create ResearchStation class
- Implement tank and laboratory systems
- Add staff management
- Create exhibit system
- Implement visitor system

### Phase 5: Polish & Backend (Week 5-6)
- Add underwater animations
- Implement PHP backend
- Create creature sharing
- Add achievement system
- Performance optimization

## Testing Requirements

1. **Unit Tests:**
   - Ocean generation and depth calculations
   - Creature spawning and behavior
   - Submarine mechanics
   - Research calculations

2. **Integration Tests:**
   - Complete exploration workflow
   - Creature collection and research
   - Station management
   - Save/load functionality

3. **User Testing:**
   - Diving mechanics intuitive
   - Creature discovery rewarding
   - Station management satisfying
   - Mobile touch controls responsive

## Performance Considerations

- Efficient ocean rendering with virtual scrolling
- Optimized creature AI calculations
- Lazy loading of creature models
- Debounced save operations
- Smooth animations without blocking UI

## Accessibility Features

- High contrast mode for underwater theme
- Large touch targets (min 44px)
- Keyboard navigation support
- Screen reader compatibility
- Color-blind friendly creature types

## Launch Checklist

- [ ] All ocean mechanics implemented
- [ ] Submarine system fully functional
- [ ] Creature system working
- [ ] Research station complete
- [ ] Save/load system operational
- [ ] Mobile responsive design
- [ ] Tutorial system implemented
- [ ] No critical bugs
- [ ] Performance optimized
- [ ] Accessibility tested
- [ ] Backend (if used) deployed