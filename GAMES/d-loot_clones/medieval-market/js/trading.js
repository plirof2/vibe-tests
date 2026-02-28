class TradingSystem {
  constructor(player) {
    this.player = player;
    this.tradeHistory = [];
    this.tradeOffers = [];
    this.activeTrades = [];
  }

  calculateTradeProfit(goods, fromMarket, toMarket) {
    let totalBuyCost = 0;
    let totalSellValue = 0;
    
    goods.forEach(good => {
      const buyPrice = fromMarket.prices[good.type] || good.basePrice;
      const sellPrice = toMarket.prices[good.type] || good.basePrice;
      
      totalBuyCost += buyPrice * good.quantity;
      totalSellValue += sellPrice * good.quantity;
    });
    
    return {
      buyCost: totalBuyCost,
      sellValue: totalSellValue,
      profit: totalSellValue - totalBuyCost,
      profitMargin: totalBuyCost > 0 ? ((totalSellValue - totalBuyCost) / totalBuyCost * 100) : 0
    };
  }

  findBestTrade(currentMarket, availableMarkets, inventory) {
    let bestTrade = null;
    let bestProfit = 0;
    
    availableMarkets.forEach(market => {
      if (market === currentMarket) return;
      
      const goods = inventory.getItems();
      const result = this.calculateTradeProfit(goods, currentMarket, market);
      
      if (result.profit > bestProfit) {
        bestProfit = result.profit;
        bestTrade = {
          targetMarket: market,
          goods: goods,
          profit: result.profit,
          profitMargin: result.profitMargin,
          buyCost: result.buyCost,
          sellValue: result.sellValue
        };
      }
    });
    
    return bestTrade;
  }

  generateTradeOffer(market) {
    const offerTypes = [
      { type: 'bulk_discount', description: 'Bulk discount available', discount: 0.1 },
      { type: 'premium_price', description: 'Premium price for goods', premium: 0.15 },
      { type: 'special_order', description: 'Special order request', reward: 50 },
      { type: 'rush_delivery', description: 'Rush delivery bonus', bonus: 30 }
    ];
    
    const offerType = offerTypes[Math.floor(Math.random() * offerTypes.length)];
    const goodTypes = ['wheat', 'flour', 'bread', 'vegetables', 'fruits', 'meat', 'fish', 'milk', 'cheese', 'eggs'];
    const goodType = goodTypes[Math.floor(Math.random() * goodTypes.length)];
    
    const offer = {
      id: Date.now() + Math.random(),
      type: offerType.type,
      description: offerType.description,
      market: market,
      goodType: goodType,
      quantity: Math.floor(Math.random() * 20) + 5,
      expires: Date.now() + (24 * 60 * 60 * 1000),
      ...offerType
    };
    
    this.tradeOffers.push(offer);
    return offer;
  }

  acceptTradeOffer(offerId, playerInventory) {
    const offer = this.tradeOffers.find(o => o.id === offerId);
    
    if (!offer) {
      return { success: false, reason: 'Offer not found' };
    }
    
    if (Date.now() > offer.expires) {
      return { success: false, reason: 'Offer expired' };
    }
    
    const result = {
      success: true,
      offer: offer,
      applied: true
    };
    
    this.tradeOffers = this.tradeOffers.filter(o => o.id !== offerId);
    
    return result;
  }

  executeTrade(fromMarket, toMarket, goods, route) {
    const buyResult = this.buyGoods(fromMarket, goods);
    
    if (!buyResult.success) {
      return buyResult;
    }
    
    const routeManager = new RouteManager();
    const simulation = routeManager.simulateTrade(route.id, goods, this.player.gold);
    
    if (!simulation.success) {
      return { success: false, reason: 'Trade route failed', events: simulation.events };
    }
    
    this.player.gold -= simulation.travelCost;
    
    const sellResult = this.sellGoods(toMarket, goods);
    
    if (!sellResult.success) {
      return sellResult;
    }
    
    const totalProfit = sellResult.totalRevenue - buyResult.totalCost - simulation.travelCost;
    this.player.gold += totalProfit;
    
    const trade = {
      id: Date.now(),
      fromMarket: fromMarket.townName,
      toMarket: toMarket.townName,
      goods: goods,
      cost: buyResult.totalCost,
      revenue: sellResult.totalRevenue,
      travelCost: simulation.travelCost,
      profit: totalProfit,
      date: Date.now()
    };
    
    this.tradeHistory.push(trade);
    
    return {
      success: true,
      trade: trade,
      profit: totalProfit
    };
  }

  buyGoods(market, goods) {
    let totalCost = 0;
    const purchasedGoods = [];
    
    for (const good of goods) {
      const buyResult = market.buyGood(good.type, good.quantity);
      
      if (!buyResult.success) {
        return { success: false, reason: `Failed to buy ${good.type}: ${buyResult.reason}` };
      }
      
      totalCost += buyResult.finalPrice;
      
      const newGood = new Good(good.type, good.quality);
      newGood.quantity = good.quantity;
      purchasedGoods.push(newGood);
    }
    
    const addResult = this.player.inventory.addItem(purchasedGoods[0]);
    
    if (!addResult.success) {
      return { success: false, reason: addResult.reason };
    }
    
    return {
      success: true,
      goods: purchasedGoods,
      totalCost: totalCost
    };
  }

  sellGoods(market, goods) {
    let totalRevenue = 0;
    const soldGoods = [];
    
    for (const good of goods) {
      const sellResult = market.sellGood(good.type, good.quantity);
      
      if (!sellResult.success) {
        return { success: false, reason: `Failed to sell ${good.type}` };
      }
      
      totalRevenue += sellResult.finalPrice;
      soldGoods.push(good);
    }
    
    return {
      success: true,
      goods: soldGoods,
      totalRevenue: totalRevenue
    };
  }

  getTradeHistory() {
    return this.tradeHistory;
  }

  getTradeStatistics() {
    if (this.tradeHistory.length === 0) {
      return {
        totalTrades: 0,
        totalProfit: 0,
        averageProfit: 0,
        successfulTrades: 0,
        failedTrades: 0
      };
    }
    
    const totalProfit = this.tradeHistory.reduce((sum, trade) => sum + trade.profit, 0);
    
    return {
      totalTrades: this.tradeHistory.length,
      totalProfit: totalProfit,
      averageProfit: totalProfit / this.tradeHistory.length,
      successfulTrades: this.tradeHistory.filter(t => t.profit > 0).length,
      failedTrades: this.tradeHistory.filter(t => t.profit <= 0).length
    };
  }

  cleanupExpiredOffers() {
    const now = Date.now();
    this.tradeOffers = this.tradeOffers.filter(offer => offer.expires > now);
  }
}
