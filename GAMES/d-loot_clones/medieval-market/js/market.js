class Market {
  constructor(townName, type = 'general') {
    this.id = Date.now() + Math.random();
    this.townName = townName;
    this.type = type;
    this.goods = [];
    this.stalls = [];
    this.merchants = [];
    this.customers = [];
    this.prices = {};
    this.demand = {};
    this.supply = {};
    this.reputation = 50;
    this.taxRate = 0.05;
    this.prosperity = 50;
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
      'general': ['wheat', 'flour', 'bread', 'vegetables', 'fruits', 'meat', 'milk', 'eggs', 'tools', 'pottery', 'water', 'paper', 'ink'],
      'fishing': ['fish', 'salt', 'sugar', 'honey', 'silk', 'jewelry', 'glass', 'water', 'gems'],
      'farming': ['wheat', 'flour', 'bread', 'vegetables', 'fruits', 'milk', 'cheese', 'eggs', 'herbs', 'honey', 'water', 'paper'],
      'mining': ['iron', 'steel', 'gold', 'silver', 'copper', 'stone', 'tools', 'weapons', 'armor', 'water', 'gems', 'ink'],
      'luxury': ['spices', 'silk', 'jewelry', 'books', 'scrolls', 'glass', 'silver', 'gold', 'fur', 'leather', 'water', 'gems']
    };
    
    const availableTypes = goodTypes[this.type] || goodTypes.general;
    
    availableTypes.forEach(goodType => {
      const good = new Good(goodType);
      good.origin = this.townName;
      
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
    
    const numStalls = 3 + Math.floor(Math.random() * 3);
    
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
    const numMerchants = 2 + Math.floor(Math.random() * 3);
    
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
    const numSpecialties = Math.floor(Math.random() * 2) + 1;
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
      const demandFluctuation = Math.floor(Math.random() * 10) - 5;
      const supplyFluctuation = Math.floor(Math.random() * 10) - 5;
      
      good.demand = Math.max(0, Math.min(100, good.demand + demandFluctuation));
      good.supply = Math.max(0, Math.min(100, good.supply + supplyFluctuation));
      
      good.updatePrice();
      
      this.prices[good.type] = good.currentPrice;
    });
    
    const prosperityMultiplier = 0.8 + (this.prosperity / 100) * 0.4;
    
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
      const newGood = new Good(goodType);
      this.goods.push(newGood);
      good = newGood;
    }
    
    const totalPrice = this.prices[goodType] * quantity;
    const tax = Math.floor(totalPrice * this.taxRate);
    const finalPrice = totalPrice - tax;
    
    good.quantity += quantity;
    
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
    event.duration = Math.floor(Math.random() * 3) + 1;
    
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
    this.updatePrices();
    
    if (!this.activeEvent && Math.random() < 0.15) {
      this.generateEvent();
    }
    
    if (this.activeEvent && Date.now() > this.activeEvent.startTime + (this.activeEvent.duration * 24 * 60 * 60 * 1000)) {
      this.resolveEvent();
    }
    
    this.merchants.forEach(merchant => {
      if (merchant.stall) {
        const dailyRevenue = Math.floor(Math.random() * 50) + 20;
        merchant.stall.revenue += dailyRevenue;
        this.wealth += dailyRevenue;
      }
      
      merchant.loyalty += Math.floor(Math.random() * 5) - 2;
      merchant.happiness += Math.floor(Math.random() * 5) - 2;
      
      merchant.loyalty = Math.max(0, Math.min(100, merchant.loyalty));
      merchant.happiness = Math.max(0, Math.min(100, merchant.happiness));
    });
    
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
