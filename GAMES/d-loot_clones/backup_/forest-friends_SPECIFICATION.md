# Forest Friends - Animal Sanctuary & Habitat Building
## Technical Specification for Game Generation

## Game Overview
A turn-based grid-based wildlife sanctuary game where players discover and rescue animals, build their habitats, and help them thrive while completing conservation missions.

## Technical Stack
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend (Optional):** PHP for server-side saves, animal sharing, conservation leaderboard
- **Storage:** LocalStorage (client) + MySQL (server for animal sharing)
- **Graphics:** CSS3 animations, SVG icons, natural forest effects

## File Structure
```
forest-friends/
├── index.html              # Main game interface
├── css/
│   ├── main.css           # Main styling
│   ├── forest.css         # Forest effects
│   ├── animals.css        # Animal styling
│   └── sanctuary.css      # Sanctuary styling
├── js/
│   ├── game.js            # Core game logic
│   ├── forest.js          # Forest generation and management
│   ├── animals.js         # Animal system
│   ├── habitats.js        # Habitat building
│   ├── conservation.js    # Conservation missions
│   ├── sanctuary.js       # Sanctuary management
│   ├── ui.js              # UI rendering
│   └── storage.js         # Save/load functionality
└── php/                   # Optional server-side
    ├── save_game.php      # Game save endpoint
    ├── load_game.php      # Game load endpoint
    ├── animal_share.php   # Animal sharing
    └── config.php         # Database configuration
```

## Core Game Classes (JavaScript)

### Animal Class
```javascript
class Animal {
  constructor(species, age, gender) {
    this.id = Date.now() + Math.random();
    this.species = species;
    this.age = age || Math.floor(Math.random() * 10) + 1; // years
    this.gender = gender || (Math.random() < 0.5 ? 'male' : 'female');
    this.health = 100;
    this.maxHealth = 100;
    this.energy = 100;
    this.maxEnergy = 100;
    this.hunger = 0; // 0-100
    this.happiness = 50; // 0-100
    this.social = 50; // 0-100
    this.stress = 0; // 0-100
    this.size = Math.floor(Math.random() * 3) + 1; // 1-3
    this.personality = this.generatePersonality();
    this.skills = this.generateSkills();
    this.traits = this.generateTraits();
    this.rescuedAt = Date.now();
    this.location = null;
    this.habitat = null;
    this.relationships = [];
    this.healthConditions = [];
    this.medicalHistory = [];
    this.diet = this.getDietForSpecies();
    this.enclosureNeeds = this.getEnclosureNeeds();
  }

  generatePersonality() {
    const personalities = [
      { type: 'playful', bonus: 'happiness', penalty: 'calm' },
      { type: 'calm', bonus: 'stress', penalty: 'activity' },
      { type: 'aggressive', bonus: 'dominance', penalty: 'social' },
      { type: 'shy', bonus: 'safety', penalty: 'interaction' },
      { type: 'social', bonus: 'friendship', penalty: 'independence' }
    ];
    
    return personalities[Math.floor(Math.random() * personalities.length)];
  }

  generateSkills() {
    const skills = {
      foraging: Math.floor(Math.random() * 50) + 50,
      hunting: this.diet === 'carnivore' ? Math.floor(Math.random() * 50) + 50 : 0,
      social: Math.floor(Math.random() * 50) + 50,
      adaptability: Math.floor(Math.random() * 50) + 50,
      learning: Math.floor(Math.random() * 50) + 50
    };
    
    // Personality affects skills
    switch(this.personality.type) {
      case 'playful':
        skills.foraging += 10;
        skills.social += 15;
        break;
      case 'calm':
        skills.adaptability += 10;
        skills.social += 5;
        break;
      case 'aggressive':
        skills.hunting += 15;
        skills.social -= 10;
        break;
      case 'shy':
        skills.social -= 20;
        skills.adaptability -= 10;
        break;
      case 'social':
        skills.social += 20;
        skills.foraging += 5;
        break;
    }
    
    return skills;
  }

  generateTraits() {
    const possibleTraits = [
      'fast_learner', 'slow_learner', 'adventurous', 'cautious',
      'dominant', 'submissive', 'territorial', 'friendly',
      'independent', 'dependent', 'intelligent', 'instinctive'
    ];
    
    const numTraits = Math.floor(Math.random() * 2) + 1; // 1-2 traits
    const traits = [];
    
    for (let i = 0; i < numTraits; i++) {
      const trait = possibleTraits[Math.floor(Math.random() * possibleTraits.length)];
      if (!traits.includes(trait)) {
        traits.push(trait);
      }
    }
    
    return traits;
  }

  getDietForSpecies() {
    const diets = {
      'bear': 'omnivore',
      'deer': 'herbivore',
      'wolf': 'carnivore',
      'fox': 'omnivore',
      'rabbit': 'herbivore',
      'eagle': 'carnivore',
      'owl': 'carnivore',
      'squirrel': 'herbivore',
      'beaver': 'herbivore',
      'raccoon': 'omnivore'
    };
    
    return diets[this.species] || 'omnivore';
  }

  getEnclosureNeeds() {
    const needs = {
      'bear': { minSize: 100, terrain: ['mixed'], enrichment: ['water', 'climbing'], social: 'solitary' },
      'deer': { minSize: 50, terrain: ['grassland', 'forest'], enrichment: ['plants', 'hiding'], social: 'herd' },
      'wolf': { minSize: 80, terrain: ['forest', 'rocky'], enrichment: ['hiding', 'exploration'], social: 'pack' },
      'fox': { minSize: 30, terrain: ['forest', 'mixed'], enrichment: ['burrows', 'hiding'], social: 'solitary' },
      'rabbit': { minSize: 20, terrain: ['grassland', 'mixed'], enrichment: ['hiding', 'plants'], social: 'group' },
      'eagle': { minSize: 60, terrain: ['open', 'forest'], enrichment: ['perches', 'flying'], social: 'solitary' },
      'owl': { minSize: 40, terrain: ['forest', 'mixed'], enrichment: ['perches', 'nesting'], social: 'solitary' },
      'squirrel': { minSize: 15, terrain: ['forest'], enrichment: ['climbing', 'hiding'], social: 'group' },
      'beaver': { minSize: 35, terrain: ['water', 'forest'], enrichment: ['water', 'building'], social: 'family' },
      'raccoon': { minSize: 25, terrain: ['forest', 'mixed'], enrichment: ['exploration', 'manipulation'], social: 'solitary' }
    };
    
    return needs[this.species] || { minSize: 30, terrain: ['mixed'], enrichment: ['basic'], social: 'solitary' };
  }

  care(careType) {
    const results = { success: true, effects: [] };
    
    switch(careType) {
      case 'feed':
        if (this.hunger > 0) {
          this.hunger = Math.max(0, this.hunger - 40);
          this.happiness += 10;
          results.effects.push({ type: 'hunger', change: -40 });
          results.effects.push({ type: 'happiness', change: 10 });
        }
        break;
        
      case 'play':
        if (this.energy >= 20) {
          this.energy -= 20;
          this.happiness += 25;
          this.stress = Math.max(0, this.stress - 15);
          this.social += 10;
          results.effects.push({ type: 'energy', change: -20 });
          results.effects.push({ type: 'happiness', change: 25 });
          results.effects.push({ type: 'stress', change: -15 });
          results.effects.push({ type: 'social', change: 10 });
        }
        break;
        
      case 'groom':
        if (this.energy >= 10) {
          this.energy -= 10;
          this.health += 15;
          this.happiness += 15;
          this.stress = Math.max(0, this.stress - 10);
          results.effects.push({ type: 'energy', change: -10 });
          results.effects.push({ type: 'health', change: 15 });
          results.effects.push({ type: 'happiness', change: 15 });
          results.effects.push({ type: 'stress', change: -10 });
        }
        break;
        
      case 'train':
        if (this.energy >= 30 && this.happiness >= 40) {
          this.energy -= 30;
          this.skills.learning += 5;
          this.happiness += 5;
          results.effects.push({ type: 'energy', change: -30 });
          results.effects.push({ type: 'learning', change: 5 });
          results.effects.push({ type: 'happiness', change: 5 });
        }
        break;
        
      case 'heal':
        if (this.health < this.maxHealth) {
          this.health = Math.min(this.maxHealth, this.health + 30);
          this.happiness -= 5; // Medical care can be stressful
          results.effects.push({ type: 'health', change: 30 });
          results.effects.push({ type: 'happiness', change: -5 });
        }
        break;
    }
    
    // Apply personality effects
    this.applyPersonalityEffects(careType);
    
    // Clamp values
    this.happiness = Math.max(0, Math.min(100, this.happiness));
    this.social = Math.max(0, Math.min(100, this.social));
    this.stress = Math.max(0, Math.min(100, this.stress));
    
    return results;
  }

  applyPersonalityEffects(careType) {
    const personalityEffects = {
      'playful': {
        'play': { bonus: 'happiness', amount: 10 },
        'groom': { penalty: 'happiness', amount: 5 }
      },
      'calm': {
        'groom': { bonus: 'stress', amount: -10 },
        'play': { penalty: 'energy', amount: 5 }
      },
      'aggressive': {
        'play': { penalty: 'social', amount: 10 },
        'train': { bonus: 'learning', amount: 5 }
      },
      'shy': {
        'play': { penalty: 'social', amount: 15 },
        'groom': { bonus: 'happiness', amount: 10 }
      },
      'social': {
        'play': { bonus: 'happiness', amount: 15 },
        'groom': { bonus: 'social', amount: 10 }
      }
    };
    
    const effects = personalityEffects[this.personality.type] || {};
    const careEffects = effects[careType] || {};
    
    if (careEffects.bonus) {
      this[careEffects.bonus] = Math.max(0, Math.min(100, this[careEffects.bonus] + careEffects.amount));
    }
    if (careEffects.penalty) {
      this[careEffects.penalty] = Math.max(0, Math.min(100, this[careEffects.penalty] - careEffects.amount));
    }
  }

  interactWith(otherAnimal, interactionType) {
    const results = { success: true, effects: [] };
    
    switch(interactionType) {
      case 'meet':
        this.social += 15;
        otherAnimal.social += 15;
        this.relationships.push({
          animalId: otherAnimal.id,
          relationship: 'neutral',
          lastInteraction: Date.now()
        });
        otherAnimal.relationships.push({
          animalId: this.id,
          relationship: 'neutral',
          lastInteraction: Date.now()
        });
        results.effects.push({ type: 'social', change: 15 });
        break;
        
      case 'play':
        if (this.energy >= 15 && otherAnimal.energy >= 15) {
          this.energy -= 15;
          otherAnimal.energy -= 15;
          this.happiness += 20;
          otherAnimal.happiness += 20;
          this.stress = Math.max(0, this.stress - 10);
          otherAnimal.stress = Math.max(0, otherAnimal.stress - 10);
          
          this.updateRelationship(otherAnimal.id, 5);
          otherAnimal.updateRelationship(this.id, 5);
          
          results.effects.push({ type: 'energy', change: -15 });
          results.effects.push({ type: 'happiness', change: 20 });
          results.effects.push({ type: 'stress', change: -10 });
        }
        break;
        
      case 'conflict':
        this.stress += 30;
        otherAnimal.stress += 30;
        this.health -= 10;
        otherAnimal.health -= 10;
        
        this.updateRelationship(otherAnimal.id, -20);
        otherAnimal.updateRelationship(this.id, -20);
        
        results.effects.push({ type: 'stress', change: 30 });
        results.effects.push({ type: 'health', change: -10 });
        break;
    }
    
    return results;
  }

  updateRelationship(animalId, change) {
    const relationship = this.relationships.find(r => r.animalId === animalId);
    
    if (relationship) {
      relationship.lastInteraction = Date.now();
      
      // Update relationship status
      let currentLevel = 0;
      if (relationship.relationship === 'friendly') currentLevel = 20;
      if (relationship.relationship === 'close') currentLevel = 40;
      if (relationship.relationship === 'bonded') currentLevel = 60;
      
      const newLevel = currentLevel + change;
      
      if (newLevel >= 60) relationship.relationship = 'bonded';
      else if (newLevel >= 40) relationship.relationship = 'close';
      else if (newLevel >= 20) relationship.relationship = 'friendly';
      else if (newLevel >= 0) relationship.relationship = 'neutral';
      else relationship.relationship = 'hostile';
    }
  }

  ageUp() {
    this.age++;
    
    // Age affects stats
    if (this.age < 5) {
      this.maxHealth += 5;
      this.health = this.maxHealth;
    } else if (this.age > 15) {
      this.maxHealth -= 3;
      this.health = Math.min(this.health, this.maxHealth);
    }
    
    // Personality evolves with age
    if (this.age === 5 || this.age === 10) {
      this.personality = this.evolvePersonality();
    }
    
    return {
      age: this.age,
      healthChanged: this.age < 5 || this.age > 15
    };
  }

  evolvePersonality() {
    const personalityChanges = {
      'playful': ['calm', 'social'],
      'calm': ['friendly', 'shy'],
      'aggressive': ['dominant', 'territorial'],
      'shy': ['cautious', 'independent'],
      'social': ['friendly', 'dominant']
    };
    
    const possibleChanges = personalityChanges[this.personality.type] || ['balanced'];
    const newType = possibleChanges[Math.floor(Math.random() * possibleChanges.length)];
    
    const newPersonalities = {
      'playful': { type: 'playful', bonus: 'happiness', penalty: 'calm' },
      'calm': { type: 'calm', bonus: 'stress', penalty: 'activity' },
      'dominant': { type: 'aggressive', bonus: 'dominance', penalty: 'social' },
      'territorial': { type: 'aggressive', bonus: 'dominance', penalty: 'social' },
      'friendly': { type: 'social', bonus: 'friendship', penalty: 'independence' },
      'cautious': { type: 'shy', bonus: 'safety', penalty: 'interaction' },
      'independent': { type: 'shy', bonus: 'safety', penalty: 'interaction' },
      'balanced': { type: 'calm', bonus: 'stress', penalty: 'activity' }
    };
    
    return newPersonalities[newType] || this.personality;
  }

  canBreedWith(otherAnimal) {
    if (this.species !== otherAnimal.species) return false;
    if (this.gender === otherAnimal.gender) return false;
    if (this.age < 2 || otherAnimal.age < 2) return false;
    if (this.age > 20 || otherAnimal.age > 20) return false;
    if (this.health < 70 || otherAnimal.health < 70) return false;
    if (this.happiness < 50 || otherAnimal.happiness < 50) return false;
    if (this.stress > 50 || otherAnimal.stress > 50) return false;
    
    return true;
  }

  breedWith(otherAnimal) {
    if (!this.canBreedWith(otherAnimal)) {
      return { success: false, reason: 'Animals cannot breed' };
    }
    
    this.energy -= 30;
    this.happiness += 15;
    otherAnimal.energy -= 30;
    otherAnimal.happiness += 15;
    
    const offspring = new Animal(this.species, 0, Math.random() < 0.5 ? 'male' : 'female');
    offspring.relationships.push({
      animalId: this.id,
      relationship: 'parent',
      lastInteraction: Date.now()
    });
    offspring.relationships.push({
      animalId: otherAnimal.id,
      relationship: 'parent',
      lastInteraction: Date.now()
    });
    
    return {
      success: true,
      offspring: offspring,
      parentEffects: {
        energy: -30,
        happiness: 15
      }
    };
  }

  canBeReleased() {
    return this.age >= 2 &&
           this.health >= 80 &&
           this.skills.foraging >= 70 &&
           this.skills.adaptability >= 60 &&
           this.stress <= 30;
  }

  getStatus() {
    return {
      health: this.health,
      energy: this.energy,
      happiness: this.happiness,
      social: this.social,
      stress: this.stress,
      hunger: this.hunger,
      age: this.age,
      canBreed: this.age >= 2 && this.age <= 20,
      canBeReleased: this.canBeReleased()
    };
  }

  getDisplayInfo() {
    return {
      id: this.id,
      species: this.species,
      age: this.age,
      gender: this.gender,
      personality: this.personality.type,
      size: this.size,
      traits: this.traits,
      skills: this.skills,
      health: `${this.health}/${this.maxHealth}`,
      energy: `${this.energy}/${this.maxEnergy}`,
      happiness: this.happiness,
      social: this.social,
      stress: this.stress,
      hunger: this.hunger,
      diet: this.diet,
      relationships: this.relationships.length,
      canBreed: this.age >= 2 && this.age <= 20,
      canBeReleased: this.canBeReleased()
    };
  }
}
```

### Habitat Class
```javascript
class Habitat {
  constructor(species, size, terrain) {
    this.id = Date.now() + Math.random();
    this.species = species; // 'general' or specific species
    this.size = size; // square meters
    this.terrain = terrain; // array of terrain types
    this.enrichment = []; // array of enrichment items
    this.animals = [];
    this.capacity = this.calculateCapacity();
    this.condition = 100; // 0-100
    this.cleanliness = 100; // 0-100
    this.safety = 50; // 0-100
    this.temperature = 20; // celsius
    this.humidity = 50; // percentage
    this.lighting = 70; // percentage
    this.furniture = [];
    this.decorations = [];
    this.maintenanceCost = this.calculateMaintenanceCost();
    this.upgradeLevel = 1;
  }

  calculateCapacity() {
    const baseCapacity = Math.floor(this.size / 20);
    const speciesMultiplier = this.species === 'general' ? 2 : 1;
    return baseCapacity * speciesMultiplier;
  }

  calculateMaintenanceCost() {
    const baseCost = Math.floor(this.size / 10);
    const enrichmentCost = this.enrichment.length * 5;
    const furnitureCost = this.furniture.length * 3;
    return baseCost + enrichmentCost + furnitureCost;
  }

  addAnimal(animal) {
    if (this.animals.length < this.capacity && this.isSuitableFor(animal)) {
      this.animals.push(animal);
      animal.habitat = this;
      animal.location = { type: 'habitat', id: this.id };
      return true;
    }
    return false;
  }

  removeAnimal(animalId) {
    const index = this.animals.findIndex(a => a.id === animalId);
    if (index !== -1) {
      const animal = this.animals[index];
      animal.habitat = null;
      animal.location = null;
      this.animals.splice(index, 1);
      return true;
    }
    return false;
  }

  isSuitableFor(animal) {
    // Check species compatibility
    if (this.species !== 'general' && this.species !== animal.species) {
      return false;
    }
    
    // Check size requirements
    const needs = animal.enclosureNeeds;
    if (this.size < needs.minSize) {
      return false;
    }
    
    // Check terrain compatibility
    const hasCompatibleTerrain = needs.terrain.some(t => this.terrain.includes(t));
    if (!hasCompatibleTerrain) {
      return false;
    }
    
    return true;
  }

  addEnrichment(enrichmentType) {
    const enrichmentItems = {
      'climbing': { name: 'Climbing Structure', happiness: 10, stress: -5, cost: 50 },
      'water': { name: 'Water Feature', happiness: 15, stress: -8, cost: 75 },
      'hiding': { name: 'Hiding Spots', happiness: 8, stress: -10, cost: 40 },
      'plants': { name: 'Natural Plants', happiness: 12, stress: -5, cost: 30 },
      'exploration': { name: 'Exploration Area', happiness: 10, stress: -7, cost: 45 },
      'perches': { name: 'Perching Spots', happiness: 8, stress: -5, cost: 35 },
      'nesting': { name: 'Nesting Materials', happiness: 15, stress: -10, cost: 40 },
      'burrows': { name: 'Burrow System', happiness: 12, stress: -8, cost: 55 },
      'building': { name: 'Building Materials', happiness: 10, stress: -5, cost: 50 },
      'manipulation': { name: 'Puzzle Feeders', happiness: 15, stress: -7, cost: 65 }
    };
    
    const item = enrichmentItems[enrichmentType];
    if (item && !this.enrichment.includes(enrichmentType)) {
      this.enrichment.push(enrichmentType);
      this.maintenanceCost += item.cost;
      return { success: true, item: item };
    }
    
    return { success: false, reason: 'Enrichment already exists or invalid type' };
  }

  removeEnrichment(enrichmentType) {
    const index = this.enrichment.indexOf(enrichmentType);
    if (index !== -1) {
      this.enrichment.splice(index, 1);
      this.maintenanceCost -= 50; // Approximate cost
      return true;
    }
    return false;
  }

  addFurniture(furnitureType) {
    const furnitureItems = {
      'shelter': { name: 'Shelter', protection: 20, comfort: 15, cost: 30 },
      'feeding_station': { name: 'Feeding Station', convenience: 25, cost: 40 },
      'water_source': { name: 'Water Source', health: 10, cost: 35 },
      'heating': { name: 'Heating System', comfort: 20, cost: 60 },
      'cooling': { name: 'Cooling System', comfort: 20, cost: 60 },
      'lighting': { name: 'Lighting System', happiness: 10, cost: 45 },
      'security': { name: 'Security System', safety: 30, cost: 80 }
    };
    
    const item = furnitureItems[furnitureType];
    if (item) {
      this.furniture.push(furnitureType);
      this.maintenanceCost += item.cost;
      return { success: true, item: item };
    }
    
    return { success: false, reason: 'Invalid furniture type' };
  }

  upgrade() {
    if (this.upgradeLevel < 5) {
      this.upgradeLevel++;
      this.size += 20;
      this.capacity = this.calculateCapacity();
      this.maintenanceCost = this.calculateMaintenanceCost();
      return { success: true, newLevel: this.upgradeLevel };
    }
    return { success: false, reason: 'Already at maximum level' };
  }

  maintain() {
    const improvements = [];
    
    // Improve condition
    if (this.condition < 100) {
      this.condition = Math.min(100, this.condition + 15);
      improvements.push({ type: 'condition', change: 15 });
    }
    
    // Improve cleanliness
    if (this.cleanliness < 100) {
      this.cleanliness = Math.min(100, this.cleanliness + 20);
      improvements.push({ type: 'cleanliness', change: 20 });
    }
    
    // Improve safety
    if (this.safety < 100) {
      this.safety = Math.min(100, this.safety + 10);
      improvements.push({ type: 'safety', change: 10 });
    }
    
    return improvements;
  }

  nextTurn() {
    // Natural degradation
    this.condition = Math.max(0, this.condition - 2);
    this.cleanliness = Math.max(0, this.cleanliness - 3);
    
    // Apply enrichment effects to animals
    this.animals.forEach(animal => {
      const enrichmentBonus = this.calculateEnrichmentBonus(animal);
      animal.happiness = Math.min(100, animal.happiness + enrichmentBonus.happiness);
      animal.stress = Math.max(0, animal.stress + enrichmentBonus.stress);
    });
    
    return {
      condition: this.condition,
      cleanliness: this.cleanliness,
      animalsAffected: this.animals.length
    };
  }

  calculateEnrichmentBonus(animal) {
    let happinessBonus = 0;
    let stressReduction = 0;
    
    const needs = animal.enclosureNeeds;
    
    needs.enrichment.forEach(need => {
      if (this.enrichment.includes(need)) {
        const enrichmentItems = {
          'climbing': { happiness: 5, stress: -3 },
          'water': { happiness: 8, stress: -5 },
          'hiding': { happiness: 4, stress: -6 },
          'plants': { happiness: 6, stress: -3 },
          'exploration': { happiness: 5, stress: -4 },
          'perches': { happiness: 4, stress: -3 },
          'nesting': { happiness: 7, stress: -5 },
          'burrows': { happiness: 6, stress: -4 },
          'building': { happiness: 5, stress: -3 },
          'manipulation': { happiness: 7, stress: -4 },
          'basic': { happiness: 2, stress: -2 }
        };
        
        const bonus = enrichmentItems[need] || enrichmentItems.basic;
        happinessBonus += bonus.happiness;
        stressReduction += Math.abs(bonus.stress);
      }
    });
    
    return {
      happiness: happinessBonus,
      stress: -stressReduction
    };
  }

  getStatistics() {
    return {
      id: this.id,
      species: this.species,
      size: this.size,
      capacity: this.capacity,
      currentAnimals: this.animals.length,
      terrain: this.terrain,
      enrichment: this.enrichment,
      furniture: this.furniture,
      condition: this.condition,
      cleanliness: this.cleanliness,
      safety: this.safety,
      temperature: this.temperature,
      humidity: this.humidity,
      lighting: this.lighting,
      upgradeLevel: this.upgradeLevel,
      maintenanceCost: this.maintenanceCost,
      suitability: this.calculateOverallSuitability()
    };
  }

  calculateOverallSuitability() {
    if (this.animals.length === 0) return 0;
    
    let totalSuitability = 0;
    
    this.animals.forEach(animal => {
      let suitability = 50; // Base suitability
      
      // Enrichment compatibility
      const needs = animal.enclosureNeeds;
      const enrichmentMatch = needs.enrichment.filter(need => this.enrichment.includes(need)).length;
      suitability += enrichmentMatch * 10;
      
      // Size adequacy
      if (this.size >= needs.minSize * 1.5) suitability += 15;
      else if (this.size >= needs.minSize) suitability += 5;
      
      // Condition effects
      suitability += (this.condition / 100) * 10;
      suitability += (this.cleanliness / 100) * 10;
      suitability += (this.safety / 100) * 10;
      
      totalSuitability += suitability;
    });
    
    return Math.floor(totalSuitability / this.animals.length);
  }
}
```

### Forest Class
```javascript
class Forest {
  constructor(gridSize) {
    this.id = Date.now();
    this.gridSize = gridSize;
    this.cells = [];
    this.exploredSectors = new Set();
    this.animals = [];
    this.rescueLocations = [];
    this.dangerZones = [];
    this.resourceDeposits = [];
    this.weather = 'sunny';
    this.season = 'spring';
    this.temperature = 20;
    this.initializeGrid();
    this.populateAnimals();
    this.placeRescueLocations();
    this.createDangerZones();
    this.generateResources();
  }

  initializeGrid() {
    this.cells = [];
    
    for (let y = 0; y < this.gridSize.rows; y++) {
      for (let x = 0; x < this.gridSize.cols; x++) {
        const cell = {
          x: x,
          y: y,
          terrain: this.generateTerrain(x, y),
          vegetation: this.generateVegetation(x, y),
          waterSource: Math.random() < 0.1,
          shelter: Math.random() < 0.15,
          food: Math.floor(Math.random() * 50) + 50,
          explored: false,
          animals: [],
          danger: 0,
          accessibility: Math.floor(Math.random() * 100)
        };
        
        this.cells.push(cell);
      }
    }
  }

  generateTerrain(x, y) {
    const terrains = ['grassland', 'forest', 'mixed', 'rocky', 'wetland'];
    const terrainMap = [
      [0, 1, 2, 0, 1],
      [1, 2, 3, 2, 1],
      [2, 3, 4, 3, 2],
      [1, 2, 3, 2, 1],
      [0, 1, 2, 0, 1]
    ];
    
    const baseTerrain = terrainMap[y % 5][x % 5];
    const randomVariation = Math.floor(Math.random() * 2) - 1;
    const terrainIndex = Math.max(0, Math.min(4, baseTerrain + randomVariation));
    
    return terrains[terrainIndex];
  }

  generateVegetation(x, y) {
    const vegetation = ['dense', 'moderate', 'sparse', 'none'];
    const weights = [0.3, 0.4, 0.2, 0.1];
    
    let random = Math.random();
    for (let i = 0; i < vegetation.length; i++) {
      if (random < weights[i]) {
        return vegetation[i];
      }
      random -= weights[i];
    }
    
    return 'moderate';
  }

  populateAnimals() {
    const species = ['bear', 'deer', 'wolf', 'fox', 'rabbit', 'eagle', 'owl', 'squirrel', 'beaver', 'raccoon'];
    const speciesPerTerrain = {
      'grassland': ['deer', 'rabbit', 'fox', 'eagle'],
      'forest': ['bear', 'wolf', 'fox', 'owl', 'squirrel'],
      'mixed': ['bear', 'deer', 'wolf', 'fox', 'rabbit', 'owl', 'squirrel', 'raccoon'],
      'rocky': ['bear', 'eagle', 'wolf'],
      'wetland': ['beaver', 'raccoon', 'rabbit']
    };
    
    this.cells.forEach(cell => {
      const possibleSpecies = speciesPerTerrain[cell.terrain] || speciesPerTerrain.mixed;
      const numAnimals = Math.floor(Math.random() * 3) + 1;
      
      for (let i = 0; i < numAnimals; i++) {
        const speciesType = possibleSpecies[Math.floor(Math.random() * possibleSpecies.length)];
        const animal = new Animal(speciesType, Math.floor(Math.random() * 10) + 1);
        animal.location = { type: 'forest', x: cell.x, y: cell.y };
        
        this.animals.push(animal);
        cell.animals.push(animal);
      }
    });
  }

  placeRescueLocations() {
    const numLocations = Math.floor(this.cells.length * 0.05);
    
    for (let i = 0; i < numLocations; i++) {
      const cellIndex = Math.floor(Math.random() * this.cells.length);
      const cell = this.cells[cellIndex];
      
      if (!cell.shelter) {
        cell.rescueLocation = true;
        cell.rescueType = this.generateRescueType();
        cell.rescueDifficulty = Math.floor(Math.random() * 3) + 1;
        this.rescueLocations.push({ x: cell.x, y: cell.y });
      }
    }
  }

  generateRescueType() {
    const types = ['injured', 'trapped', 'orphaned', 'malnourished', 'lost'];
    return types[Math.floor(Math.random() * types.length)];
  }

  createDangerZones() {
    const numZones = Math.floor(this.cells.length * 0.03);
    
    for (let i = 0; i < numZones; i++) {
      const cellIndex = Math.floor(Math.random() * this.cells.length);
      const cell = this.cells[cellIndex];
      
      cell.dangerZone = true;
      cell.dangerType = this.generateDangerType();
      cell.danger = this.generateDangerLevel();
      this.dangerZones.push({ x: cell.x, y: cell.y });
    }
  }

  generateDangerType() {
    const types = ['predator', 'storm_damage', 'poison', 'trap', 'fire'];
    return types[Math.floor(Math.random() * types.length)];
  }

  generateDangerLevel() {
    return Math.floor(Math.random() * 4) + 1; // 1-4
  }

  generateResources() {
    const numDeposits = Math.floor(this.cells.length * 0.08);
    
    for (let i = 0; i < numDeposits; i++) {
      const cellIndex = Math.floor(Math.random() * this.cells.length);
      const cell = this.cells[cellIndex];
      
      cell.resourceDeposit = true;
      cell.resourceType = this.generateResourceType();
      cell.resourceAmount = Math.floor(Math.random() * 100) + 50;
      this.resourceDeposits.push({ x: cell.x, y: cell.y });
    }
  }

  generateResourceType() {
    const types = ['food', 'medicine', 'materials', 'water', 'shelter_supplies'];
    return types[Math.floor(Math.random() * types.length)];
  }

  exploreSectors(centerX, centerY, radius) {
    const newDiscoveries = [];
    const dangerousAreas = [];
    
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = centerX + dx;
        const ny = centerY + dy;
        const key = `${nx},${ny}`;
        
        if (nx >= 0 && nx < this.gridSize.cols && 
            ny >= 0 && ny < this.gridSize.rows &&
            !this.exploredSectors.has(key)) {
          
          this.exploredSectors.add(key);
          const cell = this.getCellAt(nx, ny);
          cell.explored = true;
          
          newDiscoveries.push(cell);
          
          if (cell.dangerZone) {
            dangerousAreas.push(cell);
          }
        }
      }
    }
    
    return { discoveries: newDiscoveries, dangers: dangerousAreas };
  }

  getCellAt(x, y) {
    return this.cells.find(cell => cell.x === x && cell.y === y);
  }

  getAnimalsAt(x, y) {
    return this.animals.filter(a => 
      a.location && a.location.type === 'forest' && 
      a.location.x === x && a.location.y === y
    );
  }

  rescueAnimal(animalId) {
    const index = this.animals.findIndex(a => a.id === animalId);
    if (index !== -1) {
      const animal = this.animals[index];
      
      // Remove from forest cell
      if (animal.location && animal.location.type === 'forest') {
        const cell = this.getCellAt(animal.location.x, animal.location.y);
        const cellIndex = cell.animals.indexOf(animal);
        if (cellIndex !== -1) {
          cell.animals.splice(cellIndex, 1);
        }
      }
      
      // Mark as rescued
      animal.location = { type: 'rescue_center' };
      
      this.animals.splice(index, 1);
      
      return { success: true, animal: animal };
    }
    return { success: false, reason: 'Animal not found' };
  }

  collectResources(x, y) {
    const cell = this.getCellAt(x, y);
    
    if (cell && cell.resourceDeposit) {
      const collected = cell.resourceAmount;
      cell.resourceAmount = 0;
      cell.resourceDeposit = false;
      
      // Remove from resource deposits list
      const depositIndex = this.resourceDeposits.findIndex(d => d.x === x && d.y === y);
      if (depositIndex !== -1) {
        this.resourceDeposits.splice(depositIndex, 1);
      }
      
      return { 
        success: true, 
        resource: cell.resourceType, 
        amount: collected 
      };
    }
    
    return { success: false, reason: 'No resource deposit' };
  }

  changeWeather() {
    const weathers = ['sunny', 'cloudy', 'rainy', 'stormy', 'snowy'];
    const weatherWeights = [0.3, 0.25, 0.2, 0.15, 0.1];
    
    let random = Math.random();
    for (let i = 0; i < weathers.length; i++) {
      if (random < weatherWeights[i]) {
        this.weather = weathers[i];
        break;
      }
      random -= weatherWeights[i];
    }
    
    // Weather affects temperature and resources
    this.updateWeatherEffects();
    
    return { newWeather: this.weather, temperature: this.temperature };
  }

  updateWeatherEffects() {
    const weatherEffects = {
      'sunny': { tempMod: 1, foodMod: 1.2, dangerMod: 1 },
      'cloudy': { tempMod: 0.9, foodMod: 1, dangerMod: 1 },
      'rainy': { tempMod: 0.7, foodMod: 1.1, dangerMod: 1.2 },
      'stormy': { tempMod: 0.5, foodMod: 0.8, dangerMod: 1.5 },
      'snowy': { tempMod: 0.3, foodMod: 0.6, dangerMod: 1.3 }
    };
    
    const effects = weatherEffects[this.weather] || weatherEffects.sunny;
    this.temperature = Math.floor(20 * effects.tempMod);
    
    // Update cell food based on weather
    this.cells.forEach(cell => {
      if (cell.explored) {
        cell.food = Math.min(150, Math.floor(cell.food * effects.foodMod));
      }
    });
    
    // Update danger levels in dangerous zones
    this.dangerZones.forEach(zone => {
      const cell = this.getCellAt(zone.x, zone.y);
      if (cell) {
        cell.danger = Math.min(4, Math.floor(cell.danger * effects.dangerMod));
      }
    });
  }

  changeSeason() {
    const seasons = ['spring', 'summer', 'autumn', 'winter'];
    const currentIndex = seasons.indexOf(this.season);
    const nextIndex = (currentIndex + 1) % seasons.length;
    this.season = seasons[nextIndex];
    
    // Seasonal effects
    this.updateSeasonalEffects();
    
    return { newSeason: this.season };
  }

  updateSeasonalEffects() {
    const seasonalEffects = {
      'spring': { foodBonus: 1.3, breedingBonus: 1.2, activityBonus: 1.1 },
      'summer': { foodBonus: 1.0, breedingBonus: 0.8, activityBonus: 1.3 },
      'autumn': { foodBonus: 0.8, breedingBonus: 0.6, activityBonus: 1.0 },
      'winter': { foodBonus: 0.4, breedingBonus: 0.2, activityBonus: 0.5 }
    };
    
    const effects = seasonalEffects[this.season];
    
    this.cells.forEach(cell => {
      cell.food = Math.floor(cell.food * effects.foodBonus);
    });
  }

  nextTurn() {
    // Random weather change
    if (Math.random() < 0.2) {
      this.changeWeather();
    }
    
    // Season change (every 30 turns)
    if (Math.random() < 0.033) {
      this.changeSeason();
    }
    
    // Animal movement
    this.moveAnimals();
    
    // Resource regeneration
    this.regenerateResources();
    
    return {
      weatherChanged: this.weather,
      seasonChanged: this.season,
      animalsMoved: true,
      resourcesRegenerated: true
    };
  }

  moveAnimals() {
    this.animals.forEach(animal => {
      if (animal.location && animal.location.type === 'forest' && animal.energy > 30) {
        const moveChance = animal.personality.type === 'adventurous' ? 0.4 : 0.2;
        
        if (Math.random() < moveChance) {
          const currentCell = this.getCellAt(animal.location.x, animal.location.y);
          const neighbors = this.getNeighbors(currentCell.x, currentCell.y);
          
          if (neighbors.length > 0) {
            const newCell = neighbors[Math.floor(Math.random() * neighbors.length)];
            
            // Move animal
            const oldCellIndex = currentCell.animals.indexOf(animal);
            if (oldCellIndex !== -1) {
              currentCell.animals.splice(oldCellIndex, 1);
            }
            
            animal.location.x = newCell.x;
            animal.location.y = newCell.y;
            newCell.animals.push(animal);
            animal.energy -= 5;
          }
        }
      }
    });
  }

  getNeighbors(x, y) {
    const neighbors = [];
    const directions = [
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 }
    ];
    
    directions.forEach(dir => {
      const nx = x + dir.dx;
      const ny = y + dir.dy;
      
      if (nx >= 0 && nx < this.gridSize.cols && 
          ny >= 0 && ny < this.gridSize.rows) {
        const cell = this.getCellAt(nx, ny);
        if (cell.accessibility > 30) {
          neighbors.push(cell);
        }
      }
    });
    
    return neighbors;
  }

  regenerateResources() {
    this.cells.forEach(cell => {
      if (cell.explored) {
        cell.food = Math.min(150, cell.food + 5);
        
        // Small chance to generate new resource deposit
        if (Math.random() < 0.01 && !cell.resourceDeposit) {
          cell.resourceDeposit = true;
          cell.resourceType = this.generateResourceType();
          cell.resourceAmount = Math.floor(Math.random() * 50) + 30;
        }
      }
    });
  }

  getStatistics() {
    return {
      totalCells: this.cells.length,
      exploredCells: this.exploredSectors.size,
      totalAnimals: this.animals.length,
      rescueLocations: this.rescueLocations.length,
      dangerZones: this.dangerZones.length,
      resourceDeposits: this.resourceDeposits.length,
      weather: this.weather,
      season: this.season,
      temperature: this.temperature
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
  <title>Forest Friends</title>
  <link rel="stylesheet" href="css/main.css">
  <link rel="stylesheet" href="css/forest.css">
  <link rel="stylesheet" href="css/animals.css">
  <link rel="stylesheet" href="css/sanctuary.css">
</head>
<body>
  <div id="game-container">
    <div id="header">
      <div class="stats-bar">
        <div class="stat">
          <span class="icon">🌲</span>
          <span id="weather">Sunny</span>
        </div>
        <div class="stat">
          <span class="icon">🌸</span>
          <span id="season">Spring</span>
        </div>
        <div class="stat">
          <span class="icon">🐾</span>
          <span id="animals">0</span>
        </div>
        <div class="stat">
          <span class="icon">💰</span>
          <span id="gold">1000</span>
        </div>
      </div>
      <div class="resources-bar">
        <div class="resource">
          <span class="icon">🍎</span>
          <span id="food">100</span>
        </div>
        <div class="resource">
          <span class="icon">💊</span>
          <span id="medicine">50</span>
        </div>
        <div class="resource">
          <span class="icon">🪵</span>
          <span id="materials">80</span>
        </div>
      </div>
    </div>

    <div id="main-tabs">
      <button class="tab-btn active" data-tab="forest">🌲 Forest</button>
      <button class="tab-btn" data-tab="rescue">🐾 Rescue</button>
      <button class="tab-btn" data-tab="sanctuary">🏠 Sanctuary</button>
      <button class="tab-btn" data-tab="conservation">🌍 Conservation</button>
    </div>

    <div id="main-content">
      <div id="forest-tab" class="tab-content active">
        <div id="forest-map">
          <!-- Forest grid generated by JavaScript -->
        </div>
      </div>

      <div id="rescue-tab" class="tab-content">
        <div id="rescue-center">
          <div id="rescued-animals"></div>
          <div id="rescue-queue"></div>
        </div>
      </div>

      <div id="sanctuary-tab" class="tab-content">
        <div id="sanctuary-overview">
          <div id="habitats-list"></div>
          <div id="habitat-builder"></div>
        </div>
      </div>

      <div id="conservation-tab" class="tab-content">
        <div id="conservation-missions">
          <div id="active-missions"></div>
          <div id="mission-rewards"></div>
        </div>
      </div>
    </div>

    <div id="action-buttons">
      <button id="next-turn-btn">⏭️ Next Turn</button>
      <button id="explore-btn">🗺️ Explore</button>
      <button id="shop-btn">🏪 Shop</button>
      <button id="achievements-btn">🏆 Achievements</button>
    </div>
  </div>

  <!-- Modal Templates -->
  <div id="animal-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🐾 Animal Details</h2>
      <div id="animal-details"></div>
      <div id="animal-actions"></div>
    </div>
  </div>

  <div id="habitat-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏠 Habitat Details</h2>
      <div id="habitat-details"></div>
      <div id="habitat-animals"></div>
    </div>
  </div>

  <div id="shop-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏪 Sanctuary Shop</h2>
      <div id="shop-items"></div>
    </div>
  </div>

  <script src="js/animals.js"></script>
  <script src="js/forest.js"></script>
  <script src="js/habitats.js"></script>
  <script src="js/conservation.js"></script>
  <script src="js/sanctuary.js"></script>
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
  background: linear-gradient(135deg, #2E7D32 0%, #388E3C 30%, #43A047 60%, #4CAF50 100%);
  min-height: 100vh;
  color: #1B5E20;
}

#game-container {
  max-width: 900px;
  margin: 20px auto;
  padding: 20px;
  background: rgba(235, 245, 235, 0.95);
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  border: 3px solid #4CAF50;
}

/* Stats Bars */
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
  background: rgba(255, 255, 255, 0.8);
  padding: 10px 15px;
  border-radius: 10px;
  border: 2px solid #81C784;
}

/* Tabs */
#main-tabs {
  display: flex;
  gap: 5px;
  margin: 20px 0;
  border-bottom: 3px solid #4CAF50;
}

.tab-btn {
  flex: 1;
  padding: 12px 15px;
  border: none;
  border-radius: 10px 10px 0 0;
  background: linear-gradient(135deg, #66BB6A, #4CAF50);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
}

.tab-btn:hover {
  background: linear-gradient(135deg, #81C784, #66BB6A);
}

.tab-btn.active {
  background: linear-gradient(135deg, #4CAF50, #388E3C);
  border-bottom: 4px solid #2E7D32;
}

/* Tab Content */
.tab-content {
  display: none;
  padding: 20px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 0 0 10px 10px;
  min-height: 400px;
}

.tab-content.active {
  display: block;
}

/* Forest Map */
#forest-map {
  display: grid;
  gap: 2px;
  margin: 20px 0;
  background: #1B5E20;
  padding: 10px;
  border-radius: 10px;
  border: 2px solid #4CAF50;
}

.forest-cell {
  aspect-ratio: 1;
  background: #388E3C;
  border-radius: 3px;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
}

.forest-cell:hover {
  transform: scale(1.05);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  background: #4CAF50;
}

.forest-cell.explored {
  background: #66BB6A;
}

.forest-cell.rescue {
  background: #FFA726;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.8; }
}

.forest-cell.danger {
  background: #EF5350;
}

/* Animal Cards */
.animal-card {
  background: rgba(255, 255, 255, 0.9);
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 15px;
  border: 2px solid #81C784;
  cursor: pointer;
  transition: all 0.3s ease;
}

.animal-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.animal-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 10px;
}

.animal-name {
  font-size: 1.3rem;
  color: #2E7D32;
  font-weight: bold;
}

.animal-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  font-size: 0.9rem;
}

/* Habitat Cards */
.habitat-card {
  background: rgba(255, 255, 255, 0.9);
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 15px;
  border: 2px solid #4CAF50;
}

.habitat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.habitat-name {
  font-size: 1.4rem;
  color: #388E3C;
  font-weight: bold;
}

.habitat-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-top: 10px;
}

/* Mission Cards */
.mission-card {
  background: rgba(255, 255, 255, 0.9);
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 15px;
  border: 2px solid #FFA726;
}

.mission-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 10px;
}

.mission-title {
  font-size: 1.2rem;
  color: #E65100;
  font-weight: bold;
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
  background: linear-gradient(135deg, #4CAF50, #388E3C);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
  font-weight: bold;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.action-btn:hover {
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
  background: rgba(235, 245, 235, 0.95);
  max-width: 700px;
  margin: 50px auto;
  padding: 30px;
  border-radius: 15px;
  position: relative;
  border: 3px solid #4CAF50;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 20px;
  font-size: 32px;
  cursor: pointer;
  color: #388E3C;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #2E7D32;
}

/* Responsive Design */
@media (max-width: 600px) {
  #game-container {
    margin: 10px;
    padding: 10px;
  }
  
  .stat, .resource {
    padding: 8px 12px;
    font-size: 0.9rem;
  }
  
  .tab-btn {
    font-size: 0.9rem;
    padding: 10px;
  }
  
  .forest-cell {
    font-size: 0.8rem;
  }
  
  #main-tabs {
    flex-wrap: wrap;
  }
}
```

## Implementation Priority

### Phase 1: Core Forest System (Week 1-2)
- Create Forest class with terrain generation
- Implement animal spawning
- Add exploration system
- Create weather and season effects
- Implement resource gathering

### Phase 2: Animal Rescue (Week 2-3)
- Create Animal class with personalities
- Implement rescue mechanics
- Add animal care system
- Create skill development
- Implement relationship system

### Phase 3: Habitat Building (Week 3-4)
- Create Habitat class
- Implement habitat building
- Add enrichment system
- Create furniture and upgrades
- Implement habitat maintenance

### Phase 4: Conservation (Week 4-5)
- Create conservation missions
- Implement breeding system
- Add release mechanics
- Create achievement system
- Implement sanctuary management

### Phase 5: Polish & Backend (Week 5-6)
- Add forest animations
- Implement PHP backend
- Create animal sharing
- Add conservation achievements
- Performance optimization

## Testing Requirements

1. **Unit Tests:**
   - Animal personality and skill development
   - Habitat suitability calculations
   - Forest generation and exploration
   - Conservation mission logic

2. **Integration Tests:**
   - Complete rescue to release workflow
   - Habitat building and management
   - Animal interaction and breeding
   - Save/load functionality

3. **User Testing:**
   - Rescue system satisfying
   - Habitat building intuitive
   - Animal care engaging
   - Mobile touch controls responsive

## Performance Considerations

- Efficient forest rendering with virtual scrolling
- Optimized animal AI calculations
- Lazy loading of animal models
- Debounced save operations
- Smooth animations without blocking UI

## Accessibility Features

- High contrast mode for forest theme
- Large touch targets (min 44px)
- Keyboard navigation support
- Screen reader compatibility
- Color-blind friendly animal types

## Launch Checklist

- [ ] All animal mechanics implemented
- [ ] Rescue system fully functional
- [ ] Habitat building working
- [ ] Conservation system complete
- [ ] Save/load system operational
- [ ] Mobile responsive design
- [ ] Tutorial system implemented
- [ ] No critical bugs
- [ ] Performance optimized
- [ ] Accessibility tested
- [ ] Backend (if used) deployed