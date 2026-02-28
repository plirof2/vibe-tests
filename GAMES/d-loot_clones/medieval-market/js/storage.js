class StorageManager {
  constructor() {
    this.saveKey = 'medievalMarket_save';
    this.autosaveEnabled = true;
    this.autosaveInterval = 60000;
    this.lastSaveTime = null;
  }

  saveGame(gameState) {
    try {
      const saveData = {
        version: '1.0',
        timestamp: Date.now(),
        player: this.serializePlayer(gameState.player),
        markets: this.serializeMarkets(gameState.markets),
        currentMarketIndex: gameState.currentMarketIndex,
        day: gameState.day,
        tradeHistory: gameState.tradeHistory,
        craftedItems: gameState.craftedItems,
        settings: gameState.settings || {}
      };
      
      localStorage.setItem(this.saveKey, JSON.stringify(saveData));
      this.lastSaveTime = Date.now();
      
      return { success: true, timestamp: saveData.timestamp };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  loadGame() {
    try {
      const saveData = localStorage.getItem(this.saveKey);
      
      if (!saveData) {
        return { success: false, reason: 'No save file found' };
      }
      
      const data = JSON.parse(saveData);
      
      return {
        success: true,
        gameState: {
          version: data.version,
          timestamp: data.timestamp,
          player: this.deserializePlayer(data.player),
          markets: this.deserializeMarkets(data.markets),
          currentMarketIndex: data.currentMarketIndex,
          day: data.day,
          tradeHistory: data.tradeHistory || [],
          craftedItems: data.craftedItems || [],
          settings: data.settings || {}
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  serializePlayer(player) {
    return {
      name: player.name,
      gold: player.gold,
      reputation: player.reputation,
      inventory: {
        items: player.inventory.items.map(item => ({
          id: item.id,
          type: item.type,
          quality: item.quality,
          condition: item.condition,
          basePrice: item.basePrice,
          currentPrice: item.currentPrice,
          quantity: item.quantity,
          durability: item.durability,
          origin: item.origin,
          productionDate: item.productionDate,
          perishable: item.perishable,
          perishRate: item.perishRate,
          weight: item.weight,
          volume: item.volume,
          rarity: item.rarity,
          demand: item.demand,
          supply: item.supply,
          priceHistory: item.priceHistory
        })),
        maxCapacity: player.inventory.maxCapacity
      },
      skills: player.skills || {}
    };
  }

  deserializePlayer(data) {
    const player = {
      name: data.name,
      gold: data.gold,
      reputation: data.reputation,
      inventory: new Inventory(data.inventory.maxCapacity),
      skills: data.skills || {}
    };
    
    data.inventory.items.forEach(itemData => {
      const good = new Good(itemData.type, itemData.quality);
      Object.assign(good, itemData);
      player.inventory.items.push(good);
    });
    
    return player;
  }

  serializeMarkets(markets) {
    return markets.map(market => ({
      id: market.id,
      townName: market.townName,
      type: market.type,
      goods: market.goods.map(good => ({
        id: good.id,
        type: good.type,
        quality: good.quality,
        condition: good.condition,
        basePrice: good.basePrice,
        currentPrice: good.currentPrice,
        quantity: good.quantity,
        durability: good.durability,
        origin: good.origin,
        productionDate: good.productionDate,
        perishable: good.perishable,
        perishRate: good.perishRate,
        weight: good.weight,
        volume: good.volume,
        rarity: good.rarity,
        demand: good.demand,
        supply: good.supply,
        priceHistory: good.priceHistory
      })),
      stalls: market.stalls,
      merchants: market.merchants,
      prices: market.prices,
      demand: market.demand,
      supply: market.supply,
      reputation: market.reputation,
      taxRate: market.taxRate,
      prosperity: market.prosperity,
      population: market.population,
      wealth: market.wealth,
      events: market.events,
      activeEvent: market.activeEvent
    }));
  }

  deserializeMarkets(data) {
    return data.map(marketData => {
      const market = new Market(marketData.townName, marketData.type);
      market.id = marketData.id;
      
      market.goods = marketData.goods.map(goodData => {
        const good = new Good(goodData.type, goodData.quality);
        Object.assign(good, goodData);
        return good;
      });
      
      market.stalls = marketData.stalls;
      market.merchants = marketData.merchants;
      market.prices = marketData.prices;
      market.demand = marketData.demand;
      market.supply = marketData.supply;
      market.reputation = marketData.reputation;
      market.taxRate = marketData.taxRate;
      market.prosperity = marketData.prosperity;
      market.population = marketData.population;
      market.wealth = marketData.wealth;
      market.events = marketData.events;
      market.activeEvent = marketData.activeEvent;
      
      return market;
    });
  }

  deleteSave() {
    try {
      localStorage.removeItem(this.saveKey);
      this.lastSaveTime = null;
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  hasSave() {
    return localStorage.getItem(this.saveKey) !== null;
  }

  getSaveInfo() {
    try {
      const saveData = localStorage.getItem(this.saveKey);
      
      if (!saveData) {
        return null;
      }
      
      const data = JSON.parse(saveData);
      
      return {
        version: data.version,
        timestamp: data.timestamp,
        playerName: data.player.name,
        day: data.day,
        gold: data.player.gold,
        marketCount: data.markets.length
      };
    } catch (error) {
      return null;
    }
  }

  exportSave() {
    const saveData = localStorage.getItem(this.saveKey);
    
    if (!saveData) {
      return { success: false, reason: 'No save file found' };
    }
    
    try {
      const blob = new Blob([saveData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `medieval_market_save_${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  importSave(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);
          localStorage.setItem(this.saveKey, JSON.stringify(data));
          resolve({ success: true });
        } catch (error) {
          resolve({ success: false, error: error.message });
        }
      };
      
      reader.onerror = () => {
        resolve({ success: false, error: 'Failed to read file' });
      };
      
      reader.readAsText(file);
    });
  }

  enableAutosave() {
    this.autosaveEnabled = true;
  }

  disableAutosave() {
    this.autosaveEnabled = false;
  }

  setAutosaveInterval(interval) {
    this.autosaveInterval = interval;
  }

  getLastSaveTime() {
    return this.lastSaveTime;
  }
}
