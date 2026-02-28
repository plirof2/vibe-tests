class CraftingSystem {
  constructor(player) {
    this.player = player;
    this.recipes = this.initializeRecipes();
    this.craftedItems = [];
    this.craftingQueue = [];
  }

  initializeRecipes() {
    return [
      {
        id: 'bread',
        name: 'Bread',
        description: 'Basic staple food',
        inputs: [
          { type: 'wheat', quantity: 2 },
          { type: 'water', quantity: 1 }
        ],
        output: { type: 'bread', quantity: 3 },
        time: 30,
        skill: 'baking',
        difficulty: 1
      },
      {
        id: 'flour',
        name: 'Flour',
        description: 'Ground wheat for baking',
        inputs: [
          { type: 'wheat', quantity: 5 }
        ],
        output: { type: 'flour', quantity: 3 },
        time: 45,
        skill: 'milling',
        difficulty: 1
      },
      {
        id: 'cheese',
        name: 'Cheese',
        description: 'Preserved dairy product',
        inputs: [
          { type: 'milk', quantity: 3 }
        ],
        output: { type: 'cheese', quantity: 1 },
        time: 120,
        skill: 'dairy',
        difficulty: 2
      },
      {
        id: 'tools',
        name: 'Tools',
        description: 'Basic crafting tools',
        inputs: [
          { type: 'wood', quantity: 2 },
          { type: 'iron', quantity: 1 }
        ],
        output: { type: 'tools', quantity: 1 },
        time: 180,
        skill: 'smithing',
        difficulty: 2
      },
      {
        id: 'pottery',
        name: 'Pottery',
        description: 'Clay vessels and dishes',
        inputs: [
          { type: 'stone', quantity: 2 },
          { type: 'water', quantity: 1 }
        ],
        output: { type: 'pottery', quantity: 3 },
        time: 90,
        skill: 'pottery',
        difficulty: 1
      },
      {
        id: 'leather',
        name: 'Leather',
        description: 'Treated animal hides',
        inputs: [
          { type: 'fur', quantity: 2 },
          { type: 'salt', quantity: 1 }
        ],
        output: { type: 'leather', quantity: 1 },
        time: 240,
        skill: 'tanning',
        difficulty: 2
      },
      {
        id: 'cloth',
        name: 'Cloth',
        description: 'Woven fabric',
        inputs: [
          { type: 'wool', quantity: 3 }
        ],
        output: { type: 'cloth', quantity: 2 },
        time: 150,
        skill: 'weaving',
        difficulty: 2
      },
      {
        id: 'weapons',
        name: 'Weapons',
        description: 'Combat implements',
        inputs: [
          { type: 'steel', quantity: 2 },
          { type: 'wood', quantity: 1 },
          { type: 'leather', quantity: 1 }
        ],
        output: { type: 'weapons', quantity: 1 },
        time: 300,
        skill: 'smithing',
        difficulty: 4
      },
      {
        id: 'armor',
        name: 'Armor',
        description: 'Protective equipment',
        inputs: [
          { type: 'steel', quantity: 3 },
          { type: 'leather', quantity: 2 }
        ],
        output: { type: 'armor', quantity: 1 },
        time: 360,
        skill: 'smithing',
        difficulty: 5
      },
      {
        id: 'glass',
        name: 'Glass',
        description: 'Transparent material',
        inputs: [
          { type: 'stone', quantity: 3 },
          { type: 'salt', quantity: 1 }
        ],
        output: { type: 'glass', quantity: 2 },
        time: 200,
        skill: 'glassblowing',
        difficulty: 3
      },
      {
        id: 'jewelry',
        name: 'Jewelry',
        description: 'Ornamental items',
        inputs: [
          { type: 'gold', quantity: 1 },
          { type: 'gems', quantity: 1 }
        ],
        output: { type: 'jewelry', quantity: 1 },
        time: 240,
        skill: 'jewelrymaking',
        difficulty: 5
      },
      {
        id: 'books',
        name: 'Books',
        description: 'Written knowledge',
        inputs: [
          { type: 'paper', quantity: 5 },
          { type: 'leather', quantity: 1 },
          { type: 'ink', quantity: 1 }
        ],
        output: { type: 'books', quantity: 1 },
        time: 180,
        skill: 'scribing',
        difficulty: 3
      }
    ];
  }

  getRecipes() {
    return this.recipes;
  }

  getRecipeById(recipeId) {
    return this.recipes.find(r => r.id === recipeId);
  }

  canCraft(recipe) {
    const inventory = this.player.inventory;
    
    for (const input of recipe.inputs) {
      const item = inventory.getItems().find(g => g.type === input.type);
      
      if (!item || item.quantity < input.quantity) {
        return { canCraft: false, missing: input };
      }
    }
    
    return { canCraft: true };
  }

  craftItem(recipeId) {
    const recipe = this.getRecipeById(recipeId);
    
    if (!recipe) {
      return { success: false, reason: 'Recipe not found' };
    }
    
    const canCraft = this.canCraft(recipe);
    
    if (!canCraft.canCraft) {
      return { success: false, reason: `Missing ${canCraft.missing.type}` };
    }
    
    const inventory = this.player.inventory;
    
    for (const input of recipe.inputs) {
      const result = inventory.removeItemByType(input.type, input.quantity);
      
      if (!result.success) {
        return { success: false, reason: `Failed to consume ${input.type}` };
      }
    }
    
    const outputGood = new Good(recipe.output.type, 'good');
    outputGood.quantity = recipe.output.quantity;
    
    const addResult = inventory.addItem(outputGood);
    
    if (!addResult.success) {
      return { success: false, reason: 'Inventory full' };
    }
    
    const craftedItem = {
      id: Date.now(),
      recipe: recipe,
      item: outputGood,
      craftedAt: Date.now(),
      quality: this.calculateCraftQuality(recipe)
    };
    
    this.craftedItems.push(craftedItem);
    
    return {
      success: true,
      craftedItem: craftedItem,
      output: outputGood
    };
  }

  calculateCraftQuality(recipe) {
    const skillLevel = this.getSkillLevel(recipe.skill);
    const baseQuality = skillLevel / 10;
    
    const qualityRoll = Math.random();
    
    if (qualityRoll < baseQuality * 0.2) {
      return 'legendary';
    } else if (qualityRoll < baseQuality * 0.4) {
      return 'excellent';
    } else if (qualityRoll < baseQuality * 0.7) {
      return 'good';
    } else if (qualityRoll < baseQuality * 0.9) {
      return 'fair';
    } else {
      return 'poor';
    }
  }

  getSkillLevel(skill) {
    const skills = this.player.skills || {};
    return skills[skill] || 1;
  }

  improveSkill(skill) {
    if (!this.player.skills) {
      this.player.skills = {};
    }
    
    if (!this.player.skills[skill]) {
      this.player.skills[skill] = 1;
    }
    
    this.player.skills[skill]++;
  }

  queueCrafting(recipeId, quantity = 1) {
    const recipe = this.getRecipeById(recipeId);
    
    if (!recipe) {
      return { success: false, reason: 'Recipe not found' };
    }
    
    for (let i = 0; i < quantity; i++) {
      const job = {
        id: Date.now() + Math.random(),
        recipe: recipe,
        startTime: Date.now() + (this.craftingQueue.length * recipe.time * 1000),
        endTime: Date.now() + (this.craftingQueue.length * recipe.time * 1000) + (recipe.time * 1000),
        status: 'queued'
      };
      
      this.craftingQueue.push(job);
    }
    
    return { success: true, jobs: this.craftingQueue };
  }

  processCraftingQueue() {
    const now = Date.now();
    const completedJobs = [];
    
    this.craftingQueue = this.craftingQueue.filter(job => {
      if (job.status === 'queued' && now >= job.startTime) {
        job.status = 'crafting';
      }
      
      if (job.status === 'crafting' && now >= job.endTime) {
        job.status = 'completed';
        completedJobs.push(job);
        return false;
      }
      
      return true;
    });
    
    completedJobs.forEach(job => {
      const result = this.craftItem(job.recipe.id);
      
      if (result.success) {
        this.improveSkill(job.recipe.skill);
      }
    });
    
    return {
      completed: completedJobs,
      remaining: this.craftingQueue.length
    };
  }

  getCraftedItems() {
    return this.craftedItems;
  }

  getCraftingStatistics() {
    const totalCrafted = this.craftedItems.length;
    const qualityDistribution = {
      poor: 0,
      fair: 0,
      good: 0,
      excellent: 0,
      legendary: 0
    };
    
    this.craftedItems.forEach(item => {
      qualityDistribution[item.quality]++;
    });
    
    return {
      totalCrafted: totalCrafted,
      qualityDistribution: qualityDistribution,
      skills: this.player.skills || {}
    };
  }
}
