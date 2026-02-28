class TradingRoute {
  constructor(fromMarket, toMarket, distance) {
    this.id = Date.now() + Math.random();
    this.fromMarket = fromMarket;
    this.toMarket = toMarket;
    this.distance = distance;
    this.conditions = this.generateConditions();
    this.danger = this.calculateDanger();
    this.travelTime = this.calculateTravelTime();
    this.cost = this.calculateCost();
    this.discovered = false;
    this.popularity = 50;
    this.reliability = 80;
    this.active = true;
    this.merchants = [];
  }

  calculateTravelTime() {
    const baseTime = Math.floor(this.distance / 10);
    const conditionModifier = 1 + (this.conditions.danger / 100);
    return Math.floor(baseTime * conditionModifier);
  }

  calculateDanger() {
    const factors = [
      this.distance > 100 ? 30 : 0,
      this.distance > 200 ? 20 : 0,
      this.distance > 300 ? 15 : 0
    ];
    
    let danger = 10;
    danger += factors.reduce((sum, f) => sum + f, 0);
    
    return Math.min(100, danger);
  }

  calculateCost() {
    const baseCost = this.distance * 0.5;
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
    
    const totalWeight = goods.reduce((sum, good) => sum + (good.weight * good.quantity), 0);
    baseCost += totalWeight * 0.1;
    
    const totalVolume = goods.reduce((sum, good) => sum + (good.volume * good.quantity), 0);
    baseCost += totalVolume * 0.15;
    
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
    
    const weatherEffects = {
      'clear': { timeModifier: 1, dangerModifier: 1 },
      'cloudy': { timeModifier: 1.1, dangerModifier: 1.1 },
      'rainy': { timeModifier: 1.3, dangerModifier: 1.3 },
      'stormy': { timeModifier: 1.8, dangerModifier: 1.8 },
      'snowy': { timeModifier: 1.5, dangerModifier: 1.5 }
    };
    
    const weatherEffect = weatherEffects[this.conditions.weather];
    results.timeTaken = Math.floor(results.timeTaken * weatherEffect.timeModifier);
    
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

class RouteManager {
  constructor() {
    this.routes = [];
    this.discoveredRoutes = [];
  }

  createRoute(fromMarket, toMarket, distance) {
    const route = new TradingRoute(fromMarket, toMarket, distance);
    this.routes.push(route);
    return route;
  }

  discoverRoute(routeId) {
    const route = this.routes.find(r => r.id === routeId);
    if (route) {
      route.discovered = true;
      this.discoveredRoutes.push(route);
      return { success: true, route: route };
    }
    return { success: false, reason: 'Route not found' };
  }

  getAvailableRoutes(fromMarket) {
    return this.routes.filter(r => 
      r.fromMarket === fromMarket && 
      r.canBeUsed()
    );
  }

  simulateTrade(routeId, goods, playerGold) {
    const route = this.routes.find(r => r.id === routeId);
    
    if (!route) {
      return { success: false, reason: 'Route not found' };
    }
    
    if (!route.canBeUsed()) {
      return { success: false, reason: 'Route not available' };
    }
    
    const travelCost = route.calculateTravelCost(goods);
    
    if (playerGold < travelCost) {
      return { success: false, reason: 'Insufficient gold' };
    }
    
    const simulation = route.simulateTravel();
    
    if (simulation.success) {
      route.updatePopularity(true);
      return {
        success: true,
        route: route,
        travelCost: travelCost,
        goods: goods,
        events: simulation.events,
        timeTaken: simulation.timeTaken
      };
    } else {
      route.updatePopularity(false);
      return {
        success: false,
        reason: 'Trade failed due to route conditions',
        events: simulation.events,
        timeTaken: simulation.timeTaken
      };
    }
  }

  getAllRoutes() {
    return this.routes;
  }

  getDiscoveredRoutes() {
    return this.discoveredRoutes;
  }
}
