class EventSystem {
  constructor(game) {
    this.game = game;
    this.activeEvents = [];
    this.eventHistory = [];
    this.eventChances = {
      daily: 0.15,
      trading: 0.2,
      crafting: 0.1,
      market: 0.1
    };
  }

  generateDailyEvent() {
    if (Math.random() > this.eventChances.daily) {
      return null;
    }
    
    const eventTypes = [
      this.createHarvestEvent(),
      this.createFamineEvent(),
      this.createFestivalEvent(),
      this.createPlagueEvent(),
      this.createTradeRouteEvent(),
      this.createBanditEvent(),
      this.createInventionEvent(),
      this.createWeatherEvent(),
      this.createMerchantEvent(),
      this.createCompetitionEvent()
    ];
    
    const event = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    event.id = Date.now();
    event.startTime = Date.now();
    event.active = true;
    
    this.activeEvents.push(event);
    this.eventHistory.push(event);
    
    return event;
  }

  createHarvestEvent() {
    return {
      type: 'harvest',
      name: 'Bountiful Harvest',
      description: 'A bumper harvest has brought abundance to the region!',
      effect: 'supply_increase',
      duration: 2,
      magnitude: 20,
      affectedGoods: ['wheat', 'vegetables', 'fruits'],
      impact: 'positive'
    };
  }

  createFamineEvent() {
    return {
      type: 'famine',
      name: 'Famine',
      description: 'Crop failures have caused food shortages.',
      effect: 'supply_decrease',
      duration: 3,
      magnitude: 30,
      affectedGoods: ['wheat', 'bread', 'vegetables'],
      impact: 'negative'
    };
  }

  createFestivalEvent() {
    return {
      type: 'festival',
      name: 'Town Festival',
      description: 'The annual festival has begun! Merchants and customers are eager to trade.',
      effect: 'demand_increase',
      duration: 2,
      magnitude: 25,
      affectedGoods: ['all'],
      impact: 'positive'
    };
  }

  createPlagueEvent() {
    return {
      type: 'plague',
      name: 'Disease Outbreak',
      description: 'A mysterious illness has spread through the region.',
      effect: 'demand_decrease',
      duration: 4,
      magnitude: 35,
      affectedGoods: ['all'],
      impact: 'negative'
    };
  }

  createTradeRouteEvent() {
    return {
      type: 'trade_route',
      name: 'New Trade Route',
      description: 'A new trade route has been discovered!',
      effect: 'variety_increase',
      duration: 5,
      magnitude: 15,
      affectedGoods: ['spices', 'silk', 'jewelry'],
      impact: 'positive'
    };
  }

  createBanditEvent() {
    return {
      type: 'bandits',
      name: 'Bandit Activity',
      description: 'Bandits have been spotted on the roads!',
      effect: 'price_increase',
      duration: 2,
      magnitude: 20,
      affectedGoods: ['all'],
      impact: 'negative'
    };
  }

  createInventionEvent() {
    return {
      type: 'invention',
      name: 'New Invention',
      description: 'A new crafting technique has been developed!',
      effect: 'quality_improvement',
      duration: 3,
      magnitude: 10,
      affectedGoods: ['tools', 'weapons', 'armor'],
      impact: 'positive'
    };
  }

  createWeatherEvent() {
    const weatherTypes = [
      { type: 'drought', name: 'Drought', description: 'A prolonged dry spell affects crops.', effect: 'supply_decrease', magnitude: 15 },
      { type: 'rain', name: 'Heavy Rains', description: 'Excessive rainfall damages stored goods.', effect: 'supply_decrease', magnitude: 10 },
      { type: 'frost', name: 'Early Frost', description: 'Unexpected frost damages harvests.', effect: 'supply_decrease', magnitude: 20 }
    ];
    
    return weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
  }

  createMerchantEvent() {
    return {
      type: 'merchant',
      name: 'Visiting Merchant',
      description: 'A foreign merchant offers exotic goods.',
      effect: 'special_offer',
      duration: 1,
      magnitude: 15,
      affectedGoods: ['spices', 'silk', 'gems'],
      impact: 'positive'
    };
  }

  createCompetitionEvent() {
    return {
      type: 'competition',
      name: 'New Competitor',
      description: 'A new merchant has set up shop nearby.',
      effect: 'demand_decrease',
      duration: 4,
      magnitude: 10,
      affectedGoods: ['all'],
      impact: 'negative'
    };
  }

  applyEvent(event, market) {
    switch(event.effect) {
      case 'supply_increase':
        this.applySupplyIncrease(event, market);
        break;
      case 'supply_decrease':
        this.applySupplyDecrease(event, market);
        break;
      case 'demand_increase':
        this.applyDemandIncrease(event, market);
        break;
      case 'demand_decrease':
        this.applyDemandDecrease(event, market);
        break;
      case 'price_increase':
        this.applyPriceIncrease(event, market);
        break;
      case 'price_decrease':
        this.applyPriceDecrease(event, market);
        break;
      case 'quality_improvement':
        this.applyQualityImprovement(event, market);
        break;
      case 'variety_increase':
        this.applyVarietyIncrease(event, market);
        break;
    }
    
    market.updatePrices();
  }

  applySupplyIncrease(event, market) {
    market.goods.forEach(good => {
      if (event.affectedGoods.includes('all') || event.affectedGoods.includes(good.type)) {
        good.supply = Math.min(100, good.supply + event.magnitude);
        good.quantity += Math.floor(Math.random() * 20) + 10;
      }
    });
  }

  applySupplyDecrease(event, market) {
    market.goods.forEach(good => {
      if (event.affectedGoods.includes('all') || event.affectedGoods.includes(good.type)) {
        good.supply = Math.max(0, good.supply - event.magnitude);
        good.quantity = Math.max(0, good.quantity - Math.floor(Math.random() * 15) - 5);
      }
    });
  }

  applyDemandIncrease(event, market) {
    market.goods.forEach(good => {
      if (event.affectedGoods.includes('all') || event.affectedGoods.includes(good.type)) {
        good.demand = Math.min(100, good.demand + event.magnitude);
      }
    });
  }

  applyDemandDecrease(event, market) {
    market.goods.forEach(good => {
      if (event.affectedGoods.includes('all') || event.affectedGoods.includes(good.type)) {
        good.demand = Math.max(0, good.demand - event.magnitude);
      }
    });
  }

  applyPriceIncrease(event, market) {
    Object.keys(market.prices).forEach(goodType => {
      if (event.affectedGoods.includes('all') || event.affectedGoods.includes(goodType)) {
        market.prices[goodType] = Math.floor(market.prices[goodType] * (1 + event.magnitude / 100));
      }
    });
  }

  applyPriceDecrease(event, market) {
    Object.keys(market.prices).forEach(goodType => {
      if (event.affectedGoods.includes('all') || event.affectedGoods.includes(goodType)) {
        market.prices[goodType] = Math.floor(market.prices[goodType] * (1 - event.magnitude / 100));
      }
    });
  }

  applyQualityImprovement(event, market) {
    market.goods.forEach(good => {
      if (event.affectedGoods.includes('all') || event.affectedGoods.includes(good.type)) {
        if (Math.random() < 0.3) {
          const qualities = ['poor', 'fair', 'good', 'excellent'];
          const currentIndex = qualities.indexOf(good.quality);
          if (currentIndex < qualities.length - 1) {
            good.quality = qualities[currentIndex + 1];
          }
        }
      }
    });
  }

  applyVarietyIncrease(event, market) {
    event.affectedGoods.forEach(type => {
      if (!market.goods.find(g => g.type === type)) {
        const newGood = new Good(type);
        newGood.origin = market.townName;
        market.goods.push(newGood);
        market.prices[type] = newGood.currentPrice;
        market.demand[type] = 50;
        market.supply[type] = 50;
      }
    });
  }

  updateEvents() {
    const now = Date.now();
    
    this.activeEvents = this.activeEvents.filter(event => {
      if (now >= event.startTime + (event.duration * 24 * 60 * 60 * 1000)) {
        event.active = false;
        event.resolvedAt = now;
        return false;
      }
      return true;
    });
  }

  getActiveEvents() {
    return this.activeEvents;
  }

  getEventHistory() {
    return this.eventHistory;
  }

  clearEvent(eventId) {
    const event = this.activeEvents.find(e => e.id === eventId);
    if (event) {
      event.active = false;
      event.resolvedAt = Date.now();
      this.activeEvents = this.activeEvents.filter(e => e.id !== eventId);
      return { success: true };
    }
    return { success: false, reason: 'Event not found' };
  }
}
