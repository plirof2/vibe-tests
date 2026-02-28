# Ancient Ruins - Artifact Collection & Puzzle Solving
## Technical Specification for Game Generation

## Game Overview
A turn-based grid-based archaeological adventure where players excavate ancient civilizations, solve puzzles, and restore artifacts while managing excavation teams and resources.

## Technical Stack
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Storage:** LocalStorage (client) + Flat files (JSON/CSV/XML for export/import)
- **Graphics:** CSS3 animations, SVG icons, earth/dirt particle effects

## File Structure
```
ancient-ruins/
├── index.html              # Main game interface
├── css/
│   ├── main.css           # Main styling
│   ├── animations.css     # Effects and animations
├── js/
│   ├── game.js            # Core game logic
│   ├── ruins.js           # Ruins generation and management
│   ├── excavation.js       # Excavation system
│   ├── artifacts.js       # Artifact system
│   ├── research.js        # Research system
│   ├── storage.js         # Save/load functionality
├── data/
│   ├── savegame.json       # Current save file
│   ├── saves/            # Manual saves
│   │   ├── save1.json
│   │   ├── save2.json
│   │   ├── export/
│   │   ├── artifacts_export.json
│   │   ├── artifacts_export.csv
│   │   ├── artifacts_export.xml
│   └── leaderboard.json
│   └── import/
│       ├── artifacts_import.json
│       └── artifacts_import.csv
│       └── artifacts_import.xml
```

## Core Game Classes (JavaScript)

### ExcavationSite Class
```javascript
class ExcavationSite {
  constructor(id, civilization, gridSize) {
    this.id = id;
    this.civilization = civilization;
    this.gridSize = gridSize;
    this.layers = this.generateLayers();
    this.currentLayer = 0;
    this.cells = [];
    this.discoveredArtifacts = [];
    this.solvedPuzzles = [];
    this.progress = 0;
    this.completion = 0;
    this.initializeGrid();
  }

  generateLayers() {
    const layerCount = 3 + Math.floor(Math.random() * 3); // 3-5 layers
    const layers = [];
    
    for (let i = 0; i < layerCount; i++) {
      layers.push({
        depth: (i + 1) * 10, // feet
        difficulty: 1 + (i * 0.5),
        artifactChance: 0.3 - (i * 0.05),
        puzzleChance: 0.2 + (i * 0.1),
        toolRequirement: i
      });
    }
    
    return layers;
  }

  initializeGrid() {
    const { rows, cols } = this.gridSize;
    this.cells = Array(rows).fill(null).map(() => Array(cols).fill(null));
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        this.cells[y][x] = {
          x: x,
          y: y,
          excavated: false,
          currentDepth: 0,
          maxDepth: this.layers[this.layers.length - 1].depth,
          soilType: this.getSoilType(y, x),
          artifacts: [],
          puzzles: [],
          hiddenObjects: this.generateHiddenObjects(x, y),
          discovered: false
        };
      }
    }
    
    this.placeArtifacts();
    this.placePuzzles();
  }

  getSoilType(x, y) {
    const soilTypes = ['clay', 'sand', 'stone', 'volcanic', 'frozen'];
    const weights = [0.3, 0.25, 0.2, 0.15, 0.1];
    
    let random = Math.random();
    for (let i = 0; i < soilTypes.length; i++) {
      if (random < weights[i]) {
        return soilTypes[i];
      }
      random -= weights[i];
    }
    return 'clay';
  }

  generateHiddenObjects(x, y) {
    const objects = [];
    const possibleObjects = [
      { type: 'rock', hardness: 3, tool: 'pickaxe' },
      { type: 'root', hardness: 2, tool: 'shovel' },
      { type: 'water_pocket', hardness: 1, tool: 'pump' },
      { type: 'crystal', hardness: 4, tool: 'chisel' }
    ];
    
    const numObjects = Math.floor(Math.random() * 2);
    for (let i = 0; i < numObjects; i++) {
      const obj = possibleObjects[Math.floor(Math.random() * possibleObjects.length)];
      objects.push({ ...obj, depth: Math.floor(Math.random() * 20) + 5 });
    }
    
    return objects;
  }

  placeArtifacts() {
    const layer = this.layers[this.currentLayer];
    const totalCells = this.gridSize.rows * this.gridSize.cols;
    const artifactCount = Math.floor(totalCells * layer.artifactChance);
    
    for (let i = 0; i < artifactCount; i++) {
      const x = Math.floor(Math.random() * this.gridSize.cols);
      const y = Math.floor(Math.random() * this.gridSize.rows);
      const cell = this.cells[y][x];
      
      if (cell.artifacts.length < 3) {
        cell.artifacts.push(this.generateArtifact(layer.depth));
      }
    }
  }

  placePuzzles() {
    const layer = this.layers[this.currentLayer];
    const totalCells = this.gridSize.rows * this.gridSize.cols;
    const puzzleCount = Math.floor(totalCells * layer.puzzleChance);
    
    for (let i = 0; i < puzzleCount; i++) {
      const x = Math.floor(Math.random() * this.gridSize.cols);
      const y = Math.floor(Math.random() * this.gridSize.rows);
      const cell = this.cells[y][x];
      
      if (!cell.puzzles.length) {
        cell.puzzles.push(this.generatePuzzle(layer.difficulty));
      }
    }
  }

  generateArtifact(depth) {
    const artifactTypes = this.civilization.artifacts;
    const type = artifactTypes[Math.floor(Math.random() * artifactTypes.length)];
    
    return {
      id: Date.now() + Math.random(),
      type: type.name,
      rarity: type.rarity,
      depth: depth + Math.floor(Math.random() * 10),
      condition: Math.floor(Math.random() * 100),
      size: Math.floor(Math.random() * 3) + 1, // 1-3
      restorationProgress: 0,
      restored: false,
      history: type.history,
      value: type.baseValue * (depth / 10)
    };
  }

  generatePuzzle(difficulty) {
    const puzzleTypes = ['pattern', 'logic', 'sequence', 'memory', 'symbol'];
    const type = puzzleTypes[Math.floor(Math.random() * puzzleTypes.length)];
    
    return {
      id: Date.now() + Math.random(),
      type: type,
      difficulty: difficulty,
      solved: false,
      hints: Math.floor(difficulty),
      reward: {
        experience: 50 * difficulty,
        gold: 25 * difficulty,
        specialItem: Math.random() < 0.3
      }
    };
  }

  excavateCell(x, y, tool) {
    const cell = this.cells[y][x];
    
    if (cell.excavated) {
      return { success: false, message: 'Cell already excavated' };
    }
    
    const layer = this.layers[this.currentLayer];
    const toolEffectiveness = this.getToolEffectiveness(tool, cell.soilType);
    const excavationAmount = toolEffectiveness * (10 / layer.difficulty);
    
    cell.currentDepth += excavationAmount;
    
    if (cell.currentDepth >= cell.maxDepth) {
      cell.excavated = true;
      cell.discovered = true;
      this.progress++;
      this.updateCompletion();
      
      const discoveries = this.discoverContent(cell);
      return { success: true, cell: cell, discoveries: discoveries };
    }
    
    // Check for hidden objects encountered
    const obstacles = cell.hiddenObjects.filter(obj => 
      obj.depth <= cell.currentDepth && !obj.removed
    );
    
    if (obstacles.length > 0) {
      return { 
        success: true, 
        cell: cell, 
        obstacles: obstacles, 
        message: `Obstacle encountered! Use appropriate tool to continue.` 
      };
    }
    
    return { success: true, cell: cell, depth: cell.currentDepth };
  }

  getToolEffectiveness(tool, soilType) {
    const effectiveness = {
      'shovel': { clay: 2, sand: 3, stone: 1, volcanic: 1, frozen: 0.5 },
      'pickaxe': { clay: 1.5, sand: 1, stone: 3, volcanic: 2, frozen: 1 },
      'chisel': { clay: 0.5, sand: 0.5, stone: 2, volcanic: 1.5, frozen: 1 },
      'brush': { clay: 0.5, sand: 0.5, stone: 1, volcanic: 0.5, frozen: 0.5 },
      'pump': { clay: 1, sand: 1, stone: 0.5, volcanic: 1, frozen: 0 }
    };
    
    return effectiveness[tool][soilType] || 1;
  }

  removeObstacle(x, y, obstacleIndex, tool) {
    const cell = this.cells[y][x];
    const obstacle = cell.hiddenObjects[obstacleIndex];
    
    if (tool === obstacle.tool) {
      cell.hiddenObjects.splice(obstacleIndex, 1);
      return { success: true, message: 'Obstacle removed!' };
    } else {
      return { success: false, message: `Wrong tool! Use ${obstacle.tool}` };
    }
  }

  discoverContent(cell) {
    const discoveries = [];
    
    // Discover artifacts
    cell.artifacts.forEach(artifact => {
      discoveries.push({ type: 'artifact', item: artifact });
      this.discoveredArtifacts.push(artifact);
    });
    
    // Discover puzzles
    cell.puzzles.forEach(puzzle => {
      discoveries.push({ type: 'puzzle', item: puzzle });
    });
    
    return discoveries;
  }

  solvePuzzle(x, y, puzzleIndex, solution) {
    const cell = this.cells[y][x];
    const puzzle = cell.puzzles[puzzleIndex];
    
    if (this.validatePuzzleSolution(puzzle, solution)) {
      puzzle.solved = true;
      cell.puzzles.splice(puzzleIndex, 1);
      this.solvedPuzzles.push(puzzle);
      return { success: true, reward: puzzle.reward };
    } else {
      return { success: false, message: 'Incorrect solution!' };
    }
  }

  validatePuzzleSolution(puzzle, solution) {
    // Simplified puzzle validation - in actual implementation, this would be more complex
    switch(puzzle.type) {
      case 'pattern':
        return solution.correctness > 0.8;
      case 'logic':
        return solution.correctness > 0.9;
      case 'sequence':
        return solution.correctness > 0.85;
      case 'memory':
        return solution.correctness > 0.9;
      case 'symbol':
        return solution.correctness > 0.85;
      default:
        return false;
    }
  }

  updateCompletion() {
    const totalCells = this.gridSize.rows * this.gridSize.cols;
    this.completion = (this.progress / totalCells) * 100;
  }

  nextLayer() {
    if (this.currentLayer < this.layers.length - 1) {
      this.currentLayer++;
      this.placeArtifacts();
      this.placePuzzles();
      return { success: true, layer: this.layers[this.currentLayer] };
    }
    return { success: false, message: 'All layers excavated!' };
  }

  isComplete() {
    return this.currentLayer === this.layers.length - 1 && 
           this.completion >= 100;
  }
}
```

### Artifact Class
```javascript
class Artifact {
  constructor(data) {
    this.id = data.id;
    this.type = data.type;
    this.rarity = data.rarity;
    this.depth = data.depth;
    this.condition = data.condition;
    this.size = data.size;
    this.restorationProgress = 0;
    this.restored = false;
    this.history = data.history;
    this.value = data.value;
    this.collectedAt = Date.now();
    this.civilization = data.civilization;
    this.displayedInMuseum = false;
  }

  canRestore() {
    return !this.restored && this.condition < 100;
  }

  restore(amount) {
    if (this.canRestore()) {
      this.restorationProgress += amount;
      
      if (this.restorationProgress >= this.calculateRestorationRequired()) {
        this.restored = true;
        this.condition = 100;
        this.value *= 2; // Doubled value when restored
        return { success: true, completed: true, artifact: this };
      }
      
      return { success: true, completed: false, progress: this.restorationProgress };
    }
    return { success: false, message: 'Artifact already restored' };
  }

  calculateRestorationRequired() {
    const baseRequired = 100 - this.condition;
    const sizeMultiplier = 1 + (this.size - 1) * 0.5;
    return Math.ceil(baseRequired * sizeMultiplier);
  }

  getDisplayValue() {
    return this.restored ? this.value * 2 : this.value;
  }

  getRarityColor() {
    const colors = {
      'common': '#a0a0a0',
      'rare': '#4169e1',
      'epic': '#9932cc',
      'legendary': '#ffd700'
    };
    return colors[this.rarity] || '#a0a0a0';
  }
}
```

### Tool Class
```javascript
class Tool {
  constructor(type) {
    this.type = type;
    this.durability = this.getMaxDurability();
    this.maxDurability = this.durability;
    this.level = 1;
    this.upgrades = [];
  }

  getMaxDurability() {
    const durabilities = {
      'shovel': 100,
      'pickaxe': 80,
      'brush': 150,
      'chisel': 60,
      'pump': 200,
      'magnifying_glass': 500
    };
    return durabilities[this.type] || 100;
  }

  use() {
    if (this.durability > 0) {
      this.durability--;
      return true;
    }
    return false;
  }

  repair(amount) {
    this.durability = Math.min(this.maxDurability, this.durability + amount);
  }

  upgrade() {
    if (this.level < 5) {
      this.level++;
      this.maxDurability = Math.floor(this.maxDurability * 1.2);
      this.durability = this.maxDurability;
      this.upgrades.push(`Level ${this.level}`);
      return true;
    }
    return false;
  }

  getEfficiency() {
    return 1 + (this.level - 1) * 0.2;
  }

  isBroken() {
    return this.durability <= 0;
  }
}
```

### TeamMember Class
```javascript
class TeamMember {
  constructor(name, role) {
    this.id = Date.now() + Math.random();
    this.name = name;
    this.role = role; // excavator, researcher, restorer, specialist
    this.level = 1;
    this.experience = 0;
    this.energy = 100;
    this.maxEnergy = 100;
    this.skills = this.generateSkills(role);
    this.equipment = [];
    this.mood = 100; // 0-100
  }

  generateSkills(role) {
    const skillSets = {
      excavator: {
        excavation: 10,
        tool_mastery: 8,
        strength: 12,
        perception: 7
      },
      researcher: {
        research: 15,
        analysis: 12,
        language: 10,
        history: 8
      },
      restorer: {
        restoration: 12,
        precision: 15,
        craftsmanship: 10,
        material_knowledge: 8
      },
      specialist: {
        puzzles: 12,
        decoding: 10,
        ancient_knowledge: 15,
        intuition: 8
      }
    };
    
    return skillSets[role] || skillSets.excavator;
  }

  addExperience(amount) {
    this.experience += amount;
    const newLevel = Math.floor(this.experience / 100) + 1;
    
    if (newLevel > this.level) {
      this.level = newLevel;
      this.levelUp();
      return true;
    }
    return false;
  }

  levelUp() {
    // Improve skills based on role
    Object.keys(this.skills).forEach(skill => {
      this.skills[skill] += Math.floor(Math.random() * 3) + 1;
    });
    
    this.maxEnergy += 10;
    this.energy = this.maxEnergy;
  }

  canWork() {
    return this.energy > 0 && this.mood > 20;
  }

  work(task) {
    if (!this.canWork()) {
      return { success: false, message: 'Team member needs rest!' };
    }
    
    const energyCost = this.getEnergyCost(task);
    const skillBonus = this.getSkillBonus(task);
    
    this.energy -= energyCost;
    
    return {
      success: true,
      energyUsed: energyCost,
      skillBonus: skillBonus,
      experience: 5
    };
  }

  getEnergyCost(task) {
    const costs = {
      excavate: 15,
      research: 10,
      restore: 12,
      solve_puzzle: 8
    };
    return costs[task] || 10;
  }

  getSkillBonus(task) {
    const skillMappings = {
      excavate: ['excavation', 'strength', 'tool_mastery'],
      research: ['research', 'analysis', 'language', 'history'],
      restore: ['restoration', 'precision', 'craftsmanship'],
      solve_puzzle: ['puzzles', 'decoding', 'intuition', 'ancient_knowledge']
    };
    
    const relevantSkills = skillMappings[task] || [];
    let totalBonus = 0;
    
    relevantSkills.forEach(skill => {
      if (this.skills[skill]) {
        totalBonus += this.skills[skill] * 0.1;
      }
    });
    
    return totalBonus;
  }

  rest() {
    const energyRecovered = Math.min(30, this.maxEnergy - this.energy);
    this.energy += energyRecovered;
    return energyRecovered;
  }

  improveMood(amount) {
    this.mood = Math.min(100, Math.max(0, this.mood + amount));
  }
}
```

### Museum Class
```javascript
class Museum {
  constructor() {
    this.exhibits = [];
    this.rooms = [];
    this.visitors = 0;
    this.reputation = 50; // 0-100
    this.funding = 1000;
    this.staff = [];
    this.events = [];
  }

  addArtifact(artifact) {
    if (artifact.restored) {
      this.exhibits.push(artifact);
      this.reputation += this.calculateReputationGain(artifact);
      return { success: true, message: 'Artifact added to museum!' };
    }
    return { success: false, message: 'Artifact must be restored first' };
  }

  calculateReputationGain(artifact) {
    const baseGain = 5;
    const rarityMultipliers = {
      'common': 1,
      'rare': 2,
      'epic': 4,
      'legendary': 8
    };
    return baseGain * rarityMultipliers[artifact.rarity];
  }

  addRoom(room) {
    this.rooms.push(room);
    this.funding -= room.cost;
    return this.rooms.length - 1;
  }

  organizeExhibits() {
    this.exhibits.sort((a, b) => {
      if (a.civilization !== b.civilization) {
        return a.civilization.localeCompare(b.civilization);
      }
      if (a.rarity !== b.rarity) {
        const rarityOrder = ['common', 'rare', 'epic', 'legendary'];
        return rarityOrder.indexOf(a.rarity) - rarityOrder.indexOf(b.rarity);
      }
      return b.value - a.value;
    });
  }

  receiveVisitors() {
    const baseVisitors = Math.floor(this.exhibits.length * 10);
    const reputationBonus = this.reputation / 100;
    const roomBonus = this.rooms.length * 5;
    const newVisitors = Math.floor((baseVisitors * reputationBonus) + roomBonus);
    
    this.visitors += newVisitors;
    const donations = newVisitors * Math.floor(Math.random() * 5) + 2;
    this.funding += donations;
    
    return { visitors: newVisitors, donations: donations };
  }

  hostEvent(event) {
    this.events.push({
      ...event,
      date: Date.now(),
      attendance: 0
    });
    
    this.funding -= event.cost;
    return this.events.length - 1;
  }

  getStatistics() {
    return {
      totalArtifacts: this.exhibits.length,
      totalValue: this.exhibits.reduce((sum, artifact) => sum + artifact.getDisplayValue(), 0),
      civilizations: [...new Set(this.exhibits.map(a => a.civilization))],
      rarestArtifact: this.getRarestArtifact(),
      visitorCount: this.visitors,
      reputation: this.reputation,
      funding: this.funding
    };
  }

  getRarestArtifact() {
    if (this.exhibits.length === 0) return null;
    
    const rarityOrder = ['common', 'rare', 'epic', 'legendary'];
    return this.exhibits.reduce((rarest, artifact) => {
      return rarityOrder.indexOf(artifact.rarity) > rarityOrder.indexOf(rarest.rarity) 
        ? artifact : rarest;
    });
  }
}
```

### PlayerProgress Class
```javascript
class PlayerProgress {
  constructor() {
    this.level = 1;
    this.experience = 0;
    this.gold = 1000;
    this.tools = this.initializeTools();
    this.team = this.initializeTeam();
    this.museum = new Museum();
    this.civilizationsDiscovered = [];
    this.excavationsCompleted = 0;
    this.achievements = [];
    this.currentExcavation = null;
    this.savedGame = {
      artifacts: [],
      researchProgress: {},
      unlockedAreas: ['ancient_egypt']
    };
  }

  initializeTools() {
    return {
      shovel: new Tool('shovel'),
      brush: new Tool('brush'),
      pickaxe: null,
      chisel: null,
      pump: null,
      magnifying_glass: null
    };
  }

  initializeTeam() {
    return [
      new TeamMember('Alex Thompson', 'excavator'),
      new TeamMember('Dr. Sarah Chen', 'researcher'),
      new TeamMember('Marcus Williams', 'restorer')
    ];
  }

  addExperience(amount) {
    this.experience += amount;
    const newLevel = Math.floor(this.experience / 500) + 1;
    
    if (newLevel > this.level) {
      this.level = newLevel;
      this.levelUpRewards();
      return true;
    }
    return false;
  }

  levelUpRewards() {
    this.gold += this.level * 150;
    
    // Unlock new tool every 3 levels
    if (this.level % 3 === 0) {
      this.unlockNewTool();
    }
    
    // Add team member every 5 levels
    if (this.level % 5 === 0) {
      this.addNewTeamMember();
    }
  }

  unlockNewTool() {
    const lockedTools = ['pickaxe', 'chisel', 'pump', 'magnifying_glass'].filter(
      tool => !this.tools[tool]
    );
    
    if (lockedTools.length > 0) {
      const newTool = lockedTools[Math.floor(Math.random() * lockedTools.length)];
      this.tools[newTool] = new Tool(newTool);
      return newTool;
    }
    return null;
  }

  addNewTeamMember() {
    const roles = ['excavator', 'researcher', 'restorer', 'specialist'];
    const names = ['Emily Rodriguez', 'David Kim', 'Lisa Chang', 'James Wilson', 
                  'Anna Martinez', 'Robert Taylor', 'Jennifer Lee', 'Michael Brown'];
    
    const role = roles[Math.floor(Math.random() * roles.length)];
    const name = names[this.team.length % names.length];
    
    const newMember = new TeamMember(name, role);
    this.team.push(newMember);
    return newMember;
  }

  buyTool(toolType) {
    const costs = {
      pickaxe: 200,
      chisel: 150,
      pump: 300,
      magnifying_glass: 250
    };
    
    if (!this.tools[toolType] && this.gold >= costs[toolType]) {
      this.gold -= costs[toolType];
      this.tools[toolType] = new Tool(toolType);
      return true;
    }
    return false;
  }

  upgradeTool(toolType) {
    const tool = this.tools[toolType];
    const upgradeCost = tool.level * 100;
    
    if (tool && this.gold >= upgradeCost && tool.level < 5) {
      this.gold -= upgradeCost;
      tool.upgrade();
      return true;
    }
    return false;
  }

  repairTool(toolType) {
    const tool = this.tools[toolType];
    const repairCost = (tool.maxDurability - tool.durability) * 2;
    
    if (tool && this.gold >= repairCost) {
      this.gold -= repairCost;
      tool.repair(tool.maxDurability);
      return true;
    }
    return false;
  }

  completeExcavation(excavation) {
    this.excavationsCompleted++;
    
    const rewards = {
      experience: 100 * excavation.layers.length,
      gold: 50 * excavation.layers.length,
      artifacts: excavation.discoveredArtifacts.length
    };
    
    this.addExperience(rewards.experience);
    this.gold += rewards.gold;
    
    // Save discovered artifacts
    this.savedGame.artifacts.push(...excavation.discoveredArtifacts);
    
    // Unlock new civilization if discovered
    if (!this.civilizationsDiscovered.includes(excavation.civilization.name)) {
      this.civilizationsDiscovered.push(excavation.civilization.name);
    }
    
    return rewards;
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
  <title>Ancient Ruins</title>
  <link rel="stylesheet" href="css/main.css">
  <link rel="stylesheet" href="css/excavations.css">
  <link rel="stylesheet" href="css/artifacts.css">
</head>
<body>
  <div id="game-container">
    <div id="header">
      <div class="stats-bar">
        <div class="stat">
          <span class="icon">🏆</span>
          <span id="level">1</span>
        </div>
        <div class="stat">
          <span class="icon">⭐</span>
          <span id="experience">0/500</span>
        </div>
        <div class="stat">
          <span class="icon">💰</span>
          <span id="gold">1000</span>
        </div>
        <div class="stat">
          <span class="icon">🏛️</span>
          <span id="reputation">50</span>
        </div>
      </div>
    </div>

    <div id="main-game">
      <div id="excavation-grid">
        <!-- Excavation grid generated by JavaScript -->
      </div>
    </div>

    <div id="tool-panel" class="panel">
      <h3>🔧 Tools</h3>
      <div id="tools-container">
        <!-- Tools generated by JavaScript -->
      </div>
    </div>

    <div id="team-panel" class="panel">
      <h3>👥 Team</h3>
      <div id="team-members">
        <!-- Team members generated by JavaScript -->
      </div>
    </div>

    <div id="artifact-discovery" class="panel hidden">
      <h3>🏺 New Discoveries</h3>
      <div id="discoveries-list"></div>
    </div>

    <div id="action-buttons">
      <button id="rest-btn">🛏️ Rest Team</button>
      <button id="museum-btn">🏛️ Museum</button>
      <button id="shop-btn">🏪 Shop</button>
      <button id="new-excavation-btn">📍 New Excavation</button>
    </div>
  </div>

  <!-- Modal Templates -->
  <div id="puzzle-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🧩 Ancient Puzzle</h2>
      <div id="puzzle-container"></div>
      <div id="puzzle-controls"></div>
    </div>
  </div>

  <div id="artifact-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏺 Artifact Details</h2>
      <div id="artifact-details"></div>
      <div id="restoration-controls"></div>
    </div>
  </div>

  <div id="museum-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏛️ Your Museum</h2>
      <div id="museum-exhibits"></div>
      <div id="museum-stats"></div>
    </div>
  </div>

  <div id="shop-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏪 Excavation Shop</h2>
      <div id="shop-items"></div>
    </div>
  </div>

  <script src="js/artifacts.js"></script>
  <script src="js/tools.js"></script>
  <script src="js/team.js"></script>
  <script src="js/puzzles.js"></script>
  <script src="js/excavation.js"></script>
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
  font-family: 'Georgia', serif;
  margin: 0;
  padding: 0;
  background: linear-gradient(135deg, #8B4513 0%, #D2691E 50%, #DEB887 100%);
  min-height: 100vh;
  color: #2c1810;
}

#game-container {
  max-width: 850px;
  margin: 20px auto;
  padding: 20px;
  background: rgba(245, 245, 240, 0.95);
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  border: 3px solid #8B4513;
}

/* Excavation Grid */
#excavation-grid {
  display: grid;
  gap: 3px;
  margin: 20px 0;
  background: #5D4037;
  padding: 15px;
  border-radius: 10px;
  border: 2px solid #8B4513;
}

.excavation-cell {
  aspect-ratio: 1;
  background: #8D6E63;
  border-radius: 4px;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
  overflow: hidden;
}

.excavation-cell:hover {
  transform: scale(1.05);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
}

.excavation-cell.excavated {
  background: #D7CCC8;
  border: 2px solid #A1887F;
}

.excavation-cell.discovered {
  background: #BCAAA4;
  border: 2px solid #8D6E63;
}

/* Depth indicator */
.depth-indicator {
  position: absolute;
  bottom: 3px;
  right: 3px;
  font-size: 0.7rem;
  background: rgba(255, 255, 255, 0.8);
  padding: 2px 4px;
  border-radius: 3px;
  color: #3E2723;
}

/* Artifact discovery marker */
.artifact-marker {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 1.5rem;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
  50% { transform: translate(-50%, -50%) scale(1.2); opacity: 0.7; }
}

/* Puzzle marker */
.puzzle-marker {
  position: absolute;
  top: 3px;
  left: 3px;
  font-size: 0.9rem;
  animation: bounce 1s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}

/* Panels */
.panel {
  background: #EFEBE9;
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 15px;
  border: 2px solid #A1887F;
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.1);
}

.panel h3 {
  margin: 0 0 10px 0;
  color: #5D4037;
  border-bottom: 2px solid #8D6E63;
  padding-bottom: 5px;
  font-family: 'Georgia', serif;
}

/* Tools */
#tools-container {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.tool {
  padding: 12px 18px;
  background: #D7CCC8;
  border: 2px solid #A1887F;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  min-width: 80px;
}

.tool:hover:not(.broken) {
  background: #BCAAA4;
  transform: translateY(-3px);
}

.tool.selected {
  background: #8D6E63;
  color: white;
  border-color: #5D4037;
}

.tool.broken {
  opacity: 0.5;
  cursor: not-allowed;
  background: #EF5350;
  border-color: #C62828;
}

.tool-icon {
  font-size: 1.5rem;
}

.tool-name {
  font-size: 0.8rem;
  font-weight: bold;
}

.tool-durability {
  font-size: 0.7rem;
  background: #fff;
  padding: 2px 6px;
  border-radius: 10px;
  color: #5D4037;
}

/* Team Members */
#team-members {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.team-member {
  background: #D7CCC8;
  padding: 12px;
  border-radius: 8px;
  border: 2px solid #A1887F;
  transition: all 0.3s ease;
}

.team-member:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.team-member-name {
  font-weight: bold;
  color: #5D4037;
  margin-bottom: 8px;
}

.team-member-role {
  font-style: italic;
  color: #8D6E63;
  margin-bottom: 10px;
}

.team-member-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 5px;
  font-size: 0.85rem;
}

.stat-label {
  color: #6D4C41;
}

.stat-value {
  color: #3E2723;
  font-weight: bold;
}

.energy-bar {
  background: #E0E0E0;
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
  margin-top: 8px;
}

.energy-fill {
  background: linear-gradient(90deg, #66BB6A, #4CAF50);
  height: 100%;
  transition: width 0.3s ease;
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
  border-radius: 8px;
  background: linear-gradient(135deg, #8D6E63, #6D4C41);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
  font-weight: bold;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2);
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
}

.action-btn:active {
  transform: translateY(0);
}

/* Modal Styles */
.modal {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  z-index: 1000;
}

.modal.hidden {
  display: none;
}

.modal-content {
  background: #EFEBE9;
  max-width: 700px;
  margin: 50px auto;
  padding: 30px;
  border-radius: 15px;
  position: relative;
  border: 3px solid #8B4513;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 20px;
  font-size: 32px;
  cursor: pointer;
  color: #5D4037;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #3E2723;
}

/* Responsive Design */
@media (max-width: 600px) {
  #game-container {
    margin: 10px;
    padding: 10px;
  }
  
  .excavation-cell {
    font-size: 0.9rem;
  }
  
  #tools-container {
    justify-content: center;
  }
  
  .tool {
    min-width: 60px;
    padding: 8px 12px;
  }
  
  .tool-icon {
    font-size: 1.2rem;
  }
  
  #team-members {
    grid-template-columns: 1fr;
  }
}
```

## Implementation Priority

### Phase 1: Core Ruins System (Week 1-2)
- Create ExcavationSite class
- Implement excavation grid generation
- Add depth progression
- Create tool system
- Implement soil types and effectiveness
- Implement hidden obstacles

### Phase 2: Discovery System (Week 2-3)
- Add artifact discovery
- Implement puzzle generation
- Create puzzle minigames
- Add hidden obstacles
- Implement artifact restoration

### Phase 3: Team & Economy (Week 3-4)
- Create team management
- Implement team skills and energy
- Add museum system
- Create gold and economy
- Implement tool upgrades

### Phase 4: Advanced Features (Phase 4-5)
- Add multiple civilizations
- Create special artifacts
- Implement achievements
- Add event system
- Create save/load functionality

### Phase 5: Storage & Backend (Week 5-6)
- Implement JSON/CSV/XML export
- Add import functionality
- Add local leaderboard
- Performance optimization

## Testing Requirements

1. **Unit Tests:**
   - Excavation mechanics
   - Artifact generation and restoration
   - Tool durability and effectiveness
   - Team member abilities
   - Museum management
   - Puzzle logic and validation
   - Storage system (JSON/CSV/XML)

2. **Integration Tests:**
   - Complete excavation workflow
   - Artifact discovery and restoration
   - Team coordination
   - Museum management
   - Save/load functionality
   - Storage export/import (JSON/CSV/XML)

3. **User Testing:**
   - Excavation satisfying
   - Artifact discovery rewarding
   - Museum management satisfying
   - Team management intuitive
   - Mobile touch controls responsive

## Performance Considerations

- Efficient excavation rendering with virtual scrolling
- Optimized artifact database queries
- Lazy loading of artifact models
- Debounced save operations
- Smooth animations without blocking UI

## Accessibility Features

- High contrast mode for excavation theme
- Large touch targets (min 44px)
- Keyboard navigation support
- Screen reader compatibility
- Color-blind friendly artifact types

## Launch Checklist

- [ ] All excavation mechanics implemented
- [ ] Artifact system working
- [ ] Museum system complete
- [ ] Save/load system operational (JSON/CSV/XML)
- [ ] Mobile responsive design
- [ ] Tutorial system implemented
- [ ] No critical bugs
- [ ] Performance optimized
- [ ] Accessibility tested
- [ ] Export functionality complete (JSON/CSV/XML)
- [ ] AGENTS.md complete and clear