# Mystic Garden - Plant Growth & Harvesting Puzzle
## Technical Specification for Game Generation

## Game Overview
A relaxing turn-based grid game where players cultivate magical plants, combine them to create hybrids, and harvest rare ingredients for potions.

## Technical Stack
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Storage:** LocalStorage (client) + Flat files (JSON/CSV/XML for export/import)
- **Graphics:** CSS3 animations, SVG icons, emoji decorations

## File Structure
```
mystic-garden/
├── index.html              # Main game interface
├── css/
│   └── styles.css          # Game styling and animations
├── js/
│   ├── game.js            # Main game logic
│   ├── plants.js          # Plant data and combinations
│   ├── ui.js              # UI rendering and updates
│   └── storage.js         # Save/load functionality
├── data/                   # Flat file storage directory
│   ├── savegame.json      # Auto-save file
│   ├── saves/             # Manual saves directory
│   │   ├── save1.json
│   │   ├── save2.json
│   │   └── ...
│   ├── export/            # Exported games
│   │   ├── game_export.json
│   │   ├── game_export.csv
│   │   └── game_export.xml
│   └── leaderboard.json   # Local leaderboard (shared via file exchange)
└── AGENTS.md              # Agent instructions
```

## Core Game Classes (JavaScript)

### Plant Class
```javascript
class Plant {
  constructor(type, x, y) {
    this.id = Date.now() + Math.random();
    this.type = type;
    this.x = x;
    this.y = y;
    this.growthStage = 0; // 0-5
    this.maxGrowth = 5;
    this.waterLevel = 50; // 0-100
    this.sunlightLevel = 50; // 0-100
    this.quality = 'common'; // common, rare, legendary
    this.mutation = null; // Special mutations
  }

  canGrow() {
    return this.waterLevel > 20 && this.sunlightLevel > 20 && this.growthStage < this.maxGrowth;
  }

  grow() {
    if (this.canGrow()) {
      this.growthStage++;
      this.waterLevel -= 10;
      this.sunlightLevel -= 5;
      return true;
    }
    return false;
  }

  canHarvest() {
    return this.growthStage >= this.maxGrowth;
  }
}
```

### GardenGrid Class
```javascript
class GardenGrid {
  constructor(rows, cols) {
    this.rows = rows;
    this.cols = cols;
    this.cells = [];
    this.seasons = ['spring', 'summer', 'autumn', 'winter'];
    this.currentSeason = 0;
    this.dayCount = 0;
    this.initializeGrid();
  }

  initializeGrid() {
    this.cells = Array(this.rows).fill(null).map(() => Array(this.cols).fill(null));
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        this.cells[y][x] = {
          soil: this.getRandomSoilType(),
          plant: null,
          waterLevel: 30,
          locked: false
        };
      }
    }
  }

  getRandomSoilType() {
    const soils = ['normal', 'fertile', 'dry', 'magical'];
    return soils[Math.floor(Math.random() * soils.length)];
  }

  plantSeed(plantType, x, y) {
    if (!this.cells[y][x].plant && !this.cells[y][x].locked) {
      this.cells[y][x].plant = new Plant(plantType, x, y);
      return true;
    }
    return false;
  }

  waterPlant(x, y) {
    if (this.cells[y][x].plant) {
      this.cells[y][x].plant.waterLevel = Math.min(100, this.cells[y][x].plant.waterLevel + 30);
      this.cells[y][x].waterLevel = Math.min(100, this.cells[y][x].waterLevel + 20);
      return true;
    }
    return false;
  }

  harvestPlant(x, y) {
    if (this.cells[y][x].plant && this.cells[y][x].plant.canHarvest()) {
      const plant = this.cells[y][x].plant;
      this.cells[y][x].plant = null;
      return plant;
    }
    return null;
  }

  tryCombine(x1, y1, x2, y2) {
    const plant1 = this.cells[y1][x1].plant;
    const plant2 = this.cells[y2][x2].plant;

    if (plant1 && plant2 && plant1.canHarvest() && plant2.canHarvest()) {
      const result = this.getHybridResult(plant1.type, plant2.type);
      if (result) {
        this.cells[y1][x1].plant = new Plant(result, x1, y1);
        this.cells[y2][x2].plant = null;
        return result;
      }
    }
    return null;
  }

  getHybridResult(type1, type2) {
    const combinations = {
      'rose+lavender': 'moonflower',
      'rose+sunflower': 'firebloom',
      'lavender+sunflower': 'starflower',
      // ... more combinations
    };
    const key = [type1, type2].sort().join('+');
    return combinations[key] || null;
  }

  advanceDay() {
    this.dayCount++;
    
    // Seasonal changes
    if (this.dayCount % 7 === 0) {
      this.currentSeason = (this.currentSeason + 1) % 4;
    }

    // Plant growth
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const cell = this.cells[y][x];
        
        // Natural water evaporation
        cell.waterLevel = Math.max(0, cell.waterLevel - 5);
        
        // Plant growth
        if (cell.plant) {
          cell.plant.sunlightLevel = this.getSeasonalSunlight();
          if (Math.random() < 0.3) { // 30% chance to grow each day
            cell.plant.grow();
          }
          
          // Random mutation chance
          if (Math.random() < 0.01 && !cell.plant.mutation) {
            cell.plant.mutation = this.getRandomMutation();
          }
        }
      }
    }

    return {
      season: this.seasons[this.currentSeason],
      day: this.dayCount,
      plantsGrown: this.getGrownPlantCount()
    };
  }

  getSeasonalSunlight() {
    const seasonModifiers = {
      spring: 50,
      summer: 80,
      autumn: 40,
      winter: 20
    };
    return seasonModifiers[this.seasons[this.currentSeason]] + Math.floor(Math.random() * 20);
  }

  getRandomMutation() {
    const mutations = ['golden', 'giant', 'crystalline', 'singing', 'floating'];
    return mutations[Math.floor(Math.random() * mutations.length)];
  }

  getGrownPlantCount() {
    let count = 0;
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (this.cells[y][x].plant && this.cells[y][x].plant.canHarvest()) {
          count++;
        }
      }
    }
    return count;
  }
}
```

### PlayerProgress Class
```javascript
class PlayerProgress {
  constructor() {
    this.level = 1;
    this.experience = 0;
    this.gold = 100;
    this.seeds = {
      'rose': 5,
      'lavender': 3,
      'sunflower': 4
    };
    this.unlockedPlants = ['rose', 'lavender', 'sunflower'];
    this.unlockedGardenExpansions = 1;
    this.gardenSize = { rows: 5, cols: 6 };
    this.achievements = [];
    this.completion = {
      'rose': 0,
      'lavender': 0,
      'sunflower': 0
    };
    this.specialDecorations = [];
  }

  addExperience(amount) {
    this.experience += amount;
    const newLevel = Math.floor(this.experience / 100) + 1;
    if (newLevel > this.level) {
      this.level = newLevel;
      this.levelUpRewards();
      return true;
    }
    return false;
  }

  levelUpRewards() {
    this.gold += this.level * 20;
    // Unlock new seeds or garden expansion
    if (this.level % 5 === 0) {
      this.unlockRandomPlant();
    }
    if (this.level % 3 === 0) {
      this.unlockedGardenExpansions++;
      this.gardenSize.rows += 1;
      this.gardenSize.cols += 1;
    }
  }

  unlockRandomPlant() {
    const lockedPlants = this.getAllPlants().filter(p => !this.unlockedPlants.includes(p));
    if (lockedPlants.length > 0) {
      const newPlant = lockedPlants[Math.floor(Math.random() * lockedPlants.length)];
      this.unlockedPlants.push(newPlant);
      this.seeds[newPlant] = 3;
      return newPlant;
    }
    return null;
  }

  addSeed(type, amount = 1) {
    if (!this.seeds[type]) {
      this.seeds[type] = 0;
    }
    this.seeds[type] += amount;
  }

  removeSeed(type) {
    if (this.seeds[type] && this.seeds[type] > 0) {
      this.seeds[type]--;
      return true;
    }
    return false;
  }

  getAllPlants() {
    return ['rose', 'lavender', 'sunflower', 'moonflower', 'firebloom', 'starflower', 
            'crystalbloom', 'shadowpetal', 'goldenrose', 'frostbloom'];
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
  <title>Mystic Garden</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <div id="game-container">
    <div id="header">
      <div class="stats-bar">
        <div class="stat">
          <span class="icon">🌟</span>
          <span id="level">1</span>
        </div>
        <div class="stat">
          <span class="icon">⚡</span>
          <span id="experience">0/100</span>
        </div>
        <div class="stat">
          <span class="icon">🪙</span>
          <span id="gold">100</span>
        </div>
      </div>
      <div class="season-info">
        <span id="season-icon">🌸</span>
        <span id="season-name">Spring</span>
        <span id="day-count">Day 1</span>
      </div>
    </div>

    <div id="main-game">
      <div id="garden-grid">
        <!-- Grid cells generated by JavaScript -->
      </div>
    </div>

    <div id="inventory-panel">
      <h3>🌱 Seeds</h3>
      <div id="seeds-container">
        <!-- Seeds generated by JavaScript -->
      </div>
      <h3>🎒 Tools</h3>
      <div id="tools-container">
        <button class="tool active" data-tool="plant">🌱 Plant</button>
        <button class="tool" data-tool="water">💧 Water</button>
        <button class="tool" data-tool="harvest">🌾 Harvest</button>
        <button class="tool" data-tool="combine">✨ Combine</button>
      </div>
    </div>

    <div id="action-buttons">
      <button id="next-day-btn">🌅 Next Day</button>
      <button id="shop-btn">🏪 Shop</button>
      <button id="recipe-btn">📜 Recipes</button>
      <button id="achievements-btn">🏆 Achievements</button>
    </div>
  </div>

  <!-- Modal Templates -->
  <div id="shop-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏪 Garden Shop</h2>
      <div id="shop-items"></div>
    </div>
  </div>

  <div id="recipe-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>📜 Recipe Book</h2>
      <div id="recipes"></div>
    </div>
  </div>

  <script src="js/plants.js"></script>
  <script src="js/storage.js"></script>
  <script src="js/game.js"></script>
  <script src="js/ui.js"></script>
</body>
</html>
```

## Plant Data Configuration (plants.js)

```javascript
const PLANT_TYPES = {
  'rose': {
    name: 'Rose',
    icon: '🌹',
    growthStages: 5,
    waterNeed: 50,
    sunNeed: 60,
    harvestValue: 10,
    goldValue: 15,
    description: 'Beautiful rose flowers'
  },
  'lavender': {
    name: 'Lavender',
    icon: '💜',
    growthStages: 5,
    waterNeed: 40,
    sunNeed: 50,
    harvestValue: 8,
    goldValue: 12,
    description: 'Relaxing lavender plants'
  },
  'sunflower': {
    name: 'Sunflower',
    icon: '🌻',
    growthStages: 5,
    waterNeed: 60,
    sunNeed: 80,
    harvestValue: 12,
    goldValue: 18,
    description: 'Cheerful sunflowers'
  },
  'moonflower': {
    name: 'Moonflower',
    icon: '🌙',
    growthStages: 6,
    waterNeed: 30,
    sunNeed: 20,
    harvestValue: 15,
    goldValue: 25,
    description: 'Mystical moon-blooming flowers',
    rare: true
  },
  'firebloom': {
    name: 'Firebloom',
    icon: '🔥',
    growthStages: 6,
    waterNeed: 70,
    sunNeed: 90,
    harvestValue: 20,
    goldValue: 35,
    description: 'Hot flaming flowers',
    rare: true
  },
  'starflower': {
    name: 'Starflower',
    icon: '⭐',
    growthStages: 6,
    waterNeed: 45,
    sunNeed: 55,
    harvestValue: 18,
    goldValue: 30,
    description: 'Glowing star-shaped flowers',
    rare: true
  }
};

const PLANT_COMBINATIONS = [
  { parents: ['rose', 'lavender'], result: 'moonflower' },
  { parents: ['rose', 'sunflower'], result: 'firebloom' },
  { parents: ['lavender', 'sunflower'], result: 'starflower' },
  { parents: ['moonflower', 'firebloom'], result: 'crystalbloom' },
  { parents: ['starflower', 'moonflower'], result: 'shadowpetal' },
  { parents: ['firebloom', 'starflower'], result: 'goldenrose' }
];

const SEASONS = {
  spring: { icon: '🌸', modifier: 1.2, name: 'Spring' },
  summer: { icon: '☀️', modifier: 1.5, name: 'Summer' },
  autumn: { icon: '🍂', modifier: 0.8, name: 'Autumn' },
  winter: { icon: '❄️', modifier: 0.5, name: 'Winter' }
};
```

## CSS Styling Requirements (styles.css)

```css
/* Core Layout */
body {
  font-family: 'Arial', sans-serif;
  margin: 0;
  padding: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  color: #333;
}

#game-container {
  max-width: 800px;
  margin: 20px auto;
  padding: 20px;
  background: white;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
}

/* Grid System */
#garden-grid {
  display: grid;
  gap: 5px;
  margin: 20px 0;
  background: #8B4513;
  padding: 10px;
  border-radius: 10px;
}

.garden-cell {
  aspect-ratio: 1;
  background: #8B4513;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
}

.garden-cell:hover {
  transform: scale(1.05);
  box-shadow: 0 5px 15px rgba(0,0,0,0.3);
}

.garden-cell.fertile {
  background: #654321;
  border: 2px solid #228B22;
}

.garden-cell.magical {
  background: #4B0082;
  border: 2px solid #9932CC;
}

/* Plant Visuals */
.plant {
  font-size: 2rem;
  position: relative;
  animation: grow 0.5s ease;
}

@keyframes grow {
  from { transform: scale(0); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.growth-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  font-size: 0.7rem;
  background: rgba(255,255,255,0.8);
  padding: 2px 4px;
  border-radius: 3px;
}

.water-level {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #4169E1;
}

/* Tools Panel */
#tools-container {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.tool {
  padding: 10px 15px;
  border: none;
  border-radius: 8px;
  background: #f0f0f0;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
}

.tool.active {
  background: #4CAF50;
  color: white;
  transform: scale(1.05);
}

/* Seeds Container */
#seeds-container {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 15px;
}

.seed {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 8px 12px;
  background: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.seed:hover {
  background: #e9e9e9;
  transform: translateY(-2px);
}

.seed.selected {
  border-color: #4CAF50;
  background: #e8f5e9;
}

.seed-count {
  background: #4CAF50;
  color: white;
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 0.8rem;
}

/* Modal Styles */
.modal {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.5);
  z-index: 1000;
}

.modal.hidden {
  display: none;
}

.modal-content {
  background: white;
  max-width: 600px;
  margin: 100px auto;
  padding: 20px;
  border-radius: 10px;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 10px;
  right: 15px;
  font-size: 24px;
  cursor: pointer;
  color: #666;
}

/* Responsive Design */
@media (max-width: 600px) {
  #game-container {
    margin: 10px;
    padding: 10px;
  }
  
  .plant {
    font-size: 1.5rem;
  }
  
  .stat {
    font-size: 0.9rem;
  }
}
```

## Storage System (JSON/CSV/XML)

### Save System (storage.js)
```javascript
class StorageManager {
  constructor() {
    this.storageKey = 'mystic_garden_save';
    this.autoSaveKey = 'mystic_garden_autosave';
    this.savesDirectory = 'saves/';
    this.exportDirectory = 'export/';
    this.leaderboardKey = 'mystic_garden_leaderboard';
  }

  // Auto-save to localStorage
  autoSave(gameData) {
    const saveData = {
      timestamp: Date.now(),
      data: gameData
    };
    localStorage.setItem(this.autoSaveKey, JSON.stringify(saveData));
    return { success: true };
  }

  // Manual save to localStorage
  manualSave(saveName, gameData) {
    const allSaves = this.getAllSaves();
    const newSave = {
      id: Date.now(),
      name: saveName,
      timestamp: Date.now(),
      data: gameData
    };
    allSaves.push(newSave);
    localStorage.setItem(this.storageKey, JSON.stringify(allSaves));
    return { success: true, saveId: newSave.id };
  }

  // Load from localStorage
  loadFromStorage(saveId = null) {
    if (saveId) {
      const allSaves = this.getAllSaves();
      const save = allSaves.find(s => s.id === saveId);
      if (save) return save.data;
    } else {
      const autoSave = JSON.parse(localStorage.getItem(this.autoSaveKey));
      if (autoSave) return autoSave.data;
    }
    return null;
  }

  // Get all manual saves
  getAllSaves() {
    const saves = localStorage.getItem(this.storageKey);
    return saves ? JSON.parse(saves) : [];
  }

  // Delete save
  deleteSave(saveId) {
    const allSaves = this.getAllSaves();
    const index = allSaves.findIndex(s => s.id === saveId);
    if (index !== -1) {
      allSaves.splice(index, 1);
      localStorage.setItem(this.storageKey, JSON.stringify(allSaves));
      return true;
    }
    return false;
  }

  // Export as JSON
  exportAsJSON(saveName, gameData) {
    const exportData = {
      name: saveName,
      exportDate: Date.now(),
      version: '1.0',
      data: gameData
    };
    const jsonString = JSON.stringify(exportData, null, 2);
    this.downloadFile(`${saveName}.json`, jsonString, 'application/json');
    return { success: true };
  }

  // Export as CSV
  exportAsCSV(saveName, gameData) {
    const csv = this.convertToCSV(gameData);
    this.downloadFile(`${saveName}.csv`, csv, 'text/csv');
    return { success: true };
  }

  // Export as XML
  exportAsXML(saveName, gameData) {
    const xml = this.convertToXML(saveName, gameData);
    this.downloadFile(`${saveName}.xml`, xml, 'application/xml');
    return { success: true };
  }

  convertToCSV(gameData) {
    let csv = 'key,value\n';
    const flatData = this.flattenObject(gameData);
    Object.entries(flatData).forEach(([key, value]) => {
      csv += `"${key}","${value}"\n`;
    });
    return csv;
  }

  convertToXML(saveName, gameData) {
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<gameSave>\n`;
    xml += `  <name>${saveName}</name>\n`;
    xml += `  <exportDate>${Date.now()}</exportDate>\n`;
    xml += `  <data>\n`;
    xml += this.objectToXML(gameData, '    ');
    xml += `  </data>\n`;
    xml += `</gameSave>`;
    return xml;
  }

  objectToXML(obj, indent = '') {
    let xml = '';
    Object.entries(obj).forEach(([key, value]) => {
      if (typeof value === 'object' && value !== null) {
        xml += `${indent}<${key}>\n`;
        xml += this.objectToXML(value, indent + '  ');
        xml += `${indent}</${key}>\n`;
      } else {
        xml += `${indent}<${key}>${value}</${key}>\n`;
      }
    });
    return xml;
  }

  flattenObject(obj, prefix = '') {
    const result = {};
    Object.entries(obj).forEach(([key, value]) => {
      const newKey = prefix ? `${prefix}.${key}` : key;
      if (typeof value === 'object' && value !== null) {
        Object.assign(result, this.flattenObject(value, newKey));
      } else {
        result[newKey] = value;
      }
    });
    return result;
  }

  downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Local leaderboard
  updateLeaderboard(playerData) {
    const leaderboard = this.getLeaderboard();
    const existingPlayer = leaderboard.find(p => p.name === playerData.name);
    
    if (existingPlayer) {
      if (playerData.score > existingPlayer.score) {
        existingPlayer.score = playerData.score;
        existingPlayer.level = playerData.level;
      }
    } else {
      leaderboard.push({
        name: playerData.name,
        score: playerData.score,
        level: playerData.level,
        date: Date.now()
      });
    }
    
    leaderboard.sort((a, b) => b.score - a.score);
    localStorage.setItem(this.leaderboardKey, JSON.stringify(leaderboard.slice(0, 50))); // Top 50
    return { success: true };
  }

  getLeaderboard() {
    const leaderboard = localStorage.getItem(this.leaderboardKey);
    return leaderboard ? JSON.parse(leaderboard) : [];
  }
}
```

## Implementation Priority

### Phase 1: Core Gameplay (Week 1-2)
- Create grid system and cell interaction
- Implement Plant class with basic growth
- Add seed planting and watering mechanics
- Create plant data configuration

### Phase 2: Advanced Mechanics (Week 2-3)
- Add harvest and collection system
- Implement plant combination system
- Add seasonal effects
- Create weather conditions

### Phase 3: Progression & Economy (Week 3-4)
- Implement player progression system
- Add shop functionality
- Create recipe system
- Implement achievements

### Phase 4: Polish & Features (Week 4-5)
- Add animations and visual effects
- Implement save/load system
- Add modal interfaces
- Create tutorial system

### Phase 5: Storage & Export (Week 5-6)
- Implement JSON/CSV/XML export
- Create import functionality
- Add local leaderboard
- Performance optimization

## Testing Requirements

1. **Unit Tests:**
   - Plant growth mechanics
   - Combination logic
   - Experience calculation
   - Save/load functionality

2. **Integration Tests:**
   - Complete game flow
   - Storage system (JSON/CSV/XML)
   - Cross-browser compatibility

3. **User Testing:**
   - Mobile responsiveness
   - Touch interactions
   - Game balance

## Performance Considerations

- Lazy loading of plant graphics
- Efficient grid rendering
- Debounced save operations
- Optimized animations

## Accessibility Features

- High contrast mode
- Large touch targets (min 44px)
- Keyboard navigation support
- Screen reader compatibility

## Launch Checklist

- [ ] All core mechanics implemented
- [ ] Save/load system working (JSON/CSV/XML)
- [ ] Export functionality complete
- [ ] Mobile responsive design
- [ ] Tutorial system complete
- [ ] Achievement system functional
- [ ] No critical bugs
- [ ] Performance optimized
- [ ] Accessibility tested
- [ ] AGENTS.md complete and clear