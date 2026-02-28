class Good {
  constructor(type, quality = 'normal') {
    this.id = Date.now() + Math.random();
    this.type = type;
    this.quality = quality;
    this.basePrice = this.getBasePrice(type);
    this.currentPrice = this.basePrice;
    this.quantity = 1;
    this.durability = 100;
    this.condition = 'excellent';
    this.origin = 'unknown';
    this.productionDate = Date.now();
    this.perishable = this.isPerishable(type);
    this.perishRate = this.getPerishRate(type);
    this.weight = this.getWeight(type);
    this.volume = this.getVolume(type);
    this.rarity = this.getRarity(type);
    this.demand = 50;
    this.supply = 50;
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
      'water': 2,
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
      'scrolls': 100,
      'gems': 150,
      'paper': 5,
      'ink': 15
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
      'water': 1.0,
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
      'scrolls': 0.2,
      'gems': 0.2,
      'paper': 0.1,
      'ink': 0.3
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
      'water': 1.0,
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
      'scrolls': 0.1,
      'gems': 0.1,
      'paper': 0.3,
      'ink': 0.2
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
      'water': 'common',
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
      'scrolls': 'rare',
      'gems': 'epic',
      'paper': 'common',
      'ink': 'uncommon'
    };
    
    return rarities[type] || 'common';
  }

  calculatePrice() {
    const qualityMultipliers = {
      'poor': 0.7,
      'fair': 0.85,
      'good': 1,
      'excellent': 1.2,
      'legendary': 1.5
    };
    
    let price = this.basePrice * (qualityMultipliers[this.quality] || 1);
    
    const supplyDemandRatio = this.demand / (this.supply + 1);
    price *= (0.5 + supplyDemandRatio * 1.5);
    
    const conditionMultipliers = {
      'poor': 0.6,
      'fair': 0.8,
      'good': 1,
      'excellent': 1.1
    };
    price *= conditionMultipliers[this.condition] || 1;
    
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

class Inventory {
  constructor(maxCapacity = 50) {
    this.items = [];
    this.maxCapacity = maxCapacity;
  }

  addItem(good) {
    if (this.getCurrentCapacity() + good.volume * good.quantity <= this.maxCapacity) {
      const existingGood = this.items.find(item => item.type === good.type && item.quality === good.quality);
      
      if (existingGood) {
        existingGood.quantity += good.quantity;
        return { success: true, added: good };
      } else {
        this.items.push(good);
        return { success: true, added: good };
      }
    }
    
    return { success: false, reason: 'Inventory full' };
  }

  removeItem(goodId, quantity) {
    const index = this.items.findIndex(item => item.id === goodId);
    
    if (index !== -1) {
      const item = this.items[index];
      
      if (item.quantity <= quantity) {
        this.items.splice(index, 1);
        return { success: true, removed: item };
      } else {
        item.quantity -= quantity;
        return { success: true, removed: { ...item, quantity: quantity } };
      }
    }
    
    return { success: false, reason: 'Item not found' };
  }

  getTotalWeight() {
    return this.items.reduce((sum, item) => sum + (item.weight * item.quantity), 0);
  }

  getCurrentCapacity() {
    return this.items.reduce((sum, item) => sum + (item.volume * item.quantity), 0);
  }

  getCapacityRemaining() {
    return this.maxCapacity - this.getCurrentCapacity();
  }

  getItems() {
    return this.items;
  }

  getItemCount() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  perishItems() {
    const spoiledItems = [];
    const itemsToKeep = [];
    
    this.items.forEach((item) => {
      if (item.perishable) {
        const result = item.perish();
        
        if (!item.canBeTraded()) {
          spoiledItems.push(item);
        } else {
          itemsToKeep.push(item);
        }
      } else {
        itemsToKeep.push(item);
      }
    });
    
    this.items = itemsToKeep;
    return spoiledItems;
  }

  removeItemByType(goodType, quantity) {
    const item = this.items.find(i => i.type === goodType);
    
    if (!item) {
      return { success: false, reason: 'Item not found' };
    }
    
    if (item.quantity < quantity) {
      return { success: false, reason: 'Insufficient quantity' };
    }
    
    if (item.quantity === quantity) {
      const index = this.items.indexOf(item);
      this.items.splice(index, 1);
    } else {
      item.quantity -= quantity;
    }
    
    return { success: true, removed: item };
  }
}
