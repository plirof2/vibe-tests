class Game {
  constructor() {
    this.player = this.createPlayer();
    this.markets = [];
    this.currentMarketIndex = 0;
    this.day = 1;
    this.tradeHistory = [];
    this.craftedItems = [];
    this.settings = {
      autosave: true,
      soundEnabled: true,
      notificationsEnabled: true
    };
    this.eventSystem = new EventSystem(this);
    this.tradingSystem = null;
    this.craftingSystem = null;
    this.routeManager = new RouteManager();
    this.storageManager = new StorageManager();
  }

  createPlayer() {
    return {
      name: 'Merchant',
      gold: 1000,
      reputation: 50,
      inventory: new Inventory(50),
      skills: {}
    };
  }

  initialize() {
    this.createInitialMarkets();
    this.createInitialRoutes();
    this.tradingSystem = new TradingSystem(this.player);
    this.craftingSystem = new CraftingSystem(this.player);
    this.loadGameIfAvailable();
  }

  createInitialMarkets() {
    const townData = [
      { name: 'Market Town', type: 'general' },
      { name: 'Fishing Village', type: 'fishing' },
      { name: 'Farming Hamlet', type: 'farming' },
      { name: 'Mining Camp', type: 'mining' },
      { name: 'Luxury Port', type: 'luxury' }
    ];

    townData.forEach(data => {
      const market = new Market(data.name, data.type);
      this.markets.push(market);
    });
  }

  createInitialRoutes() {
    for (let i = 0; i < this.markets.length; i++) {
      for (let j = i + 1; j < this.markets.length; j++) {
        const distance = Math.floor(Math.random() * 150) + 50;
        const route = this.routeManager.createRoute(
          this.markets[i],
          this.markets[j],
          distance
        );
        
        if (Math.random() < 0.6) {
          route.discovered = true;
          this.routeManager.discoveredRoutes.push(route);
        }
      }
    }
  }

  getCurrentMarket() {
    return this.markets[this.currentMarketIndex];
  }

  setCurrentMarket(index) {
    if (index >= 0 && index < this.markets.length) {
      this.currentMarketIndex = index;
      return { success: true, market: this.markets[index] };
    }
    return { success: false, reason: 'Invalid market index' };
  }

  nextDay() {
    this.day++;
    
    this.markets.forEach(market => {
      market.nextDay();
    });
    
    this.player.inventory.perishItems();
    
    const event = this.eventSystem.generateDailyEvent();
    if (event) {
      this.eventSystem.applyEvent(event, this.getCurrentMarket());
    }
    
    this.eventSystem.updateEvents();
    
    this.craftingSystem.processCraftingQueue();
    
    this.tradingSystem.cleanupExpiredOffers();
    
    if (this.settings.autosave) {
      this.storageManager.saveGame(this);
    }
    
    return {
      day: this.day,
      event: event,
      inventoryPerished: true
    };
  }

  buyGood(goodType, quantity) {
    const market = this.getCurrentMarket();
    
    const buyResult = market.buyGood(goodType, quantity);
    
    if (!buyResult.success) {
      return buyResult;
    }
    
    if (this.player.gold < buyResult.finalPrice) {
      return { success: false, reason: 'Insufficient gold' };
    }
    
    const good = new Good(goodType, 'normal');
    good.quantity = quantity;
    good.currentPrice = buyResult.price;
    
    const addResult = this.player.inventory.addItem(good);
    
    if (!addResult.success) {
      return { success: false, reason: addResult.reason };
    }
    
    this.player.gold -= buyResult.finalPrice;
    
    return {
      success: true,
      good: good,
      cost: buyResult.finalPrice,
      remainingGold: this.player.gold
    };
  }

  sellGood(goodId, quantity) {
    const inventory = this.player.inventory;
    const item = inventory.getItems().find(i => i.id === goodId);
    
    if (!item) {
      return { success: false, reason: 'Item not found' };
    }
    
    if (item.quantity < quantity) {
      return { success: false, reason: 'Insufficient quantity' };
    }
    
    const market = this.getCurrentMarket();
    const sellResult = market.sellGood(item.type, quantity);
    
    if (!sellResult.success) {
      return sellResult;
    }
    
    inventory.removeItem(goodId, quantity);
    this.player.gold += sellResult.finalPrice;
    
    const trade = {
      id: Date.now(),
      type: 'sell',
      goodType: item.type,
      quantity: quantity,
      price: sellResult.finalPrice,
      day: this.day
    };
    
    this.tradeHistory.push(trade);
    
    return {
      success: true,
      good: item,
      revenue: sellResult.finalPrice,
      newGold: this.player.gold
    };
  }

  travelToMarket(targetIndex) {
    if (targetIndex === this.currentMarketIndex) {
      return { success: false, reason: 'Already at this market' };
    }
    
    const fromMarket = this.getCurrentMarket();
    const toMarket = this.markets[targetIndex];
    
    const route = this.routeManager.getAllRoutes().find(r =>
      (r.fromMarket === fromMarket && r.toMarket === toMarket) ||
      (r.fromMarket === toMarket && r.toMarket === fromMarket)
    );
    
    if (!route) {
      return { success: false, reason: 'No route available' };
    }
    
    if (!route.discovered) {
      return { success: false, reason: 'Route not discovered' };
    }
    
    const simulation = route.simulateTravel();
    
    if (!simulation.success) {
      return { success: false, reason: 'Travel failed', events: simulation.events };
    }
    
    if (this.player.gold < simulation.cost) {
      return { success: false, reason: 'Insufficient gold for travel' };
    }
    
    this.player.gold -= simulation.cost;
    this.currentMarketIndex = targetIndex;
    
    return {
      success: true,
      market: toMarket,
      cost: simulation.cost,
      events: simulation.events,
      timeTaken: simulation.timeTaken
    };
  }

  discoverRoute(routeId) {
    return this.routeManager.discoverRoute(routeId);
  }

  craftItem(recipeId) {
    return this.craftingSystem.craftItem(recipeId);
  }

  getCraftingRecipes() {
    return this.craftingSystem.getRecipes();
  }

  executeTrade(toMarketIndex, goods) {
    const fromMarket = this.getCurrentMarket();
    const toMarket = this.markets[toMarketIndex];
    
    const route = this.routeManager.getAllRoutes().find(r =>
      (r.fromMarket === fromMarket && r.toMarket === toMarket) ||
      (r.fromMarket === toMarket && r.toMarket === fromMarket)
    );
    
    if (!route) {
      return { success: false, reason: 'No route available' };
    }
    
    return this.tradingSystem.executeTrade(fromMarket, toMarket, goods, route);
  }

  getGameState() {
    return {
      player: this.player,
      markets: this.markets,
      currentMarketIndex: this.currentMarketIndex,
      day: this.day,
      tradeHistory: this.tradeHistory,
      craftedItems: this.craftedItems,
      settings: this.settings
    };
  }

  saveGame() {
    return this.storageManager.saveGame(this.getGameState());
  }

  loadGame() {
    const result = this.storageManager.loadGame();
    
    if (result.success) {
      const gameState = result.gameState;
      
      this.player = gameState.player;
      this.markets = gameState.markets;
      this.currentMarketIndex = gameState.currentMarketIndex;
      this.day = gameState.day;
      this.tradeHistory = gameState.tradeHistory || [];
      this.craftedItems = gameState.craftedItems || [];
      this.settings = gameState.settings || this.settings;
      
      this.eventSystem = new EventSystem(this);
      this.tradingSystem = new TradingSystem(this.player);
      this.craftingSystem = new CraftingSystem(this.player);
      this.routeManager = new RouteManager();
      
      return { success: true };
    }
    
    return result;
  }

  loadGameIfAvailable() {
    if (this.storageManager.hasSave()) {
      this.loadGame();
    }
  }

  deleteSave() {
    return this.storageManager.deleteSave();
  }

  getStatistics() {
    const tradeStats = this.tradingSystem ? this.tradingSystem.getTradeStatistics() : {};
    const craftStats = this.craftingSystem ? this.craftingSystem.getCraftingStatistics() : {};
    
    return {
      day: this.day,
      gold: this.player.gold,
      reputation: this.player.reputation,
      inventoryCount: this.player.inventory.getItemCount(),
      inventoryCapacity: this.player.inventory.getCapacityRemaining(),
      marketCount: this.markets.length,
      currentMarket: this.getCurrentMarket().townName,
      tradeStats: tradeStats,
      craftStats: craftStats,
      activeEvents: this.eventSystem.getActiveEvents().length
    };
  }
}
