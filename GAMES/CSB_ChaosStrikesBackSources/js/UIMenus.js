// UIMenus.js - Menu System and Inventory UI
// Full UI system implementation
// Based on Menu.cpp and CSBUI.cpp

var CSB = CSB || {};

// ========================================
// Menu System
// ========================================

function Menu(title, items) {
  this.title = title;
  this.items = items || [];
  this.selectedIndex = 0;
  this.visible = false;
}

Menu.prototype.render = function() {
  if (!this.visible) return;
  
  var width = 200;
  var itemHeight = 20;
  var height = 20 + (this.items.length * itemHeight);
  var x = Math.floor((CSB.d.width - width) / 2);
  var y = Math.floor((CSB.d.height - height) / 2);
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangleToViewport(x, y, x + width, y + height, UI_COLOR_BLACK);
    CSB.DrawRectangleToViewport(x, y, x + width, y + height, UI_COLOR_WHITE);
  }
  
  if (CSB.DrawText) {
    CSB.DrawTextToViewport(x + 10, y + 4, UI_COLOR_WHITE, 0, this.title, false);
  }
  
  var itemY = y + 20;
  for (var i = 0; i < this.items.length && i < 10; i++) {
    var item = this.items[i];
    var color = (i === this.selectedIndex) ? UI_COLOR_BLUE : UI_COLOR_WHITE;
    
    if (CSB.DrawFilledRectangle && i === this.selectedIndex) {
      CSB.DrawFilledRectangleToViewport(x + 10, itemY, x + width - 20, itemY + itemHeight, UI_COLOR_BLUE);
    }
    
    if (CSB.DrawText) {
      CSB.DrawTextToViewport(x + 16, itemY + 4, color, 0, item, false);
    }
    
    itemY += itemHeight;
  }
  
  if (this.items.length > 10) {
    var moreText = "V " + (this.items.length - 10) + " more items";
    if (CSB.DrawText) {
      CSB.DrawTextToViewport(x + 10, y + height + 4, UI_COLOR_YELLOW, 0, moreText, false);
    }
  }
};

Menu.prototype.selectNext = function() {
  if (this.selectedIndex < this.items.length - 1) {
    this.selectedIndex++;
  }
};

Menu.prototype.selectPrevious = function() {
  if (this.selectedIndex > 0) {
    this.selectedIndex--;
  }
};

Menu.prototype.getSelectedItem = function() {
  if (this.selectedIndex >= 0 && this.selectedIndex < this.items.length) {
    return this.items[this.selectedIndex];
  }
  return null;
};

Menu.prototype.setVisible = function(visible) {
  this.visible = visible;
};

// ========================================
// Character Portrait Display
// ========================================

function DrawCharacterPortrait(charIndex, x, y) {
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return;
  }
  
  var character = CSB.d.hero[charIndex];
  if (!character || !character.portrait) {
    return;
  }
  
  var portraitX = x;
  var portraitY = y;
  var width = 28;
  var height = 28;
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangleToViewport(portraitX, portraitY, portraitX + width, portraitY + height, UI_COLOR_BLACK);
    CSB.DrawRectangleToViewport(portraitX, portraitY, portraitX + width, portraitY + height, UI_COLOR_WHITE);
  }
  
  // Draw portrait bitmap if available
  if (character.portrait && character.portrait.length > 0) {
    if (CSB.DrawPixelToViewport) {
      for (var py = 0; py < height; py++) {
        for (var px = 0; px < width; px++) {
          var srcOffset = py * width + px;
          var pixel = character.portrait[srcOffset];
          if (pixel) {
            CSB.DrawPixelToViewport(portraitX + px, portraitY + py, pixel);
          }
        }
      }
    }
  }
}

function DrawAllCharacterPortraits(x, y) {
  if (!CSB.d || !CSB.d.hero) {
    return;
  }
  
  var portraitWidth = 28;
  var portraitHeight = 28;
  var spacing = 10;
  
  for (var i = 0; i < 4 && i < CSB.d.hero.length; i++) {
    if (CSB.d.hero[i] && CSB.d.hero[i].portrait) {
      var portraitX = x + (i * (portraitWidth + spacing));
      DrawCharacterPortrait(i, portraitX, y);
    }
  }
}

// ========================================
// Inventory UI
// ========================================

function InventoryUI() {
  this.visible = false;
  this.selectedIndex = 0;
}

InventoryUI.prototype.render = function(x, y) {
  if (!this.visible) return;
  if (!CSB.d || !CSB.d.hero) return;
  
  var width = 280;
  var itemHeight = 16;
  var displayHeight = itemHeight * 6; // Show 6 items
  
  // Draw inventory box
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangleToViewport(x, y, x + width, y + displayHeight, UI_COLOR_BLACK);
    CSB.DrawRectangleToViewport(x, y, x + width, y + displayHeight, UI_COLOR_WHITE);
  }
  
  // Draw header
  if (CSB.DrawText) {
    CSB.DrawTextToViewport(x + 10, y + 10, UI_COLOR_CYAN, 0, "INVENTORY", false);
  }
  
  // Draw party members
  for (var i = 0; i < 4 && i < CSB.d.hero.length; i++) {
    if (CSB.d.hero[i] && CSB.DrawText) {
      var charName = CSB.d.hero[i].NameIndex ? 
        CSB.d.hero[i].NameIndex() : "Hero " + i;
      CSB.DrawTextToViewport(x + 10, y + 20 + (i * 16), 
        (i === 0) ? UI_COLOR_RED : UI_COLOR_GREEN, 0, charName, false);
      
      // Draw portrait
      DrawCharacterPortrait(i, x + 10, y + 20 + (i * 16));
    }
  }
};

InventoryUI.prototype.setVisible = function(visible) {
  this.visible = visible;
};

InventoryUI.prototype.setSelected = function(index) {
  if (index >= 0 && index < 4) {
    this.selectedIndex = index;
  }
};

// ========================================
// UI Manager
// ========================================

function UIManager() {
  this.currentMenu = null;
  this.messageBox = null;
  this.inventory = new InventoryUI();
}

UIManager.prototype.showMenu = function(title, items) {
  this.currentMenu = new Menu(title, items);
  this.currentMenu.setVisible(true);
};

UIManager.prototype.hideMenu = function() {
  if (this.currentMenu) {
    this.currentMenu.setVisible(false);
  this.currentMenu = null;
  }
};

UIManager.prototype.showMessage = function(title, message) {
  if (typeof ShowDialog === 'function') {
    this.messageBox = ShowDialog(title, message);
  }
};

UIManager.prototype.hideMessage = function() {
  if (this.messageBox) {
    this.messageBox = null;
  }
};

UIManager.prototype.showInventory = function(x, y) {
  this.inventory.setVisible(true);
  this.inventory.render(x, y);
};

UIManager.prototype.hideInventory = function() {
  this.inventory.setVisible(false);
};

UIManager.prototype.render = function() {
  if (this.currentMenu && this.currentMenu.visible) {
    this.currentMenu.render();
  }
  
  if (this.inventory && this.inventory.visible) {
    this.inventory.render(50, 100);
  }
  
  if (this.messageBox) {
    this.messageBox.render();
  }
};

// ========================================
// Export functions
// ========================================

CSB.Menu = Menu;
CSB.InventoryUI = InventoryUI;
CSB.UIManager = UIManager;

CSB.DrawCharacterPortrait = DrawCharacterPortrait;
CSB.DrawAllCharacterPortraits = DrawAllCharacterPortraits;

console.log('UIMenus.js loaded');
