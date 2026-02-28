# Medieval Market - Trading & Economy Building
## Technical Specification for Game Generation

## Game Overview
A turn-based grid-based medieval trading game where players build and manage a marketplace, trade goods across towns, craft items, and become wealthy merchants.

## Technical Stack
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend (Optional):** PHP for server-side saves, market sharing, leaderboard
- **Storage:** LocalStorage (client) + MySQL (server for market sharing)
- **Graphics:** CSS3 animations, SVG icons, medieval market effects

## File Structure
```
medieval-market/
├── index.html              # Main game interface
├── css/
│   ├── main.css           # Main styling
│   ├── market.css         # Market effects
│   ├── trading.css        # Trading interface styles
│   └── crafting.css      # Crafting interface styles
├── js/
│   ├── game.js            # Core game logic
│   ├── market.js          # Market generation and management
│   ├── goods.js           # Goods and inventory system
│   ├── trading.js         # Trading mechanics
│   ├── crafting.js        # Crafting system
│   ├── routes.js          # Trading routes
│   ├── events.js          # Market events
│   ├── ui.js              # UI rendering
│   └── storage.js         # Save/load functionality
└── php/                   # Optional server-side
    ├── save_game.php      # Game save endpoint
    ├── load_game.php      # Game load endpoint
    ├── market_share.php   # Market sharing
    └── config.php         # Database configuration
```

## Core Game Classes (JavaScript)

### Good Class
```javascript
class Good {
  constructor(type, quality = 'normal') {
    this.id = Date.now() + Math.random();
    this.type = type;
    this.quality = quality;
    this.basePrice = this.getBasePrice(type);
    this.currentPrice = this.basePrice;
    this.quantity = 1;
    this.durability = 100;
    this.condition = 'excellent'; // excellent, good, fair, poor
    this.origin = 'unknown';
    this.productionDate = Date.now();
    this.perishable = this.isPerishable(type);
    this.perishRate = this.getPerishRate(type);
    this.weight = this.getWeight(type);
    this.volume = this.getVolume(type);
    this.rarity = this.getRarity(type);
    this.demand = 50; // 0-100
    this.supply = 50; // 0-100
    this.priceHistory = [];
  }

  getBasePrice(type) {
    const prices = {
      'wheat': 5,
      'flour': 8,
      'bread': 12,
      'vegetables': 6,
      'fruits': 10,
      'meat': 20,
      'fish': 18,
      'milk': 7,
      'cheese': 15,
      'eggs': 8,
      'herbs': 25,
      'spices': 40,
      'salt': 12,
      'sugar': 35,
      'honey': 30,
      'iron': 50,
      'steel': 80,
      'gold': 100,
      'silver': 60,
      'copper': 30,
      'wood': 15,
      'stone': 20,
      'wool': 18,
      'cloth': 35,
      'silk': 70,
      'leather': 45,
      'fur': 55,
      'tools': 60,
      'weapons': 120,
      'armor': 150,
      'pottery': 25,
      'glass': 40,
      'jewelry': 200,
      'books': 150,
      'scrolls': 100
    };
    
    return prices[type] || 10;
  }

  isPerishable(type) {
    const perishables = ['wheat', 'flour', 'bread', 'vegetables', 'fruits', 'meat', 'fish', 'milk', 'cheese', 'eggs', 'herbs', 'spices', 'honey'];
    return perishables.includes(type);
  }

  getPerishRate(type) {
    const rates = {
      'fish': 0.3,
      'meat': 0.2,
      'milk': 0.15,
      'vegetables': 0.1,
      'fruits': 0.12,
      'eggs': 0.08,
      'cheese': 0.05,
      'bread': 0.07,
      'herbs': 0.04,
      'spices': 0.03,
      'honey': 0.02,
      'flour': 0.06,
      'wheat': 0.04
    };
    
    return rates[type] || 0;
  }

  getWeight(type) {
    const weights = {
      'wheat': 1,
      'flour': 0.8,
      'bread': 0.5,
      'vegetables': 0.3,
      'fruits': 0.2,
      'meat': 0.7,
      'fish': 0.5,
      'milk': 1.2,
      'cheese': 0.6,
      'eggs': 0.1,
      'herbs': 0.05,
      'spices': 0.08,
      'salt': 0.9,
      'sugar': 0.7,
      'honey': 1.5,
      'iron': 5,
      'steel': 4.5,
      'gold': 8,
      'silver': 6,
      'copper': 4,
      'wood': 3,
      'stone': 5,
      'wool': 0.4,
      'cloth': 0.3,
      'silk': 0.2,
      'leather': 0.8,
      'fur': 1,
      'tools': 2,
      'weapons': 3,
      'armor': 5,
      'pottery': 2,
      'glass': 1.5,
      'jewelry': 0.3,
      'books': 0.8,
      'scrolls': 0.2
    };
    
    return weights[type] || 1;
  }

  getVolume(type) {
    const volumes = {
      'wheat': 2,
      'flour': 1.5,
      'bread': 0.5,
      'vegetables': 1,
      'fruits': 0.8,
      'meat': 1.5,
      'fish': 1,
      'milk': 1.2,
      'cheese': 0.6,
      'eggs': 0.2,
      'herbs': 0.3,
      'spices': 0.2,
      'salt': 1.5,
      'sugar': 1,
      'honey': 1.5,
      'iron': 0.8,
      'steel': 0.7,
      'gold': 0.3,
      'silver': 0.4,
      'copper': 0.6,
      'wood': 3,
      'stone': 2,
      'wool': 1.5,
      'cloth': 1,
      'silk': 0.5,
      'leather': 1.2,
      'fur': 1.5,
      'tools': 1,
      'weapons': 1.5,
      'armor': 2,
      'pottery': 1.2,
      'glass': 0.8,
      'jewelry': 0.2,
      'books': 0.6,
      'scrolls': 0.1
    };
    
    return volumes[type] || 1;
  }

  getRarity(type) {
    const rarities = {
      'wheat': 'common',
      'flour': 'common',
      'bread': 'common',
      'vegetables': 'common',
      'fruits': 'common',
      'meat': 'uncommon',
      'fish': 'uncommon',
      'milk': 'common',
      'cheese': 'uncommon',
      'eggs': 'common',
      'herbs': 'rare',
      'spices': 'rare',
      'salt': 'common',
      'sugar': 'uncommon',
      'honey': 'uncommon',
      'iron': 'uncommon',
      'steel': 'rare',
      'gold': 'rare',
      'silver': 'rare',
      'copper': 'uncommon',
      'wood': 'common',
      'stone': 'common',
      'wool': 'uncommon',
      'cloth': 'uncommon',
      'silk': 'rare',
      'leather': 'uncommon',
      'fur': 'rare',
      'tools': 'uncommon',
      'weapons': 'rare',
      'armor': 'rare',
      'pottery': 'uncommon',
      'glass': 'rare',
      'jewelry': 'epic',
      'books': 'rare',
      'scrolls': 'rare'
    };
    
    return rarities[type] || 'common';
  }

  calculatePrice() {
    // Base price modified by quality
    const qualityMultipliers = {
      'poor': 0.7,
      'fair': 0.85,
      'good': 1,
      'excellent': 1.2,
      'legendary': 1.5
    };
    
    let price = this.basePrice * (qualityMultipliers[this.quality] || 1);
    
    // Supply and demand
    const supplyDemandRatio = this.demand / (this.supply + 1);
    price *= (0.5 + supplyDemandRatio * 1.5); // 0.5-2.0 multiplier
    
    // Condition modifier
    const conditionMultipliers = {
      'poor': 0.6,
      'fair': 0.8,
      'good': 1,
      'excellent': 1.1
    };
    price *= conditionMultipliers[this.condition] || 1;
    
    // Rarity modifier
    const rarityMultipliers = {
      'common': 1,
      'uncommon': 1.5,
      'rare': 2,
      'epic': 3,
      'legendary': 5
    };
    price *= rarityMultipliers[this.rarity] || 1;
    
    return Math.floor(price);
  }

  updatePrice(multiplier = 1) {
    this.priceHistory.push(this.currentPrice);
    if (this.priceHistory.length > 10) {
      this.priceHistory.shift();
    }
    
    const newPrice = this.calculatePrice() * multiplier;
    this.currentPrice = Math.floor(newPrice);
    
    return this.currentPrice;
  }

  perish() {
    if (this.perishable && this.durability > 0) {
      this.durability -= this.perishRate * 10;
      
      // Update condition based on durability
      if (this.durability <= 20) {
        this.condition = 'poor';
      } else if (this.durability <= 40) {
        this.condition = 'fair';
      } else if (this.durability <= 60) {
        this.condition = 'good';
      } else {
        this.condition = 'excellent';
      }
      
      return { perishable: true, durability: this.durability };
    }
    
    return { perishable: false };
  }

  canBeTraded() {
    return this.durability > 0;
  }

  getDisplayInfo() {
    return {
      id: this.id,
      type: this.type,
      quality: this.quality,
      condition: this.condition,
      basePrice: this.basePrice,
      currentPrice: this.currentPrice,
      quantity: this.quantity,
      durability: this.durability,
      weight: this.weight * this.quantity,
      volume: this.volume * this.quantity,
      rarity: this.rarity,
      demand: this.demand,
      supply: this.supply,
      perishable: this.perishable,
      origin: this.origin
    };
  }
}
```

### Market Class
```javascript
class Market {
  constructor(townName, type = 'general') {
    this.id = Date.now() + Math.random();
    this.townName = townName;
    this.type = type; // general, fishing, farming, mining, luxury
    this.goods = [];
    this.stalls = [];
    this.merchants = [];
    this.customers = [];
    this.prices = {};
    this.demand = {};
    this.supply = {};
    this.reputation = 50; // 0-100
    this.taxRate = 0.05; // 5%
    this.prosperity = 50; // 0-100
    this.population = 1000;
    this.wealth = 5000;
    this.events = [];
    this.activeEvent = null;
    this.initializeGoods();
    this.initializeStalls();
    this.generateMerchants();
    this.updatePrices();
  }

  initializeGoods() {
    const goodTypes = {
      'general': ['wheat', 'flour', 'bread', 'vegetables', 'fruits', 'meat', 'milk', 'eggs', 'tools', 'pottery'],
      'fishing': ['fish', 'salt', 'sugar', 'honey', 'silk', 'jewelry', 'glass'],
      'farming': ['wheat', 'flour', 'bread', 'vegetables', 'fruits', 'milk', 'cheese', 'eggs', 'herbs', 'honey'],
      'mining': ['iron', 'steel', 'gold', 'silver', 'copper', 'stone', 'tools', 'weapons', 'armor'],
      'luxury': ['spices', 'silk', 'jewelry', 'books', 'scrolls', 'glass', 'silver', 'gold', 'fur', 'leather']
    };
    
    const availableTypes = goodTypes[this.type] || goodTypes.general;
    
    availableTypes.forEach(goodType => {
      const good = new Good(goodType);
      good.origin = this.townName;
      
      // Random quantity and quality
      good.quantity = Math.floor(Math.random() * 50) + 10;
      const qualityRoll = Math.random();
      if (qualityRoll < 0.1) good.quality = 'excellent';
      else if (qualityRoll < 0.3) good.quality = 'good';
      else if (qualityRoll < 0.6) good.quality = 'fair';
      else good.quality = 'poor';
      
      this.goods.push(good);
      this.prices[goodType] = good.currentPrice;
      this.demand[goodType] = Math.floor(Math.random() * 100);
      this.supply[goodType] = Math.floor(Math.random() * 100);
    });
  }

  initializeStalls() {
    const stallTypes = [
      { name: 'Food Stall', goods: ['wheat', 'flour', 'bread', 'vegetables', 'fruits'] },
      { name: 'Livestock Stall', goods: ['meat', 'milk', 'cheese', 'eggs'] },
      { name: 'Crafts Stall', goods: ['tools', 'pottery', 'leather', 'fur'] },
      { name: 'Luxury Stall', goods: ['spices', 'silk', 'jewelry', 'books'] },
      { name: 'Blacksmith', goods: ['iron', 'steel', 'tools', 'weapons', 'armor'] }
    ];
    
    const numStalls = 3 + Math.floor(Math.random() * 3); // 3-5 stalls
    
    for (let i = 0; i < numStalls; i++) {
      const stallType = stallTypes[Math.floor(Math.random() * stallTypes.length)];
      const stall = {
        id: Date.now() + Math.random(),
        name: stallType.name,
        type: stallType.name.toLowerCase().replace(' ', '_'),
        goods: stallType.goods.filter(g => 
          this.goods.some(marketGood => marketGood.type === g)
        ),
        merchant: null,
        popularity: 50,
        revenue: 0,
        operating: true
      };
      
      this.stalls.push(stall);
    }
  }

  generateMerchants() {
    const merchantTypes = ['local', 'traveler', 'noble', 'guild_member'];
    const numMerchants = 2 + Math.floor(Math.random() * 3); // 2-4 merchants
    
    for (let i = 0; i < numMerchants; i++) {
      const merchantType = merchantTypes[Math.floor(Math.random() * merchantTypes.length)];
      const merchant = {
        id: Date.now() + Math.random(),
        name: this.generateMerchantName(),
        type: merchantType,
        gold: Math.floor(Math.random() * 500) + 100,
        reputation: Math.floor(Math.random() * 50) + 50,
        specialties: this.generateSpecialties(),
        stall: null,
        happiness: 50,
        loyalty: 50
      };
      
      this.merchants.push(merchant);
    }
    
    // Assign merchants to stalls
    this.merchants.forEach(merchant => {
      const availableStalls = this.stalls.filter(s => !s.merchant);
      if (availableStalls.length > 0) {
        merchant.stall = availableStalls[Math.floor(Math.random() * availableStalls.length)];
        merchant.stall.merchant = merchant;
      }
    });
  }

  generateMerchantName() {
    const firstNames = ['John', 'Thomas', 'William', 'Richard', 'Robert', 'Henry', 'Edward', 'Geoffrey', 'Hugh', 'Walter'];
    const lastNames = ['Smith', 'Miller', 'Baker', 'Cooper', 'Fisher', 'Taylor', 'Mason', 'Carpenter', 'Weaver', 'Fletcher'];
    
    return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
  }

  generateSpecialties() {
    const specialties = ['negotiation', 'appraisal', 'logistics', 'crafting'];
    const numSpecialties = Math.floor(Math.random() * 2) + 1; // 1-2 specialties
    const selectedSpecialties = [];
    
    for (let i = 0; i < numSpecialties; i++) {
      const specialty = specialties[Math.floor(Math.random() * specialties.length)];
      if (!selectedSpecialties.includes(specialty)) {
        selectedSpecialties.push(specialty);
      }
    }
    
    return selectedSpecialties;
  }

  updatePrices() {
    this.goods.forEach(good => {
      // Supply and demand fluctuation
      const demandFluctuation = Math.floor(Math.random() * 10) - 5; // -5 to +5
      const supplyFluctuation = Math.floor(Math.random() * 10) - 5;
      
      good.demand = Math.max(0, Math.min(100, good.demand + demandFluctuation));
      good.supply = Math.max(0, Math.min(100, good.supply + supplyFluctuation));
      
      // Update price
      good.updatePrice();
      
      this.prices[good.type] = good.currentPrice;
    });
    
    // Market prosperity affects prices
    const prosperityMultiplier = 0.8 + (this.prosperity / 100) * 0.4; // 0.8-1.2
    
    Object.keys(this.prices).forEach(goodType => {
      this.prices[goodType] = Math.floor(this.prices[goodType] * prosperityMultiplier);
    });
  }

  buyGood(goodType, quantity) {
    const good = this.goods.find(g => g.type === goodType);
    
    if (!good) {
      return { success: false, reason: 'Good not available' };
    }
    
    if (good.quantity < quantity) {
      return { success: false, reason: 'Insufficient quantity' };
    }
    
    const totalPrice = this.prices[goodType] * quantity;
    const tax = Math.floor(totalPrice * this.taxRate);
    const finalPrice = totalPrice + tax;
    
    good.quantity -= quantity;
    
    // Update supply and demand
    good.supply = Math.max(0, good.supply - 5);
    good.demand = Math.min(100, good.demand + 5);
    
    return {
      success: true,
      good: good,
      quantity: quantity,
      price: totalPrice,
      tax: tax,
      finalPrice: finalPrice
    };
  }

  sellGood(goodType, quantity) {
    const good = this.goods.find(g => g.type === goodType);
    
    if (!good) {
      // Good doesn't exist in market, create temporary entry
      const newGood = new Good(goodType);
      this.goods.push(newGood);
      good = newGood;
    }
    
    const totalPrice = this.prices[goodType] * quantity;
    const tax = Math.floor(totalPrice * this.taxRate);
    const finalPrice = totalPrice - tax;
    
    good.quantity += quantity;
    
    // Update supply and demand
    good.supply = Math.min(100, good.supply + 5);
    good.demand = Math.max(0, good.demand - 5);
    
    return {
      success: true,
      good: good,
      quantity: quantity,
      price: totalPrice,
      tax: tax,
      finalPrice: finalPrice
    };
  }

  generateEvent() {
    const possibleEvents = [
      { type: 'harvest', description: 'Bountiful harvest!', effect: 'supply_increase', magnitude: 20 },
      { type: 'famine', description: 'Poor harvest conditions', effect: 'supply_decrease', magnitude: 30 },
      { type: 'festival', description: 'Town festival!', effect: 'demand_increase', magnitude: 25 },
      { type: 'plague', description: 'Disease outbreak', effect: 'demand_decrease', magnitude: 35 },
      { type: 'trade_route', description: 'New trade route opened', effect: 'variety_increase', magnitude: 15 },
      { type: 'bandits', description: 'Bandit attacks on roads', effect: 'price_increase', magnitude: 20 },
      { type: 'invention', description: 'New crafting technique', effect: 'quality_improvement', magnitude: 10 }
    ];
    
    const event = possibleEvents[Math.floor(Math.random() * possibleEvents.length)];
    event.id = Date.now();
    event.active = true;
    event.startTime = Date.now();
    event.duration = Math.floor(Math.random() * 3) + 1; // 1-3 days
    
    this.activeEvent = event;
    this.events.push(event);
    
    this.applyEventEffects(event);
    
    return event;
  }

  applyEventEffects(event) {
    switch(event.effect) {
      case 'supply_increase':
        this.goods.forEach(good => {
          good.supply = Math.min(100, good.supply + event.magnitude);
          good.quantity += Math.floor(Math.random() * 20) + 10;
        });
        break;
        
      case 'supply_decrease':
        this.goods.forEach(good => {
          good.supply = Math.max(0, good.supply - event.magnitude);
          good.quantity = Math.max(0, good.quantity - Math.floor(Math.random() * 15) - 5);
        });
        break;
        
      case 'demand_increase':
        this.goods.forEach(good => {
          good.demand = Math.min(100, good.demand + event.magnitude);
        });
        break;
        
      case 'demand_decrease':
        this.goods.forEach(good => {
          good.demand = Math.max(0, good.demand - event.magnitude);
        });
        break;
        
      case 'price_increase':
        Object.keys(this.prices).forEach(goodType => {
          this.prices[goodType] = Math.floor(this.prices[goodType] * (1 + event.magnitude / 100));
        });
        break;
        
      case 'quality_improvement':
        this.goods.forEach(good => {
          if (Math.random() < 0.3) {
            const qualities = ['poor', 'fair', 'good', 'excellent'];
            const currentIndex = qualities.indexOf(good.quality);
            if (currentIndex < qualities.length - 1) {
              good.quality = qualities[currentIndex + 1];
            }
          }
        });
        break;
        
      case 'variety_increase':
        // Add new goods types
        const newTypes = ['herbs', 'spices', 'silk', 'jewelry', 'books'];
        newTypes.forEach(type => {
          if (!this.goods.find(g => g.type === type)) {
            const newGood = new Good(type);
            newGood.origin = this.townName;
            this.goods.push(newGood);
            this.prices[type] = newGood.currentPrice;
            this.demand[type] = 50;
            this.supply[type] = 50;
          }
        });
        break;
    }
    
    // Update prices after event
    this.updatePrices();
  }

  resolveEvent() {
    if (this.activeEvent) {
      this.activeEvent.active = false;
      this.activeEvent.resolvedAt = Date.now();
      this.activeEvent = null;
      this.updatePrices();
      return true;
    }
    return false;
  }

  nextDay() {
    // Natural price fluctuations
    this.updatePrices();
    
    // Random event chance
    if (!this.activeEvent && Math.random() < 0.15) {
      this.generateEvent();
    }
    
    // Event duration check
    if (this.activeEvent && Date.now() > this.activeEvent.startTime + (this.activeEvent.duration * 24 * 60 * 60 * 1000)) {
      this.resolveEvent();
    }
    
    // Merchant activities
    this.merchants.forEach(merchant => {
      if (merchant.stall) {
        const dailyRevenue = Math.floor(Math.random() * 50) + 20;
        merchant.stall.revenue += dailyRevenue;
        this.wealth += dailyRevenue;
      }
      
      // Natural loyalty and happiness changes
      merchant.loyalty += Math.floor(Math.random() * 5) - 2;
      merchant.happiness += Math.floor(Math.random() * 5) - 2;
      
      merchant.loyalty = Math.max(0, Math.min(100, merchant.loyalty));
      merchant.happiness = Math.max(0, Math.min(100, merchant.happiness));
    });
    
    // Population growth
    if (this.prosperity > 60 && Math.random() < 0.1) {
      this.population += Math.floor(Math.random() * 10) + 1;
    }
    
    return {
      pricesUpdated: true,
      eventActive: this.activeEvent !== null,
      merchantActivity: true,
      population: this.population
    };
  }

  getStatistics() {
    return {
      townName: this.townName,
      type: this.type,
      reputation: this.reputation,
      prosperity: this.prosperity,
      population: this.population,
      wealth: this.wealth,
      taxRate: this.taxRate,
      goodsCount: this.goods.length,
      stallsCount: this.stalls.length,
      merchantsCount: this.merchants.length,
      activeEvent: this.activeEvent,
      averagePrice: this.calculateAveragePrice()
    };
  }

  calculateAveragePrice() {
    const total = Object.values(this.prices).reduce((sum, price) => sum + price, 0);
    const count = Object.keys(this.prices).length;
    return count > 0 ? Math.floor(total / count) : 0;
  }
}
```

### TradingRoute Class
```javascript
class TradingRoute {
  constructor(fromMarket, toMarket, distance) {
    this.id = Date.now() + Math.random();
    this.fromMarket = fromMarket;
    this.toMarket = toMarket;
    this.distance = distance; // miles
    this.travelTime = this.calculateTravelTime();
    this.danger = this.calculateDanger();
    this.cost = this.calculateCost();
    this.conditions = this.generateConditions();
    this.discovered = false;
    this.popularity = 50; // 0-100
    this.reliability = 80; // 0-100
    this.active = true;
    this.merchants = [];
  }

  calculateTravelTime() {
    const baseTime = Math.floor(this.distance / 10); // hours
    const conditionModifier = 1 + (this.conditions.danger / 100);
    return Math.floor(baseTime * conditionModifier);
  }

  calculateDanger() {
    const factors = [
      this.distance > 100 ? 30 : 0,
      this.distance > 200 ? 20 : 0,
      this.distance > 300 ? 15 : 0
    ];
    
    let danger = 10; // Base danger
    danger += factors.reduce((sum, f) => sum + f, 0);
    
    return Math.min(100, danger);
  }

  calculateCost() {
    const baseCost = this.distance * 0.5; // gold per mile
    const dangerModifier = 1 + (this.danger / 50);
    return Math.floor(baseCost * dangerModifier);
  }

  generateConditions() {
    const conditions = {
      weather: this.getWeatherCondition(),
      roadQuality: this.getRoadCondition(),
      danger: this.calculateDanger(),
      security: this.getSecurityLevel(),
      accommodations: this.getAccommodationLevel()
    };
    
    return conditions;
  }

  getWeatherCondition() {
    const weathers = ['clear', 'cloudy', 'rainy', 'stormy', 'snowy'];
    const weights = [0.4, 0.25, 0.2, 0.1, 0.05];
    
    let random = Math.random();
    for (let i = 0; i < weathers.length; i++) {
      if (random < weights[i]) {
        return weathers[i];
      }
      random -= weights[i];
    }
    
    return 'clear';
  }

  getRoadCondition() {
    const conditions = ['excellent', 'good', 'fair', 'poor', 'dangerous'];
    const weights = [0.2, 0.3, 0.25, 0.2, 0.05];
    
    let random = Math.random();
    for (let i = 0; i < conditions.length; i++) {
      if (random < weights[i]) {
        return conditions[i];
      }
      random -= weights[i];
    }
    
    return 'fair';
  }

  getSecurityLevel() {
    const levels = ['very_safe', 'safe', 'moderate', 'dangerous', 'very_dangerous'];
    const weights = [0.2, 0.3, 0.3, 0.15, 0.05];
    
    let random = Math.random();
    for (let i = 0; i < levels.length; i++) {
      if (random < weights[i]) {
        return levels[i];
      }
      random -= weights[i];
    }
    
    return 'moderate';
  }

  getAccommodationLevel() {
    const levels = ['none', 'basic', 'standard', 'good', 'excellent'];
    const weights = [0.15, 0.25, 0.3, 0.2, 0.1];
    
    let random = Math.random();
    for (let i = 0; i < levels.length; i++) {
      if (random < weights[i]) {
        return levels[i];
      }
      random -= weights[i];
    }
    
    return 'standard';
  }

  canBeUsed() {
    return this.active && this.discovered && this.reliability > 30;
  }

  calculateTravelCost(goods) {
    let baseCost = this.cost;
    
    // Add goods weight
    const totalWeight = goods.reduce((sum, good) => sum + (good.weight * good.quantity), 0);
    baseCost += totalWeight * 0.1;
    
    // Add goods volume
    const totalVolume = goods.reduce((sum, good) => sum + (good.volume * good.quantity), 0);
    baseCost += totalVolume * 0.15;
    
    // Risk premium
    const riskPremium = (this.danger / 100) * baseCost;
    baseCost += riskPremium;
    
    return Math.floor(baseCost);
  }

  simulateTravel() {
    const results = {
      success: true,
      events: [],
      timeTaken: this.travelTime,
      cost: this.cost
    };
    
    // Weather effects
    const weatherEffects = {
      'clear': { timeModifier: 1, dangerModifier: 1 },
      'cloudy': { timeModifier: 1.1, dangerModifier: 1.1 },
      'rainy': { timeModifier: 1.3, dangerModifier: 1.3 },
      'stormy': { timeModifier: 1.8, dangerModifier: 1.8 },
      'snowy': { timeModifier: 1.5, dangerModifier: 1.5 }
    };
    
    const weatherEffect = weatherEffects[this.conditions.weather];
    results.timeTaken = Math.floor(results.timeTaken * weatherEffect.timeModifier);
    
    // Random events during travel
    if (Math.random() < (this.danger / 100)) {
      const travelEvents = [
        { type: 'bandits', description: 'Bandit attack!', danger: 30, cost: 50 },
        { type: 'robbers', description: 'Highway robbers!', danger: 25, cost: 40 },
        { type: 'breakdown', description: 'Cart breakdown!', danger: 10, cost: 20 },
        { type: 'bad_road', description: 'Terrible road conditions!', danger: 15, cost: 15 }
      ];
      
      const event = travelEvents[Math.floor(Math.random() * travelEvents.length)];
      results.events.push(event);
      results.cost += event.cost;
      results.success = event.danger < Math.random() * 100;
    }
    
    // Recovery chance
    if (!results.success) {
      const recoveryChance = this.reliability / 100;
      results.success = Math.random() < recoveryChance;
    }
    
    return results;
  }

  updatePopularity(success) {
    if (success) {
      this.popularity = Math.min(100, this.popularity + 5);
      this.reliability = Math.min(100, this.reliability + 2);
    } else {
      this.popularity = Math.max(0, this.popularity - 10);
      this.reliability = Math.max(0, this.reliability - 5);
    }
  }

  getDisplayInfo() {
    return {
      id: this.id,
      fromMarket: this.fromMarket.townName,
      toMarket: this.toMarket.townName,
      distance: this.distance,
      travelTime: this.travelTime,
      danger: this.danger,
      cost: this.cost,
      conditions: this.conditions,
      popularity: this.popularity,
      reliability: this.reliability,
      active: this.active,
      discovered: this.discovered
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
  <title>Medieval Market</title>
  <link rel="stylesheet" href="css/main.css">
  <link rel="stylesheet" href="css/market.css">
  <link rel="stylesheet" href="css/trading.css">
  <link rel="stylesheet" href="css/crafting.css">
</head>
<body>
  <div id="game-container">
    <div id="header">
      <div class="stats-bar">
        <div class="stat">
          <span class="icon">💰</span>
          <span id="gold">1000</span>
        </div>
        <div class="stat">
          <span class="icon">👑</span>
          <span id="reputation">50</span>
        </div>
        <div class="stat">
          <span class="icon">📦</span>
          <span id="inventory">0/50</span>
        </div>
        <div class="stat">
          <span class="icon">⏰</span>
          <span id="day">Day 1</span>
        </div>
      </div>
      <div class="current-town">
        <span class="icon">🏘️</span>
        <span id="town-name">Market Town</span>
      </div>
    </div>

    <div id="main-tabs">
      <button class="tab-btn active" data-tab="market">🏪 Market</button>
      <button class="tab-btn" data-tab="trading">🚂 Trading</button>
      <button class="tab-btn" data-tab="crafting">⚒️ Crafting</button>
      <button class="tab-btn" data-tab="empire">🏰 Empire</button>
    </div>

    <div id="main-content">
      <div id="market-tab" class="tab-content active">
        <div id="market-grid">
          <!-- Market stalls generated by JavaScript -->
        </div>
      </div>

      <div id="trading-tab" class="tab-content">
        <div id="trade-routes">
          <div id="available-routes"></div>
          <div id="trade-offers"></div>
        </div>
      </div>

      <div id="crafting-tab" class="tab-content">
        <div id="crafting-workshop">
          <div id="recipes-list"></div>
          <div id="crafting-slots"></div>
          <div id="crafted-items"></div>
        </div>
      </div>

      <div id="empire-tab" class="tab-content">
        <div id="empire-overview">
          <div id="owned-towns"></div>
          <div id="market-network"></div>
        </div>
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
  <div id="good-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>📦 Good Details</h2>
      <div id="good-details"></div>
      <div id="trade-actions"></div>
    </div>
  </div>

  <div id="route-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🚂 Trading Route</h2>
      <div id="route-details"></div>
      <div id="route-actions"></div>
    </div>
  </div>

  <div id="shop-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏪 Merchant Shop</h2>
      <div id="shop-items"></div>
    </div>
  </div>

  <script src="js/goods.js"></script>
  <script src="js/market.js"></script>
  <script src="js/trading.js"></script>
  <script src="js/crafting.js"></script>
  <script src="js/routes.js"></script>
  <script src="js/events.js"></script>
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
  font-family: 'Times New Roman', serif;
  margin: 0;
  padding: 0;
  background: linear-gradient(135deg, #8B4513 0%, #A0522D 30%, #CD853F 60%, #D2691E 100%);
  min-height: 100vh;
  color: #2c1810;
}

#game-container {
  max-width: 950px;
  margin: 20px auto;
  padding: 20px;
  background: rgba(245, 245, 240, 0.95);
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  border: 3px solid #8B4513;
}

/* Stats Bars */
.stats-bar, .current-town {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.stat, .current-town {
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(245, 222, 179, 0.8);
  padding: 10px 15px;
  border-radius: 10px;
  border: 2px solid #D2691E;
}

/* Tabs */
#main-tabs {
  display: flex;
  gap: 5px;
  margin: 20px 0;
  border-bottom: 3px solid #8B4513;
}

.tab-btn {
  flex: 1;
  padding: 15px 20px;
  border: none;
  border-radius: 12px 12px 0 0;
  background: linear-gradient(135deg, #DEB887, #D2691E);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1.1rem;
  font-weight: bold;
  font-family: 'Times New Roman', serif;
}

.tab-btn:hover {
  background: linear-gradient(135deg, #F5DEB3, #DEB887);
}

.tab-btn.active {
  background: linear-gradient(135deg, #D2691E, #8B4513);
  border-bottom: 4px solid #5D4037;
}

/* Tab Content */
.tab-content {
  display: none;
  padding: 25px;
  background: rgba(255, 248, 240, 0.9);
  border-radius: 0 0 12px 12px;
  min-height: 450px;
}

.tab-content.active {
  display: block;
}

/* Market Grid */
#market-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin: 20px 0;
}

.stall-card {
  background: linear-gradient(135deg, #FFF8DC, #FFE4B5);
  padding: 20px;
  border-radius: 12px;
  border: 3px solid #D2691E;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.stall-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
}

.stall-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  border-bottom: 2px solid #CD853F;
  padding-bottom: 10px;
}

.stall-name {
  font-size: 1.4rem;
  color: #8B4513;
  font-weight: bold;
}

.stall-merchant {
  font-size: 0.9rem;
  color: #A0522D;
}

.goods-list {
  margin-top: 15px;
}

.good-item {
  background: rgba(255, 255, 255, 0.7);
  padding: 10px;
  border-radius: 8px;
  margin-bottom: 10px;
  border: 1px solid #CD853F;
  cursor: pointer;
  transition: all 0.3s ease;
}

.good-item:hover {
  background: rgba(255, 255, 255, 0.9);
  transform: translateX(5px);
}

.good-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.good-name {
  font-weight: bold;
  color: #5D4037;
}

.good-price {
  color: #8B4513;
  font-weight: bold;
}

.good-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 5px;
  font-size: 0.85rem;
  margin-top: 8px;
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
  border-radius: 12px;
  background: linear-gradient(135deg, #8B4513, #5D4037);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
  font-weight: bold;
  font-family: 'Times New Roman', serif;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.action-btn:hover {
  background: linear-gradient(135deg, #A0522D, #8B4513);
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
  background: rgba(0, 0, 0, 0.7);
  z-index: 1000;
}

.modal.hidden {
  display: none;
}

.modal-content {
  background: linear-gradient(135deg, #FFF8DC, #FFE4B5);
  max-width: 700px;
  margin: 50px auto;
  padding: 30px;
  border-radius: 15px;
  position: relative;
  border: 4px solid #8B4513;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 20px;
  font-size: 32px;
  cursor: pointer;
  color: #8B4513;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #5D4037;
}

/* Responsive Design */
@media (max-width: 600px) {
  #game-container {
    margin: 10px;
    padding: 10px;
  }
  
  .stat, .current-town {
    padding: 8px 12px;
    font-size: 0.9rem;
  }
  
  .tab-btn {
    font-size: 0.9rem;
    padding: 12px 15px;
  }
  
  #market-grid {
    grid-template-columns: 1fr;
  }
}
```

## Implementation Priority

### Phase 1: Core Goods System (Week 1-2)
- Create Good class with properties
- Implement price calculation
- Add perishability system
- Create quality mechanics
- Implement inventory system

### Phase 2: Market System (Week 2-3)
- Create Market class
- Implement market generation
- Add stall management
- Create merchant system
- Implement supply/demand

### Phase 3: Trading Routes (Week 3-4)
- Create TradingRoute class
- Implement route discovery
- Add travel simulation
- Create risk assessment
- Implement route management

### Phase 4: Crafting & Empire (Week 4-5)
- Create crafting system
- Implement recipe system
- Add empire building
- Create town acquisition
- Implement network expansion

### Phase 5: Polish & Backend (Week 5-6)
- Add market animations
- Implement PHP backend
- Create market sharing
- Add achievement system
- Performance optimization

## Testing Requirements

1. **Unit Tests:**
   - Good price calculations
   - Market supply/demand
   - Trading route calculations
   - Crafting recipes

2. **Integration Tests:**
   - Complete trading workflow
   - Market to market trading
   - Crafting progression
   - Save/load functionality

3. **User Testing:**
   - Trading intuitive
   - Market management satisfying
   - Empire building rewarding
   - Mobile touch controls responsive

## Performance Considerations

- Efficient market rendering with virtual scrolling
- Optimized price calculations
- Lazy loading of goods models
- Debounced save operations
- Smooth animations without blocking UI

## Accessibility Features

- High contrast mode for medieval theme
- Large touch targets (min 44px)
- Keyboard navigation support
- Screen reader compatibility
- Color-blind friendly good types

## Launch Checklist

- [ ] All goods mechanics implemented
- [ ] Market system fully functional
- [ ] Trading routes working
- [ ] Crafting complete
- [ ] Empire system operational
- [ ] Save/load system working
- [ ] Mobile responsive design
- [ ] Tutorial system implemented
- [ ] No critical bugs
- [ ] Performance optimized
- [ ] Accessibility tested
- [ ] Backend (if used) deployed