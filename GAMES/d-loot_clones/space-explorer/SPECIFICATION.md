# Space Explorer - Planet Discovery & Resource Collection
## Technical Specification for Game Generation

## Game Overview
A turn-based grid-based space exploration game where players scan planets, establish colonies, and build a galactic empire through strategic resource management.

## Technical Stack
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Storage:** LocalStorage (client) + Flat files (JSON/CSV/XML for export/import)
- **Graphics:** CSS3 animations, SVG icons, star field effects

## File Structure
```
space-explorer/
├── index.html              # Main game interface
├── css/
│   ├── main.css           # Main styling
│   ├── animations.css     # Space effects and animations
├── js/
│   ├── game.js            # Core game logic
│   ├── galaxy.js          # Galaxy generation and management
│   ├── planets.js         # Planet data and properties
│   ├── colony.js          # Colony management
│   ├── research.js        # Technology tree
│   ├── ui.js              # UI rendering
│   └── storage.js         # Save/load functionality
├── data/
│   ├── savegame.json       # Current save file
│   ├── saves/
│   │   ├── save1.json
│   │   └── save2.json
│   ├── export/
│   │   ├── game_export.json
│   │   ├── game_export.csv
│   │   └── game_export.xml
│   └── leaderboard.json
│   └── import/
│       ├── import.json
│       └── import.csv
```

## Core Game Classes (JavaScript)

### Planet Class
```javascript
class Planet {
  constructor(id, type, x, y) {
    this.id = id;
    this.type = type;
    this.x = x;
    this.y = y;
    this.scanned = false;
    this.colonized = false;
    this.colonyLevel = 0;
    this.resources = this.generateResources();
    this.dangers = this.generateDangers();
    this.temperature = Math.floor(Math.random() * 200) - 100; // -100 to 100
    this.atmosphere = this.generateAtmosphere();
    this.gravity = Math.floor(Math.random() * 20) + 5; // 0.5g to 2.5g
    this.specialFeatures = this.generateSpecialFeatures();
    this.alienLife = null;
    this.population = 0;
    this.production = { minerals: 0, energy: 0, research: 0, food: 0 };
  }

  generateResources() {
    const baseResources = {
      minerals: Math.floor(Math.random() * 100) + 20,
      energy: Math.floor(Math.random() * 80) + 10,
      rare: Math.floor(Math.random() * 30) + 1,
      food: Math.floor(Math.random() * 60) + 10
    };

    // Modify based on planet type
    switch(this.type) {
      case 'terran':
        baseResources.food += 30;
        baseResources.minerals += 20;
        break;
      case 'volcanic':
        baseResources.energy += 40;
        baseResources.minerals += 30;
        baseResources.food -= 20;
        break;
      case 'ice':
        baseResources.energy += 20;
        baseResources.rare += 20;
        baseResources.food -= 30;
        break;
      case 'gas':
        baseResources.energy += 50;
        baseResources.minerals -= 40;
        baseResources.food -= 40;
        break;
    }

    return {
      ...baseResources,
      current: { ...baseResources } // Track current reserves
    };
  }

  generateDangers() {
    const dangers = [];
    if (this.type === 'volcanic' && Math.random() < 0.6) {
      dangers.push('eruption');
    }
    if (this.type === 'ice' && Math.random() < 0.4) {
      dangers.push('avalanche');
    }
    if (this.temperature < -50 && Math.random() < 0.3) {
      dangers.push('extreme_cold');
    }
    if (this.gravity > 1.5 && Math.random() < 0.3) {
      dangers.push('high_gravity');
    }
    return dangers;
  }

  generateAtmosphere() {
    const atmospheres = ['breathable', 'toxic', 'thin', 'dense', 'corrosive'];
    const weights = [0.2, 0.3, 0.2, 0.2, 0.1];
    
    let random = Math.random();
    for (let i = 0; i < atmospheres.length; i++) {
      if (random < weights[i]) {
        return atmospheres[i];
      }
      random -= weights[i];
    }
    return 'none';
  }

  generateSpecialFeatures() {
    const features = [];
    const possibleFeatures = [
      'ancient_ruins', 'crystal_caves', 'magnetic_storms', 
      'underground_oceans', 'alien_artifacts', 'energy_vortices'
    ];
    
    const numFeatures = Math.floor(Math.random() * 2) + 1;
    for (let i = 0; i < numFeatures; i++) {
      const feature = possibleFeatures[Math.floor(Math.random() * possibleFeatures.length)];
      if (!features.includes(feature)) {
        features.push(feature);
      }
    }
    
    return features;
  }

  canColonize(techLevel) {
    if (this.colonized) return false;
    if (this.atmosphere === 'breathable') return true;
    
    const requirements = {
      'thin': 2,
      'toxic': 4,
      'dense': 3,
      'corrosive': 5,
      'none': 6
    };
    
    return techLevel >= (requirements[this.atmosphere] || 10);
  }

  colonize() {
    this.colonized = true;
    this.colonyLevel = 1;
    this.population = 100;
    this.production = this.calculateProduction();
  }

  upgradeColony() {
    if (this.colonyLevel < 5) {
      this.colonyLevel++;
      this.population += 100 * this.colonyLevel;
      this.production = this.calculateProduction();
      return true;
    }
    return false;
  }

  calculateProduction() {
    const baseProduction = {
      minerals: 10 * this.colonyLevel,
      energy: 5 * this.colonyLevel,
      research: 3 * this.colonyLevel,
      food: 8 * this.colonyLevel
    };

    // Modify based on planet properties
    baseProduction.minerals *= (1 + this.resources.minerals / 200);
    baseProduction.energy *= (1 + this.resources.energy / 200);
    baseProduction.food *= (1 + this.resources.food / 200);

    // Apply special features
    this.specialFeatures.forEach(feature => {
      switch(feature) {
        case 'crystal_caves':
          baseProduction.minerals *= 1.5;
          break;
        case 'energy_vortices':
          baseProduction.energy *= 2;
          break;
        case 'ancient_ruins':
          baseProduction.research *= 2;
          break;
      }
    });

    return baseProduction;
  }

  scan() {
    this.scanned = true;
    if (Math.random() < 0.15) {
      this.alienLife = this.generateAlienLife();
    }
    return {
      type: this.type,
      resources: this.resources,
      dangers: this.dangers,
      atmosphere: this.atmosphere,
      temperature: this.temperature,
      gravity: this.gravity,
      specialFeatures: this.specialFeatures,
      alienLife: this.alienLife
    };
  }

  generateAlienLife() {
    const alienTypes = [
      { name: 'Xenomorphs', hostile: true, intelligence: 2 },
      { name: 'Crystal Beings', hostile: false, intelligence: 5 },
      { name: 'Energy Entities', hostile: false, intelligence: 4 },
      { name: 'Swarm Insects', hostile: true, intelligence: 1 },
      { name: 'Ancient Guardians', hostile: true, intelligence: 6 }
    ];
    
    return alienTypes[Math.floor(Math.random() * alienTypes.length)];
  }

  extractResources(resourceType, amount) {
    if (this.resources.current[resourceType] >= amount) {
      this.resources.current[resourceType] -= amount;
      return amount;
    }
    const extracted = this.resources.current[resourceType];
    this.resources.current[resourceType] = 0;
    return extracted;
  }

  nextTurn() {
    if (this.colonized) {
      this.population = Math.floor(this.population * 1.01); // 1% growth
      this.production = this.calculateProduction();
      
      // Extract resources
      this.resources.current.minerals += this.production.minerals * 0.1;
      this.resources.current.energy += this.production.energy * 0.1;
      this.resources.current.research += this.production.research * 0.1;
      this.resources.current.food += this.production.food * 0.1;
      
      // Deplete resources over time
      Object.keys(this.resources.current).forEach(key => {
        this.resources.current[key] = Math.min(
          this.resources[key],
          this.resources.current[key] + this.production[key] * 0.05
        );
      });
      
      return this.production;
    }
    return null;
  }
}
```

### Galaxy Class
```javascript
class Galaxy {
  constructor(rows, cols) {
    this.rows = rows;
    this.cols = cols;
    this.planets = [];
    this.stars = [];
    this.generateGalaxy();
    this.exploredSectors = new Set();
    this.currentX = Math.floor(cols / 2);
    this.currentY = Math.floor(rows / 2);
  }

  generateGalaxy() {
    // Generate stars
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (Math.random() < 0.3) { // 30% chance of star
          this.stars.push({ x, y, type: this.getRandomStarType() });
        }
      }
    }

    // Generate planets
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (!this.hasStarAt(x, y) && Math.random() < 0.2) { // 20% chance of planet
          this.planets.push(new Planet(this.planets.length, this.getRandomPlanetType(), x, y));
        }
      }
    }
  }

  getRandomStarType() {
    const types = ['yellow', 'red', 'blue', 'white', 'orange'];
    return types[Math.floor(Math.random() * types.length)];
  }

  getRandomPlanetType() {
    const types = ['terran', 'volcanic', 'ice', 'gas', 'barren'];
    const weights = [0.25, 0.2, 0.2, 0.2, 0.15];
    
    let random = Math.random();
    for (let i = 0; i < types.length; i++) {
      if (random < weights[i]) {
        return types[i];
      }
      random -= weights[i];
    }
    return 'barren';
  }

  hasStarAt(x, y) {
    return this.stars.some(star => star.x === x && star.y === y);
  }

  getPlanetAt(x, y) {
    return this.planets.find(planet => planet.x === x && planet.y === y);
  }

  exploreRadius(radius) {
    const newDiscoveries = [];
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = this.currentX + dx;
        const ny = this.currentY + dy;
        const key = `${nx},${ny}`;
        
        if (nx >= 0 && nx < this.cols && ny >= 0 && ny < this.rows) {
          if (!this.exploredSectors.has(key)) {
            this.exploredSectors.add(key);
            const planet = this.getPlanetAt(nx, ny);
            if (planet) {
              newDiscoveries.push(planet);
            }
          }
        }
      }
    }
    return newDiscoveries;
  }

  moveToSector(x, y) {
    if (x >= 0 && x < this.cols && y >= 0 && y < this.rows) {
      this.currentX = x;
      this.currentY = y;
      return true;
    }
    return false;
  }

  getVisiblePlanets() {
    return this.planets.filter(planet => 
      this.exploredSectors.has(`${planet.x},${planet.y}`)
    );
  }

  getColonizedPlanets() {
    return this.planets.filter(planet => planet.colonized);
  }

  getTotalProduction() {
    const total = { minerals: 0, energy: 0, research: 0, food: 0 };
    this.getColonizedPlanets().forEach(planet => {
      Object.keys(total).forEach(key => {
        total[key] += planet.production[key];
      });
    });
    return total;
  }
}
```

### Spaceship Class
```javascript
class Spaceship {
  constructor() {
    this.level = 1;
    this.energy = 100;
    this.maxEnergy = 100;
    this.cargo = {
      minerals: 0,
      energy: 50,
      rare: 0,
      artifacts: 0
    };
    this.maxCargo = 100;
    this.cargoCapacity = { minerals: 50, energy: 50, rare: 20, artifacts: 10 };
    this.scanningRange = 2;
    this.movementRange = 3;
    this.abilities = ['scan', 'colonize', 'harvest'];
    this.modules = [];
  }

  upgradeShip(upgradeType) {
    switch(upgradeType) {
      case 'engines':
        this.movementRange++;
        this.level++;
        break;
      case 'scanner':
        this.scanningRange++;
        this.level++;
        break;
      case 'cargo':
        this.maxCargo += 50;
        Object.keys(this.cargoCapacity).forEach(key => {
          this.cargoCapacity[key] += 25;
        });
        this.level++;
        break;
      case 'energy':
        this.maxEnergy += 50;
        this.energy = this.maxEnergy;
        this.level++;
        break;
    }
  }

  canScan() {
    return this.energy >= 10;
  }

  scan() {
    if (this.canScan()) {
      this.energy -= 10;
      return true;
    }
    return false;
  }

  canMove(distance) {
    return this.energy >= (distance * 5);
  }

  move(distance) {
    if (this.canMove(distance)) {
      this.energy -= (distance * 5);
      return true;
    }
    return false;
  }

  canColonize() {
    return this.energy >= 30;
  }

  colonize() {
    if (this.canColonize()) {
      this.energy -= 30;
      return true;
    }
    return false;
  }

  canHarvest() {
    return this.energy >= 15;
  }

  harvest() {
    if (this.canHarvest()) {
      this.energy -= 15;
      return true;
    }
    return false;
  }

  recharge(amount) {
    this.energy = Math.min(this.maxEnergy, this.energy + amount);
  }

  hasCargoSpace(resourceType) {
    const current = this.cargo[resourceType];
    const max = this.cargoCapacity[resourceType];
    const totalUsed = Object.values(this.cargo).reduce((a, b) => a + b, 0);
    return current < max && totalUsed < this.maxCargo;
  }

  addCargo(resourceType, amount) {
    if (this.hasCargoSpace(resourceType)) {
      const available = Math.min(
        amount,
        this.cargoCapacity[resourceType] - this.cargo[resourceType],
        this.maxCargo - Object.values(this.cargo).reduce((a, b) => a + b, 0)
      );
      
      if (available > 0) {
        this.cargo[resourceType] += available;
        return available;
      }
    }
    return 0;
  }

  unloadCargo(resourceType) {
    const amount = this.cargo[resourceType];
    this.cargo[resourceType] = 0;
    return amount;
  }

  nextTurn() {
    this.recharge(20); // Regenerate some energy
    return { energyRegenerated: 20 };
  }
}
```

### PlayerProgress Class
```javascript
class PlayerProgress {
  constructor() {
    this.level = 1;
    this.experience = 0;
    this.research = 0;
    this.techLevel = 1;
    this.unlockedTechs = [];
    this.gold = 500;
    this.achievements = [];
    this.missionsCompleted = 0;
    this.ships = [new Spaceship()];
    this.currentShipIndex = 0;
    this.galaxy = null;
    this.resources = {
      minerals: 100,
      energy: 200,
      rare: 10,
      artifacts: 0
    };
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

  addResearch(amount) {
    this.research += amount;
    const newTechLevel = Math.floor(this.research / 1000) + 1;
    if (newTechLevel > this.techLevel) {
      this.techLevel = newTechLevel;
      this.unlockNewTech();
      return true;
    }
    return false;
  }

  levelUpRewards() {
    this.gold += this.level * 100;
    // Random ship upgrade
    const upgrade = ['engines', 'scanner', 'cargo', 'energy'][Math.floor(Math.random() * 4)];
    this.getCurrentShip().upgradeShip(upgrade);
  }

  unlockNewTech() {
    const lockedTechs = this.getAllTechs().filter(tech => 
      !this.unlockedTechs.includes(tech.name) && 
      tech.requiredLevel <= this.techLevel
    );
    
    if (lockedTechs.length > 0) {
      const newTech = lockedTechs[Math.floor(Math.random() * lockedTechs.length)];
      this.unlockedTechs.push(newTech.name);
      return newTech;
    }
    return null;
  }

  getCurrentShip() {
    return this.ships[this.currentShipIndex];
  }

  addResource(resourceType, amount) {
    this.resources[resourceType] = (this.resources[resourceType] || 0) + amount;
  }

  completeMission(rewards) {
    this.missionsCompleted++;
    this.addExperience(rewards.experience || 100);
    this.addResearch(rewards.research || 50);
    this.gold += rewards.gold || 50;
    
    if (rewards.resources) {
      Object.keys(rewards.resources).forEach(key => {
        this.addResource(key, rewards.resources[key]);
      });
    }
  }

  getAllTechs() {
    return [
      { name: 'Atmospheric_Processing', requiredLevel: 2, effect: 'Unlock toxic atmosphere colonization' },
      { name: 'Deep_Space_Sensors', requiredLevel: 3, effect: 'Increase scanning range' },
      { name: 'Advanced_Life_Support', requiredLevel: 4, effect: 'Unlock thin atmosphere colonization' },
      { name: 'Warp_Drive', requiredLevel: 5, effect: 'Increase movement range' },
      { name: 'Planetary_Terraforming', requiredLevel: 6, effect: 'Unlock dense atmosphere colonization' },
      { name: 'Exotic_Matter_Harvesting', requiredLevel: 7, effect: 'Increase rare resource yield' },
      { name: 'Diplomatic_Programs', requiredLevel: 8, effect: 'Unlock alien diplomacy' }
    ];
  }
}
```

### MissionGenerator Class
```javascript
class MissionGenerator {
  constructor(galaxy) {
    this.galaxy = galaxy;
    this.missionTypes = [
      'explore', 'colonize', 'harvest', 'research', 'rescue'
    ];
  }

  generateMission() {
    const missionType = this.missionTypes[Math.floor(Math.random() * this.missionTypes.length)];
    
    switch(missionType) {
      case 'explore':
        return this.generateExploreMission();
      case 'colonize':
        return this.generateColonizeMission();
      case 'harvest':
        return this.generateHarvestMission();
      case 'research':
        return this.generateResearchMission();
      case 'rescue':
        return this.generateRescueMission();
    }
  }

  generateExploreMission() {
    const targetX = Math.floor(Math.random() * this.galaxy.cols);
    const targetY = Math.floor(Math.random() * this.galaxy.rows);
    
    return {
      id: Date.now(),
      type: 'explore',
      title: 'Explore Unknown Sector',
      description: `Discover what lies in sector (${targetX}, ${targetY})`,
      objective: { type: 'move', target: { x: targetX, y: targetY } },
      rewards: { experience: 150, gold: 75, research: 75 },
      difficulty: Math.ceil(Math.random() * 3)
    };
  }

  generateColonizeMission() {
    const planets = this.galaxy.getVisiblePlanets().filter(p => !p.colonized);
    const targetPlanet = planets[Math.floor(Math.random() * planets.length)];
    
    if (!targetPlanet) {
      return this.generateExploreMission(); // Fallback
    }
    
    return {
      id: Date.now(),
      type: 'colonize',
      title: 'Establish Colony',
      description: `Colonize the ${targetPlanet.type} planet at (${targetPlanet.x}, ${targetPlanet.y})`,
      objective: { type: 'colonize', targetPlanet: targetPlanet.id },
      rewards: { experience: 200, gold: 100, research: 100 },
      difficulty: 2
    };
  }

  generateHarvestMission() {
    const resources = ['minerals', 'energy', 'rare'];
    const targetResource = resources[Math.floor(Math.random() * resources.length)];
    const targetAmount = 50 + Math.floor(Math.random() * 100);
    
    return {
      id: Date.now(),
      type: 'harvest',
      title: `Harvest ${targetResource.charAt(0).toUpperCase() + targetResource.slice(1)}`,
      description: `Collect ${targetAmount} ${targetResource} from any planet`,
      objective: { type: 'collect', resource: targetResource, amount: targetAmount },
      rewards: { experience: 100, gold: 50, resources: { [targetResource]: 20 } },
      difficulty: 1
    };
  }

  generateResearchMission() {
    const planets = this.galaxy.getVisiblePlanets();
    const targetPlanet = planets[Math.floor(Math.random() * planets.length)];
    
    if (!targetPlanet) {
      return this.generateExploreMission();
    }
    
    return {
      id: Date.now(),
      type: 'research',
      title: 'Research Alien Artifact',
      description: `Find and research special features on the planet at (${targetPlanet.x}, ${targetPlanet.y})`,
      objective: { type: 'research', targetPlanet: targetPlanet.id },
      rewards: { experience: 180, gold: 80, research: 150 },
      difficulty: 3
    };
  }

  generateRescueMission() {
    const targetX = Math.floor(Math.random() * this.galaxy.cols);
    const targetY = Math.floor(Math.random() * this.galaxy.rows);
    
    return {
      id: Date.now(),
      type: 'rescue',
      title: 'Rescue Lost Probe',
      description: `Recover a lost research probe at (${targetX}, ${targetY})`,
      objective: { type: 'move', target: { x: targetX, y: targetY } },
      rewards: { experience: 200, gold: 120, artifacts: 1 },
      difficulty: 4
    };
  }

  checkMissionCompletion(mission, player) {
    switch(mission.objective.type) {
      case 'move':
        const galaxy = player.galaxy;
        return galaxy.currentX === mission.objective.target.x && 
               galaxy.currentY === mission.objective.target.y;
      
      case 'colonize':
        const planet = galaxy.getPlanetById(mission.objective.targetPlanet);
        return planet && planet.colonized;
      
      case 'collect':
        return player.getCurrentShip().cargo[mission.objective.resource] >= mission.objective.amount;
      
      case 'research':
        const researchPlanet = galaxy.getPlanetById(mission.objective.targetPlanet);
        return researchPlanet && researchPlanet.scanned && researchPlanet.specialFeatures.length > 0;
      
      default:
        return false;
    }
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
  <title>Space Explorer</title>
  <link rel="stylesheet" href="css/main.css">
  <link rel="stylesheet" href="css/animations.css">
</head>
<body>
  <div id="game-container">
    <div id="header">
      <div class="stats-bar">
        <div class="stat">
          <span class="icon">🚀</span>
          <span id="level">1</span>
        </div>
        <div class="stat">
          <span class="icon">⚡</span>
          <span id="energy">100/100</span>
        </div>
        <div class="stat">
          <span class="icon">🔬</span>
          <span id="research">0/1000</span>
        </div>
        <div class="stat">
          <span class="icon">💰</span>
          <span id="gold">500</span>
        </div>
      </div>
      <div class="resources-bar">
        <div class="resource">
          <span class="icon">🪨</span>
          <span id="minerals">100</span>
        </div>
        <div class="resource">
          <span class="icon">⚡</span>
          <span id="energy-resource">200</span>
        </div>
        <div class="resource">
          <span class="icon">💎</span>
          <span id="rare">10</span>
        </div>
        <div class="resource">
          <span class="icon">🏺</span>
          <span id="artifacts">0</span>
        </div>
      </div>
    </div>

    <div id="main-game">
      <div id="galaxy-grid">
        <!-- Galaxy grid generated by JavaScript -->
      </div>
    </div>

    <div id="planet-info-panel" class="panel hidden">
      <h3>Planet Information</h3>
      <div id="planet-details"></div>
    </div>

    <div id="action-panel" class="panel">
      <h3>Actions</h3>
      <div class="action-buttons">
        <button id="scan-btn" class="action-btn">🔍 Scan</button>
        <button id="move-btn" class="action-btn">➡️ Move</button>
        <button id="colonize-btn" class="action-btn">🏗️ Colonize</button>
        <button id="harvest-btn" class="action-btn">⛏️ Harvest</button>
      </div>
    </div>

    <div id="mission-panel" class="panel">
      <h3>Current Mission</h3>
      <div id="mission-info"></div>
    </div>

    <div id="action-buttons">
      <button id="next-turn-btn">⏭️ Next Turn</button>
      <button id="shop-btn">🏪 Ship Shop</button>
      <button id="tech-btn">🔬 Tech Tree</button>
      <button id="mission-new-btn">📋 New Mission</button>
    </div>
  </div>

  <!-- Modal Templates -->
  <div id="shop-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏪 Ship Shop</h2>
      <div id="shop-items"></div>
    </div>
  </div>

  <div id="tech-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🔬 Technology Tree</h2>
      <div id="tech-tree"></div>
    </div>
  </div>

  <script src="js/planets.js"></script>
  <script src="js/galaxy.js"></script>
  <script src="js/colony.js"></script>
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
  background: radial-gradient(ellipse at bottom, #1b2735 0%, #090a0f 100%);
  min-height: 100vh;
  color: #e0e0e0;
}

#game-container {
  max-width: 900px;
  margin: 20px auto;
  padding: 20px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 15px;
  box-shadow: 0 0 30px rgba(0, 191, 255, 0.3);
  border: 1px solid rgba(0, 191, 255, 0.2);
}

/* Galaxy Grid */
#galaxy-grid {
  display: grid;
  gap: 2px;
  margin: 20px 0;
  background: rgba(0, 0, 0, 0.8);
  padding: 10px;
  border-radius: 10px;
  border: 1px solid rgba(0, 191, 255, 0.3);
}

.galaxy-cell {
  aspect-ratio: 1;
  background: rgba(20, 30, 50, 0.8);
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
  font-size: 1.2rem;
}

.galaxy-cell:hover {
  transform: scale(1.1);
  box-shadow: 0 0 15px rgba(0, 191, 255, 0.5);
  background: rgba(0, 50, 100, 0.8);
}

.galaxy-cell.current {
  border: 2px solid #00ff00;
  box-shadow: 0 0 20px rgba(0, 255, 0, 0.7);
}

.galaxy-cell.unexplored {
  background: rgba(10, 15, 25, 0.9);
}

/* Star and Planet Styles */
.star-yellow { color: #ffd700; }
.star-red { color: #ff4500; }
.star-blue { color: #1e90ff; }
.star-white { color: #ffffff; }
.star-orange { color: #ffa500; }

.planet-terran { color: #4169e1; }
.planet-volcanic { color: #ff4500; }
.planet-ice { color: #00bfff; }
.planet-gas { color: #daa520; }
.planet-barren { color: #a9a9a9; }

.planet.colonized::after {
  content: '🏛️';
  position: absolute;
  font-size: 0.8rem;
  bottom: 2px;
  right: 2px;
}

/* Panels */
.panel {
  background: rgba(0, 30, 60, 0.9);
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 15px;
  border: 1px solid rgba(0, 191, 255, 0.3);
}

.panel h3 {
  margin: 0 0 10px 0;
  color: #00bfff;
  border-bottom: 1px solid rgba(0, 191, 255, 0.3);
  padding-bottom: 5px;
}

/* Action Buttons */
.action-buttons {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 10px;
}

.action-btn {
  padding: 12px 15px;
  border: none;
  border-radius: 8px;
  background: rgba(0, 191, 255, 0.2);
  color: #e0e0e0;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
  border: 1px solid rgba(0, 191, 255, 0.3);
}

.action-btn:hover:not(:disabled) {
  background: rgba(0, 191, 255, 0.4);
  transform: translateY(-2px);
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Stats and Resources */
.stats-bar, .resources-bar {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.stat, .resource {
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(0, 30, 60, 0.8);
  padding: 8px 12px;
  border-radius: 5px;
  border: 1px solid rgba(0, 191, 255, 0.2);
}

.icon {
  font-size: 1.2rem;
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
  padding: 25px;
  border-radius: 15px;
  position: relative;
  border: 1px solid rgba(0, 191, 255, 0.4);
  box-shadow: 0 0 50px rgba(0, 191, 255, 0.2);
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 20px;
  font-size: 28px;
  cursor: pointer;
  color: #00bfff;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #ffffff;
}

/* Responsive Design */
@media (max-width: 600px) {
  #game-container {
    margin: 10px;
    padding: 10px;
  }
  
  .stats-bar, .resources-bar {
    gap: 8px;
  }
  
  .stat, .resource {
    padding: 5px 8px;
    font-size: 0.9rem;
  }
  
  .galaxy-cell {
    font-size: 1rem;
  }
  
  .action-buttons {
    grid-template-columns: repeat(2, 1fr);
  }
}
```

## Implementation Priority

### Phase 1: Core Gameplay (Week 1-2)
- Create galaxy grid system
- Implement Planet class with basic properties
- Add planet scanning and display
- Create spaceship movement
- Implement exploration mechanics

### Phase 2: Colonization & Economy (Week 2-3)
- Add colony system and upgrades
- Implement resource production
- Create resource harvesting
- Add cargo management
- Implement spaceship abilities

### Phase 3: Missions & Progression (Week 3-4)
- Create mission system
- Implement technology tree
- Add player progression
- Create ship upgrades
- Implement achievements

### Phase 4: Advanced Features (Week 4-5)
- Add alien life encounters
- Implement special planet features
- Create random events
- Add diplomatic options
- Implement save/load system

### Phase 5: Storage & Export (Week 5-6)
- Implement JSON/CSV/XML export
- Add import functionality
- Add local leaderboard
- Performance optimization

## Testing Requirements

1. **Unit Tests:**
   - Planet generation and properties
   - Resource calculations
   - Mission generation and completion
   - Technology unlock logic

2. **Integration Tests:**
    - Complete game flow from exploration to colonization
    - Resource management throughout gameplay
    - Mission completion rewards
    - Storage system (JSON/CSV/XML)

3. **User Testing:**
    - Touch-friendly grid navigation
    - Clear information display
    - Strategic depth vs accessibility
    - Mobile performance

## Performance Considerations

- Efficient galaxy rendering with virtual scrolling for large maps
- Lazy loading of planet details
- Optimized pathfinding for movement
- Debounced save operations
- Smooth animations without blocking UI

## Accessibility Features

- High contrast mode for space theme
- Large clickable areas (min 44px)
- Keyboard navigation support
- Screen reader compatibility for planet info
- Color-blind friendly planet types

## Launch Checklist

- [ ] All core mechanics implemented
- [ ] Mission system fully functional
- [ ] Technology tree complete
- [ ] Save/load system working
- [ ] Mobile responsive design
- [ ] Tutorial system implemented
- [ ] No critical bugs
- [ ] Performance optimized
- [ ] Accessibility tested
- [ ] Export functionality complete (JSON/CSV/XML)
- [ ] AGENTS.md complete and clear

## Storage System (JSON/CSV/XML)

```javascript
class StorageManager {
  constructor() {
    this.autoSaveKey = 'space-explorer_autosave';
    this.storageKey = 'space-explorer_save';
    this.leaderboardKey = 'space-explorer_leaderboard';
    this.autoSaveInterval = 60000; // 1 minute in milliseconds
    this.saves = [];
    this.leaderboard = [];
  }

  // Auto-save functionality
  enableAutoSave() {
    if (this.autoSaveIntervalId) return; // Already enabled
    
    this.autoSaveIntervalId = setInterval(() => {
      this.autoSave();
    }, this.autoSaveInterval);
    return this.autoSaveIntervalId;
  }

  disableAutoSave() {
    if (this.autoSaveIntervalId) {
      clearInterval(this.autoSaveIntervalId);
      this.autoSaveIntervalId = null;
      return true;
    }
  }

  autoSave() {
    try {
      const gameData = this.getCurrentGameData();
      localStorage.setItem(this.autoSaveKey, JSON.stringify(gameData));
      return { success: true, savedAt: Date.now() };
    } catch (error) {
      console.error('Auto-save failed:', error);
      return { success: false, error: error };
    }
  }

  // Manual save functionality
  manualSave(saveName, gameData) {
    const allSaves = this.getAllSaves();
    const newSave = {
      id: Date.now(),
      name: saveName,
      timestamp: Date.now(),
      data: gameData,
      version: '1.0.0'
    };
    
    allSaves.push(newSave);
    localStorage.setItem(this.storageKey, JSON.stringify(allSaves));
    return { success: true, saveId: newSave.id };
  }

  loadFromStorage(saveId) {
    if (!saveId) {
      return { success: false, reason: 'No save ID provided' };
    }
    
    const allSaves = this.getAllSaves();
    const save = allSaves.find(s => s.id === saveId);
    
    if (save) {
      return { success: true, data: save.data, loadedAt: save.timestamp };
    }
    return { success: false, reason: 'Save not found' };
  }

  loadFromStorage(saveId = null) {
    const allSaves = this.getAllSaves();
    const save = allSaves.find(s => s.id === saveId);
    
    if (save) {
      return { success: true, data: save.data, loadedAt: save.timestamp };
    }
    return { success: false, reason: 'Save not found' };
  }

  getAllSaves() {
    const saves = localStorage.getItem(this.storageKey);
    return saves ? JSON.parse(saves) : [];
  }

  deleteSave(saveId) {
    const allSaves = this.getAllSaves();
    const index = allSaves.findIndex(s => s.id === saveId);
    
    if (index !== -1) {
      allSaves.splice(index, 1);
      localStorage.setItem(this.storageKey, JSON.stringify(allSaves));
      return { success: true };
    }
    return { success: false, reason: 'Save not found' };
  }

  // Export functionality
  exportAsJSON(saveName, gameData) {
    const exportData = {
      version: '1.0.0',
      timestamp: Date.now(),
      data: gameData
    };
    
    const blob = new Blob([JSON.stringify(exportData)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${saveName}.json`;
    a.textContent = `Download ${saveName}.json`;
    a.style.display = 'none';
    document.body.appendChild(a);
    
    URL.revokeObjectURL(url);
    return { success: true };
  }

  exportAsCSV(saveName, gameData) {
    const flatData = this.flattenData(gameData);
    let csv = 'key,value\n';
    
    Object.entries(flatData).forEach(([key, value]) => {
      csv += `${key}","${JSON.stringify(value)}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${saveName}.csv`;
    a.textContent = `Download ${saveName}.csv`;
    a.style.display = 'none';
    document.body.appendChild(a);
    
    URL.revokeObjectURL(url);
    return { success: true };
  }

  exportAsXML(saveName, gameData) {
    let xml = '<?xml version="1.0"?>\n';
    
    xml += '<?xml version="1.0"?>\n';
    
    const flattened = this.flattenData(gameData);
    Object.entries(flattened).forEach(([key, value]) => {
      xml += `<${key}>\n`;
      xml += `<${this.objectToXML(key, value, 1)}\n`;
    });
    
    xml += '\n';
    
    return { success: true };
  }

  objectToXML(name, obj, depth = 1) {
    let xml = `  <${name}>\n`;
    xml += this.objectToXML(name, obj, depth + 1, '\n');
    return xml;
  }

  objectToXML(name, obj, depth) {
    let xml = `  <${name}>\n`;
    
    Object.entries(obj).forEach(([key, value]) => {
      if (typeof value === 'object' && value !== null) {
        xml += this.objectToXML(key, value, depth + 1, '\n');
      } else {
        xml += `  <${key}>${value}</${key}>\n`;
      }
    });
    
    return xml;
  }

  flattenData(obj, prefix = '') {
    const result = {};
    const flatData = {};
    
    Object.entries(obj).forEach(([key, value]) => {
      const newKey = prefix ? `${prefix}.${key}` : key;
      flatData[newKey] = value;
    });
    
    return result;
  }

  flattenObject(obj, prefix = '') {
    const result = {};
    Object.entries(obj).forEach(([key, value]) => {
      const newKey = prefix ? `${prefix}.${key}` : key;
      
      if (typeof value === 'object' && value !== null) {
        flatData[newKey] = this.flattenObject(value, newKey);
      } else {
        flatData[newKey] = value;
      }
    });
    
    return result;
  }

  // Leaderboard functionality
  updateLeaderboard(playerData) {
    const leaderboard = this.getLeaderboard();
    const existingPlayer = leaderboard.find(p => p.name === playerData.name);
    
    if (existingPlayer) {
      if (playerData.score > existingPlayer.score) {
        existingPlayer.score = playerData.score;
        existingPlayer.level = Math.max(existingPlayer.level, playerData.level);
      } else {
        leaderboard.push(playerData);
      }
    } else {
      leaderboard.push(playerData);
    }
    
    localStorage.setItem(this.leaderboardKey, JSON.stringify(leaderboard));
    return { success: true };
  }

  getLeaderboard() {
    const leaderboard = localStorage.getItem(this.leaderboardKey);
    return leaderboard ? JSON.parse(leaderboard) : [];
  }

  getStatistics() {
    const saves = this.getAllSaves();
    const leaderboard = this.getLeaderboard();
    
    return {
      totalSaves: saves.length,
      leaderboardCount: leaderboard.length,
      totalExports: 0,
      storageUsed: this.getStorageUsed(),
      lastSaveDate: this.getLastSaveDate()
    };
  }

  getStorageUsed() {
    const storageUsed = (localStorage.length / 1024) * 100).toFixed(2); // Estimate storage usage in KB
    return storageUsed;
  }

  getLastSaveDate() {
    const saves = this.getAllSaves();
    if (saves.length > 0) {
      return new Date(saves[saves.length - 1].timestamp);
    }
    return null;
  }

  getCurrentGameData() {
    // Get current game data from game state
    return {
      version: '1.0.0',
      timestamp: Date.now(),
      player: window.game.player.getDisplayInfo(),
      galaxy: window.game.galaxy.getStatistics(),
      planets: window.game.planets.map(p => p.getDisplayInfo()),
      colonies: window.game.colonies.map(c => c.getDisplayInfo()),
      research: window.game.research.getCompleted(),
      saves: this.getAllSaves()
    };
  }
}
```

## Testing Requirements

1. **Unit Tests:**
    - Auto-save interval accuracy
    - Manual save/load functionality
    - JSON export/import correctness
    - CSV export format validity
    - XML structure validity

2. **Integration Tests:**
    - Complete save/load workflow
    - Export functionality workflow
    - Storage system integration
    - Leaderboard persistence

3. **User Testing:**
    - Save/load intuitive
    - Export formats accessible
    - Leaderboard visible
    - Storage statistics clear

## Performance Considerations

- Efficient JSON serialization
- Optimized CSV generation
- Lazy loading of export data
- Debounced save operations
- Smooth animations without blocking UI

## Accessibility Features

- High contrast mode for space theme
- Large clickable areas (min 44px)
- Keyboard navigation support
- Screen reader compatibility
- Color-blind friendly planet types

- [ ] All core mechanics implemented and tested
- [ ] Mission system fully functional
- [ ] Technology tree complete
- [ ] Save/load system working
- [ ] Mobile responsive design
- [ ] Tutorial system implemented
- [ ] No critical bugs
- [ ] Performance optimized for mobile
- [ ] Accessibility tested
- [ ] Backend (if used) deployed and tested