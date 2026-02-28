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
    const layerCount = 3 + Math.floor(Math.random() * 3);
    const layers = [];
    
    for (let i = 0; i < layerCount; i++) {
      layers.push({
        depth: (i + 1) * 10,
        difficulty: 1 + (i * 0.5),
        artifactChance: 0.3 - (i * 0.05),
        puzzleChance: 0.2 + (i * 0.1),
        toolRequirement: i
      });
    }
    
    return layers;
  }

  initializeGrid() {
    this.cells = [];
    const { rows, cols } = this.gridSize;
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        this.cells.push({
          x: x,
          y: y,
          excavated: false,
          currentDepth: 0,
          maxDepth: this.layers[this.layers.length - 1].depth,
          soilType: this.getSoilType(x, y),
          artifacts: [],
          puzzles: [],
          hiddenObjects: this.generateHiddenObjects(x, y),
          discovered: false
        });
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
    const totalCells = this.cells.length;
    const artifactCount = Math.floor(totalCells * layer.artifactChance);
    
    for (let i = 0; i < artifactCount; i++) {
      const cellIndex = Math.floor(Math.random() * this.cells.length);
      const cell = this.cells[cellIndex];
      
      if (cell.artifacts.length < 3) {
        cell.artifacts.push(this.generateArtifact(layer.depth));
      }
    }
  }

  generateArtifact(depth) {
    const artifactTypes = [
      { name: 'Ancient Vase', rarity: 'common' },
      { name: 'Golden Statue', rarity: 'rare' },
      { name: 'Jewel-encrusted Goblet', rarity: 'epic' },
      { name: 'Sacred Relic', rarity: 'legendary' },
      { name: 'Bronze Coin', rarity: 'common' },
      { name: 'Silver Ring', rarity: 'uncommon' },
      { name: 'Royal Crown', rarity: 'legendary' },
      { name: 'Mystic Scroll', rarity: 'rare' }
    ];
    
    const type = artifactTypes[Math.floor(Math.random() * artifactTypes.length)];
    
    return {
      id: Date.now() + Math.random(),
      name: type.name,
      rarity: type.rarity,
      depth: depth + Math.floor(Math.random() * 10),
      condition: Math.floor(Math.random() * 100),
      size: Math.floor(Math.random() * 3) + 1,
      restorationProgress: 0,
      restored: false,
      value: this.getRarityValue(type.rarity) * (depth / 10)
    };
  }

  getRarityValue(rarity) {
    const values = { common: 10, uncommon: 25, rare: 50, epic: 100, legendary: 250 };
    return values[rarity] || 10;
  }

  placePuzzles() {
    const layer = this.layers[this.currentLayer];
    const totalCells = this.cells.length;
    const puzzleCount = Math.floor(totalCells * layer.puzzleChance);
    
    for (let i = 0; i < puzzleCount; i++) {
      const cellIndex = Math.floor(Math.random() * this.cells.length);
      const cell = this.cells[cellIndex];
      
      if (!cell.puzzles.length) {
        cell.puzzles.push(this.generatePuzzle(layer.difficulty));
      }
    }
  }

  generatePuzzle(difficulty) {
    const puzzleTypes = [
      { type: 'pattern', icon: 'ra-puzzle' },
      { type: 'logic', icon: 'ra-brain' },
      { type: 'sequence', icon: 'ra-squares' },
      { type: 'memory', icon: 'ra-eye' },
      { type: 'symbol', icon: 'ra-rune-stone' }
    ];
    
    const puzzleType = puzzleTypes[Math.floor(Math.random() * puzzleTypes.length)];
    
    return {
      id: Date.now() + Math.random(),
      type: puzzleType.type,
      icon: puzzleType.icon,
      difficulty: difficulty,
      solved: false,
      hints: Math.floor(difficulty),
      reward: {
        experience: 50 * difficulty,
        gold: 25 * difficulty
      }
    };
  }

  excavateCell(x, y, tool) {
    const cell = this.cells.find(c => c.x === x && c.y === y);
    
    if (!cell) {
      return { success: false, message: 'Cell not found' };
    }
    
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
    
    const obstacles = cell.hiddenObjects.filter(obj => 
      obj.depth <= cell.currentDepth && !obj.removed
    );
    
    if (obstacles.length > 0) {
      return { 
        success: true, 
        cell: cell, 
        obstacles: obstacles, 
        message: `Obstacle encountered! Use appropriate tool.` 
      };
    }
    
    return { success: true, cell: cell, depth: cell.currentDepth, maxDepth: cell.maxDepth };
  }

  getToolEffectiveness(tool, soilType) {
    const effectiveness = {
      'shovel': { clay: 2, sand: 3, stone: 1, volcanic: 1, frozen: 0.5 },
      'pickaxe': { clay: 1.5, sand: 1, stone: 3, volcanic: 2, frozen: 1 },
      'chisel': { clay: 0.5, sand: 0.5, stone: 2, volcanic: 1.5, frozen: 1 },
      'brush': { clay: 0.5, sand: 0.5, stone: 1, volcanic: 0.5, frozen: 0.5 },
      'pump': { clay: 1, sand: 1, stone: 0.5, volcanic: 1, frozen: 0 }
    };
    
    return effectiveness[tool]?.[soilType] || 1;
  }

  discoverContent(cell) {
    const discoveries = [];
    
    cell.artifacts.forEach(artifact => {
      discoveries.push({ type: 'artifact', item: artifact });
      this.discoveredArtifacts.push(artifact);
    });
    
    cell.puzzles.forEach(puzzle => {
      discoveries.push({ type: 'puzzle', item: puzzle });
    });
    
    return discoveries;
  }

  updateCompletion() {
    const totalCells = this.cells.length;
    this.completion = (this.progress / totalCells) * 100;
  }

  getCellAt(x, y) {
    return this.cells.find(c => c.x === x && c.y === y);
  }
}

class Tool {
  constructor(type) {
    this.type = type;
    this.durability = this.getMaxDurability();
    this.maxDurability = this.durability;
    this.level = 1;
    this.unlocked = false;
  }

  getMaxDurability() {
    const durabilities = {
      'shovel': 100,
      'pickaxe': 80,
      'brush': 150,
      'chisel': 60,
      'pump': 200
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

  isBroken() {
    return this.durability <= 0;
  }
}

class TeamMember {
  constructor(name, role) {
    this.id = Date.now() + Math.random();
    this.name = name;
    this.role = role;
    this.level = 1;
    this.experience = 0;
    this.energy = 100;
    this.maxEnergy = 100;
  }

  canWork() {
    return this.energy > 0;
  }

  work(task) {
    if (!this.canWork()) {
      return { success: false, message: 'Team member needs rest!' };
    }
    
    const energyCosts = {
      excavate: 15,
      research: 10,
      restore: 12,
      solve_puzzle: 8
    };
    
    const energyCost = energyCosts[task] || 10;
    this.energy -= energyCost;
    
    return {
      success: true,
      energyUsed: energyCost,
      experience: 5
    };
  }

  rest() {
    const recovered = Math.min(30, this.maxEnergy - this.energy);
    this.energy += recovered;
    return recovered;
  }
}

class PlayerProgress {
  constructor() {
    this.level = 1;
    this.experience = 0;
    this.gold = 1000;
    this.tools = this.initializeTools();
    this.team = this.initializeTeam();
    this.museum = [];
    this.artifacts = [];
    this.currentExcavation = null;
  }

  initializeTools() {
    return {
      shovel: new Tool('shovel'),
      shovel: Object.assign(new Tool('shovel'), { unlocked: true }),
      brush: Object.assign(new Tool('brush'), { unlocked: true }),
      pickaxe: new Tool('pickaxe'),
      chisel: new Tool('chisel'),
      pump: new Tool('pump')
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
      this.gold += this.level * 150;
      return true;
    }
    return false;
  }
}

class AncientRuinsGame {
  constructor() {
    this.player = new PlayerProgress();
    this.selectedTool = 'shovel';
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.startNewExcavation();
    this.updateUI();
  }

  setupEventListeners() {
    const grid = document.getElementById('excavation-grid');
    grid.addEventListener('click', (e) => {
      const cell = e.target.closest('.excavation-cell');
      if (cell) {
        const x = parseInt(cell.dataset.x);
        const y = parseInt(cell.dataset.y);
        this.handleCellClick(x, y);
      }
    });

    document.getElementById('rest-btn').addEventListener('click', () => this.restTeam());
    document.getElementById('new-excavation-btn').addEventListener('click', () => this.startNewExcavation());
    document.getElementById('shop-btn').addEventListener('click', () => this.showShop());
    document.getElementById('museum-btn').addEventListener('click', () => this.showMuseum());

    document.querySelectorAll('.close-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.modal').forEach(modal => modal.classList.add('hidden'));
      });
    });
  }

  startNewExcavation() {
    const civilizations = [
      { name: 'Ancient Egypt', artifacts: ['Canopic Jar', 'Pharaoh Mask', 'Ankh', 'Scarab'] },
      { name: 'Ancient Greece', artifacts: ['Amphora', 'Laurel Wreath', 'Trident', 'Owl Statue'] },
      { name: 'Roman Empire', artifacts: ['Gladius', 'Bronze Helmet', 'Coin', 'Legion Badge'] },
      { name: 'Mayan Civilization', artifacts: ['Jade Mask', 'Calendar Stone', 'Feathered Serpent', 'Skull'] }
    ];
    
    const civ = civilizations[Math.floor(Math.random() * civilizations.length)];
    this.player.currentExcavation = new ExcavationSite(
      Date.now(),
      civ,
      { rows: 6, cols: 6 }
    );
    
    this.renderGrid();
    this.updateUI();
  }

  renderGrid() {
    const grid = document.getElementById('excavation-grid');
    const excavation = this.player.currentExcavation;
    
    if (!excavation) {
      grid.innerHTML = '<p>Start a new excavation!</p>';
      return;
    }
    
    grid.innerHTML = '';
    grid.style.gridTemplateColumns = `repeat(${excavation.gridSize.cols}, 1fr)`;
    
    excavation.cells.forEach(cell => {
      const cellDiv = document.createElement('div');
      cellDiv.className = 'excavation-cell';
      cellDiv.dataset.x = cell.x;
      cellDiv.dataset.y = cell.y;
      
      if (cell.excavated) {
        cellDiv.classList.add('excavated');
        cellDiv.innerHTML = '<span class="ra ra-shovel"></span>';
      } else if (cell.discovered) {
        cellDiv.classList.add('discovered');
      }
      
      if (cell.artifacts.length > 0) {
        const marker = document.createElement('span');
        marker.className = 'artifact-marker';
        marker.innerHTML = '<span class="ra ra-gem"></span>';
        cellDiv.appendChild(marker);
      }
      
      if (cell.puzzles.length > 0) {
        const marker = document.createElement('span');
        marker.className = 'puzzle-marker';
        marker.innerHTML = '<span class="ra ra-rune-stone"></span>';
        cellDiv.appendChild(marker);
      }
      
      const depthIndicator = document.createElement('span');
      depthIndicator.className = 'depth-indicator';
      depthIndicator.textContent = `${Math.floor(cell.currentDepth)}m`;
      cellDiv.appendChild(depthIndicator);
      
      grid.appendChild(cellDiv);
    });
  }

  handleCellClick(x, y) {
    const excavation = this.player.currentExcavation;
    if (!excavation) return;
    
    const result = excavation.excavateCell(x, y, this.selectedTool);
    
    if (result.success) {
      const tool = this.player.tools[this.selectedTool];
      if (tool && tool.unlocked) {
        tool.use();
      }
      
      if (result.discoveries && result.discoveries.length > 0) {
        this.showDiscoveries(result.discoveries);
      }
      
      this.renderGrid();
      this.updateUI();
    } else {
      console.log(result.message);
    }
  }

  showDiscoveries(discoveries) {
    const panel = document.getElementById('artifact-discovery');
    const list = document.getElementById('discoveries-list');
    
    list.innerHTML = '';
    discoveries.forEach(d => {
      const item = document.createElement('div');
      item.className = 'discovery-item';
      
      if (d.type === 'artifact') {
        item.innerHTML = `
          <span class="ra ra-gem"></span>
          <strong>${d.item.name}</strong>
          <span class="rarity-${d.item.rarity}">${d.item.rarity}</span>
        `;
      } else if (d.type === 'puzzle') {
        item.innerHTML = `
          <span class="ra ra-puzzle"></span>
          <strong>${d.item.type} Puzzle</strong>
          <span>Difficulty: ${d.item.difficulty}</span>
        `;
      }
      
      list.appendChild(item);
    });
    
    panel.classList.remove('hidden');
  }

  restTeam() {
    this.player.team.forEach(member => {
      member.rest();
    });
    this.updateUI();
  }

  showShop() {
    const modal = document.getElementById('shop-modal');
    const items = document.getElementById('shop-items');
    
    const shopItems = [
      { name: 'Pickaxe', icon: 'ra-knife', price: 200, tool: 'pickaxe' },
      { name: 'Chisel', icon: 'ra-saw', price: 150, tool: 'chisel' },
      { name: 'Pump', icon: 'ra-bubble', price: 300, tool: 'pump' },
      { name: 'Repair Kit', icon: 'ra-wrench', price: 50 }
    ];
    
    items.innerHTML = shopItems.map(item => `
      <div class="shop-item" data-item="${item.tool || 'repair'}">
        <span class="ra ${item.icon}"></span>
        <div class="shop-item-name">${item.name}</div>
        <div class="shop-item-price"><span class="ra ra-coins"></span> ${item.price}</div>
      </div>
    `).join('');
    
    items.querySelectorAll('.shop-item').forEach(el => {
      el.addEventListener('click', () => this.buyItem(el.dataset.item));
    });
    
    modal.classList.remove('hidden');
  }

  buyItem(item) {
    const prices = { pickaxe: 200, chisel: 150, pump: 300, repair: 50 };
    
    if (this.player.gold >= prices[item]) {
      this.player.gold -= prices[item];
      
      if (item !== 'repair') {
        this.player.tools[item].unlocked = true;
      } else {
        Object.values(this.player.tools).forEach(tool => {
          if (tool.unlocked) {
            tool.durability = tool.maxDurability;
          }
        });
      }
      
      this.updateUI();
      document.getElementById('shop-modal').classList.add('hidden');
    }
  }

  showMuseum() {
    const modal = document.getElementById('museum-modal');
    const exhibits = document.getElementById('museum-exhibits');
    const stats = document.getElementById('museum-stats');
    
    exhibits.innerHTML = this.player.artifacts.length > 0 
      ? this.player.artifacts.map(a => `
        <div class="shop-item">
          <span class="ra ra-gem"></span>
          <div class="shop-item-name">${a.name}</div>
          <div class="shop-item-price">${a.rarity}</div>
        </div>
      `).join('')
      : '<p>No artifacts in museum yet!</p>';
    
    stats.innerHTML = `
      <p>Total Artifacts: ${this.player.artifacts.length}</p>
      <p>Gold: ${this.player.gold}</p>
    `;
    
    modal.classList.remove('hidden');
  }

  updateUI() {
    document.getElementById('level').textContent = this.player.level;
    document.getElementById('experience').textContent = `${this.player.experience}/500`;
    document.getElementById('gold').textContent = this.player.gold;
    
    const excavation = this.player.currentExcavation;
    const reputation = excavation ? Math.floor(excavation.completion) : 50;
    document.getElementById('reputation').textContent = reputation;
    
    this.renderTools();
    this.renderTeam();
  }

  renderTools() {
    const container = document.getElementById('tools-container');
    const toolIcons = {
      shovel: 'ra-shovel',
      pickaxe: 'ra-knife',
      chisel: 'ra-saw',
      brush: 'ra-paintbrush',
      pump: 'ra-bubble'
    };
    
    container.innerHTML = '';
    
    Object.entries(this.player.tools).forEach(([key, tool]) => {
      if (!tool.unlocked) return;
      
      const toolDiv = document.createElement('div');
      toolDiv.className = 'tool';
      if (key === this.selectedTool) {
        toolDiv.classList.add('selected');
      }
      if (tool.isBroken()) {
        toolDiv.classList.add('broken');
      }
      
      toolDiv.innerHTML = `
        <span class="ra ${toolIcons[key]}"></span>
        <div class="tool-name">${key}</div>
        <div class="tool-durability">${tool.durability}/${tool.maxDurability}</div>
      `;
      
      toolDiv.addEventListener('click', () => {
        if (!tool.isBroken()) {
          this.selectedTool = key;
          this.renderTools();
        }
      });
      
      container.appendChild(toolDiv);
    });
  }

  renderTeam() {
    const container = document.getElementById('team-members');
    
    container.innerHTML = this.player.team.map(member => `
      <div class="team-member">
        <div class="team-member-name">${member.name}</div>
        <div class="team-member-role">${member.role}</div>
        <div class="team-member-stats">
          <span>XP: ${member.experience}</span>
          <span>Lvl: ${member.level}</span>
        </div>
        <div class="energy-bar">
          <div class="energy-fill" style="width: ${member.energy}%"></div>
        </div>
      </div>
    `).join('');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.game = new AncientRuinsGame();
});
