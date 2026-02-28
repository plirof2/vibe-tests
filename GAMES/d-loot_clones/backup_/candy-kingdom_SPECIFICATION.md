# Candy Kingdom - Sweet Adventure & Recipe Crafting
## Technical Specification for Game Generation

## Game Overview
A turn-based grid-based candy kingdom game where players harvest ingredients, craft sweet recipes, and build a colorful candy empire.

## Technical Stack
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend (Optional):** PHP for server-side saves, recipe sharing, leaderboard
- **Storage:** LocalStorage (client) + MySQL (server for recipe sharing)
- **Graphics:** CSS3 animations, SVG icons, colorful candy effects

## File Structure
```
candy-kingdom/
├── index.html              # Main game interface
├── css/
│   ├── main.css           # Main styling
│   ├── candy.css          # Candy animations and effects
│   ├── kingdom.css        # Kingdom styling
│   └── recipes.css        # Recipe interface styles
├── js/
│   ├── game.js            # Core game logic
│   ├── ingredients.js     # Ingredient system
│   ├── recipes.js         # Recipe crafting system
│   ├── kingdom.js         # Kingdom management
│   ├── orders.js          # Customer order system
│   ├── shops.js           # Shop management
│   ├── ui.js              # UI rendering
│   └── storage.js         # Save/load functionality
└── php/                   # Optional server-side
    ├── save_game.php      # Game save endpoint
    ├── load_game.php      # Game load endpoint
    ├── recipe_share.php   # Recipe sharing
    └── config.php         # Database configuration
```

## Core Game Classes (JavaScript)

### Ingredient Class
```javascript
class Ingredient {
  constructor(type, rarity = 'common') {
    this.id = Date.now() + Math.random();
    this.type = type;
    this.rarity = rarity;
    this.freshness = 100; // 0-100
    this.quality = Math.floor(Math.random() * 20) + 80; // 80-100
    this.magic = Math.random() < 0.2; // 20% chance of magical ingredient
    this.harvestedAt = Date.now();
    this.expiresIn = this.calculateExpirationTime();
  }

  calculateExpirationTime() {
    const baseTimes = {
      'sugar': 60, // minutes
      'chocolate': 45,
      'fruit': 30,
      'cream': 15,
      'special': 90
    };
    return baseTimes[this.getTypeCategory()] || 30;
  }

  getTypeCategory() {
    const categories = {
      'sugar': ['sugar', 'candy_cane', 'gummies'],
      'chocolate': ['chocolate', 'cocoa', 'marshmallow'],
      'fruit': ['fruit', 'berries', 'citrus'],
      'cream': ['cream', 'butter', 'milk'],
      'special': ['magic_dust', 'star_powder', 'moon_sugar']
    };
    
    for (const [category, types] of Object.entries(categories)) {
      if (types.includes(this.type)) {
        return category;
      }
    }
    return 'sugar';
  }

  isFresh() {
    const age = (Date.now() - this.harvestedAt) / 1000 / 60; // minutes
    return age < this.expiresIn;
  }

  getFreshness() {
    const age = (Date.now() - this.harvestedAt) / 1000 / 60; // minutes
    return Math.max(0, Math.floor(100 - (age / this.expiresIn * 100)));
  }

  getQuality() {
    const freshnessModifier = this.getFreshness() / 100;
    return Math.floor(this.quality * freshnessModifier);
  }

  getPower() {
    let power = this.quality;
    
    // Rarity bonus
    const rarityBonuses = {
      'common': 1,
      'uncommon': 1.5,
      'rare': 2,
      'epic': 3,
      'legendary': 5
    };
    power *= rarityBonuses[this.rarity] || 1;
    
    // Magic bonus
    if (this.magic) {
      power *= 1.5;
    }
    
    return Math.floor(power);
  }

  getDescription() {
    const descriptions = {
      'sugar': 'Sweet and crystalline sugar crystals',
      'chocolate': 'Rich and creamy chocolate',
      'fruit': 'Fresh and juicy fruit',
      'cream': 'Smooth and creamy dairy',
      'special': 'Magical ingredient with special powers'
    };
    return descriptions[this.getTypeCategory()] || 'Sweet ingredient';
  }

  canCombine(otherIngredient) {
    const compatibleTypes = {
      'sugar': ['chocolate', 'fruit', 'cream'],
      'chocolate': ['sugar', 'cream', 'fruit'],
      'fruit': ['sugar', 'chocolate', 'cream'],
      'cream': ['sugar', 'chocolate', 'fruit'],
      'special': ['sugar', 'chocolate', 'fruit', 'cream']
    };
    
    const myCategory = this.getTypeCategory();
    const otherCategory = otherIngredient.getTypeCategory();
    
    return compatibleTypes[myCategory].includes(otherCategory);
  }

  getDisplayInfo() {
    return {
      id: this.id,
      type: this.type,
      rarity: this.rarity,
      quality: this.getQuality(),
      freshness: this.getFreshness(),
      magic: this.magic,
      power: this.getPower(),
      description: this.getDescription()
    };
  }
}
```

### Recipe Class
```javascript
class Recipe {
  constructor(name, ingredients, difficulty, craftingTime) {
    this.id = Date.now() + Math.random();
    this.name = name;
    this.ingredients = ingredients; // Array of {type, amount, optional: false}
    this.difficulty = difficulty; // 1-5
    this.craftingTime = craftingTime; // minutes
    this.description = this.generateDescription();
    this.baseValue = this.calculateBaseValue();
    this.category = this.categorize();
    this.magicalEffect = this.generateMagicalEffect();
    this.mastered = false;
    this.crafts = 0;
    this.successes = 0;
    this.failures = 0;
    this.discoveredAt = null;
  }

  generateDescription() {
    const descriptions = [
      `A delicious ${this.name} made with the finest ingredients`,
      `Sweet and satisfying ${this.name} that melts in your mouth`,
      `Perfectly balanced ${this.name} with a delightful taste`,
      `An extraordinary ${this.name} crafted with love and care`
    ];
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  }

  calculateBaseValue() {
    let value = this.difficulty * 10;
    value += this.ingredients.length * 5;
    value += this.craftingTime * 2;
    return value;
  }

  categorize() {
    const categories = {
      'sugar': ['candy', 'fudge', 'taffy', 'hard_candy', 'lollipop'],
      'chocolate': ['chocolate_bar', 'truffle', 'ganache', 'brownie', 'chocolate_cake'],
      'fruit': ['fruit_tart', 'jam', 'preserves', 'fruit_candy', 'fruit_pie'],
      'cream': ['cream_puff', 'pastry', 'eclair', 'whipped_cream', 'buttercream'],
      'mixed': ['cookie', 'cake', 'cupcake', 'cheesecake', 'parfait']
    };
    
    for (const [category, items] of Object.entries(categories)) {
      if (items.some(item => this.name.toLowerCase().includes(item))) {
        return category;
      }
    }
    return 'mixed';
  }

  generateMagicalEffect() {
    if (Math.random() < 0.3) { // 30% chance of magical effect
      const effects = [
        'happiness_boost',
        'energy_restore',
        'lucky_charm',
        'wisdom_gain',
        'strength_boost',
        'speed_boost',
        'sweet_dreams',
        'golden_touch'
      ];
      return effects[Math.floor(Math.random() * effects.length)];
    }
    return null;
  }

  canCraft(availableIngredients) {
    for (const required of this.ingredients) {
      const available = availableIngredients.filter(i => i.type === required.type);
      const totalAvailable = available.reduce((sum, i) => sum + i.getPower(), 0);
      const totalRequired = required.amount * 10;
      
      if (totalAvailable < totalRequired) {
        return { success: false, missing: required.type, available: totalAvailable, required: totalRequired };
      }
    }
    return { success: true };
  }

  craft(availableIngredients, playerSkill) {
    const check = this.canCraft(availableIngredients);
    if (!check.success) {
      return { success: false, reason: 'Missing ingredients' };
    }

    this.crafts++;
    
    // Calculate success chance based on difficulty and player skill
    const baseSuccessChance = 0.8 - (this.difficulty * 0.1);
    const skillBonus = playerSkill * 0.05;
    const successChance = Math.min(0.95, baseSuccessChance + skillBonus);
    
    if (Math.random() < successChance) {
      this.successes++;
      this.mastered = this.successes >= 5;
      
      return {
        success: true,
        item: this.createCraftedItem(playerSkill),
        experience: this.difficulty * 10,
        usedIngredients: this.consumeIngredients(availableIngredients)
      };
    } else {
      this.failures++;
      
      return {
        success: false,
        reason: 'Crafting failed',
        experience: Math.floor(this.difficulty * 5),
        usedIngredients: this.consumeIngredients(availableIngredients, true) // Partial consumption
      };
    }
  }

  consumeIngredients(availableIngredients, partial = false) {
    const used = [];
    
    for (const required of this.ingredients) {
      let amountNeeded = required.amount;
      
      if (partial) {
        amountNeeded = Math.ceil(amountNeeded * 0.5);
      }
      
      let powerNeeded = amountNeeded * 10;
      
      for (let i = availableIngredients.length - 1; i >= 0; i--) {
        const ingredient = availableIngredients[i];
        if (ingredient.type === required.type && powerNeeded > 0) {
          const ingredientPower = ingredient.getPower();
          
          if (ingredientPower <= powerNeeded) {
            powerNeeded -= ingredientPower;
            used.push(ingredient);
            availableIngredients.splice(i, 1);
          } else {
            // Split ingredient (simplified)
            used.push(ingredient);
            availableIngredients.splice(i, 1);
            break;
          }
        }
      }
    }
    
    return used;
  }

  createCraftedItem(playerSkill) {
    const qualityMultiplier = 1 + (playerSkill * 0.1);
    const freshnessBonus = 1 + (this.mastered ? 0.2 : 0);
    
    return {
      id: Date.now() + Math.random(),
      recipeId: this.id,
      name: this.name,
      category: this.category,
      quality: Math.floor(this.baseValue * qualityMultiplier * freshnessBonus),
      magical: this.magicalEffect !== null,
      magicalEffect: this.magicalEffect,
      craftedAt: Date.now(),
      expiresIn: this.craftingTime * 2, // minutes
      value: Math.floor(this.baseValue * qualityMultiplier * freshnessBonus * 2)
    };
  }

  getSuccessRate() {
    if (this.crafts === 0) return 0;
    return Math.floor((this.successes / this.crafts) * 100);
  }

  getMasteryLevel() {
    if (!this.mastered) return 'learning';
    if (this.successes >= 20) return 'expert';
    if (this.successes >= 10) return 'skilled';
    return 'mastered';
  }

  getDisplayInfo() {
    return {
      id: this.id,
      name: this.name,
      category: this.category,
      difficulty: this.difficulty,
      craftingTime: this.craftingTime,
      description: this.description,
      ingredients: this.ingredients,
      magicalEffect: this.magicalEffect,
      masteryLevel: this.getMasteryLevel(),
      successRate: this.getSuccessRate(),
      crafts: this.crafts,
      mastered: this.mastered
    };
  }
}
```

### CustomerOrder Class
```javascript
class CustomerOrder {
  constructor(customer, recipe, quantity, deadline) {
    this.id = Date.now() + Math.random();
    this.customer = customer;
    this.recipe = recipe;
    this.quantity = quantity;
    this.deadline = deadline; // timestamp
    this.status = 'pending'; // pending, preparing, ready, delivered, failed
    this.items = [];
    this.createdAt = Date.now();
    this.priority = customer.priority; // 1-5
    this.tipPercentage = 0;
    this.specialRequests = this.generateSpecialRequests();
    this.completedAt = null;
  }

  generateSpecialRequests() {
    const requests = [];
    const possibleRequests = [
      { type: 'extra_sweet', description: 'Extra sweet please!' },
      { type: 'less_sweet', description: 'Not too sweet please' },
      { type: 'magical', description: 'Make it magical!' },
      { type: 'quick', description: 'As soon as possible!' },
      { type: 'fresh', description: 'Must be very fresh!' },
      { type: 'extra_portion', description: 'Can I have extra portion?' }
    ];
    
    const numRequests = Math.floor(Math.random() * 2); // 0-1 special requests
    for (let i = 0; i < numRequests; i++) {
      const request = possibleRequests[Math.floor(Math.random() * possibleRequests.length)];
      if (!requests.find(r => r.type === request.type)) {
        requests.push(request);
      }
    }
    
    return requests;
  }

  addItem(item) {
    if (this.items.length < this.quantity) {
      this.items.push(item);
      return true;
    }
    return false;
  }

  isReady() {
    return this.items.length === this.quantity;
  }

  calculateBaseValue() {
    return this.recipe.baseValue * this.quantity;
  }

  calculateTip() {
    let tip = 0;
    
    // Speed bonus
    const timeLeft = this.deadline - Date.now();
    if (timeLeft > 0) {
      tip += Math.floor(this.calculateBaseValue() * 0.1); // 10% bonus for on-time
    }
    
    // Quality bonus
    const averageQuality = this.items.reduce((sum, item) => sum + item.quality, 0) / this.items.length;
    if (averageQuality > 100) {
      tip += Math.floor(this.calculateBaseValue() * 0.15); // 15% bonus for high quality
    }
    
    // Special requests bonus
    tip += this.specialRequests.length * 5;
    
    // Priority bonus
    tip += this.priority * 3;
    
    return tip;
  }

  calculateTotalValue() {
    return this.calculateBaseValue() + this.calculateTip();
  }

  complete() {
    if (this.isReady()) {
      this.status = 'ready';
      return true;
    }
    return false;
  }

  deliver() {
    if (this.status === 'ready') {
      this.status = 'delivered';
      this.completedAt = Date.now();
      this.tipPercentage = Math.floor((this.calculateTip() / this.calculateBaseValue()) * 100);
      return {
        success: true,
        value: this.calculateTotalValue(),
        tip: this.calculateTip(),
        experience: this.recipe.difficulty * this.quantity * 5,
        customerSatisfaction: this.calculateCustomerSatisfaction()
      };
    }
    return { success: false, reason: 'Order not ready' };
  }

  calculateCustomerSatisfaction() {
    let satisfaction = 80; // Base satisfaction
    
    // Time factor
    const timeLeft = this.deadline - Date.now();
    if (timeLeft > 0) {
      satisfaction += 10;
    } else {
      satisfaction -= 20;
    }
    
    // Quality factor
    if (this.items.length > 0) {
      const averageQuality = this.items.reduce((sum, item) => sum + item.quality, 0) / this.items.length;
      if (averageQuality > 100) {
        satisfaction += 15;
      } else if (averageQuality < 80) {
        satisfaction -= 15;
      }
    }
    
    // Special requests
    satisfaction += this.specialRequests.length * 5;
    
    return Math.min(100, Math.max(0, satisfaction));
  }

  isExpired() {
    return Date.now() > this.deadline;
  }

  getTimeRemaining() {
    const remaining = this.deadline - Date.now();
    return Math.max(0, Math.floor(remaining / 1000 / 60)); // minutes
  }

  getDisplayInfo() {
    return {
      id: this.id,
      customer: this.customer,
      recipe: this.recipe.name,
      quantity: this.quantity,
      status: this.status,
      timeRemaining: this.getTimeRemaining(),
      priority: this.priority,
      specialRequests: this.specialRequests,
      itemsReady: this.items.length,
      itemsNeeded: this.quantity,
      baseValue: this.calculateBaseValue(),
      tip: this.calculateTip(),
      totalValue: this.calculateTotalValue()
    };
  }
}
```

### CandyField Class
```javascript
class CandyField {
  constructor(type, gridSize) {
    this.id = Date.now() + Math.random();
    this.type = type; // sugar_field, chocolate_farm, fruit_orchard, cream_dairy, special_meadow
    this.gridSize = gridSize;
    this.cells = [];
    this.currentGrowth = 0;
    this.maxGrowth = 100;
    this.readyToHarvest = false;
    this.lastHarvested = 0;
    this.harvestCooldown = 5; // minutes
    this.qualityBoost = 1; // Multiplier
    this.magicLevel = 0; // 0-100
    this.fertilizer = 0; // 0-100
    this.water = 100; // 0-100
    this.initializeGrid();
  }

  initializeGrid() {
    this.cells = [];
    for (let y = 0; y < this.gridSize.rows; y++) {
      for (let x = 0; x < this.gridSize.cols; x++) {
        this.cells.push({
          x: x,
          y: y,
          growth: 0,
          maxGrowth: 100,
          ready: false,
          quality: Math.floor(Math.random() * 20) + 80,
          magical: Math.random() < 0.1,
          harvestedAt: 0
        });
      }
    }
  }

  grow(amount) {
    this.currentGrowth = Math.min(this.maxGrowth, this.currentGrowth + amount);
    
    if (this.currentGrowth >= this.maxGrowth) {
      this.readyToHarvest = true;
      return { success: true, ready: true };
    }
    
    return { success: true, ready: false, growth: this.currentGrowth };
  }

  harvestCell(x, y) {
    const index = y * this.gridSize.cols + x;
    const cell = this.cells[index];
    
    if (!cell.ready) {
      return { success: false, reason: 'Not ready to harvest' };
    }
    
    // Determine ingredient type based on field type
    const ingredientTypes = {
      'sugar_field': ['sugar', 'candy_cane', 'gummies'],
      'chocolate_farm': ['chocolate', 'cocoa', 'marshmallow'],
      'fruit_orchard': ['fruit', 'berries', 'citrus'],
      'cream_dairy': ['cream', 'butter', 'milk'],
      'special_meadow': ['magic_dust', 'star_powder', 'moon_sugar']
    };
    
    const types = ingredientTypes[this.type] || ['sugar'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    // Determine rarity based on quality and magic
    let rarity = 'common';
    const qualityRoll = Math.random();
    
    if (cell.magical && qualityRoll < 0.3) {
      rarity = 'legendary';
    } else if (cell.quality > 95 && qualityRoll < 0.5) {
      rarity = 'epic';
    } else if (cell.quality > 90 && qualityRoll < 0.7) {
      rarity = 'rare';
    } else if (cell.quality > 85) {
      rarity = 'uncommon';
    }
    
    const ingredient = new Ingredient(type, rarity);
    
    // Reset cell
    cell.ready = false;
    cell.growth = 0;
    cell.harvestedAt = Date.now();
    cell.quality = Math.floor(Math.random() * 20) + 80;
    cell.magical = Math.random() < 0.1;
    
    return {
      success: true,
      ingredient: ingredient,
      cellReset: true
    };
  }

  harvestAll() {
    const ingredients = [];
    
    for (const cell of this.cells) {
      if (cell.ready) {
        const result = this.harvestCell(cell.x, cell.y);
        if (result.success) {
          ingredients.push(result.ingredient);
        }
      }
    }
    
    this.readyToHarvest = false;
    this.currentGrowth = 0;
    this.lastHarvested = Date.now();
    
    return ingredients;
  }

  canGrow() {
    return Date.now() > this.lastHarvested + (this.harvestCooldown * 60 * 1000);
  }

  applyFertilizer(amount) {
    this.fertilizer = Math.min(100, this.fertilizer + amount);
    this.qualityBoost = 1 + (this.fertilizer / 100);
  }

  applyMagic(amount) {
    this.magicLevel = Math.min(100, this.magicLevel + amount);
    
    // Increase chance of magical ingredients
    this.cells.forEach(cell => {
      if (Math.random() < (this.magicLevel / 100)) {
        cell.magical = true;
      }
    });
  }

  water() {
    this.water = 100;
  }

  nextTurn() {
    // Natural growth
    if (this.canGrow()) {
      const growthAmount = 10 + (this.fertilizer / 10);
      const result = this.grow(growthAmount);
      
      // Update individual cells
      this.cells.forEach(cell => {
        if (!cell.ready) {
          cell.growth += growthAmount;
          if (cell.growth >= cell.maxGrowth) {
            cell.ready = true;
            cell.growth = cell.maxGrowth;
          }
        }
      });
      
      return result;
    }
    
    return { success: false, reason: 'On cooldown' };
  }

  getStatistics() {
    const readyCells = this.cells.filter(c => c.ready).length;
    const magicalCells = this.cells.filter(c => c.magical).length;
    const averageQuality = this.cells.reduce((sum, c) => sum + c.quality, 0) / this.cells.length;
    
    return {
      totalCells: this.cells.length,
      readyCells: readyCells,
      magicalCells: magicalCells,
      averageQuality: Math.floor(averageQuality),
      currentGrowth: this.currentGrowth,
      maxGrowth: this.maxGrowth,
      readyToHarvest: this.readyToHarvest,
      fertilizer: this.fertilizer,
      magicLevel: this.magicLevel,
      water: this.water
    };
  }
}
```

### Kingdom Class
```javascript
class Kingdom {
  constructor() {
    this.id = Date.now();
    this.name = 'Candy Kingdom';
    this.level = 1;
    this.experience = 0;
    this.gold = 1000;
    this.sugarCurrency = 500;
    this.fields = [];
    this.shops = [];
    this.recipes = [];
    this.customers = [];
    this.orders = [];
    this.achievements = [];
    this.reputation = 50; // 0-100
    this.population = 100;
    this.happiness = 75; // 0-100
    this.upgrades = [];
    this.decorations = [];
    this.specialEvents = [];
  }

  addField(fieldType, gridSize = { rows: 5, cols: 6 }) {
    const field = new CandyField(fieldType, gridSize);
    this.fields.push(field);
    return field;
  }

  addShop(shopType) {
    const shopTypes = {
      'candy_shop': { name: 'Candy Shop', income: 50, customers: 10 },
      'bakery': { name: 'Bakery', income: 75, customers: 8 },
      'chocolate_factory': { name: 'Chocolate Factory', income: 100, customers: 6 },
      'specialty_store': { name: 'Specialty Store', income: 150, customers: 5 }
    };
    
    const shopData = shopTypes[shopType];
    if (shopData) {
      const shop = {
        id: Date.now() + Math.random(),
        type: shopType,
        name: shopData.name,
        income: shopData.income,
        customers: shopData.customers,
        level: 1,
        employees: 1,
        happiness: 80,
        upgrades: []
      };
      
      this.shops.push(shop);
      this.gold -= 200; // Shop cost
      
      return shop;
    }
    return null;
  }

  addRecipe(recipe) {
    if (!this.recipes.find(r => r.id === recipe.id)) {
      this.recipes.push(recipe);
      return true;
    }
    return false;
  }

  addCustomer(customer) {
    if (!this.customers.find(c => c.id === customer.id)) {
      this.customers.push(customer);
      return true;
    }
    return false;
  }

  createOrder(customer) {
    const availableRecipes = this.recipes.filter(r => r.mastered || r.successes >= 3);
    
    if (availableRecipes.length === 0) {
      return null;
    }
    
    const recipe = availableRecipes[Math.floor(Math.random() * availableRecipes.length)];
    const quantity = Math.floor(Math.random() * 3) + 1; // 1-3 items
    const deadline = Date.now() + (30 + Math.random() * 30) * 60 * 1000; // 30-60 minutes
    
    const order = new CustomerOrder(customer, recipe, quantity, deadline);
    this.orders.push(order);
    
    return order;
  }

  processOrders() {
    const completedOrders = [];
    const failedOrders = [];
    
    this.orders = this.orders.filter(order => {
      if (order.status === 'delivered') {
        completedOrders.push(order);
        return false;
      }
      
      if (order.isExpired()) {
        order.status = 'failed';
        failedOrders.push(order);
        this.reputation = Math.max(0, this.reputation - 5);
        return false;
      }
      
      return true;
    });
    
    return { completed: completedOrders, failed: failedOrders };
  }

  calculateDailyIncome() {
    let income = 0;
    
    this.fields.forEach(field => {
      if (field.readyToHarvest) {
        income += 10; // Small passive income from ready fields
      }
    });
    
    this.shops.forEach(shop => {
      income += shop.income * shop.level;
    });
    
    // Reputation bonus
    income *= (1 + (this.reputation / 100));
    
    // Happiness bonus
    income *= (1 + (this.happiness / 200));
    
    return Math.floor(income);
  }

  nextDay() {
    // Process orders
    const orderResults = this.processOrders();
    
    // Generate new orders
    const numNewOrders = Math.floor(Math.random() * 3) + 1; // 1-3 new orders
    for (let i = 0; i < numNewOrders; i++) {
      if (this.customers.length > 0) {
        const customer = this.customers[Math.floor(Math.random() * this.customers.length)];
        this.createOrder(customer);
      }
    }
    
    // Grow fields
    this.fields.forEach(field => field.nextTurn());
    
    // Collect shop income
    const dailyIncome = this.calculateDailyIncome();
    this.gold += dailyIncome;
    
    // Natural happiness changes
    this.happiness += Math.floor(Math.random() * 5) - 2;
    this.happiness = Math.max(0, Math.min(100, this.happiness));
    
    // Population growth
    if (this.happiness > 70 && Math.random() < 0.3) {
      this.population += Math.floor(Math.random() * 5) + 1;
    }
    
    return {
      income: dailyIncome,
      newOrders: numNewOrders,
      processedOrders: orderResults,
      populationChange: this.population
    };
  }

  addExperience(amount) {
    this.experience += amount;
    const newLevel = Math.floor(this.experience / 1000) + 1;
    
    if (newLevel > this.level) {
      this.level = newLevel;
      this.levelUpRewards();
      return true;
    }
    return false;
  }

  levelUpRewards() {
    this.gold += this.level * 100;
    this.sugarCurrency += this.level * 50;
    
    // Unlock new field type every 3 levels
    if (this.level % 3 === 0) {
      const fieldTypes = ['sugar_field', 'chocolate_farm', 'fruit_orchard', 'cream_dairy', 'special_meadow'];
      const unlockedTypes = this.fields.map(f => f.type);
      const availableTypes = fieldTypes.filter(t => !unlockedTypes.includes(t));
      
      if (availableTypes.length > 0) {
        const newType = availableTypes[Math.floor(Math.random() * availableTypes.length)];
        this.addField(newType);
      }
    }
    
    // Add new customer every 5 levels
    if (this.level % 5 === 0) {
      this.addCustomer(this.generateCustomer());
    }
  }

  generateCustomer() {
    const names = ['Sweet Tooth Sarah', 'Chocolate Charlie', 'Candy Cara', 'Sugar Steve', 
                  'Treat Tom', 'Delight Diana', 'Sweetie Sam', 'Gourmet George'];
    const types = ['regular', 'vip', 'critic', 'wholesale'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    return {
      id: Date.now() + Math.random(),
      name: names[Math.floor(Math.random() * names.length)],
      type: type,
      priority: type === 'vip' ? 5 : type === 'critic' ? 4 : type === 'wholesale' ? 3 : 1,
      favoriteIngredients: [],
      dislikedIngredients: [],
      tipPercentage: type === 'vip' ? 0.2 : type === 'critic' ? 0.15 : 0.1
    };
  }

  getStatistics() {
    return {
      level: this.level,
      experience: this.experience,
      gold: this.gold,
      sugarCurrency: this.sugarCurrency,
      reputation: this.reputation,
      population: this.population,
      happiness: this.happiness,
      fields: this.fields.length,
      shops: this.shops.length,
      recipes: this.recipes.length,
      customers: this.customers.length,
      activeOrders: this.orders.filter(o => o.status === 'pending').length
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
  <title>Candy Kingdom</title>
  <link rel="stylesheet" href="css/main.css">
  <link rel="stylesheet" href="css/candy.css">
  <link rel="stylesheet" href="css/kingdom.css">
  <link rel="stylesheet" href="css/recipes.css">
</head>
<body>
  <div id="game-container">
    <div id="header">
      <div class="stats-bar">
        <div class="stat">
          <span class="icon">🍭</span>
          <span id="level">1</span>
        </div>
        <div class="stat">
          <span class="icon">⭐</span>
          <span id="experience">0/1000</span>
        </div>
        <div class="stat">
          <span class="icon">💰</span>
          <span id="gold">1000</span>
        </div>
        <div class="stat">
          <span class="icon">🍬</span>
          <span id="sugar">500</span>
        </div>
      </div>
      <div class="kingdom-stats">
        <div class="kingdom-stat">
          <span class="icon">❤️</span>
          <span id="happiness">75</span>
        </div>
        <div class="kingdom-stat">
          <span class="icon">👥</span>
          <span id="population">100</span>
        </div>
        <div class="kingdom-stat">
          <span class="icon">⭐</span>
          <span id="reputation">50</span>
        </div>
      </div>
    </div>

    <div id="main-tabs">
      <button class="tab-btn active" data-tab="fields">🌾 Fields</button>
      <button class="tab-btn" data-tab="workshop">🍳 Workshop</button>
      <button class="tab-btn" data-tab="orders">📋 Orders</button>
      <button class="tab-btn" data-tab="kingdom">🏰 Kingdom</button>
    </div>

    <div id="main-content">
      <div id="fields-tab" class="tab-content active">
        <div id="field-list">
          <!-- Fields generated by JavaScript -->
        </div>
      </div>

      <div id="workshop-tab" class="tab-content">
        <div id="recipe-book">
          <div id="available-ingredients"></div>
          <div id="recipe-list"></div>
        </div>
      </div>

      <div id="orders-tab" class="tab-content">
        <div id="order-list">
          <!-- Orders generated by JavaScript -->
        </div>
      </div>

      <div id="kingdom-tab" class="tab-content">
        <div id="kingdom-overview">
          <div id="shops-list"></div>
          <div id="customers-list"></div>
        </div>
      </div>
    </div>

    <div id="action-buttons">
      <button id="next-day-btn">🌅 Next Day</button>
      <button id="shop-btn">🏪 Shop</button>
      <button id="achievements-btn">🏆 Achievements</button>
      <button id="settings-btn">⚙️ Settings</button>
    </div>
  </div>

  <!-- Modal Templates -->
  <div id="recipe-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🍳 Recipe Details</h2>
      <div id="recipe-details"></div>
      <div id="crafting-controls"></div>
    </div>
  </div>

  <div id="shop-modal" class="modal hidden">
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>🏪 Candy Shop</h2>
      <div id="shop-items"></div>
    </div>
  </div>

  <script src="js/ingredients.js"></script>
  <script src="js/recipes.js"></script>
  <script src="js/kingdom.js"></script>
  <script src="js/orders.js"></script>
  <script src="js/shops.js"></script>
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
  font-family: 'Comic Sans MS', 'Chalkboard SE', sans-serif;
  margin: 0;
  padding: 0;
  background: linear-gradient(135deg, #FFB6C1 0%, #FFC0CB 25%, #FFE4E1 50%, #FFF0F5 75%, #FFDAB9 100%);
  min-height: 100vh;
  color: #5c3a21;
}

#game-container {
  max-width: 950px;
  margin: 20px auto;
  padding: 20px;
  background: rgba(255, 248, 240, 0.95);
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(255, 182, 193, 0.5);
  border: 3px solid #FFB6C1;
}

/* Stats Bars */
.stats-bar, .kingdom-stats {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  margin-bottom: 15px;
}

.stat, .kingdom-stat {
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(255, 255, 255, 0.8);
  padding: 10px 15px;
  border-radius: 15px;
  border: 2px solid #FFB6C1;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

/* Tabs */
#main-tabs {
  display: flex;
  gap: 5px;
  margin: 20px 0;
  border-bottom: 3px solid #FFB6C1;
}

.tab-btn {
  flex: 1;
  padding: 15px 20px;
  border: none;
  border-radius: 15px 15px 0 0;
  background: linear-gradient(135deg, #FFB6C1, #FFC0CB);
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1.1rem;
  font-weight: bold;
}

.tab-btn:hover {
  background: linear-gradient(135deg, #FFA07A, #FFB6C1);
}

.tab-btn.active {
  background: linear-gradient(135deg, #FF69B4, #FFB6C1);
  border-bottom: 4px solid #FF1493;
}

/* Tab Content */
.tab-content {
  display: none;
  padding: 25px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 0 0 15px 15px;
  min-height: 450px;
}

.tab-content.active {
  display: block;
}

/* Field Cards */
.field-card {
  background: linear-gradient(135deg, #FFF0F5, #FFE4E1);
  padding: 20px;
  border-radius: 15px;
  margin-bottom: 20px;
  border: 3px solid #FFB6C1;
  box-shadow: 0 5px 15px rgba(255, 182, 193, 0.3);
  transition: all 0.3s ease;
}

.field-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(255, 182, 193, 0.5);
}

.field-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.field-name {
  font-size: 1.4rem;
  color: #FF1493;
  font-weight: bold;
}

.field-status {
  display: flex;
  gap: 10px;
  align-items: center;
}

.status-indicator {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #FFA07A;
}

.status-indicator.ready {
  background: #32CD32;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.2); opacity: 0.7; }
}

.field-grid {
  display: grid;
  gap: 5px;
  background: #DEB887;
  padding: 10px;
  border-radius: 10px;
  border: 2px solid #D2691E;
}

.field-cell {
  aspect-ratio: 1;
  background: #8B4513;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.field-cell:hover {
  transform: scale(1.05);
}

.field-cell.ready {
  background: #32CD32;
}

/* Recipe Cards */
.recipe-card {
  background: linear-gradient(135deg, #FFF8DC, #FFFACD);
  padding: 20px;
  border-radius: 15px;
  margin-bottom: 15px;
  border: 2px solid #FFD700;
  cursor: pointer;
  transition: all 0.3s ease;
}

.recipe-card:hover {
  transform: translateX(5px);
  box-shadow: 0 5px 15px rgba(255, 215, 0, 0.4);
}

.recipe-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 10px;
}

.recipe-name {
  font-size: 1.3rem;
  color: #8B4513;
  font-weight: bold;
}

.recipe-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-top: 10px;
}

.recipe-stat {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
}

/* Order Cards */
.order-card {
  background: linear-gradient(135deg, #E6E6FA, #FFF0F5);
  padding: 20px;
  border-radius: 15px;
  margin-bottom: 15px;
  border: 2px solid #DDA0DD;
  transition: all 0.3s ease;
}

.order-card.urgent {
  border-color: #FF4500;
  animation: urgent 2s infinite;
}

@keyframes urgent {
  0%, 100% { box-shadow: 0 0 5px rgba(255, 69, 0, 0.5); }
  50% { box-shadow: 0 0 15px rgba(255, 69, 0, 0.8); }
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 10px;
}

.customer-name {
  font-size: 1.2rem;
  color: #4B0082;
  font-weight: bold;
}

.order-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-top: 10px;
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
  border-radius: 15px;
  background: linear-gradient(135deg, #FF69B4, #FF1493);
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
  background: linear-gradient(135deg, #FFF8DC, #FFFACD);
  max-width: 700px;
  margin: 50px auto;
  padding: 30px;
  border-radius: 20px;
  position: relative;
  border: 4px solid #FFD700;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 20px;
  font-size: 32px;
  cursor: pointer;
  color: #FF1493;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #FF69B4;
}

/* Responsive Design */
@media (max-width: 600px) {
  #game-container {
    margin: 10px;
    padding: 10px;
  }
  
  .stat, .kingdom-stat {
    padding: 8px 12px;
    font-size: 0.9rem;
  }
  
  .tab-btn {
    font-size: 0.9rem;
    padding: 12px 15px;
  }
  
  .field-grid {
    gap: 3px;
  }
  
  .field-cell {
    font-size: 1rem;
  }
}
```

## Implementation Priority

### Phase 1: Core Ingredient System (Week 1-2)
- Create Ingredient class with quality and freshness
- Implement CandyField class for harvesting
- Add growth mechanics
- Create field management
- Implement harvest system

### Phase 2: Recipe Crafting (Week 2-3)
- Create Recipe class with difficulty
- Implement crafting mechanics
- Add recipe mastery system
- Create magical effects
- Implement ingredient combination

### Phase 3: Order System (Week 3-4)
- Create CustomerOrder class
- Implement order generation
- Add customer satisfaction
- Create tip system
- Implement order completion

### Phase 4: Kingdom Management (Week 4-5)
- Create Kingdom class
- Implement shop system
- Add customer management
- Create economy system
- Implement kingdom progression

### Phase 5: Polish & Backend (Week 5-6)
- Add candy animations
- Implement PHP backend
- Create recipe sharing
- Add achievement system
- Performance optimization

## Testing Requirements

1. **Unit Tests:**
   - Ingredient quality and freshness calculations
   - Recipe crafting success rates
   - Order completion and tip calculations
   - Field growth and harvest mechanics

2. **Integration Tests:**
   - Complete gameplay loop
   - Recipe discovery and crafting
   - Order fulfillment workflow
   - Save/load functionality

3. **User Testing:**
   - Crafting system intuitive
   - Order management satisfying
   - Field harvesting fun
   - Mobile touch controls responsive

## Performance Considerations

- Efficient field rendering with virtual scrolling
- Optimized recipe calculations
- Lazy loading of ingredient models
- Debounced save operations
- Smooth animations without blocking UI

## Accessibility Features

- High contrast mode for colorful elements
- Large touch targets (min 44px)
- Keyboard navigation support
- Screen reader compatibility
- Color-blind friendly candy types

## Launch Checklist

- [ ] All ingredient mechanics implemented
- [ ] Recipe crafting system fully functional
- [ ] Order system working
- [ ] Kingdom management complete
- [ ] Save/load system operational
- [ ] Mobile responsive design
- [ ] Tutorial system implemented
- [ ] No critical bugs
- [ ] Performance optimized
- [ ] Accessibility tested
- [ ] Backend (if used) deployed