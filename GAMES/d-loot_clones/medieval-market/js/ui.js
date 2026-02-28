class UIManager {
  constructor(game) {
    this.game = game;
    this.currentTab = 'market';
  }

  initialize() {
    this.bindEvents();
    this.renderAll();
  }

  bindEvents() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.switchTab(e.target.dataset.tab);
      });
    });

    document.getElementById('next-day-btn')?.addEventListener('click', () => {
      this.handleNextDay();
    });

    document.getElementById('inventory-btn')?.addEventListener('click', () => {
      this.showInventoryModal();
    });

    document.querySelectorAll('.close-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.closeModal(e.target.closest('.modal'));
      });
    });

    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeModal(modal);
        }
      });
    });
  }

  renderAll() {
    this.renderStats();
    this.renderCurrentMarket();
    this.renderMarketTab();
    this.renderTradingTab();
    this.renderCraftingTab();
    this.renderEmpireTab();
  }

  renderStats() {
    const goldEl = document.getElementById('gold');
    const reputationEl = document.getElementById('reputation');
    const inventoryEl = document.getElementById('inventory');
    const dayEl = document.getElementById('day');

    if (goldEl) goldEl.textContent = this.game.player.gold;
    if (reputationEl) reputationEl.textContent = this.game.player.reputation;
    if (inventoryEl) inventoryEl.textContent = `${this.game.player.inventory.getItemCount()}/${this.game.player.inventory.maxCapacity}`;
    if (dayEl) dayEl.textContent = `Day ${this.game.day}`;
  }

  renderCurrentMarket() {
    const townNameEl = document.getElementById('town-name');
    if (townNameEl) {
      townNameEl.textContent = this.game.getCurrentMarket().townName;
    }
  }

  switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.tab === tabName) {
        btn.classList.add('active');
      }
    });

    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.remove('active');
      if (content.id === `${tabName}-tab`) {
        content.classList.add('active');
      }
    });

    this.currentTab = tabName;
    this.renderTabContent(tabName);
  }

  renderTabContent(tabName) {
    switch(tabName) {
      case 'market':
        this.renderMarketTab();
        break;
      case 'trading':
        this.renderTradingTab();
        break;
      case 'crafting':
        this.renderCraftingTab();
        break;
      case 'empire':
        this.renderEmpireTab();
        break;
    }
  }

  renderMarketTab() {
    const marketGrid = document.getElementById('market-grid');
    if (!marketGrid) return;

    const market = this.game.getCurrentMarket();
    marketGrid.innerHTML = '';

    market.stalls.forEach(stall => {
      const stallCard = this.createStallCard(stall, market);
      marketGrid.appendChild(stallCard);
    });

    marketGrid.removeEventListener('click', this.handleGoodClick);
    marketGrid.addEventListener('click', this.handleGoodClick.bind(this));
  }

  handleGoodClick(e) {
    const goodItem = e.target.closest('.good-item');
    if (!goodItem) return;

    const goodId = parseFloat(goodItem.dataset.goodId);
    const market = this.game.getCurrentMarket();
    const good = market.goods.find(g => g.id === goodId);
    
    if (!good) return;

    this.showGoodModal(good);
  }

  createStallCard(stall, market) {
    const card = document.createElement('div');
    card.className = 'stall-card';
    card.innerHTML = `
      <div class="stall-header">
        <span class="stall-name">${stall.name}</span>
        <span class="stall-merchant">${stall.merchant ? stall.merchant.name : 'No merchant'}</span>
      </div>
      <div class="goods-list">
        ${stall.goods.map(goodType => this.createGoodItem(goodType, market)).join('')}
      </div>
    `;

    return card;
  }

  createGoodItem(goodType, market) {
    const good = market.goods.find(g => g.type === goodType);
    if (!good) return '';

    return `
      <div class="good-item" data-good-id="${good.id}">
        <div class="good-header">
          <span class="good-name">${good.type.charAt(0).toUpperCase() + good.type.slice(1)}</span>
          <span class="good-price">${good.currentPrice} gold</span>
        </div>
        <div class="good-details">
          <span>Qty: ${good.quantity}</span>
          <span>Quality: ${good.quality}</span>
        </div>
      </div>
    `;
  }

  renderTradingTab() {
    const availableRoutes = document.getElementById('available-routes');
    if (!availableRoutes) return;

    const routes = this.game.routeManager.getAvailableRoutes(this.game.getCurrentMarket());
    availableRoutes.innerHTML = '';

    routes.forEach(route => {
      const routeCard = this.createRouteCard(route);
      availableRoutes.appendChild(routeCard);
    });
  }

  createRouteCard(route) {
    const card = document.createElement('div');
    card.className = 'route-card';
    card.innerHTML = `
      <h3>${route.fromMarket.townName} → ${route.toMarket.townName}</h3>
      <p>Distance: ${route.distance} miles</p>
      <p>Cost: ${route.cost} gold</p>
      <p>Travel Time: ${route.travelTime} hours</p>
      <p>Danger: ${route.danger}%</p>
    `;

    return card;
  }

  renderCraftingTab() {
    const recipesList = document.getElementById('recipes-list');
    if (!recipesList) return;

    const recipes = this.game.craftingSystem.getRecipes();
    recipesList.innerHTML = '';

    recipes.forEach(recipe => {
      const recipeCard = this.createRecipeCard(recipe);
      recipesList.appendChild(recipeCard);
    });
  }

  createRecipeCard(recipe) {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.innerHTML = `
      <h3>${recipe.name}</h3>
      <p>${recipe.description}</p>
      <div class="recipe-inputs">
        <strong>Inputs:</strong>
        ${recipe.inputs.map(input => `<span>${input.type} x${input.quantity}</span>`).join(', ')}
      </div>
      <div class="recipe-output">
        <strong>Output:</strong> ${recipe.output.type} x${recipe.output.quantity}
      </div>
      <p>Time: ${recipe.time} minutes</p>
      <p>Difficulty: ${recipe.difficulty}</p>
      <button class="craft-btn" data-recipe-id="${recipe.id}">Craft</button>
    `;

    card.querySelector('.craft-btn').addEventListener('click', () => {
      this.handleCrafting(recipe.id);
    });

    return card;
  }

  renderEmpireTab() {
    const ownedTowns = document.getElementById('owned-towns');
    if (!ownedTowns) return;

    ownedTowns.innerHTML = '';

    this.game.markets.forEach((market, index) => {
      const townCard = this.createTownCard(market, index);
      ownedTowns.appendChild(townCard);
    });
  }

  createTownCard(market, index) {
    const card = document.createElement('div');
    card.className = 'town-card';
    card.innerHTML = `
      <h3>${market.townName}</h3>
      <p>Type: ${market.type}</p>
      <p>Population: ${market.population}</p>
      <p>Prosperity: ${market.prosperity}%</p>
      <p>Wealth: ${market.wealth} gold</p>
      <button class="travel-btn" data-market-index="${index}">Travel Here</button>
    `;

    card.querySelector('.travel-btn').addEventListener('click', () => {
      this.handleTravel(index);
    });

    return card;
  }

  handleNextDay() {
    const result = this.game.nextDay();
    this.renderStats();
    this.renderMarketTab();
    
    if (result.event) {
      this.showNotification(result.event.name, result.event.description);
    }
  }

  handleCrafting(recipeId) {
    const result = this.game.craftItem(recipeId);
    
    if (result.success) {
      this.showNotification('Crafting Complete', `You crafted ${result.craftedItem.recipe.name}`);
      this.renderStats();
      this.renderCraftingTab();
    } else {
      this.showNotification('Crafting Failed', result.reason);
    }
  }

  handleTravel(marketIndex) {
    const result = this.game.travelToMarket(marketIndex);
    
    if (result.success) {
      this.showNotification('Travel Successful', `Arrived at ${result.market.townName}`);
      this.renderCurrentMarket();
      this.renderMarketTab();
      this.renderStats();
      this.switchTab('market');
    } else {
      this.showNotification('Travel Failed', result.reason);
    }
  }

  showGoodModal(good) {
    const modal = document.getElementById('good-modal');
    const details = document.getElementById('good-details');
    const tradeActions = document.getElementById('trade-actions');
    
    if (modal && details && tradeActions) {
      details.innerHTML = `
        <h3>${good.type.charAt(0).toUpperCase() + good.type.slice(1)}</h3>
        <p><strong>Price:</strong> ${good.currentPrice} gold</p>
        <p><strong>Quantity Available:</strong> ${good.quantity}</p>
        <p><strong>Quality:</strong> ${good.quality}</p>
        <p><strong>Condition:</strong> ${good.condition}</p>
        <p><strong>Weight:</strong> ${good.weight}</p>
        <p><strong>Volume:</strong> ${good.volume}</p>
        <p><strong>Rarity:</strong> ${good.rarity}</p>
        <p><strong>Perishable:</strong> ${good.perishable ? 'Yes' : 'No'}</p>
      `;
      
      tradeActions.innerHTML = `
        <div class="trade-actions-row">
          <input type="number" id="trade-quantity" min="1" max="${good.quantity}" value="1" 
                 style="padding: 8px; border: 2px solid #CD853F; border-radius: 5px; width: 80px; margin-right: 10px;">
          <button id="buy-btn" class="buy-btn">Buy</button>
        </div>
      `;
      
      document.getElementById('buy-btn').addEventListener('click', () => {
        this.handleBuy(good);
      });
      
      this.openModal(modal);
    }
  }

  handleBuy(good) {
    const quantityInput = document.getElementById('trade-quantity');
    const quantity = parseInt(quantityInput?.value) || 1;
    
    const result = this.game.buyGood(good.type, quantity);
    
    if (result.success) {
      this.showNotification('Purchase Successful', `Bought ${quantity} ${good.type} for ${result.cost} gold`);
      this.renderStats();
      this.renderMarketTab();
      this.closeModal(document.getElementById('good-modal'));
    } else {
      this.showNotification('Purchase Failed', result.reason);
    }
  }

  showInventoryModal() {
    const modal = document.getElementById('inventory-modal');
    const inventoryItems = document.getElementById('inventory-items');
    
    if (modal && inventoryItems) {
      const items = this.game.player.inventory.getItems();
      
      if (items.length === 0) {
        inventoryItems.innerHTML = '<p>Your inventory is empty.</p>';
      } else {
        inventoryItems.innerHTML = items.map(item => `
          <div class="inventory-item" data-good-id="${item.id}">
            <div class="inventory-item-header">
              <span class="item-name">${item.type.charAt(0).toUpperCase() + item.type.slice(1)}</span>
              <span class="item-quantity">x${item.quantity}</span>
            </div>
            <div class="inventory-item-details">
              <span>Quality: ${item.quality}</span>
              <span>Condition: ${item.condition}</span>
            </div>
            <div class="inventory-item-actions">
              <input type="number" class="sell-quantity" min="1" max="${item.quantity}" value="1" 
                     style="padding: 5px; border: 2px solid #CD853F; border-radius: 5px; width: 60px; margin-right: 10px;">
              <button class="sell-btn" data-good-id="${item.id}">Sell</button>
            </div>
          </div>
        `).join('');
        
        inventoryItems.querySelectorAll('.sell-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const goodId = parseFloat(e.target.dataset.goodId);
            const quantityInput = e.target.parentElement.querySelector('.sell-quantity');
            const quantity = parseInt(quantityInput?.value) || 1;
            this.handleSell(goodId, quantity);
          });
        });
      }
      
      this.openModal(modal);
    }
  }

  handleSell(goodId, quantity) {
    const result = this.game.sellGood(goodId, quantity);
    
    if (result.success) {
      this.showNotification('Sale Successful', `Sold ${quantity} ${result.good.type} for ${result.revenue} gold`);
      this.renderStats();
      this.showInventoryModal();
    } else {
      this.showNotification('Sale Failed', result.reason);
    }
  }

  showRouteModal(route) {
    const modal = document.getElementById('route-modal');
    const details = document.getElementById('route-details');
    
    if (modal && details) {
      const info = route.getDisplayInfo();
      details.innerHTML = `
        <h3>${info.fromMarket} → ${info.toMarket}</h3>
        <p>Distance: ${info.distance} miles</p>
        <p>Travel Time: ${info.travelTime} hours</p>
        <p>Cost: ${info.cost} gold</p>
        <p>Danger: ${info.danger}%</p>
        <p>Popularity: ${info.popularity}%</p>
        <p>Reliability: ${info.reliability}%</p>
        <p>Weather: ${info.conditions.weather}</p>
        <p>Road Quality: ${info.conditions.roadQuality}</p>
        <p>Security: ${info.conditions.security}</p>
      `;
      
      this.openModal(modal);
    }
  }

  openModal(modal) {
    modal.classList.remove('hidden');
    modal.style.display = 'block';
  }

  closeModal(modal) {
    modal.classList.add('hidden');
    modal.style.display = 'none';
  }

  showNotification(title, message) {
    if (this.game.settings.notificationsEnabled && 'Notification' in window) {
      new Notification(title, { body: message });
    }
    
    const notification = document.createElement('div');
    notification.className = 'game-notification';
    notification.innerHTML = `
      <h4>${title}</h4>
      <p>${message}</p>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  update() {
    this.renderStats();
  }
}
