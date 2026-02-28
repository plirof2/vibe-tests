# Sky Kingdom - Cloud City Building & Weather Magic
## Technical Specification for Game Generation

## Game Overview
A turn-based grid-based cloud city building game where players manage floating cloud cities, control weather patterns, and harness storm magic while building a magical sky realm.

## Technical Stack
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend (Optional):** PHP for server-side saves, city sharing, leaderboard
- **Storage:** LocalStorage (client) + MySQL (server for city sharing)
- **Graphics:** CSS3 animations, SVG icons, sky/cloud effects

## File Structure
```
sky-kingdom/
├── index.html              # Main game interface
├── css/
│   ├── main.css           # Main styling
│   ├── sky.css            # Sky effects
│   ├── buildings.css      # Building styling
│   └── weather.css       # Weather interface styles
├── js/
│   ├── game.js            # Core game logic
│   ├── sky.js             # Sky generation and management
│   ├── clouds.js          # Cloud system
│   ├── buildings.js       # Building construction
│   ├── weather.js         # Weather control system
│   ├── magic.js           # Storm magic system
│   ├── citizens.js        # Citizen management
│   ├── resources.js       # Resource management
│   ├── ui.js              # UI rendering
│   └── storage.js         # Save/load functionality
└── php/                   # Optional server-side
    ├── save_game.php      # Game save endpoint
    ├── load_game.php      # Game load endpoint
    ├── city_share.php     # City sharing
    └── config.php         # Database configuration
```

## Core Game Classes (JavaScript)

### CloudPlatform Class
```javascript
class CloudPlatform {
  constructor(x, y, size = 'medium') {
    this.id = Date.now() + Math.random();
    this.x = x;
    this.y = y;
    this.size = size; // small, medium, large, massive
    this.stability = 100; // 0-100
    this.elevation = Math.floor(Math.random() * 1000) + 100; // meters above ground
    this.weather = 'sunny';
    this.humidity = 50; // 0-100
    this.windSpeed = 0; // km/h
    this.temperature = 20; // celsius
    this.manaLevel = 100; // 0-100
    this.buildings = [];
    this.citizens = [];
    this.resources = this.generateResources();
    this.specialFeatures = this.generateSpecialFeatures();
    this.connections = [];
    this.discovered = false;
    this.anchored = false;
    this.maintenanceRequired = 0; // 0-100
  }

  generateResources() {
    const sizeMultipliers = {
      'small': 1,
      'medium': 1.5,
      'large': 2,
      'massive': 3
    };
    
    const multiplier = sizeMultipliers[this.size] || 1.5;
    
    return {
      cloud Essence: Math.floor(50 * multiplier),
      starlight: Math.floor(30 * multiplier),
      windEnergy: Math.floor(20 * multiplier),
      rainwater: Math.floor(40 * multiplier),
      lightningCrystals: Math.floor(10 * multiplier)
    };
  }

  generateSpecialFeatures() {
    const features = [];
    const possibleFeatures = [
      'rainbow_bridge',
      'star_garden',
      'thunder_cove',
      'mist_vale',
      'cloud_castle',
      'wind_mill'
    ];
    
    const numFeatures = Math.floor(Math.random() * 2) + 1; // 1-2 features
    for (let i = 0; i < numFeatures; i++) {
      const feature = possibleFeatures[Math.floor(Math.random() * possibleFeatures.length)];
      if (!features.includes(feature)) {
        features.push(feature);
      }
    }
    
    return features;
  }

  canSupportBuilding(building) {
    const sizeRequirements = {
      'small': ['residence', 'small_shop', 'garden'],
      'medium': ['residence', 'small_shop', 'garden', 'workshop', 'warehouse'],
      'large': ['residence', 'small_shop', 'garden', 'workshop', 'warehouse', 'temple', 'factory'],
      'massive': ['residence', 'small_shop', 'garden', 'workshop', 'warehouse', 'temple', 'factory', 'palace', 'academy']
    };
    
    const supportedTypes = sizeRequirements[this.size] || sizeRequirements.medium;
    return supportedTypes.includes(building.type);
  }

  addBuilding(building) {
    if (!this.canSupportBuilding(building)) {
      return { success: false, reason: 'Platform too small for this building' };
    }
    
    if (this.buildings.length < this.getMaxBuildings()) {
      this.buildings.push(building);
      building.platform = this.id;
      this.stability -= building.stabilityCost;
      
      return { success: true, building: building };
    }
    
    return { success: false, reason: 'Platform at maximum building capacity' };
  }

  removeBuilding(buildingId) {
    const index = this.buildings.findIndex(b => b.id === buildingId);
    if (index !== -1) {
      const building = this.buildings[index];
      this.buildings.splice(index, 1);
      this.stability += building.stabilityCost;
      
      return { success: true, building: building };
    }
    return { success: false, reason: 'Building not found' };
  }

  getMaxBuildings() {
    const maxBuildings = {
      'small': 3,
      'medium': 6,
      'large': 10,
      'massive': 15
    };
    
    return maxBuildings[this.size] || 6;
  }

  addCitizen(citizen) {
    const housing = this.buildings.filter(b => b.type === 'residence').reduce((sum, b) => sum + b.housingCapacity, 0);
    const currentCitizens = this.citizens.length;
    
    if (currentCitizens < housing) {
      this.citizens.push(citizen);
      citizen.platform = this.id;
      return true;
    }
    return false;
  }

  removeCitizen(citizenId) {
    const index = this.citizens.findIndex(c => c.id === citizenId);
    if (index !== -1) {
      const citizen = this.citizens[index];
      citizen.platform = null;
      this.citizens.splice(index, 1);
      return true;
    }
    return false;
  }

  connectPlatform(otherPlatform) {
    if (!this.connections.includes(otherPlatform.id)) {
      this.connections.push(otherPlatform.id);
      otherPlatform.connections.push(this.id);
      return true;
    }
    return false;
  }

  disconnectPlatform(otherPlatformId) {
    const index = this.connections.indexOf(otherPlatformId);
    if (index !== -1) {
      this.connections.splice(index, 1);
      
      // Also remove from other platform
      const otherPlatform = this.getConnectedPlatform(otherPlatformId);
      if (otherPlatform) {
        const otherIndex = otherPlatform.connections.indexOf(this.id);
        if (otherIndex !== -1) {
          otherPlatform.connections.splice(otherIndex, 1);
        }
      }
      
      return true;
    }
    return false;
  }

  getConnectedPlatform(platformId) {
    // This would need access to the sky system - simplified for now
    return null;
  }

  controlWeather(weatherType) {
    const weatherTypes = ['sunny', 'cloudy', 'rainy', 'stormy', 'windy'];
    
    if (weatherTypes.includes(weatherType)) {
      this.weather = weatherType;
      this.applyWeatherEffects(weatherType);
      return { success: true, newWeather: weatherType };
    }
    
    return { success: false, reason: 'Invalid weather type' };
  }

  applyWeatherEffects(weatherType) {
    const effects = {
      'sunny': {
        temperature: 5,
        humidity: -20,
        windSpeed: 0,
        manaLevel: 10,
        cloudEssence: -5,
        starlight: 20,
        windEnergy: -10,
        rainwater: -15,
        lightningCrystals: -10
      },
      'cloudy': {
        temperature: 0,
        humidity: 10,
        windSpeed: 10,
        manaLevel: 5,
        cloudEssence: 15,
        starlight: -10,
        windEnergy: 10,
        rainwater: 5,
        lightningCrystals: 0
      },
      'rainy': {
        temperature: -5,
        humidity: 30,
        windSpeed: 15,
        manaLevel: 10,
        cloudEssence: 25,
        starlight: -30,
        windEnergy: 15,
        rainwater: 30,
        lightningCrystals: 5
      },
      'stormy': {
        temperature: -10,
        humidity: 40,
        windSpeed: 50,
        manaLevel: 20,
        cloudEssence: 30,
        starlight: -40,
        windEnergy: 40,
        rainwater: 35,
        lightningCrystals: 20
      },
      'windy': {
        temperature: 0,
        humidity: -10,
        windSpeed: 40,
        manaLevel: 5,
        cloudEssence: 10,
        starlight: 0,
        windEnergy: 35,
        rainwater: -5,
        lightningCrystals: 5
      }
    };
    
    const weatherEffect = effects[weatherType];
    
    if (weatherEffect) {
      this.temperature = Math.max(-20, Math.min(40, this.temperature + weatherEffect.temperature));
      this.humidity = Math.max(0, Math.min(100, this.humidity + weatherEffect.humidity));
      this.windSpeed = Math.max(0, Math.min(100, this.windSpeed + weatherEffect.windSpeed));
      this.manaLevel = Math.max(0, Math.min(100, this.manaLevel + weatherEffect.manaLevel));
      
      this.resources.cloudEssence = Math.max(0, this.resources.cloudEssence + weatherEffect.cloudEssence);
      this.resources.starlight = Math.max(0, this.resources.starlight + weatherEffect.starlight);
      this.resources.windEnergy = Math.max(0, this.resources.windEnergy + weatherEffect.windEnergy);
      this.resources.rainwater = Math.max(0, this.resources.rainwater + weatherEffect.rainwater);
      this.resources.lightningCrystals = Math.max(0, this.resources.lightningCrystals + weatherEffect.lightningCrystals);
    }
  }

  regenerateResources() {
    // Natural resource regeneration
    const regenerationRates = {
      cloudEssence: 5,
      starlight: 3,
      windEnergy: 4,
      rainwater: 6,
      lightningCrystals: 1
    };
    
    Object.keys(regenerationRates).forEach(resource => {
      this.resources[resource] = Math.min(100, this.resources[resource] + regenerationRates[resource]);
    });
    
    // Mana regeneration
    this.manaLevel = Math.min(100, this.manaLevel + 5);
  }

  nextTurn() {
    // Natural weather changes
    if (Math.random() < 0.3) {
      const weatherTypes = ['sunny', 'cloudy', 'rainy', 'windy'];
      const newWeather = weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
      this.controlWeather(newWeather);
    }
    
    // Resource regeneration
    this.regenerateResources();
    
    // Building production
    this.buildings.forEach(building => {
      building.produce(this.resources);
    });
    
    // Citizen activities
    this.citizens.forEach(citizen => {
      citizen.performDailyActivity(this.weather, this.resources);
    });
    
    // Stability maintenance
    this.stability = Math.max(0, this.stability - 1);
    this.maintenanceRequired = Math.min(100, this.maintenanceRequired + 2);
    
    // Check for stability issues
    if (this.stability < 30) {
      this.handleInstability();
    }
    
    return {
      weather: this.weather,
      resources: this.resources,
      stability: this.stability,
      maintenanceRequired: this.maintenanceRequired
    };
  }

  handleInstability() {
    const instabilityEffects = [
      'building_damage',
      'citizen_unrest',
      'resource_loss',
      'connection_failure'
    ];
    
    const effect = instabilityEffects[Math.floor(Math.random() * instabilityEffects.length)];
    
    switch(effect) {
      case 'building_damage':
        if (this.buildings.length > 0) {
          const randomBuilding = this.buildings[Math.floor(Math.random() * this.buildings.length)];
          randomBuilding.durability -= 10;
        }
        break;
        
      case 'citizen_unrest':
        this.citizens.forEach(citizen => {
          citizen.happiness = Math.max(0, citizen.happiness - 20);
        });
        break;
        
      case 'resource_loss':
        this.resources.cloudEssence = Math.max(0, this.resources.cloudEssence - 20);
        this.resources.starlight = Math.max(0, this.resources.starlight - 15);
        break;
        
      case 'connection_failure':
        if (this.connections.length > 0) {
          const randomConnection = this.connections[Math.floor(Math.random() * this.connections.length)];
          this.disconnectPlatform(randomConnection);
        }
        break;
    }
  }

  performMaintenance() {
    if (this.maintenanceRequired > 0) {
      this.stability = Math.min(100, this.stability + 20);
      this.maintenanceRequired = Math.max(0, this.maintenanceRequired - 30);
      
      return { success: true, stabilityImproved: 20, maintenanceReduced: 30 };
    }
    
    return { success: false, reason: 'No maintenance required' };
  }

  getStatistics() {
    return {
      id: this.id,
      size: this.size,
      elevation: this.elevation,
      stability: this.stability,
      weather: this.weather,
      temperature: this.temperature,
      humidity: this.humidity,
      windSpeed: this.windSpeed,
      manaLevel: this.manaLevel,
      resources: this.resources,
      buildings: this.buildings.length,
      citizens: this.citizens.length,
      connections: this.connections.length,
      specialFeatures: this.specialFeatures,
      maintenanceRequired: this.maintenanceRequired
    };
  }
}
```

### Building Class
```javascript
class Building {
  constructor(type, level = 1) {
    this.id = Date.now() + Math.random();
    this.type = type;
    this.level = level;
    this.name = this.generateBuildingName(type);
    this.durability = 100;
    this.maxDurability = 100;
    this.platform = null;
    this.buildTime = this.calculateBuildTime();
    this.cost = this.calculateCost();
    this.upgradeCost = this.calculateUpgradeCost();
    this.provides = this.getBuildingProvides(type);
    this.housingCapacity = this.getHousingCapacity(type);
    this.stabilityCost = this.getStabilityCost(type);
    this.workers = [];
    this.active = false;
    this.constructionProgress = 0;
  }

  generateBuildingName(type) {
    const prefixes = ['Cloud', 'Sky', 'Heaven', 'Celestial', 'Astral', 'Ethereal', 'Divine', 'Mystic'];
    const suffixes = {
      'residence': ['Cottage', 'House', 'Manor', 'Villa', 'Estate'],
      'small_shop': ['Shop', 'Store', 'Market', 'Bazaar', 'Trading Post'],
      'garden': ['Garden', 'Park', 'Orchard', 'Sanctuary', 'Groves'],
      'workshop': ['Workshop', 'Forge', 'Studio', 'Lab', 'Atelier'],
      'warehouse': ['Warehouse', 'Depot', 'Storage', 'Vault', 'Archive'],
      'temple': ['Temple', 'Shrine', 'Sanctuary', 'Altar', 'Monastery'],
      'factory': ['Factory', 'Foundry', 'Mill', 'Works', 'Manufactury'],
      'palace': ['Palace', 'Castle', 'Fortress', 'Stronghold', 'Citadel'],
      'academy': ['Academy', 'School', 'Library', 'University', 'Institute']
    };
    
    const typeSuffixes = suffixes[type] || ['Building'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = typeSuffixes[Math.floor(Math.random() * typeSuffixes.length)];
    
    return `${prefix} ${suffix}`;
  }

  calculateBuildTime() {
    const buildTimes = {
      'residence': 5,
      'small_shop': 8,
      'garden': 6,
      'workshop': 10,
      'warehouse': 12,
      'temple': 15,
      'factory': 20,
      'palace': 30,
      'academy': 25
    };
    
    return (buildTimes[this.type] || 10) * this.level;
  }

  calculateCost() {
    const baseCosts = {
      'residence': { cloudEssence: 20, starlight: 10 },
      'small_shop': { cloudEssence: 30, starlight: 20 },
      'garden': { cloudEssence: 25, starlight: 15 },
      'workshop': { cloudEssence: 40, starlight: 30 },
      'warehouse': { cloudEssence: 50, starlight: 25 },
      'temple': { cloudEssence: 60, starlight: 50 },
      'factory': { cloudEssence: 80, starlight: 60 },
      'palace': { cloudEssence: 100, starlight: 80 },
      'academy': { cloudEssence: 90, starlight: 70 }
    };
    
    const baseCost = baseCosts[this.type] || { cloudEssence: 30, starlight: 20 };
    const levelMultiplier = this.level;
    
    return {
      cloudEssence: Math.floor(baseCost.cloudEssence * levelMultiplier),
      starlight: Math.floor(baseCost.starlight * levelMultiplier)
    };
  }

  calculateUpgradeCost() {
    const currentCost = this.calculateCost();
    return {
      cloudEssence: Math.floor(currentCost.cloudEssence * 0.7),
      starlight: Math.floor(currentCost.starlight * 0.7)
    };
  }

  getBuildingProvides(type) {
    const provides = {
      'residence': { housing: 4, happiness: 5 },
      'small_shop': { trade: 10, income: 5 },
      'garden': { beauty: 15, food: 10 },
      'workshop': { production: 20, efficiency: 5 },
      'warehouse': { storage: 100, protection: 10 },
      'temple': { mana: 15, blessing: 10 },
      'factory': { production: 50, pollution: 10 },
      'palace': { authority: 20, prestige: 15 },
      'academy': { research: 30, education: 10 }
    };
    
    return provides[type] || { housing: 2, production: 5 };
  }

  getHousingCapacity(type) {
    const capacities = {
      'residence': 4,
      'small_shop': 0,
      'garden': 0,
      'workshop': 2,
      'warehouse': 0,
      'temple': 0,
      'factory': 0,
      'palace': 0,
      'academy': 0
    };
    
    return (capacities[type] || 0) * this.level;
  }

  getStabilityCost(type) {
    const costs = {
      'residence': 2,
      'small_shop': 3,
      'garden': 1,
      'workshop': 5,
      'warehouse': 4,
      'temple': 2,
      'factory': 8,
      'palace': 6,
      'academy': 4
    };
    
    return (costs[type] || 3) * this.level;
  }

  construct() {
    if (!this.active && this.constructionProgress < 100) {
      this.constructionProgress += Math.floor(100 / this.buildTime);
      
      if (this.constructionProgress >= 100) {
        this.active = true;
        this.constructionProgress = 100;
        return { completed: true };
      }
      
      return { completed: false, progress: this.constructionProgress };
    }
    
    return { completed: true };
  }

  upgrade() {
    if (this.level < 5) {
      this.level++;
      this.buildTime = this.calculateBuildTime();
      this.cost = this.calculateCost();
      this.upgradeCost = this.calculateUpgradeCost();
      this.provides = this.getBuildingProvides(this.type);
      this.housingCapacity = this.getHousingCapacity(this.type);
      this.stabilityCost = this.getStabilityCost(this.type);
      
      return { success: true, newLevel: this.level };
    }
    
    return { success: false, reason: 'Already at maximum level' };
  }

  repair() {
    if (this.durability < this.maxDurability) {
      const repairAmount = 20;
      this.durability = Math.min(this.maxDurability, this.durability + repairAmount);
      return { success: true, repaired: repairAmount };
    }
    return { success: false, reason: 'Building already at full durability' };
  }

  produce(resources) {
    if (!this.active) return { produced: {} };
    
    const production = this.getProductionAmount();
    const produced = {};
    
    Object.keys(production).forEach(resource => {
      if (resources[resource] !== undefined) {
        const amount = production[resource];
        resources[resource] = Math.min(100, resources[resource] + amount);
        produced[resource] = amount;
      }
    });
    
    return { produced: produced };
  }

  getProductionAmount() {
    const productions = {
      'residence': {},
      'small_shop': { cloudEssence: 5 },
      'garden': { starlight: 8 },
      'workshop': { windEnergy: 10 },
      'warehouse': {},
      'temple': { starlight: 15 },
      'factory': { windEnergy: 30 },
      'palace': {},
      'academy': { cloudEssence: 20 }
    };
    
    const baseProduction = productions[this.type] || {};
    const levelMultiplier = this.level;
    
    const productionAmount = {};
    Object.keys(baseProduction).forEach(resource => {
      productionAmount[resource] = Math.floor(baseProduction[resource] * levelMultiplier);
    });
    
    return productionAmount;
  }

  addWorker(citizenId) {
    if (!this.workers.includes(citizenId)) {
      this.workers.push(citizenId);
      return true;
    }
    return false;
  }

  removeWorker(citizenId) {
    const index = this.workers.indexOf(citizenId);
    if (index !== -1) {
      this.workers.splice(index, 1);
      return true;
    }
    return false;
  }

  getDisplayInfo() {
    return {
      id: this.id,
      type: this.type,
      name: this.name,
      level: this.level,
      durability: `${this.durability}/${this.maxDurability}`,
      active: this.active,
      constructionProgress: this.constructionProgress,
      provides: this.provides,
      housingCapacity: this.housingCapacity,
      stabilityCost: this.stabilityCost,
      workers: this.workers.length,
      production: this.getProductionAmount()
    };
  }
}
```

### Citizen Class
```javascript
class Citizen {
  constructor(name, role) {
    this.id = Date.now() + Math.random();
    this.name = name;
    this.role = role; // resident, worker, merchant, scholar, guard, noble
    this.age = Math.floor(Math.random() * 50) + 20; // 20-70
    this.gender = Math.random() < 0.5 ? 'male' : 'female';
    this.happiness = 50; // 0-100
    this.health = 100; // 0-100
    this.energy = 100; // 0-100
    this.skill = Math.floor(Math.random() * 50) + 50; // 50-100
    this.platform = null;
    this.home = null;
    this.workplace = null;
    this.inventory = {};
    this.gold = Math.floor(Math.random() * 100) + 20;
    this.social = 50; // 0-100
    this.magicAffinity = Math.floor(Math.random() * 100); // 0-100
    this.weatherPreference = this.generateWeatherPreference();
    this.traits = this.generateTraits();
    this.achievements = [];
    this.family = [];
    this.friends = [];
  }

  generateName() {
    const firstNames = {
      'male': ['Aurelius', 'Caelum', 'Ignis', 'Ventus', 'Terra', 'Aether', 'Sol', 'Luna', 'Stella', 'Nimbus'],
      'female': ['Aurora', 'Celestia', 'Seraphina', 'Violetta', 'Luna', 'Stella', 'Aria', 'Nova', 'Iris', 'Zephyra']
    };
    
    const lastNames = ['Cloudweaver', 'Skysinger', 'Stormwind', 'Lightbringer', 'Starborn', 'Dancer', 'Windrunner', 'Rainmaker', 'Thunder', 'Frost'];
    
    const genderFirstNames = firstNames[this.gender] || firstNames.male;
    const firstName = genderFirstNames[Math.floor(Math.random() * genderFirstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    
    return `${firstName} ${lastName}`;
  }

  generateWeatherPreference() {
    const weathers = ['sunny', 'cloudy', 'rainy', 'windy', 'stormy'];
    const weights = [0.3, 0.25, 0.2, 0.15, 0.1];
    
    let random = Math.random();
    for (let i = 0; i < weathers.length; i++) {
      if (random < weights[i]) {
        return weathers[i];
      }
      random -= weights[i];
    }
    
    return 'sunny';
  }

  generateTraits() {
    const traits = [];
    const possibleTraits = [
      'cheerful', 'melancholic', 'adventurous', 'cautious',
      'industrious', 'lazy', 'charismatic', 'shy',
      'creative', 'practical', 'optimistic', 'pessimistic'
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

  performDailyActivity(weather, resources) {
    // Energy consumption
    this.energy -= 10;
    
    // Weather effects on happiness
    if (weather === this.weatherPreference) {
      this.happiness = Math.min(100, this.happiness + 5);
    } else {
      this.happiness = Math.max(0, this.happiness - 3);
    }
    
    // Role-based activities
    switch(this.role) {
      case 'worker':
        this.work(resources);
        break;
      case 'merchant':
        this.trade(resources);
        break;
      case 'scholar':
        this.study(resources);
        break;
      case 'guard':
        this.patrol();
        break;
      case 'noble':
        this.administer();
        break;
      default: // resident
        this.reside(resources);
    }
    
    // Trait effects
    this.applyTraitEffects();
    
    // Age effects
    this.ageEffects();
    
    // Clamp values
    this.happiness = Math.max(0, Math.min(100, this.happiness));
    this.energy = Math.max(0, Math.min(100, this.energy));
    this.health = Math.max(0, Math.min(100, this.health));
    this.social = Math.max(0, Math.min(100, this.social));
  }

  work(resources) {
    // Production work
    if (this.workplace && this.energy >= 20) {
      const building = this.workplace;
      const production = building.getProductionAmount();
      
      Object.keys(production).forEach(resource => {
        if (resources[resource] !== undefined) {
          const efficiency = this.skill / 100;
          const amount = Math.floor(production[resource] * efficiency);
          resources[resource] = Math.min(100, resources[resource] + amount);
        }
      });
      
      this.energy -= 20;
      this.happiness += 2;
    }
  }

  trade(resources) {
    // Trading activities
    if (this.energy >= 15) {
      // Small chance to generate trade value
      if (Math.random() < 0.3) {
        const tradeValue = Math.floor(Math.random() * 20) + 10;
        this.gold += tradeValue;
        
        // Convert to cloud essence
        if (resources.cloudEssence !== undefined) {
          resources.cloudEssence = Math.min(100, resources.cloudEssence + Math.floor(tradeValue / 2));
        }
      }
      
      this.energy -= 15;
      this.happiness += 3;
      this.social += 5;
    }
  }

  study(resources) {
    // Research and learning
    if (this.energy >= 20) {
      if (resources.starlight !== undefined) {
        resources.starlight = Math.min(100, resources.starlight + Math.floor(this.magicAffinity / 10));
      }
      
      this.energy -= 20;
      this.happiness += 1;
      this.skill += 1;
    }
  }

  patrol() {
    // Guard duties
    if (this.energy >= 15) {
      this.energy -= 15;
      this.happiness += 0;
      this.social += 2;
    }
  }

  administer() {
    // Administrative duties
    if (this.energy >= 10) {
      this.energy -= 10;
      this.happiness += 2;
      this.social += 8;
    }
  }

  reside(resources) {
    // Basic resident activities
    if (this.energy >= 5) {
      // Consume resources
      if (resources.cloudEssence !== undefined) {
        resources.cloudEssence = Math.max(0, resources.cloudEssence - 1);
      }
      
      this.energy -= 5;
      this.happiness += 4;
      this.social += 3;
    }
  }

  applyTraitEffects() {
    this.traits.forEach(trait => {
      switch(trait) {
        case 'cheerful':
          this.happiness = Math.min(100, this.happiness + 5);
          break;
        case 'melancholic':
          this.happiness = Math.max(0, this.happiness - 3);
          break;
        case 'industrious':
          this.skill = Math.min(100, this.skill + 2);
          break;
        case 'lazy':
          this.energy = Math.max(0, this.energy - 5);
          break;
        case 'charismatic':
          this.social = Math.min(100, this.social + 8);
          break;
        case 'shy':
          this.social = Math.max(0, this.social - 5);
          break;
        case 'optimistic':
          this.happiness = Math.min(100, this.happiness + 8);
          break;
        case 'pessimistic':
          this.happiness = Math.max(0, this.happiness - 5);
          break;
      }
    });
  }

  ageEffects() {
    if (this.age > 60) {
      this.health -= 2;
      this.energy = Math.max(0, this.energy - 5);
    } else if (this.age > 50) {
      this.health -= 1;
    }
    
    // Age increases
    if (Math.random() < 0.01) { // 1% chance per day
      this.age++;
    }
  }

  canWork() {
    return this.health > 50 && this.energy > 20;
  }

  canMoveTo(newPlatform) {
    return this.health > 30 && this.energy > 10;
  }

  moveTo(newPlatform) {
    if (this.canMoveTo(newPlatform)) {
      this.platform = newPlatform.id;
      this.energy -= 10;
      this.happiness += 5;
      return { success: true };
    }
    return { success: false, reason: 'Cannot move to new platform' };
  }

  socializeWith(otherCitizen) {
    if (this.energy >= 10 && otherCitizen.energy >= 10) {
      this.energy -= 10;
      otherCitizen.energy -= 10;
      
      this.happiness = Math.min(100, this.happiness + 10);
      this.social = Math.min(100, this.social + 15);
      otherCitizen.happiness = Math.min(100, otherCitizen.happiness + 10);
      otherCitizen.social = Math.min(100, otherCitizen.social + 15);
      
      // Form friendship
      if (!this.friends.includes(otherCitizen.id)) {
        this.friends.push(otherCitizen.id);
      }
      if (!otherCitizen.friends.includes(this.id)) {
        otherCitizen.friends.push(this.id);
      }
      
      return { success: true };
    }
    return { success: false, reason: 'Not enough energy' };
  }

  learnMagic(magicType) {
    if (this.magicAffinity >= 50 && this.energy >= 30) {
      this.energy -= 30;
      this.magicAffinity = Math.min(100, this.magicAffinity + 5);
      
      return { success: true, magicType: magicType };
    }
    return { success: false, reason: 'Insufficient magic affinity or energy' };
  }

  getDisplayInfo() {
    return {
      id: this.id,
      name: this.name,
      role: this.role,
      age: this.age,
      gender: this.gender,
      happiness: this.happiness,
      health: this.health,
      energy: this.energy,
      skill: this.skill,
      platform: this.platform,
      home: this.home,
      workplace: this.workplace,
      gold: this.gold,
      social: this.social,
      magicAffinity: this.magicAffinity,
      weatherPreference: this.weatherPreference,
      traits: this.traits,
      friends: this.friends.length
    };
  }
}
```

### WeatherController Class
```javascript
class WeatherController {
  constructor() {
    this.currentWeather = 'sunny';
    this.weatherHistory = [];
    this.magicLevels = {
      sun: 50,
      rain: 30,
      wind: 40,
      lightning: 20,
      cloud: 60
    };
    this.activeSpells = [];
    this.cooldowns = new Map();
    this.weatherPatterns = this.generateWeatherPatterns();
  }

  generateWeatherPatterns() {
    const patterns = [
      { weather: 'sunny', duration: 3, probability: 0.4 },
      { weather: 'cloudy', duration: 2, probability: 0.25 },
      { weather: 'rainy', duration: 2, probability: 0.2 },
      { weather: 'windy', duration: 2, probability: 0.1 },
      { weather: 'stormy', duration: 1, probability: 0.05 }
    ];
    
    return patterns;
  }

  changeWeather(newWeather) {
    if (this.currentWeather !== newWeather) {
      this.weatherHistory.push({
        weather: this.currentWeather,
        duration: Date.now() - (this.weatherHistory[this.weatherHistory.length - 1]?.timestamp || Date.now()),
        timestamp: Date.now()
      });
      
      this.currentWeather = newWeather;
      this.updateMagicLevels(newWeather);
      
      return { success: true, newWeather: newWeather };
    }
    
    return { success: false, reason: 'Already this weather' };
  }

  updateMagicLevels(weather) {
    const magicLevels = {
      'sunny': { sun: 80, rain: 10, wind: 20, lightning: 5, cloud: 30 },
      'cloudy': { sun: 50, rain: 30, wind: 40, lightning: 10, cloud: 70 },
      'rainy': { sun: 20, rain: 80, wind: 50, lightning: 30, cloud: 90 },
      'windy': { sun: 30, rain: 20, wind: 90, lightning: 40, cloud: 50 },
      'stormy': { sun: 10, rain: 90, wind: 70, lightning: 80, cloud: 100 }
    };
    
    const levels = magicLevels[weather] || magicLevels.sunny;
    this.magicLevels = { ...levels };
  }

  castSpell(spellType, platform) {
    if (!this.canCastSpell(spellType)) {
      return { success: false, reason: 'Spell on cooldown or insufficient magic' };
    }
    
    const spellEffects = {
      'sun_blessing': {
        weather: 'sunny',
        duration: 2,
        magicCost: { sun: 20 },
        effects: ['temperature_increase', 'drying']
      },
      'rain_call': {
        weather: 'rainy',
        duration: 2,
        magicCost: { rain: 25 },
        effects: ['hydration', 'plant_growth']
      },
      'wind_command': {
        weather: 'windy',
        duration: 1,
        magicCost: { wind: 20 },
        effects: ['cooling', 'clearing']
      },
      'storm_summon': {
        weather: 'stormy',
        duration: 1,
        magicCost: { lightning: 30, rain: 25 },
        effects: ['power_boost', 'destruction']
      },
      'cloud_creation': {
        weather: 'cloudy',
        duration: 2,
        magicCost: { cloud: 20 },
        effects: ['cover', 'mystical']
      }
    };
    
    const spell = spellEffects[spellType];
    
    if (spell) {
      // Check magic availability
      let canCast = true;
      Object.keys(spell.magicCost).forEach(magicType => {
        if (this.magicLevels[magicType] < spell.magicCost[magicType]) {
          canCast = false;
        }
      });
      
      if (canCast) {
        // Consume magic
        Object.keys(spell.magicCost).forEach(magicType => {
          this.magicLevels[magicType] -= spell.magicCost[magicType];
        });
        
        // Apply spell effects
        spell.effects.forEach(effect => {
          this.applySpellEffect(effect, platform);
        });
        
        // Change weather
        this.changeWeather(spell.weather);
        
        // Add to active spells
        this.activeSpells.push({
          type: spellType,
          duration: spell.duration,
          startTime: Date.now(),
          platform: platform.id
        });
        
        // Set cooldown
        this.cooldowns.set(spellType, Date.now() + (spell.duration * 24 * 60 * 60 * 1000));
        
        return {
          success: true,
          spell: spellType,
          weather: spell.weather,
          duration: spell.duration
        };
      }
    }
    
    return { success: false, reason: 'Spell not found or insufficient magic' };
  }

  canCastSpell(spellType) {
    const cooldown = this.cooldowns.get(spellType);
    return !cooldown || Date.now() > cooldown;
  }

  applySpellEffect(effect, platform) {
    const effectImplementations = {
      'temperature_increase': () => {
        platform.temperature = Math.min(40, platform.temperature + 10);
      },
      'drying': () => {
        platform.humidity = Math.max(0, platform.humidity - 30);
      },
      'hydration': () => {
        platform.humidity = Math.min(100, platform.humidity + 40);
        platform.resources.rainwater = Math.min(100, platform.resources.rainwater + 20);
      },
      'plant_growth': () => {
        platform.resources.cloudEssence = Math.min(100, platform.resources.cloudEssence + 15);
      },
      'cooling': () => {
        platform.temperature = Math.max(-10, platform.temperature - 8);
      },
      'clearing': () => {
        platform.windSpeed = Math.max(0, platform.windSpeed - 20);
      },
      'power_boost': () => {
        platform.manaLevel = Math.min(100, platform.manaLevel + 30);
        platform.resources.lightningCrystals = Math.min(100, platform.resources.lightningCrystals + 25);
      },
      'destruction': () => {
        platform.stability = Math.max(0, platform.stability - 20);
      },
      'cover': () => {
        platform.specialFeatures.push('cloud_cover');
      },
      'mystical': () => {
        platform.manaLevel = Math.min(100, platform.manaLevel + 15);
        platform.resources.starlight = Math.min(100, platform.resources.starlight + 20);
      }
    };
    
    const implementation = effectImplementations[effect];
    if (implementation) {
      implementation();
    }
  }

  regenerateMagic() {
    const regenerationRates = {
      sun: 5,
      rain: 3,
      wind: 4,
      lightning: 2,
      cloud: 6
    };
    
    Object.keys(regenerationRates).forEach(magicType => {
      this.magicLevels[magicType] = Math.min(100, this.magicLevels[magicType] + regenerationRates[magicType]);
    });
  }

  checkActiveSpells() {
    const expiredSpells = [];
    
    this.activeSpells = this.activeSpells.filter(spell => {
      const elapsed = Date.now() - spell.startTime;
      const duration = spell.duration * 24 * 60 * 60 * 1000;
      
      if (elapsed >= duration) {
        expiredSpells.push(spell);
        return false;
      }
      
      return true;
    });
    
    return expiredSpells;
  }

  getWeatherForecast(days = 3) {
    const forecast = [];
    
    for (let i = 0; i < days; i++) {
      const dayForecast = {
        day: i + 1,
        weather: this.predictNextWeather()
      };
      forecast.push(dayForecast);
    }
    
    return forecast;
  }

  predictNextWeather() {
    const possibleWeathers = ['sunny', 'cloudy', 'rainy', 'windy', 'stormy'];
    const probabilities = {
      'sunny': 0.35,
      'cloudy': 0.25,
      'rainy': 0.2,
      'windy': 0.15,
      'stormy': 0.05
    };
    
    // Modify based on current weather
    const weatherTransitions = {
      'sunny': { 'sunny': 0.4, 'cloudy': 0.3, 'rainy': 0.15, 'windy': 0.1, 'stormy': 0.05 },
      'cloudy': { 'sunny': 0.25, 'cloudy': 0.35, 'rainy': 0.25, 'windy': 0.1, 'stormy': 0.05 },
      'rainy': { 'sunny': 0.15, 'cloudy': 0.3, 'rainy': 0.35, 'windy': 0.15, 'stormy': 0.05 },
      'windy': { 'sunny': 0.2, 'cloudy': 0.25, 'rainy': 0.2, 'windy': 0.25, 'stormy': 0.1 },
      'stormy': { 'sunny': 0.1, 'cloudy': 0.2, 'rainy': 0.3, 'windy': 0.3, 'stormy': 0.1 }
    };
    
    const transitions = weatherTransitions[this.currentWeather] || weatherTransitions.sunny;
    let random = Math.random();
    
    for (const [weather, probability] of Object.entries(transitions)) {
      if (random < probability) {
        return weather;
      }
      random -= probability;
    }
    
    return 'sunny';
  }

  nextDay() {
    // Natural weather changes
    if (Math.random() < 0.3) {
      const newWeather = this.predictNextWeather();
      this.changeWeather(newWeather);
    }
    
    // Check active spells
    const expiredSpells = this.checkActiveSpells();
    
    // Regenerate magic
    this.regenerateMagic();
    
    return {
      weather: this.currentWeather,
      magicLevels: this.magicLevels,
      expiredSpells: expiredSpells
    };
  }

  getStatistics() {
    return {
      currentWeather: this.currentWeather,
      magicLevels: this.magicLevels,
      activeSpells: this.activeSpells.length,
      weatherHistory: this.weatherHistory.length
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
  <title>Sky Kingdom</title>
  <link rel="stylesheet" href="css/main.css">
  <link rel="stylesheet" href="css/sky.css">
  <link rel="stylesheet" href="css/buildings.css">
  <link rel="stylesheet" href="css/weather.css">
</head>
<body>
  <div id="game-container">
    <div id="header">
      <div class="stats-bar">
        <div class="stat">
          <span class="icon">☁️</span>
          <span id="mana">100/100</span>
        </div>
        <div class="stat">
          <span class="icon">✨</span>
          <span id="starlight">50</span>
        </div>
        <div class="stat">
          <span class="icon">💨</span>
          <span id="wind">30</span>
        </div>
        <div class="stat">
          <span class="icon">👥</span>
          <span id="citizens">0</span>
        </div>
      </div>
      <div class="weather-display">
        <span class="icon" id="weather-icon">☀️</span>
        <span id="weather">Sunny</span>
        <span id="temperature">20°C</span>
      </div>
    </div>

    <div id="main-tabs">
      <button class="tab-btn active" data-tab="sky">☁️ Sky</button>
      <button class="tab-btn" data-tab="buildings">🏗️ Buildings</button>
      <button class="tab-btn" data-tab="citizens">👥 Citizens</button>
      <button class="tab-btn" data-tab="magic">⚡ Magic</button>
    </div>

    <div id="main-content">
      <div id="sky-tab" class="tab-content active">
        <div id="sky-map">
          <!-- Sky map generated by JavaScript -->
        </div>
      </div>

      <div id="buildings-tab" class="tab-content">
        <div id="building-grid">
          <!-- Buildings generated by JavaScript -->
        </div>
        <div id="construction-queue"></div>
      </div>

      <div id="citizens-tab" class="tab-content">
        <div id="citizen-list">
          <!-- Citizens generated by JavaScript -->
        </div>
      </div>

      <div id="magic-tab" class="tab-content">
        <div id="magic-spells">
          <!-- Spells generated by JavaScript -->
        </div>
        <div id="magic-effects"></div>
      </div>
    </div>

    <div id="action-buttons">
      <button id="next-day-btn">⏭️ Next Day</button>
      <button id="shop-btn">🏪 Shop</button>
      <button id="achievements-btn">🏆 Achievements</button>
      <button id="settings-btn">⚙️ Settings</button>
    </div>
  </div>

  <!-- Modal Templates -->
  <div id="platform-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>☁️ Cloud Platform</h2>
      <div id="platform-details"></div>
      <div id="platform-actions"></div>
    </div>
  </div>

  <div id="building-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏗️ Building Details</h2>
      <div id="building-details"></div>
      <div id="building-actions"></div>
    </div>
  </div>

  <div id="citizen-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>👤 Citizen Details</h2>
      <div id="citizen-details"></div>
      <div id="citizen-actions"></div>
    </div>
  </div>

  <div id="shop-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏪 Cloud Shop</h2>
      <div id="shop-items"></div>
    </div>
  </div>

  <script src="js/clouds.js"></script>
  <script src="js/buildings.js"></script>
  <script src="js/weather.js"></script>
  <script src="js/magic.js"></script>
  <script src="js/citizens.js"></script>
  <script src="js/resources.js"></script>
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
  background: linear-gradient(180deg, #87CEEB 0%, #B0E0E6 30%, #E0F7FA 60%, #87CEEB 100%);
  min-height: 100vh;
  color: #2c3e50;
}

#game-container {
  max-width: 950px;
  margin: 20px auto;
  padding: 20px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 100, 200, 0.3);
  border: 3px solid #87CEEB;
}

/* Stats Bars */
.stats-bar, .weather-display {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.stat, .weather-display {
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(135, 206, 235, 0.2);
  padding: 10px 15px;
  border-radius: 15px;
  border: 2px solid #87CEEB;
}

/* Tabs */
#main-tabs {
  display: flex;
  gap: 5px;
  margin: 20px 0;
  border-bottom: 3px solid #87CEEB;
}

.tab-btn {
  flex: 1;
  padding: 15px 20px;
  border: none;
  border-radius: 15px 15px 0 0;
  background: linear-gradient(135deg, #87CEEB, #B0E0E6);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1.1rem;
  font-weight: bold;
}

.tab-btn:hover {
  background: linear-gradient(135deg, #B0E0E6, #E0F7FA);
}

.tab-btn.active {
  background: linear-gradient(135deg, #4FC3F7, #87CEEB);
  border-bottom: 4px solid #03A9F4;
}

/* Tab Content */
.tab-content {
  display: none;
  padding: 25px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 0 0 15px 15px;
  min-height: 450px;
}

.tab-content.active {
  display: block;
}

/* Sky Map */
#sky-map {
  display: grid;
  gap: 15px;
  margin: 20px 0;
  background: linear-gradient(180deg, #87CEEB 0%, #E0F7FA 100%);
  padding: 20px;
  border-radius: 15px;
  border: 2px solid #4FC3F7;
}

.cloud-platform {
  background: linear-gradient(135deg, #ffffff, #f0f0f0);
  padding: 20px;
  border-radius: 20px;
  border: 3px solid #B0E0E6;
  box-shadow: 0 5px 20px rgba(0, 100, 200, 0.2);
  transition: all 0.3s ease;
  position: relative;
}

.cloud-platform:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 30px rgba(0, 100, 200, 0.4);
}

.cloud-platform.large {
  border-color: #81D4FA;
}

.cloud-platform.small {
  border-color: #E1F5FE;
}

.platform-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  border-bottom: 2px solid #B0E0E6;
  padding-bottom: 10px;
}

.platform-name {
  font-size: 1.3rem;
  color: #03A9F4;
  font-weight: bold;
}

.platform-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-top: 10px;
}

.platform-stat {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
}

/* Building Cards */
.building-card {
  background: linear-gradient(135deg, #E1F5FE, #B3E5FC);
  padding: 20px;
  border-radius: 15px;
  margin-bottom: 15px;
  border: 2px solid #81D4FA;
  cursor: pointer;
  transition: all 0.3s ease;
}

.building-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 100, 200, 0.3);
}

.building-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.building-name {
  font-size: 1.2rem;
  color: #0288D1;
  font-weight: bold;
}

.building-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-top: 10px;
}

.building-stat {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
}

/* Citizen Cards */
.citizen-card {
  background: rgba(255, 255, 255, 0.9);
  padding: 15px;
  border-radius: 15px;
  margin-bottom: 15px;
  border: 2px solid #4FC3F7;
  cursor: pointer;
  transition: all 0.3s ease;
}

.citizen-card:hover {
  transform: translateX(5px);
  border-color: #03A9F4;
}

.citizen-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.citizen-name {
  font-size: 1.1rem;
  color: #0288D1;
  font-weight: bold;
}

.citizen-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  font-size: 0.85rem;
}

/* Magic Spells */
.spell-card {
  background: linear-gradient(135deg, #E1BEE7, #CE93D8);
  padding: 15px;
  border-radius: 15px;
  margin-bottom: 15px;
  border: 2px solid #BA68C8;
  cursor: pointer;
  transition: all 0.3s ease;
}

.spell-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(156, 39, 176, 0.3);
}

.spell-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.spell-name {
  font-size: 1.2rem;
  color: #7B1FA2;
  font-weight: bold;
}

.spell-details {
  margin-top: 10px;
}

.spell-cost {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  margin-bottom: 5px;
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
  border-radius: 15px;
  background: linear-gradient(135deg, #4FC3F7, #03A9F4);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
  font-weight: bold;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.action-btn:hover {
  background: linear-gradient(135deg, #81D4FA, #4FC3F7);
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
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
  background: linear-gradient(135deg, #E1F5FE, #B3E5FC);
  max-width: 700px;
  margin: 50px auto;
  padding: 30px;
  border-radius: 20px;
  position: relative;
  border: 4px solid #4FC3F7;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 20px;
  font-size: 32px;
  cursor: pointer;
  color: #0288D1;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #01579B;
}

/* Responsive Design */
@media (max-width: 600px) {
  #game-container {
    margin: 10px;
    padding: 10px;
  }
  
  .stat, .weather-display {
    padding: 8px 12px;
    font-size: 0.9rem;
  }
  
  .tab-btn {
    font-size: 0.9rem;
    padding: 12px 15px;
  }
  
  #sky-map {
    grid-template-columns: 1fr;
  }
}
```

## Implementation Priority

### Phase 1: Core Sky System (Week 1-2)
- Create CloudPlatform class
- Implement sky grid generation
- Add platform management
- Create resource regeneration
- Implement connection system

### Phase 2: Building System (Week 2-3)
- Create Building class
- Implement building construction
- Add building types and provides
- Create upgrade system
- Implement maintenance system

### Phase 3: Citizen System (Week 3-4)
- Create Citizen class
- Implement citizen management
- Add citizen activities
- Create social system
- Implement role-based behavior

### Phase 4: Weather & Magic (Week 4-5)
- Create WeatherController class
- Implement weather control
- Add spell casting
- Create magic effects
- Implement weather patterns

### Phase 5: Polish & Backend (Week 5-6)
- Add sky animations
- Implement PHP backend
- Create city sharing
- Add achievement system
- Performance optimization

## Testing Requirements

1. **Unit Tests:**
   - Platform stability calculations
   - Building production and costs
   - Citizen behavior
   - Weather spell effects

2. **Integration Tests:**
   - Complete city management
   - Weather control workflow
   - Building construction
   - Save/load functionality

3. **User Testing:**
   - Cloud building satisfying
   - Weather control intuitive
   - Citizen management engaging
   - Mobile touch controls responsive

## Performance Considerations

- Efficient sky rendering with virtual scrolling
- Optimized platform calculations
- Lazy loading of building models
- Debounced save operations
- Smooth animations without blocking UI

## Accessibility Features

- High contrast mode for sky theme
- Large touch targets (min 44px)
- Keyboard navigation support
- Screen reader compatibility
- Color-blind friendly weather types

## Launch Checklist

- [ ] All sky mechanics implemented
- [ ] Building system fully functional
- [ ] Citizen system working
- [ ] Weather control complete
- [ ] Magic system operational
- [ ] Save/load system working
- [ ] Mobile responsive design
- [ ] Tutorial system implemented
- [ ] No critical bugs
- [ ] Performance optimized
- [ ] Accessibility tested
- [ ] Backend (if used) deployed