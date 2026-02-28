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
    this.temperature = Math.floor(Math.random() * 200) - 100;
    this.atmosphere = this.generateAtmosphere();
    this.gravity = Math.floor(Math.random() * 20) + 5;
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
      current: { ...baseResources }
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

    baseProduction.minerals *= (1 + this.resources.minerals / 200);
    baseProduction.energy *= (1 + this.resources.energy / 200);
    baseProduction.food *= (1 + this.resources.food / 200);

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
      this.population = Math.floor(this.population * 1.01);
      this.production = this.calculateProduction();
      
      this.resources.current.minerals += this.production.minerals * 0.1;
      this.resources.current.energy += this.production.energy * 0.1;
      this.resources.current.research += this.production.research * 0.1;
      this.resources.current.food += this.production.food * 0.1;
      
      return this.production;
    }
    return null;
  }
}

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
    this.exploredSectors.add(`${this.currentX},${this.currentY}`);
  }

  generateGalaxy() {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (Math.random() < 0.3) {
          this.stars.push({ x, y, type: this.getRandomStarType() });
        }
      }
    }

    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (!this.hasStarAt(x, y) && Math.random() < 0.2) {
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
      this.exploredSectors.add(`${x},${y}`);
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
    this.recharge(20);
    return { energyRegenerated: 20 };
  }
}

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

class MissionGenerator {
  constructor(galaxy) {
    this.galaxy = galaxy;
    this.missionTypes = ['explore', 'colonize', 'harvest', 'research', 'rescue'];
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
      return this.generateExploreMission();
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
        return player.galaxy.currentX === mission.objective.target.x && 
               player.galaxy.currentY === mission.objective.target.y;
      
      case 'colonize':
        const planet = player.galaxy.getPlanetAt(player.galaxy.currentX, player.galaxy.currentY);
        return planet && planet.colonized;
      
      case 'collect':
        return player.getCurrentShip().cargo[mission.objective.resource] >= mission.objective.amount;
      
      case 'research':
        const researchPlanet = player.galaxy.getPlanetAt(player.galaxy.currentX, player.galaxy.currentY);
        return researchPlanet && researchPlanet.scanned && researchPlanet.specialFeatures.length > 0;
      
      default:
        return false;
    }
  }
}

class SpaceExplorerGame {
  constructor() {
    this.player = new PlayerProgress();
    this.galaxy = new Galaxy(8, 8);
    this.player.galaxy = this.galaxy;
    this.missionGenerator = new MissionGenerator(this.galaxy);
    this.currentMission = null;
    this.selectedPlanet = null;
    
    this.init();
  }

  init() {
    this.galaxy.exploreRadius(this.player.getCurrentShip().scanningRange);
    this.setupEventListeners();
    this.render();
  }

  setupEventListeners() {
    document.getElementById('scan-btn').addEventListener('click', () => this.scan());
    document.getElementById('move-btn').addEventListener('click', () => this.showMoveOptions());
    document.getElementById('colonize-btn').addEventListener('click', () => this.colonize());
    document.getElementById('harvest-btn').addEventListener('click', () => this.harvest());
    document.getElementById('next-turn-btn').addEventListener('click', () => this.nextTurn());
    document.getElementById('shop-btn').addEventListener('click', () => this.showShop());
    document.getElementById('tech-btn').addEventListener('click', () => this.showTechTree());
    document.getElementById('mission-new-btn').addEventListener('click', () => this.generateNewMission());

    document.querySelectorAll('.close-btn').forEach(btn => {
      btn.addEventListener('click', () => this.closeAllModals());
    });
  }

  scan() {
    const ship = this.player.getCurrentShip();
    if (!ship.canScan()) {
      this.showToast('Not enough energy to scan!', 'error');
      return;
    }

    ship.scan();
    this.galaxy.exploreRadius(ship.scanningRange);
    this.render();
    this.renderGalaxy();
    
    const planet = this.galaxy.getPlanetAt(this.galaxy.currentX, this.galaxy.currentY);
    if (planet) {
      const scanResult = planet.scan();
      this.showToast(`Planet scanned: ${scanResult.type} (${scanResult.temperature}°C, ${scanResult.atmosphere})`, 'success');
    }
  }

  showMoveOptions() {
    this.showToast('Click an adjacent cell to move (5 energy per tile)', 'info');
  }

  move(dx, dy) {
    const ship = this.player.getCurrentShip();
    const nx = this.galaxy.currentX + dx;
    const ny = this.galaxy.currentY + dy;

    if (!ship.canMove(1)) {
      this.showToast('Not enough energy to move!', 'error');
      return;
    }

    ship.move(1);
    this.galaxy.moveToSector(nx, ny);
    this.render();
    this.renderGalaxy();
    this.checkMissionProgress();
  }

  colonize() {
    const planet = this.galaxy.getPlanetAt(this.galaxy.currentX, this.galaxy.currentY);
    if (!planet) {
      this.showToast('No planet at current location!', 'error');
      return;
    }

    if (planet.colonized) {
      this.showToast('This planet is already colonized!', 'error');
      return;
    }

    const ship = this.player.getCurrentShip();
    if (!ship.canColonize()) {
      this.showToast('Not enough energy to colonize!', 'error');
      return;
    }

    if (!planet.canColonize(this.player.techLevel)) {
      this.showToast(`Cannot colonize! Need tech level ${this.getTechRequirement(planet.atmosphere)} for ${planet.atmosphere} atmosphere.`, 'error');
      return;
    }

    ship.colonize();
    planet.colonize();
    this.render();
    this.showToast(`Colony established on ${planet.type} planet! Population: ${planet.population}`, 'success');
  }

  getTechRequirement(atmosphere) {
    const requirements = {
      'thin': 2,
      'toxic': 4,
      'dense': 3,
      'corrosive': 5,
      'none': 6
    };
    return requirements[atmosphere] || 10;
  }

  harvest() {
    const planet = this.galaxy.getPlanetAt(this.galaxy.currentX, this.galaxy.currentY);
    if (!planet) {
      this.showToast('No planet at current location!', 'error');
      return;
    }

    const ship = this.player.getCurrentShip();
    if (!ship.canHarvest()) {
      this.showToast('Not enough energy to harvest!', 'error');
      return;
    }

    ship.harvest();
    const resources = ['minerals', 'energy', 'rare'];
    const targetResource = resources[Math.floor(Math.random() * resources.length)];
    const amount = planet.extractResources(targetResource, 20);
    ship.addCargo(targetResource, amount);
    
    this.player.addResource(targetResource, amount);
    this.render();
    this.showToast(`Harvested ${amount} ${targetResource}!`, 'success');
  }

  nextTurn() {
    const ship = this.player.getCurrentShip();
    ship.nextTurn();

    this.galaxy.getColonizedPlanets().forEach(planet => {
      const production = planet.nextTurn();
      if (production) {
        this.player.addResource('minerals', production.minerals);
        this.player.addResource('energy', production.energy);
        this.player.addResource('research', production.research);
      }
    });

    this.render();
    this.checkMissionProgress();
  }

  generateNewMission() {
    this.currentMission = this.missionGenerator.generateMission();
    this.renderMission();
    this.showToast(`New mission: ${this.currentMission.title}`, 'info');
  }

  checkMissionProgress() {
    if (this.currentMission) {
      const completed = this.missionGenerator.checkMissionCompletion(this.currentMission, this.player);
      if (completed) {
        this.player.completeMission(this.currentMission.rewards);
        this.showToast(`Mission completed! Rewards: ${this.currentMission.rewards.experience} XP, ${this.currentMission.rewards.gold} Gold`, 'success');
        this.currentMission = null;
        this.renderMission();
      }
    }
  }

  renderMission() {
    const missionInfo = document.getElementById('mission-info');
    if (this.currentMission) {
      missionInfo.innerHTML = `
        <div class="mission-title">${this.currentMission.title}</div>
        <div class="mission-description">${this.currentMission.description}</div>
        <div class="mission-rewards">Rewards: ${this.currentMission.rewards.experience} XP, ${this.currentMission.rewards.gold} Gold</div>
      `;
    } else {
      missionInfo.innerHTML = 'No active mission';
    }
  }

  showShop() {
    const shopModal = document.getElementById('shop-modal');
    const shopItems = document.getElementById('shop-items');
    
    const upgrades = [
      { name: 'Engine Upgrade', type: 'engines', cost: 200, description: '+1 Movement range' },
      { name: 'Scanner Upgrade', type: 'scanner', cost: 250, description: '+1 Scanning range' },
      { name: 'Cargo Expansion', type: 'cargo', cost: 300, description: '+50 Cargo capacity' },
      { name: 'Energy Core', type: 'energy', cost: 350, description: '+50 Max energy' }
    ];

    shopItems.innerHTML = upgrades.map(upgrade => `
      <div class="shop-item">
        <h4>${upgrade.name}</h4>
        <p>${upgrade.description}</p>
        <p class="price">${upgrade.cost} Gold</p>
        <button onclick="game.buyUpgrade('${upgrade.type}', ${upgrade.cost})">Buy</button>
      </div>
    `).join('');

    shopModal.classList.remove('hidden');
    shopModal.classList.add('active');
  }

  buyUpgrade(type, cost) {
    if (this.player.gold >= cost) {
      this.player.gold -= cost;
      this.player.getCurrentShip().upgradeShip(type);
      this.render();
      this.showToast('Upgrade purchased!', 'success');
    } else {
      this.showToast('Not enough gold!', 'error');
    }
  }

  showTechTree() {
    const techModal = document.getElementById('tech-modal');
    const techTree = document.getElementById('tech-tree');
    
    const allTechs = this.player.getAllTechs();
    
    techTree.innerHTML = allTechs.map(tech => {
      const isUnlocked = this.player.unlockedTechs.includes(tech.name);
      const isAvailable = tech.requiredLevel <= this.player.techLevel && !isUnlocked;
      
      let statusClass = 'locked';
      if (isUnlocked) statusClass = 'unlocked';
      else if (isAvailable) statusClass = 'available';
      
      return `
        <div class="tech-item ${statusClass}">
          <h4>${tech.name.replace('_', ' ')}</h4>
          <p>${tech.effect}</p>
          <p>Required Level: ${tech.requiredLevel}</p>
          <p>Current Level: ${this.player.techLevel}</p>
        </div>
      `;
    }).join('');

    techModal.classList.remove('hidden');
    techModal.classList.add('active');
  }

  closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
      modal.classList.remove('active');
      modal.classList.add('hidden');
    });
  }

  render() {
    document.getElementById('level').textContent = this.player.level;
    document.getElementById('energy').textContent = `${this.player.getCurrentShip().energy}/${this.player.getCurrentShip().maxEnergy}`;
    document.getElementById('research').textContent = `${this.player.research}/${this.player.techLevel * 1000}`;
    document.getElementById('gold').textContent = this.player.gold;
    document.getElementById('minerals').textContent = Math.floor(this.player.resources.minerals);
    document.getElementById('energy-resource').textContent = Math.floor(this.player.resources.energy);
    document.getElementById('rare').textContent = this.player.resources.rare;
    document.getElementById('artifacts').textContent = this.player.resources.artifacts;

    this.renderGalaxy();
    this.renderMission();
    this.updateActionButtons();
  }

  renderGalaxy() {
    const grid = document.getElementById('galaxy-grid');
    grid.style.gridTemplateColumns = `repeat(${this.galaxy.cols}, 1fr)`;
    
    grid.innerHTML = '';
    
    for (let y = 0; y < this.galaxy.rows; y++) {
      for (let x = 0; x < this.galaxy.cols; x++) {
        const cell = document.createElement('div');
        cell.className = 'galaxy-cell';
        
        const isCurrent = x === this.galaxy.currentX && y === this.galaxy.currentY;
        if (isCurrent) {
          cell.classList.add('current');
        }
        
        const isAdjacent = Math.abs(x - this.galaxy.currentX) + Math.abs(y - this.galaxy.currentY) === 1;
        if (isAdjacent && !isCurrent) {
          cell.classList.add('adjacent');
        }
        
        const isExplored = this.galaxy.exploredSectors.has(`${x},${y}`);
        if (!isExplored) {
          cell.classList.add('unexplored');
        }
        
        const star = this.galaxy.stars.find(s => s.x === x && s.y === y);
        if (star) {
          cell.classList.add('star');
          cell.innerHTML = `<span class="ra ra-sun star-${star.type}"></span>`;
        }
        
        const planet = this.galaxy.getPlanetAt(x, y);
        if (planet) {
          cell.classList.add('planet');
          if (planet.scanned) {
            cell.classList.add('scanned');
          }
          if (planet.colonized) {
            cell.classList.add('colonized');
          }
          
          const planetIcons = {
            'terran': 'ra-earth-americas',
            'volcanic': 'ra-volcano',
            'ice': 'ra-snowflake',
            'gas': 'ra-cloud',
            'barren': 'ra-dead-tree'
          };
          
          cell.innerHTML = `<span class="ra ${planetIcons[planet.type]} planet-${planet.type}"></span>`;
          
          cell.addEventListener('click', () => this.showPlanetInfo(planet));
        } else if (isAdjacent) {
          cell.addEventListener('click', () => this.moveToCell(x, y));
        }
        
        if (isCurrent && !star && !planet) {
          cell.innerHTML = `<span class="ra ra-space-shuttle"></span>`;
        }
        
        grid.appendChild(cell);
      }
    }
  }

  moveToCell(x, y) {
    const ship = this.player.getCurrentShip();
    const nx = x;
    const ny = y;

    if (!ship.canMove(1)) {
      this.showToast('Not enough energy to move!', 'error');
      return;
    }

    ship.move(1);
    this.galaxy.moveToSector(nx, ny);
    this.render();
    this.renderGalaxy();
    this.checkMissionProgress();
  }

  showPlanetInfo(planet) {
    this.selectedPlanet = planet;
    const panel = document.getElementById('planet-info-panel');
    const details = document.getElementById('planet-details');
    
    details.innerHTML = `
      <div class="planet-stat">
        <span class="planet-stat-label">Type:</span>
        <span class="planet-stat-value">${planet.type}</span>
      </div>
      <div class="planet-stat">
        <span class="planet-stat-label">Position:</span>
        <span class="planet-stat-value">(${planet.x}, ${planet.y})</span>
      </div>
      <div class="planet-stat">
        <span class="planet-stat-label">Temperature:</span>
        <span class="planet-stat-value">${planet.temperature}°C</span>
      </div>
      <div class="planet-stat">
        <span class="planet-stat-label">Atmosphere:</span>
        <span class="planet-stat-value">${planet.atmosphere}</span>
      </div>
      <div class="planet-stat">
        <span class="planet-stat-label">Gravity:</span>
        <span class="planet-stat-value">${planet.gravity}g</span>
      </div>
      <div class="planet-stat">
        <span class="planet-stat-label">Minerals:</span>
        <span class="planet-stat-value">${planet.resources.current.minerals}</span>
      </div>
      <div class="planet-stat">
        <span class="planet-stat-label">Energy:</span>
        <span class="planet-stat-value">${planet.resources.current.energy}</span>
      </div>
      <div class="planet-stat">
        <span class="planet-stat-label">Rare:</span>
        <span class="planet-stat-value">${planet.resources.current.rare}</span>
      </div>
      <div class="planet-stat">
        <span class="planet-stat-label">Colonized:</span>
        <span class="planet-stat-value">${planet.colonized ? 'Yes (Level ' + planet.colonyLevel + ')' : 'No'}</span>
      </div>
    `;
    
    panel.classList.remove('hidden');
  }

  updateActionButtons() {
    const ship = this.player.getCurrentShip();
    const planet = this.galaxy.getPlanetAt(this.galaxy.currentX, this.galaxy.currentY);
    
    document.getElementById('scan-btn').disabled = !ship.canScan();
    document.getElementById('colonize-btn').disabled = !ship.canColonize() || !planet || planet.colonized;
    document.getElementById('harvest-btn').disabled = !ship.canHarvest() || !planet;
  }

  showToast(message, type = 'info') {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      document.body.appendChild(toast);
    }
    
    toast.textContent = message;
    toast.className = 'toast toast-' + type;
    toast.classList.add('show');
    
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
}

const game = new SpaceExplorerGame();
