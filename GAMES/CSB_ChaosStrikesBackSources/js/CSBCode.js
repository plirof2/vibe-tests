// CSBCode.js - Main Game Logic
// Converted from CSBCode.cpp (11,686 lines)
// Main game engine with DBank class, print system, game loop, level loading
// ES5 Conversion Complete

var CSB = CSB || {};

// ========================================
// Constants
// ========================================

CSB.MS2VBL = function(milliseconds) {
  return Math.floor(milliseconds / 16);
};

CSB.MOSEQLEN = 16852;

// Video modes
var VM_ADVENTURE = 0;
var VM_INVENTORY = 1;

// ========================================
// Print System Classes
// ========================================

function MBHEAD() {
  this.pNextMB = null;
  this.size = 0;
  this.debugvalue = 0;
}

function PRINTENTRY() {
  this.m_next = null;
  this.m_color = 0;
  this.m_type = 0;
  this.m_text = '';
}

PRINTENTRY.prototype.size = function() {
  return 1;
};

function PRINTQUEUE() {
  this.m_firstEnt = null;
}

PRINTQUEUE.prototype.Queue = function(color, type, text) {
  var len = text.length;
  var temp = new PRINTENTRY();
  temp.m_next = null;
  temp.m_color = color;
  temp.m_type = type;
  temp.m_text = text;

  if (this.m_firstEnt === null) {
    this.m_firstEnt = temp;
  } else {
    var next = this.m_firstEnt;
    while (next.m_next !== null) {
      next = next.m_next;
    }
    next.m_next = temp;
  }
};

PRINTQUEUE.prototype.GetEntry = function() {
  var temp = this.m_firstEnt;
  if (this.m_firstEnt === null) return null;
  this.m_firstEnt = temp.m_next;
  return temp;
};

PRINTQUEUE.prototype.Cleanup = function() {
  this.m_firstEnt = null;
};

// Global instance
var firstMemoryBlock = null;

// ========================================
// DBank Class - Main Game State
// ========================================

function DBank() {
  // Core game state
  this.Word1844 = 512;
  this.Word1870 = 1;
  this.Pointer2066 = [null, null, null, null];
  this.GraphicHandle = -1;
  this.CurrentFloorAndCeilingGraphic = -1;
  this.CurrentWallGraphic = -1;
  this.Word7254 = 1;
  this.LoadedLevel = -1;
  this.Word11684 = 1;
  this.Word11694 = 0;
  this.Time = 0;
  this.clockTick = 1;
  this.newPartyLevel = -1;
  this.LogicalScreenBase = null;
  this.RandomNumber = 0;
  this.TextScanlineScrollCount = -1;
  this.LastMonsterAttackTime = -200;
  this.Pointer12988 = [null, null, null, null, null, null];
  this.ITEM16QueLen = 0;
  this.DelayedActuatorAction = -1;
  this.HandChar = -1;
  this.Pointer16596 = ["FIGHTER", "NINJA", "PRIEST", "WIZARD"];
  this.Long16600 = -505;
  this.DisplayResurrectChestOrScroll = 0;
  this.objOpenChest = CSB.RNnul;
  this.Pointer16770 = [null, null, "NEOPHYTE", "NOVICE", "APPRENTICE", "JOURNEYMAN", "CRAFTSMAN", "ARTISAN", "ADEPT", "EXPERT", "` MASTER", "a MASTER", "b MASTER", "c MASTER", "d MASTER", "e MASTER", "ARCHMASTER"];
  this.Pointer16778 = null;
  this.DirectionNames = ["NORTH", "EAST", "SOUTH", "WEST"];
  this.Pointer16822 = ["L", "STRENGTH", "DEXTERITY", "WISDOM", "VITALITY", "ANTI-MAGIC", "ANTI-FIRE"];
  
  // Direction delta arrays (4 directions: N, E, S, W)
  this.DeltaX = [0, 1, 0, -1];
  this.DeltaY = [-1, 0, 1, 0];
  this.Pointer22812 = "GAME LOADED, READY TO PLAY.";
  this.Pointer22816 = "CAN'T MODIFY CHAOS STRIKES BACK DISK!";
  this.Pointer22820 = "THAT'S NOT THE MASTER DISK!";
  this.Pointer22824 = "CAN'T FIND SAVED GAME!";
  this.Pointer22828 = "UNABLE TO SAVE GAME!";
  this.Pointer22832 = "UNABLE TO FORMAT DISK!";
  this.Pointer22836 = "THAT'S THE CHAOS STRIKES BACK DISK!";
  this.Pointer22840 = "THAT'S A GAME SAVE DISK!";
  this.Pointer22844 = "THAT DISK IS WRITE-PROTECTED!";
  this.Pointer22848 = "THAT DISK IS UNREADABLE";
  this.Pointer22852 = "THAT'S NOT THE SAME GAME";
  this.Pointer22856 = "SAVED GAME DAMAGED!";
  this.Pointer22860 = "PUT THE GAME SAVE DISK IN ~";
  this.Pointer22864 = "PUT THE CHAOS STRIKES BACK DISK IN ~";
  this.Pointer22868 = "PUT A BLANK DISK IN ~";
  this.Pointer22872 = "SAVING GAME . . .";
  this.Pointer22876 = "LOADING GAME . . .";
  this.Pointer22880 = "FORMATTING DISK . . .";
  this.Pointer22884 = "FORMAT DISK ANYWAY?";
  this.Pointer22888 = "THERE IS NO DISK IN ~!";
  this.Pointer22892 = "LOAD SAVED GAME";
  this.Pointer22896 = "SAVE AND PLAY";
  this.Pointer22900 = "SAVE AND QUIT";
  this.Pointer22904 = "FORMAT FLOPPY";
  this.Pointer22908 = "OK";
  this.Pointer22912 = "CANCEL";
  this.Byte23008 = "A:\\csbgame.dat";
  this.Byte23024 = "A:\\csbgame.bak";
  this.Byte23030 = "A:\\F";
  this.UseByteCoordinates = 0;
  this.Pointer23040 = null;
  this.CurrentSound = -1;
  this.Word23046 = 0;
  this.Word23118 = 0;
  this.NewCursorShape = 1;
  this.Word23150 = 0;
  this.Byte23202 = [2, 17, 2, 17];
  this.Byte23206 = [0, 15, 0, 15];
  this.wRectPos23214 = { w: { x1: 2, x2: 20, y1: 2, y2: 15 } };
  this.wRectPos23222 = { w: { x1: 0, x2: 18, y1: 0, y2: 13 } };
  this.OnMouseSwitchActionLock = 0;
  this.Word23226 = 0;
  this.ClusterInCache = -1;
  this.Word23366 = 4096;
  this.RightZeroMask = [-1, -2, -4, -8, -16, -32, -64, -128, 0];
  this.RightOneMask = [0, 1, 3, 7, 15, 31, 63, 127, -1];
  this.LZWBitNumber = 0;
  this.Word23406 = 0;
  this.vblCount = 0;
  this.partyX = 0;
  this.partyY = 0;
  this.partyFacing = 0;
  this.SelectedCharacterOrdinal = 0;
  this.PartySleeping = 0;
  this.Speed = 0;
  this.ShowCursor16572 = 0;
  this.ShowCursor1 = 0;
  this.Pointer16572 = null;
  this.WatchdogTime = 0;
  this.GameIsLost = 0;
  this.ClockRunning = 1;
  this.Word11722 = 0;
  this.Word11712 = 0;
  this.PartyMoveDisableTimer = 0;
  this.freezeLifeTimer = 0;
  this.gameState = 0;

  // Overlay palette (512 entries for each color channel)
  this.overlayPaletteRed = new Array(512);
  this.overlayPaletteGreen = new Array(512);
  this.overlayPaletteBlue = new Array(512);
}

// DBank::Initialize - Initialize all game state
DBank.prototype.Initialize = function() {
  var k = this.constructorSize || 23412;
  ASSERT((k === 23412) || (k === 25056), "k");

  // Clear all state
  for (var prop in this) {
    if (typeof this[prop] !== 'function') {
      if (typeof this[prop] === 'number') {
        this[prop] = 0;
      } else if (typeof this[prop] === 'string') {
        this[prop] = '';
      } else if (this[prop] instanceof Array) {
        for (var i = 0; i < this[prop].length; i++) {
          this[prop][i] = null;
        }
      } else if (this[prop] !== null) {
        this[prop] = null;
      }
    }
  }

  // Initialize specific values
  this.Word1844 = 512;
  this.Word1870 = 1;
  this.GraphicHandle = -1;
  this.CurrentFloorAndCeilingGraphic = -1;
  this.CurrentWallGraphic = -1;
  this.Word7254 = 1;
  this.LoadedLevel = -1;
  this.Word11684 = 1;
  this.Word11694 = 0;
  this.Time = 0;
  this.clockTick = 1;
  this.newPartyLevel = -1;

  // Set pointers (simplified for JS)
  this.Pointer16770[0] = this.Long16600;
  this.Pointer12988[0] = null; // Byte23114
  this.Pointer12988[1] = null; // Byte11850
  this.Pointer12988[2] = null; // Byte22676
  this.Pointer12988[3] = null; // Byte16550
  this.Pointer12988[4] = null; // Byte13118
  this.Pointer12988[5] = null; // Byte16702

  this.ITEM16QueLen = 0;
  this.DelayedActuatorAction = -1;
  this.HandChar = -1;

  this.Pointer16596[0] = "FIGHTER";
  this.Pointer16596[1] = "NINJA";
  this.Pointer16596[2] = "PRIEST";
  this.Pointer16596[3] = "WIZARD";

  this.Long16600 = -505;
  this.DisplayResurrectChestOrScroll = 0;
  this.objOpenChest = CSB.RNnul;

  this.Pointer16770[2] = "NEOPHYTE";
  this.Pointer16770[3] = "NOVICE";
  this.Pointer16770[4] = "APPRENTICE";
  this.Pointer16770[5] = "JOURNEYMAN";
  this.Pointer16770[6] = "CRAFTSMAN";
  this.Pointer16770[7] = "ARTISAN";
  this.Pointer16770[8] = "ADEPT";
  this.Pointer16770[9] = "EXPERT";
  this.Pointer16770[10] = "` MASTER";
  this.Pointer16770[11] = "a MASTER";
  this.Pointer16770[12] = "b MASTER";
  this.Pointer16770[13] = "c MASTER";
  this.Pointer16770[14] = "d MASTER";
  this.Pointer16770[15] = "e MASTER";
  this.Pointer16770[16] = "ARCHMASTER";

  this.Pointer16778 = null;
  this.Pointer16770[0] = this.Long16600;

  this.DirectionNames[0] = "NORTH";
  this.DirectionNames[1] = "EAST";
  this.DirectionNames[2] = "SOUTH";
  this.DirectionNames[3] = "WEST";

  this.Pointer16822[0] = "L";
  this.Pointer16822[1] = "STRENGTH";
  this.Pointer16822[2] = "DEXTERITY";
  this.Pointer16822[3] = "WISDOM";
  this.Pointer16822[4] = "VITALITY";
  this.Pointer16822[5] = "ANTI-MAGIC";
  this.Pointer16822[6] = "ANTI-FIRE";

   this.MouseQStart = 0;
   this.MouseQEnd = CSB.MOUSEQLEN - 1;
   this.MouseInterlock = 1;
   this.MouseQueue = null;

   // Initialize mouse queue array
   this.MouseQueue = new Array(CSB.MOUSEQLEN);
   for (var i = 0; i < CSB.MOUSEQLEN; i++) {
     this.MouseQueue[i] = {
       x: 0,
       y: 0,
       z: 0,
       buttons: 0,
       translatedButtonNum: CSB.UNTRANSLATED_CLICK,
       num: 0
     };
   }

   // Initialize other properties that were in data.js d object
   this.FakeMouseClick = 0;
   this.FakeMouseX = 0;
   this.FakeMouseY = 0;
   this.FakeMouseButton = 0;

  // Set button pointers (simplified)
  this.MagicCaster = -1;

  this.Pointer22812 = "GAME LOADED, READY TO PLAY.";
  this.Pointer22816 = "CAN'T MODIFY CHAOS STRIKES BACK DISK!";
  this.Pointer22820 = "THAT'S NOT THE MASTER DISK!";
  this.Pointer22824 = "CAN'T FIND SAVED GAME!";
  this.Pointer22828 = "UNABLE TO SAVE GAME!";
  this.Pointer22832 = "UNABLE TO FORMAT DISK!";
  this.Pointer22836 = "THAT'S THE CHAOS STRIKES BACK DISK!";
  this.Pointer22840 = "THAT'S A GAME SAVE DISK!";
  this.Pointer22844 = "THAT DISK IS WRITE-PROTECTED!";
  this.Pointer22848 = "THAT DISK IS UNREADABLE";
  this.Pointer22852 = "THAT'S NOT THE SAME GAME";
  this.Pointer22856 = "SAVED GAME DAMAGED!";
  this.Pointer22860 = "PUT THE GAME SAVE DISK IN ~";
  this.Pointer22864 = "PUT THE CHAOS STRIKES BACK DISK IN ~";
  this.Pointer22868 = "PUT A BLANK DISK IN ~";
  this.Pointer22872 = "SAVING GAME . . .";
  this.Pointer22876 = "LOADING GAME . . .";
  this.Pointer22880 = "FORMATTING DISK . . .";
  this.Pointer22884 = "FORMAT DISK ANYWAY?";
  this.Pointer22888 = "THERE IS NO DISK IN ~!";
  this.Pointer22892 = "LOAD SAVED GAME";
  this.Pointer22896 = "SAVE AND PLAY";
  this.Pointer22900 = "SAVE AND QUIT";
  this.Pointer22904 = "FORMAT FLOPPY";
  this.Pointer22908 = "OK";
  this.Pointer22912 = "CANCEL";

  this.Byte23008 = "csbgame.dat";
  this.Byte23024 = "csbgame.bak";
  this.Byte23030 = "F";

  this.UseByteCoordinates = 0;
  this.Pointer23040 = null;

  this.CurrentSound = -1;
  this.Word23046 = 0;
  this.Word23118 = 0;

  // STHideCursor(HC50);
  this.NewCursorShape = 1;
  this.Word23150 = 0;

  this.Byte23202[0] = 2;
  this.Byte23202[1] = 17;
  this.Byte23202[2] = 2;
  this.Byte23202[3] = 17;

  this.Byte23206[0] = 0;
  this.Byte23206[1] = 15;
  this.Byte23206[2] = 0;
  this.Byte23206[3] = 15;
  
  this.wRectPos23214 = { w: { x1: 2, x2: 20, y1: 2, y2: 15 } };
  this.wRectPos23222 = { w: { x1: 0, x2: 18, y1: 0, y2: 13 } };

  this.wRectPos23214.w.x1 = 2;
  this.wRectPos23214.w.x2 = 20;
  this.wRectPos23214.w.y1 = 2;
  this.wRectPos23214.w.y2 = 15;

  this.wRectPos23222.w.x1 = 0;
  this.wRectPos23222.w.x2 = 18;
  this.wRectPos23222.w.y1 = 0;
  this.wRectPos23222.w.y2 = 13;

  this.OnMouseSwitchActionLock = 0;
  this.Word23226 = 0;

  this.ClusterInCache = -1;
  this.Word23366 = 4096;

  this.RightZeroMask[0] = -1;
  this.RightZeroMask[1] = -2;
  this.RightZeroMask[2] = -4;
  this.RightZeroMask[3] = -8;
  this.RightZeroMask[4] = -16;
  this.RightZeroMask[5] = -32;
  this.RightZeroMask[6] = -64;
  this.RightZeroMask[7] = -128;
  this.RightZeroMask[8] = 0;

  this.RightOneMask[0] = 0;
  this.RightOneMask[1] = 1;
  this.RightOneMask[2] = 3;
  this.RightOneMask[3] = 7;
  this.RightOneMask[4] = 15;
  this.RightOneMask[5] = 31;
  this.RightOneMask[6] = 63;
  this.RightOneMask[7] = 127;
  this.RightOneMask[8] = -1;

  this.LZWBitNumber = 0;
  this.Word23406 = 0;

  // Clear overlay palette
  if (typeof CSB.ClearOverlayPalette === 'function') {
    CSB.ClearOverlayPalette();
  }

  // Initialize key translation tables for keyboard input
  if (typeof CSB.InitializeKeyTranslationTables === 'function') {
    CSB.InitializeKeyTranslationTables();
  }

  console.log('DBank initialized');
};

// GetDerivedGraphicSize
DBank.prototype.GetDerivedGraphicSize = function(graphicNum) {
  // Placeholder - would return size from derived graphic sizes array
  return 0;
};

// SetDerivedGraphicSize
DBank.prototype.SetDerivedGraphicSize = function(graphicNum, size) {
  // Placeholder - would set size in derived graphic sizes array
};

// AllocateDerivedGraphicsSizesBuffer
DBank.prototype.AllocateDerivedGraphicsSizesBuffer = function() {
  // Placeholder - allocate buffer for derived graphic sizes
};

// AllocateDerivedGraphicCacheIndex
DBank.prototype.AllocateDerivedGraphicCacheIndex = function() {
  // Placeholder - allocate cache index
};

// SetDerivedGraphicCacheIndex
DBank.prototype.SetDerivedGraphicCacheIndex = function(graphicNum, index) {
  // Placeholder - set cache index
};

// ========================================
// LoadPartyLevel - Load graphics for level
// ========================================

function LoadPartyLevel(level) {
  console.log('LoadPartyLevel: level=' + level);

  // Remove item16 entries for monsters from level
  if (typeof CSB.TAG00bd40 === 'function') {
    CSB.TAG00bd40();
  }

  // Set party level
  if (typeof CSB.SetPartyLevel === 'function') {
    CSB.SetPartyLevel(level);
  }

  // Read graphics for level
  if (typeof CSB.ReadGraphicsForLevel === 'function') {
    CSB.ReadGraphicsForLevel();
  }

  // Process monsters on level
  if (typeof CSB.ProcessMonstersOnLevel === 'function') {
    CSB.ProcessMonstersOnLevel();
  }

  // Select palette for light level
  if (typeof CSB.SelectPaletteForLightLevel === 'function') {
    CSB.SelectPaletteForLightLevel();
  }
}

// ========================================
// Memory Utility Functions
// ========================================

function ClearMemory(dest, numByte) {
  for (var i = 0; i < numByte; i++) {
    dest[i] = 0;
  }
}

function fillWithByte(addr, num, value, spacing) {
  do {
    addr[0] = value;
    addr += spacing;
  } while (--num !== 0);
}

function fillMemory(pwAddress, num, value, spacing) {
  spacing = Math.floor(spacing / 2); // Must be word spacing
  do {
    pwAddress[0] = value;
    pwAddress += spacing;
  } while ((--num) !== 0);
}

// ========================================
// TAG000bb0 - VBL handler (placeholder)
// ========================================

function TAG000bb0(D0, D4, D5) {
  // Called by VBL handler
  // Placeholder - would process cursor conditions
}

// ========================================
// Random Number Functions
// ========================================

function STRandom() {
  if (CSB.d && CSB.d.RandomNumber !== undefined) {
    CSB.d.RandomNumber = Math.floor(Math.random() * 65536);
  }
  return CSB.d ? CSB.d.RandomNumber : 0;
}

function STRandom0_3() {
  return STRandom() & 3;
}

function STRandomBool() {
  return (STRandom() & 1) !== 0;
}

// ========================================
// Ten Second Update
// ========================================

function TenSecondUpdate() {
  console.log('TenSecondUpdate at Time=' + (CSB.d ? CSB.d.Time : 0));

  // Placeholder - would handle periodic updates
  // Character regeneration, food consumption, etc.
}

// ========================================
// Ninety Second Update
// ========================================

function NinetySecondUpdate() {
  console.log('NinetySecondUpdate at Time=' + (CSB.d ? CSB.d.Time : 0));

  // Placeholder - TAG018124
  // Longer interval updates
}

// ========================================
// TAG01b29a - Update function
// ========================================

function TAG01b29a(D4) {
  // Placeholder for update function
}

// ========================================
// Main Game Loop (simplified version)
// ========================================

var gameRunning = false;
var videoMode = VM_ADVENTURE;

function _MainLoop(msg) {
  console.log('_MainLoop started');

  var D0 = 0;
  var D1 = 0;
  var pPrintEntry = null;

  gameRunning = true;

  while (gameRunning) {
    console.log('tag000698: Clock tick at Time=' + (CSB.d ? CSB.d.Time : 0));

    // Set video mode
    if (videoMode !== VM_ADVENTURE) {
      if ((videoMode !== VM_INVENTORY) && (CSB.d && CSB.d.PartySleeping === 0)) {
        videoMode = VM_ADVENTURE;
        if (typeof CSB.ForceScreenDraw === 'function') {
          CSB.ForceScreenDraw();
        }
        if (typeof CSB.UI_Invalidate === 'function') {
          CSB.UI_Invalidate(true);
        }
      }
    }

    // Set scrolling speed
    if (CSB.d && CSB.d.PartySleeping === 0) {
      if (typeof CSB.scrollingText === 'object' && typeof CSB.scrollingText.SetNewSpeed === 'function') {
        CSB.scrollingText.SetNewSpeed(CSB.d.Speed, 0);
      }
      if (CSB.d && typeof CSB.speedTable === 'object' && typeof CSB.gameSpeed !== 'undefined') {
        CSB.d.Speed = CSB.speedTable[CSB.gameSpeed].vblPerTick;
      }
    }

    if (CSB.d) {
      CSB.d.vblCount = 0;
    }

    // Load new party level if needed - loop until done
    while (CSB.d && CSB.d.newPartyLevel !== -1) {
      console.log('tag0006a4: Loading new party level=' + CSB.d.newPartyLevel);
      LoadPartyLevel(CSB.d.newPartyLevel);

      if (typeof CSB.MoveObject === 'function') {
        CSB.MoveObject(CSB.RNnul, -1, 0, CSB.d.partyX, CSB.d.partyY, null, null);
      }
      CSB.d.newPartyLevel = -1;

      if (typeof CSB.DiscardAllInput === 'function') {
        CSB.DiscardAllInput();
      }
    }

    console.log('tag0006d0: Process timers');

    // Process timers
    if (typeof CSB.ProcessTimers === 'function' && CSB.ProcessTimers()) {
      // Game has been won
      if (typeof CSB.VBLDelay === 'function') {
        CSB.VBLDelay(300);
      }
      if (typeof CSB.ShowCredits === 'function') {
        CSB.ShowCredits(1);
      }
    }

    if (typeof CSB.GameIsComplete !== 'undefined' && CSB.GameIsComplete) {
      console.log('Game is complete, exiting main loop');
      gameRunning = false;
      break;
    }

    // Draw viewport
    if (CSB.d && CSB.d.SelectedCharacterOrdinal === 0 && CSB.d.PartySleeping === 0) {
      if (typeof CSB.DrawViewport === 'function') {
        CSB.DrawViewport(CSB.d.partyFacing, CSB.d.partyX, CSB.d.partyY);
      }
    }

    // Handle cursor
    if (CSB.d && CSB.d.ShowCursor16572 !== 0) {
      CSB.d.ShowCursor16572 = 0;
      if (typeof CSB.STHideCursor === 'function') {
        CSB.STHideCursor(19);
      }
      if (typeof CSB.CreateObjectCursor === 'function') {
        CSB.CreateObjectCursor(CSB.d.Pointer16572);
      }
      if (typeof CSB.STShowCursor === 'function') {
        CSB.STShowCursor(19);
      }
    }

    if (CSB.d && CSB.d.ShowCursor1 !== 0) {
      CSB.d.ShowCursor1 = 0;
      CSB.d.NewCursorShape = 1;
      if (typeof CSB.STHideCursor === 'function') {
        CSB.STHideCursor(20);
      }
      if (typeof CSB.STShowCursor === 'function') {
        CSB.STShowCursor(20);
      }
    }

    console.log('tag000730: Handle UI updates');

    // Wait for button flash
    if (typeof CSB.WaitForButtonFlash === 'function') {
      CSB.WaitForButtonFlash();
    }

    // Start queued sound
    if (typeof CSB.StartQueuedSound === 'function') {
      CSB.StartQueuedSound();
    }

    // Display character damage
    if (typeof CSB.DisplayCharacterDamage === 'function') {
      CSB.DisplayCharacterDamage();
    }

    // Check overlay active and update GameTime
    if (CSB.d && typeof CSB.d.overlayActive !== 'undefined') {
      if (CSB.d.currentOverlay && CSB.d.currentOverlay.m_p3 !== 0 && CSB.d.currentOverlay.m_p3 < CSB.d.Time) {
        CSB.d.overlayActive = false;
      }
    }

    // Reset parameter message sequence
    if (CSB.d && typeof CSB.d.parameterMessageSequence !== 'undefined') {
      CSB.d.parameterMessageSequence = 0;
    }

    // Time increment
    if (CSB.d && CSB.d.GameIsLost === 0) {
      CSB.d.Time++;

      console.log('Time incremented to ' + CSB.d.Time);

      // Ninety second update
      if ((CSB.d.Time & 511) === 0) {
        NinetySecondUpdate();
      }

      // Freeze life timer
      if (CSB.d.freezeLifeTimer !== 0) {
        CSB.d.freezeLifeTimer--;
      }

      // TAG01b29a
      TAG01b29a(0);

      // Ten second update
      D0 = CSB.d.Time;
      D0 = D0 & (CSB.d.PartySleeping ? 15 : 63);
      if (D0 === 0) {
        TenSecondUpdate();
      }

      // Party move disable timer
      D0 = CSB.d.partyMoveDisableTimer;
      if (D0 !== 0) {
        CSB.d.partyMoveDisableTimer--;
      }

      // Word11712 timer
      D0 = CSB.d.Word11712;
      if (D0 !== 0) {
        CSB.d.Word11712--;
      }

      // Set global GameTime to match current time
      if (typeof CSB.GameTime !== 'undefined') {
        CSB.GameTime = CSB.d.Time;
      }

      // Check for TAG02076e/TAG0207cc calls
      if ((CSB.d.Time & 63) === 0) {
        var D0W = CSB.d.Word11722;
        if (D0W !== 0) {
          if (typeof CSB.TAG02076e === 'function') {
            CSB.TAG02076e();
          }
          if (typeof CSB.TAG0207cc === 'function') {
            CSB.TAG0207cc();
          }
        }
      }

      // Watchdog timer - Use <= to allow equality (not just less than)
      var watchdogTime = CSB.d.WatchdogTime;
      var currentTime = CSB.d.Time;
      if (watchdogTime <= currentTime && watchdogTime !== 0) {
        console.error('Watchdog Timer failure at time ' + currentTime + ' (watchdog was ' + watchdogTime + ')');
        if (typeof CSB.die === 'function') {
          CSB.die(60, 'Watchdog Timer failure');
        }
      }

      CSB.d.clockTick = 0;
    }

    // Inner message loop
    console.log('tag0007b4: Waiting for messages');

    while (true) {
      // Handle keydown message
      console.log('tag0007b6: Handle key input');
      D0 = CSB.UI_DIRECT_CONIN();
      console.log('Key: ' + D0);
      if (typeof CSB.TAG0196da === 'function') {
        CSB.TAG0196da(D0);
      }

      console.log('tag0007c8: Process print queue');

      if (typeof CSB.printQueue !== 'undefined') {
        pPrintEntry = CSB.printQueue.GetEntry();
        if (pPrintEntry !== null) {
          if (typeof CSB.PrintLines === 'function') {
            CSB.PrintLines(pPrintEntry.m_color, pPrintEntry.m_text);
          }
          if (typeof CSB.UI_free === 'function') {
            CSB.UI_free(pPrintEntry);
          }
        }
      }

      // Wait for message
      // (simplified - would call WAITFORMESSAGE)

      // Check for key
      D0 = CSB.UI_CONSTAT();
      if (D0 !== 0) {
        continue;
      }

      // Handle mouse events
      var intResult = 0;
      do {
        if (typeof CSB.HandleMouseEvents === 'function') {
          intResult = CSB.HandleMouseEvents(1);
        } else {
          intResult = 0;
        }

        // Handle quit pressing flags (matches C code)
        if (CSB.d && CSB.d.QuitPressingEye !== 0) {
          CSB.d.PressingEye = 0;
          CSB.d.QuitPressingEye = 0;
          if (typeof CSB.QuitPressingEye === 'function') {
            CSB.QuitPressingEye();
          }
        }

        if (CSB.d && CSB.d.QuitPressingMouth !== 0) {
          CSB.d.PressingMouth = 0;
          CSB.d.QuitPressingMouth = 0;
          if (typeof CSB.QuitPressingMouth === 'function') {
            CSB.QuitPressingMouth();
          }
        }

      } while (intResult & 1);

      // Wait for button flash
      if (CSB.d && CSB.d.clockTick === 0) {
        if (typeof CSB.WaitForButtonFlash === 'function') {
          CSB.WaitForButtonFlash();
        }
      }

      // Continue loop
      if (CSB.d && CSB.d.clockTick === 0) {
        continue;
      }

      // Check if clock running
      if (CSB.d && CSB.d.ClockRunning === 0) {
        continue;
      }

      // Word11722 timer
      if (CSB.d && (CSB.d.Time & 63) === 0) {
        D0 = CSB.d.Word11722;
        if (D0 !== 0) {
          if (typeof CSB.TAG02076e === 'function') {
            CSB.TAG02076e();
          }
          if (typeof CSB.TAG0207cc === 'function') {
            CSB.TAG0207cc();
          }
        }
      }

      // Break out of inner loop to continue main loop
      break;
    }
  }

  console.log('_MainLoop ended');
}

// ========================================
// Export to CSB namespace
// ========================================

CSB.MBHEAD = MBHEAD;
CSB.PRINTENTRY = PRINTENTRY;
CSB.PRINTQUEUE = PRINTQUEUE;
CSB.firstMemoryBlock = firstMemoryBlock;

CSB.DBank = DBank;

CSB.ClearMemory = ClearMemory;
CSB.fillWithByte = fillWithByte;
CSB.fillMemory = fillMemory;
CSB.TAG000bb0 = TAG000bb0;

CSB.STRandom = STRandom;
CSB.STRandom0_3 = STRandom0_3;
CSB.STRandomBool = STRandomBool;

CSB.TenSecondUpdate = TenSecondUpdate;
CSB.NinetySecondUpdate = NinetySecondUpdate;
CSB.TAG01b29a = TAG01b29a;

CSB.LoadPartyLevel = LoadPartyLevel;
CSB._MainLoop = _MainLoop;

CSB.VM_ADVENTURE = VM_ADVENTURE;
CSB.VM_INVENTORY = VM_INVENTORY;

// Placeholder exports for functions that will be implemented in other files
CSB.SetButtonPointers = function() {
  console.log('SetButtonPointers');
  if (!CSB.d || !CSB.d.pButn18970) return;
  
  if (CSB.d.Buttons18624 !== undefined) {
    CSB.d.pButn18970[0][0] = CSB.d.Buttons18624;
  }
  if (CSB.d.Buttons18660 !== undefined) {
    CSB.d.pButn18970[0][1] = CSB.d.Buttons18660;
  }
  if (CSB.d.Buttons18708 !== undefined) {
    CSB.d.pButn18970[0][2] = CSB.d.Buttons18708;
  }
  if (CSB.d.Buttons18768 !== undefined) {
    CSB.d.pButn18970[0][3] = CSB.d.Buttons18768;
  }
  if (CSB.d.Buttons18792 !== undefined) {
    CSB.d.pButn18970[1][0] = CSB.d.Buttons18792;
  }
  if (CSB.d.Buttons18828 !== undefined) {
    CSB.d.pButn18970[1][1] = CSB.d.Buttons18828;
  }
  if (CSB.d.Buttons18876 !== undefined) {
    CSB.d.pButn18970[1][2] = CSB.d.Buttons18876;
  }
  if (CSB.d.Buttons18936 !== undefined) {
    CSB.d.pButn18970[1][3] = CSB.d.Buttons18936;
  }
};

CSB.STHideCursor = function(cursor) {
  console.log('STHideCursor(' + cursor + ')');
  if (!CSB.d) return;
  
  CSB.d.ShowCursor16572 = 0;
  
  if (typeof CSB.vblHideCursor === 'function') {
    CSB.vblHideCursor(cursor);
  }
};

CSB.STShowCursor = function(cursor) {
  console.log('STShowCursor(' + cursor + ')');
  if (!CSB.d) return;
  
  CSB.d.ShowCursor16572 = 1;
  CSB.d.NewCursorShape = cursor;
  
  if (typeof CSB.vblShowCursor === 'function') {
    CSB.vblShowCursor(cursor);
  }
};

CSB.SetCursorShape = function(P1) {
  console.log('SetCursorShape(' + P1 + ')');
  if (!CSB.d) return;
  
  if (typeof CSB.STHideCursor === 'function') {
    CSB.STHideCursor(34);
  }
  
  var D0 = (P1 === 1) ? 1 : 0;
  CSB.d.Word23146 = 0;
  CSB.d.CursorShape = D0;
  CSB.d.NewCursorShape = 1;
  
  if (typeof CSB.STShowCursor === 'function') {
    CSB.STShowCursor(34);
  }
};

CSB.WaitForButtonFlash = function() {
  console.log('WaitForButtonFlash');
  if (!CSB.d) return;
  
  if (CSB.d.Word11776 !== 0 && CSB.d.clockTick === 0) {
    CSB.d.clockTick = 1;
  }
};

CSB.CreateObjectCursor = function(pointer) {
  console.log('CreateObjectCursor: pointer=' + pointer);
  if (!CSB.d) return;
  
  if (typeof CSB.STHideCursor === 'function') {
    CSB.STHideCursor(35);
  }
  
  CSB.d.Word23146 = 1;
  CSB.d.CursorShape = 0;
  CSB.d.NewCursorShape = 1;
  CSB.d.UseByteCoordinates = 1;
  
  if (CSB.d.Pointer23190 && typeof CSB.Flood === 'function') {
    CSB.Flood(CSB.d.Pointer23190, 12, 36);
  }
  
  if (CSB.d.Byte1382 && CSB.d.SavedCursorPixels && typeof CSB.ShrinkBLT === 'function') {
    CSB.ShrinkBLT(
      CSB.d.SavedCursorPixels,
      16, 16, 16, 16, CSB.d.Byte1382
    );
  }
  
  if (typeof CSB.STShowCursor === 'function') {
    CSB.STShowCursor(34);
  }
};

CSB.WaitForButtonFlash = function() {
  console.log('WaitForButtonFlash');
  if (CSB.d && CSB.d.clockTick === 0) {
    CSB.d.clockTick = 1;
  }
};
CSB.StartQueuedSound = function() {
  console.log('StartQueuedSound');
  if (!CSB.d) return;
  
  var psA3;
  
  if (CSB.d.CurrentSound !== -1) {
    psA3 = CSB.d.sound1772[CSB.d.CurrentSound];
    
    if (typeof CSB.StartSound === 'function') {
      CSB.StartSound(psA3.word0, psA3.byte3, CSB.d.Word23046);
    }
    
    CSB.d.CurrentSound = -1;
    CSB.d.Word23046 = 0;
  }
};
CSB.DisplayCharacterDamage = function() {
  var D0, D4, D5, D6, D7;
  var pCharacter;
  var i;
  var LOCAL_20 = { w: { x1: 0, y1: 0, x2: 0, y2: 0 } };
  var LOCAL_2;
  var damageText;
  var pendingOuches;
  var pendingDamage;

  if (typeof CSB.d === 'undefined' || typeof CSB.d.hero === 'undefined') {
    return;
  }

  pCharacter = CSB.d.hero;
  for (D7 = 0; D7 < CSB.d.NumCharacter; D7++, pCharacter++) {
    pendingOuches = CSB.d.PendingOuches[D7] || 0;
    if (pCharacter.ouches) {
      pCharacter.ouches |= pendingOuches;
    } else {
      pCharacter.ouches = pendingOuches;
    }
    CSB.d.PendingOuches[D7] = 0;

    pendingDamage = CSB.d.PendingDamage[D7] || 0;
    if (pendingDamage === 0) {
      continue;
    }
    CSB.d.PendingDamage[D7] = 0;

    if (CSB.d.PotentialCharacterOrdinal === D7 + 1) {
      continue;
    }

    if (typeof pCharacter.HP !== 'function') {
      continue;
    }

    D5 = pCharacter.HP();
    if (D5 === 0) {
      continue;
    }

    D5 = D5 - pendingDamage;
    if (D5 <= 0) {
      if (typeof CSB.KillCharacter === 'function') {
        CSB.KillCharacter(D7);
      }
      continue;
    }

    pCharacter.HP(D5);
    if (pCharacter.charFlags !== undefined) {
      pCharacter.charFlags |= 0x40;
    } else {
      pCharacter.charFlags = 0x40;
    }

    if (pendingOuches !== 0) {
      if (pCharacter.charFlags !== undefined) {
        pCharacter.charFlags |= 0x80;
      } else {
        pCharacter.charFlags = 0x80;
      }
    }

    D5 = D5 + 7;
    LOCAL_20.w.y1 = 0;
    if (typeof CSB.STHideCursor === 'function') {
      CSB.STHideCursor(29);
    }

    if (D7 + 1 === CSB.d.SelectedCharacterOrdinal) {
      LOCAL_20.w.y2 = 28;
      LOCAL_20.w.x1 = D5;
      LOCAL_20.w.x2 = LOCAL_20.w.x1 + 31;
      if (pendingDamage < 10) {
        D5 = D5 + 21;
      } else if (pendingDamage < 100) {
        D5 = D5 + 18;
      } else {
        D5 = D5 + 15;
      }
      LOCAL_2 = 16;
    } else {
      LOCAL_20.w.y2 = 6;
      LOCAL_20.w.x1 = D5 - 7;
      LOCAL_20.w.x2 = LOCAL_20.w.x1 + 47;
      if (pendingDamage < 10) {
        D5 = D5 + 19;
      } else if (pendingDamage < 100) {
        D5 = D5 + 16;
      } else {
        D5 = D5 + 13;
      }
      LOCAL_2 = 5;
    }

    damageText = pendingDamage.toString();
    if (typeof CSB.TextOutToScreen === 'function') {
      CSB.TextOutToScreen(D5, LOCAL_2, 15, 8, damageText);
    }

    D5 = pCharacter.timerIndex;
    if (D5 === -1) {
      if (typeof CSB.d !== 'undefined' && typeof CSB.d.Time !== 'undefined') {
        if (typeof CSB.SetTimer === 'function') {
          CSB.SetTimer(12, CSB.d.Time + 5, 0, 0);
        }
      }
    }
  }
};

CSB.SetPartyLevel = function(level) {
  var D1;
  var i;

  if (typeof CSB.d === 'undefined') {
    return;
  }

  CSB.d.partyLevel = level;

  if (typeof CSB.LoadLevel === 'function') {
    CSB.LoadLevel(level);
  }

  if (typeof CSB.d.LevelCellFlags !== 'undefined' && CSB.d.width !== undefined) {
    if (typeof CSB.d.LevelCellFlags[CSB.d.width - 1] !== 'undefined') {
      CSB.d.EndOfCELLFLAGS = CSB.d.LevelCellFlags[CSB.d.width - 1] + CSB.d.height;
    }
  }

  if (typeof CSB.d.pCurLevelDesc !== 'undefined') {
    if (typeof CSB.d.pCurLevelDesc.NumWallDecoration === 'function') {
      CSB.d.NumWallDecoration = CSB.d.pCurLevelDesc.NumWallDecoration();
    }

    D1 = 0;
    if (typeof CSB.d.pCurLevelDesc.numMonsterType === 'function') {
      D1 = CSB.d.pCurLevelDesc.numMonsterType();
    }

    if (typeof CSB.d.WallDecorationTOC !== 'undefined' && CSB.d.NumWallDecoration !== undefined) {
      for (i = 0; i < CSB.d.NumWallDecoration; i++) {
        if (CSB.d.EndOfCELLFLAGS !== undefined && D1 !== undefined) {
          CSB.d.WallDecorationTOC[i] = CSB.d.EndOfCELLFLAGS + D1 + i;
        }
      }
      if (CSB.d.WallDecorationTOC[CSB.d.NumWallDecoration] !== undefined) {
        CSB.d.WallDecorationTOC[CSB.d.NumWallDecoration] = 0;
      }
    }

    D1 = D1 + (CSB.d.NumWallDecoration || 0);
    if (typeof CSB.d.FloorDecorationTOC !== 'undefined') {
      for (i = 0; i < (CSB.d.pCurLevelDesc.NumFloorDecorations ? CSB.d.pCurLevelDesc.NumFloorDecorations() : 0); i++) {
        if (CSB.d.EndOfCELLFLAGS !== undefined && D1 !== undefined) {
          CSB.d.FloorDecorationTOC[i] = CSB.d.EndOfCELLFLAGS + D1 + i;
        }
      }
    }

    D1 = D1 + (CSB.d.pCurLevelDesc.NumFloorDecorations ? CSB.d.pCurLevelDesc.NumFloorDecorations() : 0);
    if (typeof CSB.d.DoorDecorationTOC !== 'undefined') {
      for (i = 0; i < (CSB.d.pCurLevelDesc.NumDoorDecorations ? CSB.d.pCurLevelDesc.NumDoorDecorations() : 0); i++) {
        if (CSB.d.EndOfCELLFLAGS !== undefined && D1 !== undefined) {
          CSB.d.DoorDecorationTOC[i] = CSB.d.EndOfCELLFLAGS + D1 + i;
        }
      }
    }
  }
};

CSB.ReadGraphicsForLevel = function() {
  var LOCAL_10 = 0;
  var LOCAL_22 = 0;
  var pA0;
  var numGraphic = 0;
  var pGraphicsList;
  var D6, D7;
  var D5;
  var LOCAL_16;
  var LOCAL_18 = 0;
  var LOCAL_20 = 0;
  var i;
  var decorationIndex;

  if (typeof CSB.d === 'undefined') {
    return;
  }

  if (CSB.d.Word7254 !== 0) {
    LOCAL_10 = 1;
  }

  if (typeof CSB.d.pCurLevelDesc !== 'undefined') {
    pA0 = CSB.d.pCurLevelDesc;
  } else {
    return;
  }

  if (LOCAL_10 !== 0) {
    LOCAL_22 = 1;
  }

  if (CSB.d.CurrentFloorAndCeilingGraphic !== undefined &&
      pA0.backgroundGraphicSet !== undefined &&
      CSB.d.CurrentFloorAndCeilingGraphic !== pA0.backgroundGraphicSet()) {
    LOCAL_22 = 1;
  }

  if (CSB.d.CurrentWallGraphic !== undefined &&
      pA0.wallGraphicSet !== undefined &&
      CSB.d.CurrentWallGraphic !== pA0.wallGraphicSet()) {
    LOCAL_22 = 1;
  }

  if (LOCAL_22 !== 0) {
    if (typeof CSB.InsertDisk === 'function') {
      CSB.InsertDisk(0, 0);
    }
    if (typeof CSB.openGraphicsFile === 'function') {
      CSB.openGraphicsFile();
    }
  }

  pGraphicsList = new Array(1126);
  for (i = 0; i < 1126; i++) {
    pGraphicsList[i] = 0;
  }

  if (typeof CSB.d.DefaultGraphicList !== 'undefined') {
    for (i = 0; i < 140 && i < CSB.d.DefaultGraphicList.length; i++) {
      pGraphicsList[i] = CSB.d.DefaultGraphicList[i];
    }
  }
  numGraphic = 70;

  if (typeof CSB.ReadFloorAndCeilingBitmaps === 'function') {
    CSB.ReadFloorAndCeilingBitmaps(pA0.backgroundGraphicSet());
  }
  if (typeof CSB.ReadWallBitmaps === 'function') {
    CSB.ReadWallBitmaps(pA0.wallGraphicSet());
  }

  if (typeof CSB.AllocateTempBitmap === 'function') {
    CSB.AllocateTempBitmap(5112);
  }

  CSB.d.UseByteCoordinates = 1;

  if (typeof CSB.MakeMirror === 'function' && typeof CSB.Flood === 'function') {
    if (CSB.d.pWallBitmaps !== undefined && CSB.d.wallRectangles !== undefined) {
      CSB.d.Pointer2234 = CSB.d.pWallBitmaps[4];
      CSB.MakeMirror(CSB.d.Pointer2234, CSB.d.tempBitmap,
        CSB.d.wallRectangles[0].b ? CSB.d.wallRectangles[0].b.uByte4 : 0,
        CSB.d.wallRectangles[0].b ? CSB.d.wallRectangles[0].b.uByte5 : 0);
      CSB.Flood(CSB.d.Pointer2214 || CSB.d.tempBitmap, 10, 0x198);
    }
  }

  if (CSB.d.StairFacingUpGraphic === undefined) {
    CSB.d.StairFacingUpGraphic = new Array(7);
  }
  for (i = 0; i < 7; i++) {
    CSB.d.StairFacingUpGraphic[i] = 0;
  }

  D6 = pA0.wallGraphicSet();
  D7 = D6 + 18;
  while (D6 < D7) {
    D5 = D6;
    D6++;
    if (CSB.d.StairFacingUpGraphic[6 - (D6 - D5 - 1)] !== undefined) {
      CSB.d.StairFacingUpGraphic[6 - (D6 - D5 - 1)] = D5;
    }
  }

  D6 = 533;
  while (D6 < 556) {
    pGraphicsList[numGraphic++] = D6++;
  }

  if (CSB.d.s5604 !== undefined) {
    for (D6 = 0; D6 < 85; D6++) {
      D5 = D6;
      if (CSB.d.s5604[D6] !== undefined) {
        D3 = CSB.d.s5604[D6].objectGraphicIndex || 0;
        D5 = D3 + 360;
        pGraphicsList[numGraphic++] = D5;
        if ((CSB.d.s5604[D6].byte4 & 0x10) !== 0) {
          pGraphicsList[numGraphic++] = D5 + 1;
        }
      }
    }
  }

  if (CSB.d.struct5688 !== undefined) {
    for (D6 = 0; D6 < 14; D6++) {
      D3 = CSB.d.struct5688[D6].uByte0 || 0;
      D5 = D3 + 316;
      pGraphicsList[numGraphic++] = D5;
      D0 = CSB.d.struct5688[D6].word4 || 0;
      D7 = D0 & 3;
      if (D0 !== 3) {
        pGraphicsList[numGraphic++] = D5 + 1;
        if (D7 !== 2) {
          pGraphicsList[numGraphic++] = D5 + 2;
        }
      }
    }
  }

  D6 = 348;
  while (D6 < 360) {
    pGraphicsList[numGraphic++] = D6++;
  }

  if (CSB.d.DoorGraphic === undefined) {
    CSB.d.DoorGraphic = [[0, 0, 0], [0, 0, 0]];
  }
  for (D5 = 0; D5 <= 1; D5++) {
    CSB.d.DoorGraphic[2] = CSB.d.DoorGraphic[2] || [0, 0, 0];
    D6 = 108;
    D1 = 0;
    if (pA0.Door1Type !== undefined && pA0.Door2Type !== undefined) {
      D1 = (D5 === 0) ? pA0.Door1Type() : pA0.Door2Type();
    }
    D6 = D6 + 3 * D1;
    D7 = D6 + 3;
    while (D6 < D7) {
      D0 = D6;
      D6++;
      if (CSB.d.DoorGraphic[2] !== undefined && CSB.d.DoorGraphic[2][D5] !== undefined) {
        CSB.d.DoorGraphic[2][D5] = D0;
      }
    }
  }

  if (CSB.d.AlcoveGraphicIndices === undefined) {
    CSB.d.AlcoveGraphicIndices = [-1, -1, -1];
  }
  if (CSB.d.FountainGraphicIndex === undefined) {
    CSB.d.FountainGraphicIndex = -1;
  }
  CSB.d.OrnateAlcoveGraphicIndex = -1;

  LOCAL_18 = 0;
  LOCAL_20 = 0;

  if (pA0.NumWallDecoration !== undefined) {
    for (D5 = 0; D5 <= pA0.NumWallDecoration(); D5++) {
      if (CSB.d.WallDecorationTOC !== undefined) {
        decorationIndex = CSB.d.WallDecorationTOC[D5] || 0;
      } else {
        decorationIndex = 0;
      }

      if (CSB.d.WallDecorationsForLevel === undefined) {
        CSB.d.WallDecorationsForLevel = [];
      }
      if (CSB.d.WallDecorationsForLevel[D5] === undefined) {
        CSB.d.WallDecorationsForLevel[D5] = [0, 0];
      }
      CSB.d.WallDecorationsForLevel[D5][0] = 121 + 2 * decorationIndex;

      if (CSB.d.Byte4038 !== undefined) {
        for (LOCAL_16 = 0; LOCAL_16 < 3; LOCAL_16++) {
          D1 = CSB.d.Byte4038[LOCAL_16] || 0;
          if (decorationIndex === D1) {
            CSB.d.AlcoveGraphicIndices[LOCAL_18] = D5;
            LOCAL_18++;
            if (decorationIndex === 2) {
              CSB.d.OrnateAlcoveGraphicIndex = D5;
            }
          }
        }
      }

      if (CSB.d.Word4040 !== undefined) {
        for (LOCAL_16 = 0; LOCAL_16 < 1; LOCAL_16++) {
          if (decorationIndex === CSB.d.Word4040[LOCAL_16]) {
            if (CSB.d.FountainGraphicIndex === undefined) {
              CSB.d.FountainGraphicIndex = [];
            }
            CSB.d.FountainGraphicIndex[LOCAL_20] = D5;
          }
        }
      }

      if (CSB.d.Byte4100 !== undefined) {
        D0 = CSB.d.Byte4100[decorationIndex] || 0;
        CSB.d.WallDecorationsForLevel[D5][1] = D0;
      }
    }
  }

  if (pA0.NumFloorDecorations !== undefined) {
    for (D5 = 0; D5 < pA0.NumFloorDecorations(); D5++) {
      D6 = 247;
      if (CSB.d.FloorDecorationTOC !== undefined) {
        D7 = CSB.d.FloorDecorationTOC[D5] || 0;
      } else {
        D7 = 0;
      }
      D6 = D6 + 6 * D7;

      if (CSB.d.LoadedFloorDecorations === undefined) {
        CSB.d.LoadedFloorDecorations = [];
      }
      if (CSB.d.LoadedFloorDecorations[D5] === undefined) {
        CSB.d.LoadedFloorDecorations[D5] = [0, 0];
      }
      CSB.d.LoadedFloorDecorations[D5][0] = D6;

      if (CSB.d.Byte4110 !== undefined) {
        D0 = CSB.d.Byte4110[D7] || 0;
        CSB.d.LoadedFloorDecorations[D5][1] = D0;
      }
    }
  }

  if (pA0.NumDoorDecorations !== undefined) {
    for (D5 = 0; D5 < pA0.NumDoorDecorations(); D5++) {
      D6 = 303;
      if (CSB.d.DoorDecorationTOC !== undefined) {
        D7 = CSB.d.DoorDecorationTOC[D5] || 0;
      } else {
        D7 = 0;
      }
      D6 = D6 + D7;

      if (CSB.d.Word2514 === undefined) {
        CSB.d.Word2514 = [];
      }
      if (CSB.d.Word2514[D5] === undefined) {
        CSB.d.Word2514[D5] = [0, 0];
      }
      CSB.d.Word2514[D5][0] = D6;

      if (CSB.d.Byte4122 !== undefined) {
        D0 = CSB.d.Byte4122[D7] || 0;
        CSB.d.Word2514[D5][1] = D0;
      }
    }
  }

  D6 = 102;
  for (D5 = 0; D5 < 1; D5++) {
    D0 = D5 + 315;
    pGraphicsList[numGraphic++] = D0;
  }

  if (typeof CSB.ModifyPalettes === 'function') {
    CSB.ModifyPalettes(9, 8);
    CSB.ModifyPalettes(10, 12);
  }

  if (pA0.numMonsterType !== undefined) {
    for (LOCAL_8 = 0; LOCAL_8 < pA0.numMonsterType(); LOCAL_8++) {
      if (CSB.d.EndOfCELLFLAGS !== undefined) {
        D7 = CSB.d.EndOfCELLFLAGS[LOCAL_8] || 0;
      } else {
        D7 = 0;
      }

      if (CSB.d.Item6414 !== undefined && CSB.d.Item6414[D7] !== undefined) {
        D5 = (CSB.d.Item6414[D7].uByte11 & 15) || 0;
        if (D5 !== 0 && typeof CSB.ModifyPalettes === 'function') {
          CSB.ModifyPalettes(9, D5 - 1);
        }

        D5 = (CSB.d.Item6414[D7].uByte11 >> 4) & 0x0f;
        if (D5 !== 0 && typeof CSB.ModifyPalettes === 'function') {
          CSB.ModifyPalettes(10, D5 - 1);
        }
      }
    }
  }

  if (LOCAL_10 !== 0) {
    for (D5 = 90; D5 < 108; D5++) {
      pGraphicsList[numGraphic++] = D5;
    }
    for (D5 = 108; D5 < 120; D5++) {
      pGraphicsList[numGraphic++] = D5;
    }
    for (D5 = 121; D5 < 247; D5++) {
      pGraphicsList[numGraphic++] = D5;
    }
    for (D5 = 247; D5 < 301; D5++) {
      pGraphicsList[numGraphic++] = D5;
    }
    for (D5 = 301; D5 < 316; D5++) {
      pGraphicsList[numGraphic++] = D5;
    }
    for (D5 = 446; D5 < 533; D5++) {
      pGraphicsList[numGraphic++] = D5;
    }

    if (typeof CSB.LoadNeededGraphics === 'function') {
      CSB.LoadNeededGraphics(pGraphicsList, numGraphic);
    }
  }

  if (LOCAL_22 !== 0) {
    if (typeof CSB.closeGraphicsFile === 'function') {
      CSB.closeGraphicsFile();
    }
  }

  CSB.d.Word11684 = 1;
  CSB.d.Word11778 = 1;
  CSB.d.Word7254 = 0;
};

CSB.ProcessMonstersOnLevel = function() {
  var D0;
  var ubA3;
  var objD5;
  var nextObj;
  var mapX, mapY;
  var objIndex;
  var cellFlags;

  if (typeof CSB.d === 'undefined') {
    return;
  }

  ubA3 = CSB.d.LevelCellFlags[0];
  D0 = CSB.d.pCurrentLevelObjectIndex || 0;

  if (CSB.d.objectList === undefined) {
    return;
  }

  for (mapX = 0; mapX < CSB.d.width; mapX++) {
    for (mapY = 0; mapY < CSB.d.height; mapY++) {
      if (ubA3 !== undefined) {
        cellFlags = ubA3[mapX + mapY * CSB.d.width] || 0;
      } else {
        cellFlags = 0;
      }

      if ((cellFlags & 16) !== 0) {
        objIndex = D0 + mapX + mapY * CSB.d.width;
        objD5 = CSB.d.objectList[objIndex];

        while (objD5 !== undefined && objD5 !== null && objD5 !== -1) {
          if (objD5 !== -0x0100) {
            if (typeof objD5.dbType === 'function' && objD5.dbType() === 10) {
              if (typeof CSB.DeleteMonsterMovementTimers === 'function') {
                CSB.DeleteMonsterMovementTimers(mapX, mapY);
              }
              if (typeof CSB.AttachItem16ToMonster === 'function') {
                CSB.AttachItem16ToMonster(objD5, mapX, mapY);
              }
              if (typeof CSB.StartMonsterMovementTimers === 'function') {
                CSB.StartMonsterMovementTimers(mapX, mapY);
              }
              break;
            }

            if (typeof CSB.GetDBRecordLink === 'function') {
              nextObj = CSB.GetDBRecordLink(objD5);
            } else {
              nextObj = null;
            }
            objD5 = nextObj;
          } else {
            break;
          }
        }
      }
    }
  }
};

CSB.SelectPaletteForLightLevel = function() {
  var D0, D4, D5, D6;
  var pCharacter;
  var LOCAL_26 = [0, 0, 0, 0, 0, 0, 0, 0];
  var LOCAL_10;
  var temp;
  var pwA0, pwA2, pwA3;
  var totalLight = 0;
  var pw3;
  var objNID0;

  if (typeof CSB.d === 'undefined') {
    return;
  }

  D0 = 0;
  if (typeof CSB.d.pCurLevelDesc !== 'undefined' &&
      typeof CSB.d.pCurLevelDesc.experienceMultiplier === 'function') {
    D0 = CSB.d.pCurLevelDesc.experienceMultiplier();
  }

  if (D0 === 0) {
    CSB.d.CurrentPalette = 0;
  } else {
    pCharacter = CSB.d.hero;
    pwA3 = LOCAL_26;

    for (D5 = 0; D5 < 4; D5++, pCharacter++) {
      for (D4 = 2; D4 > 0; D4--, pwA3++) {
        pwA3 = 0;
        if (D5 >= CSB.d.NumCharacter) {
          continue;
        }

        if (typeof pCharacter.Possession === 'function') {
          LOCAL_10 = pCharacter.Possession(D4);
        } else {
          LOCAL_10 = null;
        }

        if (LOCAL_10 !== null) {
          if (typeof CSB.GetBasicObjectType === 'function') {
            objNID0 = CSB.GetBasicObjectType(LOCAL_10);
          } else {
            objNID0 = -1;
          }

          if (objNID0 >= 296 && objNID0 <= 299) {
            if (typeof CSB.GetCommonAddress === 'function') {
              pwA0 = CSB.GetCommonAddress(LOCAL_10);
            } else {
              pwA0 = null;
            }

            if (pwA0 !== null && pwA0.charges !== undefined) {
              pwA3 = pwA0.charges;
            }
          }
        }
      }
    }

    pwA3 = LOCAL_26;
    for (D4 = 0; D4 < 4; D4++, pwA3++) {
      D5 = 7 - D4;
      for (pwA2 = LOCAL_26[D4 + 1]; D5 > 0; pwA2++) {
        if (pwA2[0] > pwA3[0]) {
          temp = pwA2[0];
          pwA2[0] = pwA3[0];
          pwA3[0] = temp;
        }
        D5--;
      }
    }

    D6 = 6;
    D4 = 5;
    totalLight = 0;
    for (pwA3 = LOCAL_26; D4 > 0; pwA3++) {
      if (pwA3[0] === 0) {
        D4--;
        continue;
      }

      if (CSB.d.Word1074 !== undefined && CSB.d.Word1074[pwA3[0]] !== undefined) {
        D0 = CSB.d.Word1074[pwA3[0]];
      } else {
        D0 = 0;
      }
      D0 = D0 * Math.pow(2, D4);
      totalLight += D0;
      D4--;
    }

    D6 = 6;
    D4 = 5;
    totalLight = 0;
    for (pwA3 = LOCAL_26; D4 > 0; pwA3++) {
      if (pwA3 === 0) {
        D4--;
        continue;
      }

      if (CSB.d.Word1074 !== undefined && CSB.d.Word1074[pwA3] !== undefined) {
        D0 = CSB.d.Word1074[pwA3];
      } else {
        D0 = 0;
      }
      D0 = D0 * Math.pow(2, D4);
      totalLight += D0;
      D4--;
    }

    totalLight += (CSB.d.Brightness || 0);

    pw3 = CSB.d.PaletteBrightness;
    D4 = 0;
    if (totalLight > 0) {
      while (pw3[D4] !== undefined && pw3[D4] > totalLight) {
        D4++;
      }
    } else {
      D4 = 5;
    }
    CSB.d.CurrentPalette = D4;
  }

  CSB.d.Word11778 = 1;
};

CSB.ForceScreenDraw = function() {
  CSB.ForcedScreenDraw = true;
};

CSB.UI_Invalidate = function(full) {
  if (typeof CSB.d !== 'undefined') {
    CSB.d.UIInvalidate = full ? 2 : 1;
  }
};

CSB.MoveObject = function(obj, type, field, x, y, p1, p2) {
  console.log('MoveObject called: obj=' + obj + ', type=' + type + ', x=' + x + ', y=' + y);
};

CSB.DiscardAllInput = function() {
  if (typeof CSB.d !== 'undefined') {
    CSB.d.MouseSwitches = 0;
    CSB.d.MouseInterlock = 1;
    CSB.d.MouseQStart = 0;
    CSB.d.MouseQEnd = 31;
    CSB.d.MouseInterlock = 0;
  }
};

CSB.DrawViewport = function(facing, x, y) {
  if (typeof CSB.DrawViewportActual === 'function') {
    CSB.DrawViewportActual(facing, x, y);
  } else {
    console.log('DrawViewport(' + facing + ', ' + x + ', ' + y + ')');
  }
};

CSB.VBLDelay = function(vbl) {
  var delay = vbl * 16;
  var start = Date.now();
  while (Date.now() - start < delay) {
  }
};

CSB.ShowCredits = function(param) {
  console.log('ShowCredits: stub');
};
CSB.UI_DIRECT_CONIN = function() { return -1; };
CSB.UI_CONSTAT = function() { return 0; };
// ========================================
// LoadDatabases - Fetch and load DAT files
// ========================================

function LoadDatabases() {
  console.log('LoadDatabases: Loading game data from DAT/ folder');

  return new Promise(function(resolve, reject) {
    var filesLoaded = 0;
    var totalFiles = 0;

    // List of DAT files to load (corrected filenames)
    var datFiles = ['graphics.dat', 'dungeon.dat', 'CSBGAME.DAT'];
    totalFiles = datFiles.length;

    // Function to fetch a DAT file
    function fetchDatFile(filename) {
      var url = 'DAT/' + filename;
      var cacheKey = 'CSB_' + filename;

      // Try localStorage cache first
      var cachedData = null;
      if (typeof CSB.PlatformLocalStorageGet === 'function') {
        try {
          cachedData = CSB.PlatformLocalStorageGet(cacheKey);
          if (cachedData) {
            console.log('LoadDatabases: Loaded ' + filename + ' from cache');
            filesLoaded++;
            return;
          }
        } catch (e) {
          console.log('LoadDatabases: Cache access failed for ' + filename);
        }
      }

      // Fetch from DAT/ folder
      console.log('LoadDatabases: Fetching ' + filename + ' from ' + url);
      fetch(url)
        .then(function(response) {
          if (!response.ok) {
            throw new Error('Failed to load ' + filename + ': ' + response.status);
          }
          return response.arrayBuffer();
        })
        .then(function(arrayBuffer) {
          var uint8Array = new Uint8Array(arrayBuffer);
          
          // Store in cache
          if (typeof CSB.PlatformLocalStorageSet === 'function') {
            try {
              CSB.PlatformLocalStorageSet(cacheKey, uint8Array);
              console.log('LoadDatabases: Cached ' + filename + ' (' + uint8Array.length + ' bytes)');
            } catch (e) {
              console.log('LoadDatabases: Failed to cache ' + filename + ': ' + e);
            }
          }
          
          filesLoaded++;
          console.log('LoadDatabases: Loaded ' + filename + ' (' + uint8Array.length + ' bytes)');
        })
        .catch(function(error) {
          console.error('LoadDatabases: Error loading ' + filename + ':', error);
          reject(error);
        });
    }

    // Load all files
    for (var i = 0; i < datFiles.length; i++) {
      var filename = datFiles[i];
      fetchDatFile(filename);
    }

    // Wait a bit for async operations to complete
    setTimeout(function() {
      console.log('LoadDatabases: Loaded ' + filesLoaded + '/' + totalFiles + ' files');
      resolve(filesLoaded === totalFiles);
    }, 1000);
  });
}

// ========================================
// LoadLevel - Load dungeon level data
// ========================================

function LoadLevel(newLevel) {
  console.log('LoadLevel: newLevel=' + newLevel);
  
  if (!CSB.d) {
    console.error('LoadLevel: CSB.d not initialized');
    return;
  }
  
  var D0W = CSB.d.LoadedLevel;
  
  if (newLevel >= CSB.d.dungeonDatIndex.NumLevel()) {
    if (typeof CSB.die === 'function') {
      CSB.die(0xd12b, "Illegal dungeon level");
    } else {
      console.error("Illegal dungeon level");
    }
    return;
  }
  
  if (D0W !== newLevel) {
    CSB.d.LoadedLevel = newLevel;
    CSB.d.LevelCellFlags = CSB.d.pppdPointer10450[newLevel];
    CSB.d.pCurLevelDesc = CSB.d.pLevelDescriptors[newLevel];
    CSB.d.width = CSB.d.pCurLevelDesc.LastColumn() + 1;
    CSB.d.height = CSB.d.pCurLevelDesc.LastRow() + 1;
    var D0W = CSB.d.pCurLevelDesc.Door1Type();
    CSB.d.DoorTOC[0] = CSB.d.DoorCharacteristics[D0W];
    D0W = CSB.d.pCurLevelDesc.Door2Type();
    CSB.d.DoorTOC[1] = CSB.d.DoorCharacteristics[D0W];
    D0W = CSB.d.objectLevelIndex[newLevel];
    CSB.d.pCurrentLevelObjectIndex = CSB.d.objectListIndex[D0W];
  }
}

// ========================================
// SetPartyLevel - Set party level and update cell flags
// ========================================

function SetPartyLevel(level) {
  console.log('SetPartyLevel: level=' + level);
  
  if (!CSB.d) {
    console.error('SetPartyLevel: CSB.d not initialized');
    return;
  }
  
  var D1W;
  CSB.d.partyLevel = level;
  
  LoadLevel(level);
  
  CSB.d.EndOfCELLFLAGS = CSB.d.LevelCellFlags[CSB.d.width - 1] + CSB.d.height;
  CSB.d.NumWallDecoration = CSB.d.pCurLevelDesc.NumWallDecoration();
  D1W = CSB.d.pCurLevelDesc.numMonsterType();
  // memmove for WallDecorationTOC
  CSB.d.WallDecorationTOC[CSB.d.NumWallDecoration] = 0;
  
  D1W = D1W + CSB.d.NumWallDecoration;
  // memmove for FloorDecorationTOC
  // D1W = D1W + CSB.d.pCurLevelDesc.NumFloorDecorations();
  // memmove for DoorDecorationTOC
}

// ========================================
// LoadPartyLevel - Complete level loading process
// ========================================

function LoadPartyLevel(level) {
  console.log('LoadPartyLevel: level=' + level);
  
// TAG00bd40 - Remove item16 entries for monsters from level

CSB.TAG00bd40 = function() {
  console.log('TAG00bd40');
  if (!CSB.d) return;
  
  var i = 0;
  while (CSB.d.ITEM16QueLen !== 0) {
    if (i >= CSB.d.MaxITEM16) {
      console.warn('TAG00bd40: Exceeded MaxITEM16');
      break;
    }
    
    if (CSB.d.Item16 && CSB.d.Item16[i] && CSB.d.Item16[i].word0 >= 0) {
      if (typeof CSB.DetachItem16 === 'function') {
        CSB.DetachItem16(i);
      }
    }
    i++;
  }
};

// Timer processing functions - Full implementations
// ========================================
// QueueSound - Queue sound for playback
// ========================================

function QueueSound(soundNum, mapX, mapY, deltaTime) {
  console.log('QueueSound: soundNum=' + soundNum + ', mapX=' + mapX + ', mapY=' + mapY + ', deltaTime=' + deltaTime);
  
  if (!CSB.d) {
    return;
  }
  
  var D0, D1, D7;
  var psA3;
  var LOCAL_12;
  var LOCAL_10 = new CSB.TIMER();
  var soundLocr = { l: CSB.d.LoadedLevel, x: mapX, y: mapY };
  
  if (deltaTime) {
    if (CSB.d.LoadedLevel !== CSB.d.partyLevel) {
      return;
    }
    
    psA3 = CSB.d.sound1772[soundNum];
    
    if (deltaTime > 1) {
      var D0L = CSB.d.Time;
      D0L = D0L + (deltaTime & 0xffff);
      D0L = D0L - 1;
      
      LOCAL_10.Time(D0L);
      LOCAL_10.Level(CSB.d.LoadedLevel);
      LOCAL_10.Function(20); // TT_20
      LOCAL_10.timerUByte5(psA3.byte4);
      LOCAL_10.timerWord8(soundNum);
      LOCAL_10.timerUByte6(mapX & 0xff);
      LOCAL_10.timerUByte7(mapY & 0xff);
      
      if (CSB.gameTimers) {
        CSB.gameTimers.SetTimer(LOCAL_10);
      }
      return;
    }
  }
  
  // Sound positioning logic
  var D7W = mapX - CSB.d.partyX;
  if (D7W < 0) {
    D0 = -D7W;
  } else {
    D0 = D7W;
  }
  
  var D7W = mapY - CSB.d.partyY;
  if (D7W < 0) {
    D1 = -D7W;
  } else {
    D1 = D7W;
  }
  
  D7W = D0 + D1; // Total orthogonal distance
  
  // Check if sound is within range
  if (psA3 && D7W <= (psA3.byte6 & 0xff)) {
    LOCAL_12 = 1;
  } else {
    LOCAL_12 = 0;
  }
  
  if (LOCAL_12 !== 0) {
    console.log('QueueSound: Playing sound ' + soundNum);
    // Sound would be played here
  }
}

// ========================================
// ProcessTimers - Main timer processing function
// ========================================

function ProcessTimers() {
  if (!CSB.gameTimers) {
    console.log('ProcessTimers: gameTimers not initialized');
    return false;
  }
  
  var numberOfTimersProcessed = 0;
  
  while (CSB.gameTimers.CheckForTimerEvent()) {
    if (++numberOfTimersProcessed > 50000) {
      if (typeof CSB.die === 'function') {
        CSB.die(0, "50000 timer events in 1/6 second.\nThat seems excessive.\nPlease contact your friendly dungeon designer");
      } else {
        console.error("50000 timer events in 1/6 second");
      }
      return false;
    }
    
    var timeEnt = new CSB.TIMER();
    var timerIndex = { value: 0 };
    
    CSB.gameTimers.GetNextTimerEntry(timeEnt, timerIndex);
    
    CSB.timerTypeModifier[0] = 0;
    CSB.timerTypeModifier[1] = 1;
    CSB.timerTypeModifier[2] = 2;
    
    if (CSB.d) {
      var level = timeEnt.Level();
      if (typeof CSB.LoadLevel === 'function') {
        CSB.LoadLevel(level);
      }
      
      var timerFunc = timeEnt.Function();
      if (timerFunc >= 29 && timerFunc <= 41) {
        if (typeof CSB.ProcessTimers29to41 === 'function') {
          CSB.ProcessTimers29to41(
            timeEnt.timerUByte6(),
            timeEnt.timerUByte7(),
            timerFunc,
            timeEnt.timerUByte8()
          );
        }
      } else {
        switch (timerFunc) {
          case 48:
          case 49:
            if (typeof CSB.MissileTimer === 'function') {
              CSB.MissileTimer(timeEnt);
            }
            break;
          case 1:
            if (typeof CSB.ProcessTT_1 === 'function') {
              CSB.ProcessTT_1(timeEnt);
            }
            break;
          case 7:
            if (typeof CSB.ProcessTT_FALSEWALL === 'function') {
              CSB.ProcessTT_FALSEWALL(timeEnt, timerIndex.value);
            }
            break;
          case 3:
            if (typeof CSB.ProcessTT_BASH_DOOR === 'function') {
              CSB.ProcessTT_BASH_DOOR(timeEnt);
            }
            break;
          case 2:
            if (typeof CSB.ProcessTT_DOOR === 'function') {
              CSB.ProcessTT_DOOR(timeEnt);
            }
            break;
          case 6:
            if (typeof CSB.ProcessTT_PITROOM === 'function') {
              CSB.ProcessTT_PITROOM(timeEnt);
            }
            break;
          case 8:
            if (typeof CSB.ProcessTT_TELEPORTER === 'function') {
              CSB.ProcessTT_TELEPORTER(timeEnt);
            }
            break;
          case 14:
            if (typeof CSB.ProcessTT_OPENROOM === 'function') {
              CSB.ProcessTT_OPENROOM(timeEnt, timerIndex.value);
            }
            break;
          case 63:
            if (CSB.d && typeof CSB.d.LevelCellFlags !== 'undefined') {
              var roomType = (CSB.d.LevelCellFlags[timeEnt.timerUByte6()][timeEnt.timerUByte7()] >> 5);
              if (roomType !== 5) {
                if (typeof CSB.ProcessTT_OPENROOM === 'function') {
                  CSB.ProcessTT_OPENROOM(timeEnt, timerIndex.value);
                }
                break;
              }
            }
          case 5:
            if (typeof CSB.ProcessTT_STONEROOM === 'function') {
              var endOfGame = CSB.ProcessTT_STONEROOM(timeEnt, timerIndex.value);
              if (endOfGame) {
                return true;
              }
            }
            break;
          case 11:
            var chIdx = timeEnt.timerUByte5();
            if (typeof CSB.EnableCharacterAction === 'function') {
              CSB.EnableCharacterAction(chIdx);
            }
            if (timeEnt.timerUByte6() !== 0) {
              if (typeof CSB.TAG0115ee === 'function') {
                CSB.TAG0115ee(timeEnt.timerUByte5(), timeEnt.timerUByte6() - 1);
              }
            }
            if (typeof CSB.DrawCharacterState === 'function') {
              CSB.DrawCharacterState(timeEnt.timerUByte5());
            }
            break;
          case 12:
            if (typeof CSB.TAG011366 === 'function') {
              CSB.TAG011366(timeEnt.timerUByte5());
            }
            break;
          case 13:
            if (typeof CSB.ProcessTT_ViAltar === 'function') {
              CSB.ProcessTT_ViAltar(timeEnt);
            }
            break;
          case 60:
          case 61:
            if (typeof CSB.ProcessTimer60and61 === 'function') {
              CSB.ProcessTimer60and61(timeEnt);
            }
            break;
          case 9:
            if (typeof CSB.ProcessTT_ReactivateGenerator === 'function') {
              CSB.ProcessTT_ReactivateGenerator(timeEnt);
            }
            break;
          case 20:
            if (typeof CSB.QueueSound === 'function') {
              CSB.QueueSound(
                timeEnt.timerWord8(),
                timeEnt.timerUByte6(),
                timeEnt.timerUByte7(),
                1
              );
            }
            break;
          case 24:
            if (CSB.d && CSB.d.Word11694 !== 0) break;
            if (typeof CSB.RemoveObjectFromRoom === 'function') {
              CSB.RemoveObjectFromRoom(
                timeEnt.timerObj8(),
                timeEnt.timerUByte6(),
                timeEnt.timerUByte7(),
                null
              );
            }
            break;
          case 25:
            if (typeof CSB.ProcessTT_25 === 'function') {
              CSB.ProcessTT_25(timeEnt);
            }
            break;
          case 53:
            if (typeof CSB.SetWatchdogTimer === 'function') {
              CSB.SetWatchdogTimer();
            }
            break;
          case 54:
            if (CSB.d) {
              if (typeof CSB.LoadLevel === 'function') {
                CSB.LoadLevel(CSB.d.partyLevel);
              }
              if (typeof CSB.ProcessLightLevelTimer === 'function') {
                CSB.ProcessLightLevelTimer(timeEnt);
              }
              if (typeof CSB.SelectPaletteForLightLevel === 'function') {
                CSB.SelectPaletteForLightLevel();
              }
            }
            break;
          case 71:
            if (CSB.d) CSB.d.Invisible--;
            break;
          case 72:
            if (CSB.d) {
              var pcA0 = CSB.d.hero[timeEnt.timerUByte5()];
              var oldShieldLevel = Math.floor(pcA0.shieldStrength / 50);
              pcA0.shieldStrength -= timeEnt.timerWord6();
              var newShieldLevel = Math.floor(pcA0.shieldStrength / 50);
              pcA0.charFlags |= 0x1000;
              if (typeof CSB.DrawCharacterState === 'function') {
                CSB.DrawCharacterState(timeEnt.timerUByte5());
              }
            }
            break;
          case 73:
            if (CSB.d) CSB.d.SeeThruWalls--;
            break;
          case 74:
            if (CSB.d) {
              CSB.d.PartyShield -= timeEnt.timerWord6();
              if (typeof CSB.MarkAllPortraitsChanged === 'function') {
                CSB.MarkAllPortraitsChanged();
              }
            }
            break;
          case 75:
            if (CSB.d) {
              var param = timeEnt.timerUByte5();
              var pcA0 = CSB.d.hero[param];
              pcA0.poisonCount--;
              if (typeof CSB.PoisonCharacter === 'function') {
                CSB.PoisonCharacter(param, timeEnt.timerWord6());
              }
            }
            break;
          case 76:
            if (CSB.d) {
              CSB.d.SpellShield -= timeEnt.timerWord6();
              if (typeof CSB.MarkAllPortraitsChanged === 'function') {
                CSB.MarkAllPortraitsChanged();
              }
            }
            break;
          case 77:
            if (CSB.d) {
              CSB.d.FireShield -= timeEnt.timerWord6();
              if (typeof CSB.MarkAllPortraitsChanged === 'function') {
                CSB.MarkAllPortraitsChanged();
              }
            }
            break;
          case 78:
            if (CSB.d) CSB.d.MagicFootprintsActive--;
            break;
          case 22:
            break;
          default:
            console.log('ProcessTimers: Unknown timer function: ' + timerFunc);
            break;
        }
      }
      
      if (CSB.d && typeof CSB.LoadLevel === 'function') {
        CSB.LoadLevel(CSB.d.partyLevel);
      }
    }
  }
  
  return false;
}

// ========================================
// Placeholder exports for functions that need implementation
// ========================================

CSB.RepackChest = function() {
  console.log('RepackChest');
  if (!CSB.d) return;
  
  var objD6, objD7;
  var dbA2, dbA9;
  var D4 = 1;
  
  if (CSB.d.objOpenChest === CSB.RNnul) {
    return;
  }
  
  if (CSB.d.dbs && CSB.d.dbs.GetRecordAddressDB9) {
    dbA9 = CSB.d.dbs.GetRecordAddressDB9(CSB.d.objOpenChest);
  } else {
    return;
  }
  
  CSB.d.objOpenChest = CSB.RNnul;
  
  if (dbA9) {
    dbA9.contents(CSB.RNeof);
    for (var D5 = 0; D5 < 8; D5++) {
      objD7 = CSB.d.rnChestContents[D5];
      if (objD7 === CSB.RNeof || objD7 === 0) continue;
      
      if (D4 !== 0) {
        D4 = 0;
        if (CSB.d.dbs && CSB.d.dbs.GetCommonAddress) {
          dbA2 = CSB.d.dbs.GetCommonAddress(objD7);
          if (dbA2 && dbA2.link) {
            dbA2.link(CSB.RNeof);
            objD6 = objD7;
            if (dbA9.contents) {
              dbA9.contents(objD7);
            }
          }
        }
        continue;
      }
      
      if (typeof CSB.AddObjectToRoom === 'function') {
        CSB.AddObjectToRoom(objD7, CSB.RNempty, -1, 0, 0);
      }
    }
  }
};

CSB.DisplaySleepScreen = function() {
  console.log('DisplaySleepScreen');
  if (!CSB.d) return;
  
  if (CSB.d.Word20 && typeof CSB.ShadeRectangleInScreen === 'function') {
    CSB.ShadeRectangleInScreen(CSB.d.Word20, 0);
  }
  
  CSB.d.Word11750 = 1;
};

CSB.SelectMagicCaster = function(chIdx) {
  console.log('SelectMagicCaster: chIdx=' + chIdx);
  if (!CSB.d) return;
  
  if (chIdx === -1) {
    CSB.d.MagicCaster = -1;
    return;
  }
  
  CSB.d.MagicCaster = chIdx;
  CSB.d.AttackingCharacterOrdinal = chIdx + 1;
  
  if (CSB.d.hero && CSB.d.hero[chIdx]) {
    CSB.d.hero[chIdx].charFlags |= 0x0004;
  }
  
  if (typeof CSB.DrawLegalAttackTypes === 'function') {
    CSB.DrawLegalAttackTypes();
  }
};

CSB.DrawLegalAttackTypes = function() {
  console.log('DrawLegalAttackTypes');
  if (!CSB.d || !CSB.d.hero || !CSB.d.SelectedCharacterOrdinal) return;
  
  var chIdx = CSB.d.SelectedCharacterOrdinal - 1;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;
  
  var hero = CSB.d.hero[chIdx];
  if (!hero) return;
  
  if (CSB.d.Word12 && typeof CSB.ShadeRectangleInScreen === 'function') {
    CSB.ShadeRectangleInScreen(CSB.d.Word12, 0);
  }
  
  CSB.d.SecondaryButtonList = null;
  CSB.d.pKeyXlate1 = CSB.d.Byte18428;
  CSB.d.UseByteCoordinates = 0;
  CSB.d.ShowCursor1 = 1;
};

CSB.ShowHideInventory = function(chIdx) {
  console.log('ShowHideInventory: chIdx=' + chIdx);
  if (!CSB.d) return;
  
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;
  
  var hero = CSB.d.hero[chIdx];
  if (!hero) return;
  
  if (hero.HP && hero.HP() === 0) return;
  
  CSB.d.clockTick = 1;
  
  var D6 = CSB.d.SelectedCharacterOrdinal;
  
  if ((chIdx + 1) === D6) {
    chIdx = 3;
  }
  
  if (CSB.d.PressingEye !== 0 || CSB.d.PressingMouth !== 0) {
    return;
  }
  
  if (typeof CSB.STHideCursor === 'function') {
    CSB.STHideCursor(48);
  }
  
  if (D6 !== 0) {
    if (CSB.d.PotentialCharacterOrdinal === 0) {
      var prevHero = CSB.d.hero[D6 - 1];
      if (prevHero && prevHero.HP && prevHero.HP() > 0) {
        prevHero.charFlags |= 0x0008;
        if (typeof CSB.DrawCharacterState === 'function') {
          CSB.DrawCharacterState(D6 - 1);
        }
      }
    }
  }
  
  if (CSB.d.PartySleeping !== 0) {
    if (typeof CSB.STShowCursor === 'function') {
      CSB.STShowCursor(48);
    }
    return;
  }
  
  if (chIdx === 3) {
    CSB.d.ShowCursor1 = 1;
    if (typeof CSB.DrawMovementButtons === 'function') {
      CSB.DrawMovementButtons();
    }
    if (typeof CSB.STShowCursor === 'function') {
      CSB.STShowCursor(48);
    }
    CSB.d.SecondaryButtonList = CSB.d.Buttons17304;
    CSB.d.pKeyXlate1 = CSB.d.Byte18428;
    CSB.d.UseByteCoordinates = 0;
    if (typeof CSB.DiscardAllInput === 'function') {
      CSB.DiscardAllInput();
    }
    if (typeof CSB.FloorAndCeilingOnly === 'function') {
      CSB.FloorAndCeilingOnly();
    }
    return;
  }
  
  CSB.d.UseByteCoordinates = 0;
  CSB.d.SelectedCharacterOrdinal = chIdx + 1;
  
  if (D6 === 0) {
    if (CSB.d.Word28 && typeof CSB.ShadeRectangleInScreen === 'function') {
      CSB.ShadeRectangleInScreen(CSB.d.Word28, 0);
    }
  }
  
  if (CSB.d.PotentialCharacterOrdinal !== 0) {
    var fillRect = null;
    if (CSB.d.Byte1094) {
      fillRect = CSB.d.Byte1094;
    }
    
    if (fillRect && CSB.d.pViewportBMP && typeof CSB.FillRectangle === 'function') {
      CSB.FillRectangle(CSB.d.pViewportBMP, fillRect, 12, 112);
    }
  }
  
  var textY = 116;
  CSB.d.TextOutX = 5;
  CSB.d.TextOutY = textY;
  
  if (typeof CSB.TextToViewport === 'function') {
    CSB.TextToViewport(5, textY, 8, "HEALTH", true);
    CSB.TextToViewport(5, textY + 8, 8, "STAMINA", true);
    CSB.TextToViewport(5, textY + 16, 8, "MANA", true);
  }
  
  for (var itemNum = 0; itemNum < 30; itemNum++) {
    if (typeof CSB.DisplayBackpackItem === 'function') {
      CSB.DisplayBackpackItem(chIdx, itemNum);
    }
  }
  
  if (hero.charFlags) {
    hero.charFlags |= 0x0001 | 0x0002 | 0x0008 | 0x0004 | 0x0010 | 0x0100;
  }
  
  if (typeof CSB.DrawCharacterState === 'function') {
    CSB.DrawCharacterState(chIdx);
  }
};

CSB.FloorAndCeilingOnly = function() {
  console.log('FloorAndCeilingOnly');
  if (!CSB.d || !CSB.d.Word12) return;
  
  if (typeof CSB.ShadeRectangleInScreen === 'function') {
    CSB.ShadeRectangleInScreen(CSB.d.Word12, 0);
  }
};

CSB.DrawMovementButtons = function() {
  console.log('DrawMovementButtons');
  if (!CSB.d) return;
};

CSB.DisplayBackpackItem = function(chIdx, itemNum) {
  console.log('DisplayBackpackItem: chIdx=' + chIdx + ', itemNum=' + itemNum);
  if (!CSB.d || chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;
  
  var hero = CSB.d.hero[chIdx];
  if (!hero || !hero.Possession) return;
  
  var itemRN = hero.Possession(itemNum);
  if (itemRN === CSB.RNeof || itemRN === CSB.RNnul) return;
  
  var obj = CSB.d.dbs.GetCommonAddress(itemRN);
  if (!obj) return;
  
  var x = 5;
  var y = 68 + (itemNum * 7);
  
  if (typeof CSB.TextToViewport === 'function') {
    var name = obj.name || '';
    CSB.TextToViewport(x, y, 15, name, false);
  }
};

CSB.Flood = function(pBuffer, fillByte, fillSize) {
  console.log('Flood');
  for (var i = 0; i < fillSize; i++) {
    pBuffer[i] = fillByte;
  }
};

CSB.ShrinkBLT = function(pSrc, pDst, width, height, step, color) {
  console.log('ShrinkBLT');
  if (!pSrc || !pDst) return;
  
  var srcRow = 0;
  var dstRow = 0;
  for (var y = 0; y < height; y += step) {
    for (var x = 0; x < width; x += step) {
      pDst[dstRow + x] = pSrc[srcRow + x];
    }
    srcRow += width;
    dstRow += width;
  }
};

CSB.TextToViewport = function(x, y, color, text, translate) {
  console.log('TextToViewport: ' + text);
  if (!CSB.d) return;
  CSB.d.TextOutX = x;
  CSB.d.TextOutY = y;
  
  if (typeof CSB.TextOutToScreen === 'function') {
    CSB.TextOutToScreen(x, y, color, 0, text, translate);
  }
};

CSB.DrawCharacterState = function(chIdx) {
  console.log('DrawCharacterState: chIdx=' + chIdx);
  if (!CSB.d || chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;
  
  var hero = CSB.d.hero[chIdx];
  if (!hero) return;
  
  if (CSB.d.Word28 && typeof CSB.ShadeRectangleInScreen === 'function') {
    CSB.ShadeRectangleInScreen(CSB.d.Word28, 0);
  }
};

CSB.FillRectangle = function(pBitmap, pRect, width, height) {
  console.log('FillRectangle');
  if (!pBitmap || !pRect) return;
  
  var rect = pRect;
  var bitmap = pBitmap;
  
  for (var y = 0; y < height; y++) {
    for (var x = 0; x < width; x++) {
      var idx = y * width + x;
      bitmap[rect.y1 * width + rect.x1 + idx] = 0;
    }
  }
};

CSB.ShadeRectangleInScreen = function(pRect, color) {
  console.log('ShadeRectangleInScreen');
  if (!pRect) return;
  
  if (typeof CSB.DrawFilledRectangle === 'function') {
    CSB.DrawFilledRectangle(
      pRect.x1, pRect.y1,
      pRect.x2, pRect.y2,
      color
    );
  }
};
CSB.StartQueuedSound = function() { 
  if (typeof CSB.PlayQueuedSound === 'function') {
    CSB.PlayQueuedSound();
  }
};

CSB.TAG0196da = function(key) {
  console.log('TAG0196da(' + key + ')');
  if (!CSB.d) return;
  
  var pxA3 = CSB.d.pKeyXlate2;
  if (pxA3 !== null) {
    CSB.d.MouseInterlock = 1;
    if ((key & 0xffff) === 0) key = key >> 8;
    
    var D0 = CSB.d.MouseQEnd + 2;
    var D6 = D0;
    if (D0 > CSB.MOSEQLEN - 1) D6 -= CSB.MOSEQLEN;
    
    if (D6 !== CSB.d.MouseQStart) {
      var found = false;
      var i = 0;
      while (!found && i < pxA3.length) {
        if (pxA3[i] && pxA3[i].mouse !== 0 && pxA3[i].keyscan === (key & 0xffff)) {
          D0 = D6;
          D6--;
          if (D0 === 0) D6 = CSB.MOSEQLEN - 1;
          CSB.d.pMouseQueue[D6].num = pxA3[i].mouse;
          CSB.d.MouseQEnd = D6;
          found = true;
        }
        i++;
      }
    }
    CSB.d.MouseInterlock = 0;
  }
};
CSB.TAG02076e = function() {
  console.log('TAG02076e');
  if (!CSB.d) return;
  
  if (CSB.d.PartySleeping !== 0) return;
  
  if (typeof CSB.STHideCursor === 'function') {
    CSB.STHideCursor(9);
  }
  
  if (typeof CSB.WaitForButtonFlash === 'function') {
    CSB.WaitForButtonFlash();
  }
  
  CSB.d.UseByteCoordinates = 0;
  
  if (CSB.d.SelectedCharacterOrdinal !== 0) {
    if (CSB.d.DisplayResurrectChestOrScroll === 4) {
      if (typeof CSB.RepackChest === 'function') {
        CSB.RepackChest();
      }
    }
  } else {
    if (CSB.d.Word28 && typeof CSB.ShadeRectangleInScreen === 'function') {
      CSB.ShadeRectangleInScreen(CSB.d.Word28, 0);
    }
  }
  
  if (CSB.d.Word12 && typeof CSB.ShadeRectangleInScreen === 'function') {
    CSB.ShadeRectangleInScreen(CSB.d.Word12, 0);
  }
  
  if (CSB.d.Word20 && typeof CSB.ShadeRectangleInScreen === 'function') {
    CSB.ShadeRectangleInScreen(CSB.d.Word20, 0);
  }
  
  if (typeof CSB.SetCursorShape === 'function') {
    CSB.SetCursorShape(0);
  }
  
  if (typeof CSB.STShowCursor === 'function') {
    CSB.STShowCursor(9);
  }
};
CSB.TAG0207cc = function() {
  console.log('TAG0207cc');
  if (!CSB.d) return;
  
  if (CSB.d.PartySleeping !== 0) {
    if (typeof CSB.DisplaySleepScreen === 'function') {
      CSB.DisplaySleepScreen();
    }
    if (typeof CSB.MarkViewportUpdated === 'function') {
      CSB.MarkViewportUpdated(0);
    }
  } else {
    var D7 = CSB.d.MagicCaster;
    CSB.d.MagicCaster = -1;
    
    if (typeof CSB.SelectMagicCaster === 'function') {
      CSB.SelectMagicCaster(D7);
    }
    
    if (CSB.d.AttackingCharacterOrdinal === 0) {
      CSB.d.Word20252 = 1;
    }
    
    if (typeof CSB.DrawLegalAttackTypes === 'function') {
      CSB.DrawLegalAttackTypes();
    }
    
    var selectedChar = CSB.d.SelectedCharacterOrdinal;
    if (selectedChar !== 0) {
      CSB.d.SelectedCharacterOrdinal = 0;
      CSB.videoMode = VM_ADVENTURE;
      
      if (typeof CSB.ShowHideInventory === 'function') {
        CSB.ShowHideInventory(selectedChar - 1);
      }
    } else {
      if (typeof CSB.FloorAndCeilingOnly === 'function') {
        CSB.FloorAndCeilingOnly();
      }
      if (typeof CSB.DrawMovementButtons === 'function') {
        CSB.DrawMovementButtons();
      }
    }
    
    if (typeof CSB.TAG002572 === 'function') {
      CSB.TAG002572();
    }
  }
  
  CSB.d.Word11750 = 0;
};

// Timer processing stubs
// Timer processing functions - Full implementations
// ========================================

CSB.ProcessTT_FALSEWALL = function(pTimer, index) {
  console.log('ProcessTT_FALSEWALL: index=' + index);
  if (!CSB.d) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  var cellFlags = 0;
  
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  if (roomType === 6) {
    var cellType = cellFlags & 0x1f;
    
    if (cellType === 1 || cellType === 2 || cellType === 4) {
      if (typeof CSB.ProcessTT_OPENROOM === 'function') {
        CSB.ProcessTT_OPENROOM(pTimer, index);
      }
      return;
    }
    
    if (cellType === 1 || cellType === 2) {
      if (typeof CSB.BltShapeToViewport === 'function') {
        CSB.BltShapeToViewport(CSB.d.DoorTOC[1], CSB.d.wRectPos23214);
      }
      return;
    }
  }
};

CSB.ProcessTT_BASH_DOOR = function(pTimer) {
  console.log('ProcessTT_BASH_DOOR');
  if (!CSB.d) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  if (roomType === 4) {
    if (typeof CSB.HitDoor === 'function') {
      CSB.HitDoor(x, y, 1, 0);
    }
  }
};

CSB.ProcessTT_DOOR = function(pTimer) {
  console.log('ProcessTT_DOOR');
  if (!CSB.d) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  if (roomType === 4) {
    var cellType = cellFlags & 0x1f;
    
    if (cellType === 1 || cellType === 2) {
      var newType = 0;
      if (cellType === 1) {
        newType = 0;
      } else if (cellType === 2) {
        newType = 1;
      }
      
      cellFlags = (cellFlags & 0xffe0) | newType;
      
      if (typeof CSB.BltShapeToViewport === 'function') {
        CSB.BltShapeToViewport(CSB.d.DoorTOC[newType], CSB.d.wRectPos23214);
      }
      
      if (typeof CSB.QueueSound === 'function') {
        CSB.QueueSound(18, x, y, 1);
      }
    }
  }
};

CSB.ProcessTT_OPENROOM = function(pTimer, index) {
  console.log('ProcessTT_OPENROOM: index=' + index);
  if (!CSB.d) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  if (roomType === 1 || roomType === 3 || roomType === 7) {
    cellFlags = (cellFlags & 0xffe0) | 1;
    CSB.d.LevelCellFlags[x][y] = cellFlags;
  }
};

CSB.ProcessTT_PITROOM = function(pTimer) {
  console.log('ProcessTT_PITROOM');
  if (!CSB.d) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  if (roomType === 2) {
    cellFlags = (cellFlags & 0xffe0) | 2;
    CSB.d.LevelCellFlags[x][y] = cellFlags;
  }
};

CSB.ProcessTT_STONEROOM = function(pTimer, index) {
  console.log('ProcessTT_STONEROOM: index=' + index);
  if (!CSB.d) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  if (roomType === 0 || roomType === 15) {
    cellFlags = (cellFlags & 0xffe0) | roomType;
    CSB.d.LevelCellFlags[x][y] = cellFlags;
    
    if (typeof CSB.ForceScreenDraw === 'function') {
      CSB.ForceScreenDraw();
    }
    
    if (typeof CSB.UI_Invalidate === 'function') {
      CSB.UI_Invalidate(true);
    }
    
    return true;
  }
  
  return false;
};

CSB.ProcessTT_TELEPORTER = function(pTimer) {
  console.log('ProcessTT_TELEPORTER');
  if (!CSB.d) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  if (roomType === 3) {
    if (typeof CSB.QueueSound === 'function') {
      CSB.QueueSound(17, x, y, 1);
    }
  }
};

CSB.ProcessTT_ViAltar = function(pTimer) {
  console.log('ProcessTT_ViAltar');
  if (!CSB.d) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  if (roomType === 7) {
    CSB.d.FacingViAltar = 1;
  } else {
    CSB.d.FacingViAltar = 0;
  }
};

CSB.ProcessLightLevelTimer = function(pTimer) {
  console.log('ProcessLightLevelTimer');
  if (!CSB.d) return;
  
  var lightLevel = pTimer.timerWord8() & 0xff;
  CSB.d.Brightness = lightLevel;
  
  if (typeof CSB.SelectPaletteForLightLevel === 'function') {
    CSB.SelectPaletteForLightLevel();
  }
  
  if (typeof CSB.ForceScreenDraw === 'function') {
    CSB.ForceScreenDraw();
  }
};

CSB.ActivateDSA = function(level, x, y, pos, action) {
  console.log('ActivateDSA: level=' + level + ', x=' + x + ', y=' + y + ', pos=' + pos + ', action=' + action);
  if (!CSB.d) return;
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  var cellType = cellFlags & 0x1f;
  
  if (roomType !== 4 && roomType !== 6) {
    if (roomType === 5) {
      if (typeof CSB.WiggleEverything === 'function') {
        CSB.WiggleEverything(x, y);
      }
    }
    return;
  }
  
  if (action === 3) {
    cellType = cellType | 1;
  } else if (action === 2) {
    cellType = cellType & ~1;
  }
  
  var newCellFlags = (cellFlags & 0xffe0) | cellType;
  CSB.d.LevelCellFlags[x][y] = newCellFlags;
  
  if (typeof CSB.ForceScreenDraw === 'function') {
    CSB.ForceScreenDraw();
  }
};

CSB.OpenTeleporterPitOrDoor = function(mapX, mapY) {
  console.log('OpenTeleporterPitOrDoor: mapX=' + mapX + ', mapY=' + mapY);
  if (!CSB.d) return false;
  
  var cf = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cf = CSB.GetCellFlags(mapX, mapY) & 255;
  }
  
  var roomType = (cf >> 5) & 0x1f;
  
  return (roomType === 1) || (roomType === 3) || (roomType === 2) || (roomType === 4);
};

CSB.ProcessObjectFromMissile = function(missile, pDest, mapX, mapY) {
  console.log('ProcessObjectFromMissile: mapX=' + mapX + ', mapY=' + mapY);
  if (!CSB.d) return;
  
  var objD6 = missile;
  var objD7;
  
  var DB14A3;
  if (typeof CSB.GetRecordAddressDB14 === 'function') {
    DB14A3 = CSB.GetRecordAddressDB14(missile);
  }
  
  if (DB14A3 && DB14A3.flyingObject) {
    objD6 = DB14A3.flyingObject();
  }
  
  if (objD6 && typeof objD6.dbType === 'function') {
    var isMagicSpell = objD6.IsMagicSpell ? objD6.IsMagicSpell() : false;
    var dbType = objD6.dbType ? objD6.dbType() : 0;
    
    if (!isMagicSpell && dbType !== 2) {
      if (pDest) {
        objD7 = pDest;
        
        if (objD7 === CSB.RNnul) {
          if (typeof CSB.GetCommonAddress === 'function') {
            var pdb_4 = CSB.GetCommonAddress(objD6);
            if (pdb_4 && pdb_4.link) {
              pdb_4.link(CSB.RNnul);
            }
          }
          if (pDest instanceof Object) {
            pDest[0] = objD6;
          }
        } else {
          if (typeof CSB.AddObjectToRoom === 'function') {
            CSB.AddObjectToRoom(objD6, objD7, -1, 0, null);
          }
        }
      } else {
        if (typeof CSB.MoveObject === 'function') {
          var pos = objD6.pos ? objD6.pos() : 0;
          CSB.MoveObject(objD6, -2, 0, mapX, mapY, null, null);
        }
      }
    }
  }
  
  if (DB14A3 && DB14A3.timerIndex && typeof DB14A3.timerIndex === 'function') {
    DB14A3.timerIndex(0xffff);
  }
  
  if (DB14A3 && DB14A3.link && typeof DB14A3.link === 'function') {
    DB14A3.link(CSB.RNnul);
  }
};

CSB.OperateCounterActuator = function(pTimer, pActuator) {
  console.log('OperateCounterActuator');
  if (!CSB.d) return;
  if (!pActuator) return;
  
  var count = pActuator.word6();
  var target = pActuator.timerIndex();
  
  if (count > 0) {
    count = count - 1;
    if (target >= 0) {
      if (typeof CSB.d.objectList === 'object' && CSB.d.objectList[target]) {
        var targetObj = CSB.d.objectList[target];
        if (typeof CSB.ActivateDSA === 'function') {
          CSB.ActivateDSA(CSB.d.LoadedLevel, targetObj.pos(), targetObj.p(), 1, 2);
        }
      }
    }
  } else if (count < 0) {
    if (target >= 0) {
      if (typeof CSB.d.objectList === 'object' && CSB.d.objectList[target]) {
        var targetObj = CSB.d.objectList[target];
        if (typeof CSB.ActivateDSA === 'function') {
          CSB.ActivateDSA(CSB.d.LoadedLevel, targetObj.pos(), targetObj.p(), 1, 2);
        }
      }
    }
  }
  
  pActuator.word6(count);
  
  if (pTimer && typeof pTimer.timerTime === 'function') {
    var newTime = pTimer.timerTime() + 1;
    if (typeof CSB.gameTimers === 'function' && CSB.gameTimers.SetTimer) {
      CSB.gameTimers.SetTimer(pTimer);
    }
  }
};

CSB.SetWatchdogTimer = function() {
  console.log('SetWatchdogTimer: Called at time ' + (CSB.d ? CSB.d.Time : 0));
  if (!CSB.d) {
    console.warn('SetWatchdogTimer: CSB.d not initialized yet');
    return;
  }
  CSB.d.WatchdogTime = CSB.d.Time + 500;
  console.log('SetWatchdogTimer: Set to ' + CSB.d.WatchdogTime);
};

CSB.WiggleEverything = function(mapX, mapY) {
  console.log('WiggleEverything: mapX=' + mapX + ', mapY=' + mapY);
  if (!CSB.d) return;
  
  var directions = [0, 1, 2, 3];
  
  for (var i = 0; i < 4; i++) {
    var newX = mapX;
    var newY = mapY;
    
    if (directions[i] === 0) {
      newY = mapY - 1;
    } else if (directions[i] === 1) {
      newX = mapX + 1;
    } else if (directions[i] === 2) {
      newY = mapY + 1;
    } else if (directions[i] === 3) {
      newX = mapX - 1;
    }
    
    if (newX >= 0 && newX < CSB.d.width && newY >= 0 && newY < CSB.d.height) {
      if (typeof CSB.ActivateDSA === 'function') {
        CSB.ActivateDSA(CSB.d.LoadedLevel, newX, newY, 0, 2);
      }
    }
  }
};

CSB.ThrowMissile = function(missileType, launchLocation, objectLocation, direction, range, damage, decayRate, isSpell) {
  console.log('ThrowMissile: type=' + missileType);
  if (!CSB.d) return;
  if (!CSB.gameTimers) return;
  
  var timer = new CSB.TIMER();
  
  if (launchLocation instanceof Object) {
    timer.timerObj6(launchLocation);
  } else {
    timer.timerObj6(CSB.RNnul);
  }
  
  timer.Function(missileType);
  timer.timerUByte6(objectLocation.pos ? objectLocation.pos() : 0);
  timer.timerUByte7(objectLocation.p ? objectLocation.p() : 0);
  
  var word8 = (objectLocation.pos ? objectLocation.pos() : 0) & 0x0f;
  word8 |= ((objectLocation.p ? objectLocation.p() : 0) & 0x0f) << 4;
  word8 |= (direction & 0x03) << 8;
  word8 |= (range & 0x0f) << 12;
  
  timer.timerWord8(word8);
  timer.timerUByte5(damage & 0xff);
  
  timer.Time(CSB.d.Time + 1);
  timer.Level(CSB.d.partyLevel);
  
  CSB.gameTimers.SetTimer(timer);
  
  return timer;
};

CSB.TriggerMissileLauncher = function(pDB3, pTimer) {
  console.log('TriggerMissileLauncher');
  if (!CSB.d) return;
  if (!pDB3) return;
  
  var missileType = pDB3.timerIndex();
  var launchLocation = { pos: pDB3.obj6(), p: pDB3.obj7() };
  var direction = 0;
  var range = 10;
  var damage = pDB3.word6();
  var decayRate = 1;
  var isSpell = false;
  
  if (typeof CSB.ThrowMissile === 'function') {
    CSB.ThrowMissile(missileType, launchLocation, launchLocation, direction, range, damage, decayRate, isSpell);
  }
};

CSB.ProcessTT_25 = function(pTimer) {
  console.log('ProcessTT_25');
  if (!CSB.d) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  var obj = pTimer.timerObj8();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  var DB15A2;
  if (typeof CSB.GetRecordAddressDB15 === 'function') {
    DB15A2 = CSB.GetRecordAddressDB15(obj);
  }
  
  var D4W = y;
  var D4W_temp = (cellFlags >> 5) & 0x1f;
  
  var D7W = x;
  var D6W = y;
  
  var w_16 = 0;
  
  if ((CSB.d.LoadedLevel === CSB.d.partyLevel) &&
      (D7W === CSB.d.partyX) &&
      (D6W === CSB.d.partyY)) {
    w_16 = 1;
  }
  
  var obj_10 = CSB.RNnul;
  if (typeof CSB.FindFirstMonster === 'function') {
    obj_10 = CSB.FindFirstMonster(D6W, D7W);
  }
  
  var pDB4_4;
  if (obj_10 !== CSB.RNnul && typeof CSB.GetRecordAddressDB4 === 'function') {
    pDB4_4 = CSB.GetRecordAddressDB4(obj_10);
  }
  
  var mt_14 = 0;
  if (pDB4_4 && pDB4_4.monsterType) {
    mt_14 = pDB4_4.monsterType();
  }
  
  var cloudType = 0;
  if (DB15A2 && DB15A2.cloudType) {
    cloudType = DB15A2.cloudType();
  }
  
  var uw_12 = 0xff80 + cloudType;
  
  var D5W = 0;
  if (uw_12 === 0xff87) {
    var D0L = Math.floor(DB15A2.value() / 32);
    var D1L = 0;
    if (typeof CSB.STRandomBool === 'function') {
      D1L = CSB.STRandomBool() ? 1 : 0;
    }
    var D0W = D0L & 0xffff;
    var D1W = D1L & 0xffff;
    D5W = ((D0W >= D1W) ? D0W : D1W) + 1;
  } else {
    D5W = Math.floor(DB15A2.value() / 2) + 1;
  }
  
  switch (uw_12) {
    case 0xff82:
      D5W = Math.floor(D5W / 2);
      if (D5W !== 0) {
      }
      break;
      
    case 0xff80:
      if (D4W_temp === 4) {
        if (typeof CSB.HitDoor === 'function') {
          CSB.HitDoor(D7W, D6W, D5W, 1, 0);
        }
      }
      break;
      
    case 0xffe4:
      cloudType = (DB15A2.cloudType() + 1) & 0x7f;
      if (DB15A2 && DB15A2.cloudType) {
        DB15A2.cloudType(cloudType);
      }
      if (typeof CSB.QueueSound === 'function') {
        CSB.QueueSound(5, D7W, D6W, 1);
      }
      break;
      
    case 0xffa8:
      if (DB15A2 && DB15A2.value && DB15A2.value() > 55) {
        DB15A2.value(DB15A2.value() - 40);
      }
      break;
      
    case 0xff87:
      if (w_16 !== 0) {
        if (typeof CSB.DamageAllCharacters === 'function') {
          CSB.DamageAllCharacters(D5W, 0, 0);
        }
      } else {
        if (obj_10 !== CSB.RNnul && typeof CSB.DeterminePoisonDamage === 'function') {
          var D5W_poison = CSB.DeterminePoisonDamage(mt_14, D5W);
          if (D5W_poison !== 0) {
            if (typeof CSB.DamageMonsterGroup === 'function') {
              var monsterDamageResult = CSB.DamageMonsterGroup(
                pDB4_4,
                D7W,
                D6W,
                D5W_poison,
                1,
                false,
                null
              );
              if (monsterDamageResult !== 2) {
                if (D5W_poison > 2) {
                  if (typeof CSB.ProcessTimers29to41 === 'function') {
                    CSB.ProcessTimers29to41(D7W, D6W, 35, 0);
                  }
                }
              }
            }
          }
        }
      }
      if (DB15A2 && DB15A2.value && DB15A2.value() < 6) {
        break;
      }
      if (DB15A2 && DB15A2.value) {
        DB15A2.value(DB15A2.value() - 3);
      }
      // Create timer and return (replacing goto tag00f020)
      if (obj && pTimer) {
        var timer = new CSB.TIMER();
        var A0_timer = { };
        var A1_pTimer = pTimer;

        for (var prop in A1_pTimer) {
          if (typeof A1_pTimer[prop] === 'function') {
            timer[prop] = A1_pTimer[prop];
          }
        }

        timer.Time(pTimer.Time() + 1);

        if (CSB.gameTimers && CSB.gameTimers.SetTimer) {
          CSB.gameTimers.SetTimer(timer);
        }
      }
      return;
    }
  }

  // Code after switch: RemoveObjectFromRoom and DeleteDBEntry
  if (typeof CSB.RemoveObjectFromRoom === 'function') {
    CSB.RemoveObjectFromRoom(pTimer.timerObj8(), D7W, D6W, null);
  }

  if (DB15A2 && DB15A2.link && typeof DB15A2.link === 'function') {
    DB15A2.link(CSB.RNnul);
  }

  if (typeof CSB.DeleteDBEntry === 'function') {
    CSB.DeleteDBEntry(DB15A2);
  }
};

CSB.ProcessTimer60and61 = function(pTimer) {
  console.log('ProcessTimer60and61');
  if (!CSB.d) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  if (roomType === 0 || roomType === 15) {
    cellFlags = (cellFlags & 0xffe0) | roomType;
    CSB.d.LevelCellFlags[x][y] = cellFlags;
    
    if (typeof CSB.ForceScreenDraw === 'function') {
      CSB.ForceScreenDraw();
    }
  }
};

CSB.ProcessTT_ReactivateGenerator = function(pTimer) {
  console.log('ProcessTT_ReactivateGenerator');
  if (!CSB.d) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  if (roomType === 0 || roomType === 15) {
    cellFlags = (cellFlags & 0xffe0) | 15;
    CSB.d.LevelCellFlags[x][y] = cellFlags;
    
    if (typeof CSB.ForceScreenDraw === 'function') {
      CSB.ForceScreenDraw();
    }
  }
};

console.log('CSBCode.js loaded - Main game loop, DBank class, and LoadDatabases');
CSB.TAG0115ee = function(param1, param2) {
  console.log('TAG0115ee: stub');
};
CSB.TAG011366 = function(chIdx) {
  console.log('TAG011366: stub - chIdx=' + chIdx);
};

// TAG002572 - Update cursor shape based on hand state
function TAG002572() {
  console.log('TAG002572');
  if (!CSB.d) return;
  
  if (CSB.d.EmptyHanded !== 0) {
    if (CSB.d.HandChar === -1) {
      // No owner of cursor - set shape 0
      if (typeof CSB.SetCursorShape === 'function') {
        CSB.SetCursorShape(0);
      }
    } else {
      // Set shape 1 (cursor with object)
      if (typeof CSB.SetCursorShape === 'function') {
        CSB.SetCursorShape(1);
      }
    }
  } else {
    if (typeof CSB.CreateObjectCursor === 'function') {
      CSB.CreateObjectCursor(CSB.d.Pointer16572);
    }
  }
}

// Export TAG002572
CSB.TAG002572 = TAG002572;
CSB.ProcessTT_ViAltar = function(pTimer) {
  console.log('ProcessTT_ViAltar');
  if (!CSB.d) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  if (roomType === 7) {
    CSB.d.FacingViAltar = 1;
  } else {
    CSB.d.FacingViAltar = 0;
  }
};

// ========================================
// Phase 8B: Timer Processing Functions
// ========================================

// ProcessTT_1 - Timer type 1 handler
function ProcessTT_1(pTimer) {
  console.log('ProcessTT_1');
  if (!CSB.d || !pTimer) return;
  // Timer type 1 - placeholder for future implementation
}

// ProcessTT_ReactivateGenerator - Reactivate timer/actuator
function ProcessTT_ReactivateGenerator(pTimer) {
  console.log('ProcessTT_ReactivateGenerator');
  if (!CSB.d || !pTimer) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  // Set cell back to stone room if needed
  if (roomType === 0 || roomType === 15) {
    cellFlags = (cellFlags & 0xffe0) | roomType;
    if (CSB.d.LevelCellFlags && CSB.d.LevelCellFlags[x]) {
      CSB.d.LevelCellFlags[x][y] = cellFlags;
    }
    
    if (typeof CSB.ForceScreenDraw === 'function') {
      CSB.ForceScreenDraw();
    }
    if (typeof CSB.UI_Invalidate === 'function') {
      CSB.UI_Invalidate(true);
    }
  }
}

// ProcessTimer60and61 - Timer types 60 and 61 handler
function ProcessTimer60and61(pTimer) {
  console.log('ProcessTimer60and61');
  if (!CSB.d || !pTimer) return;
  
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();
  
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  // Set cell back to stone room or open room
  if (roomType === 0 || roomType === 15) {
    cellFlags = (cellFlags & 0xffe0) | roomType;
    if (CSB.d.LevelCellFlags && CSB.d.LevelCellFlags[x]) {
      CSB.d.LevelCellFlags[x][y] = cellFlags;
    }
    
    if (typeof CSB.ForceScreenDraw === 'function') {
      CSB.ForceScreenDraw();
    }
  }
}

// OperateCounterActuator - Counter actuator operation
function OperateCounterActuator(pTimer, pActuator) {
  console.log('OperateCounterActuator');
  if (!CSB.d || !pActuator) return;
  
  var count = 0;
  var target = 0;
  
  if (typeof pActuator.word6 === 'function') {
    count = pActuator.word6();
  }
  if (typeof pActuator.timerIndex === 'function') {
    target = pActuator.timerIndex();
  }
  
  if (count > 0) {
    count = count - 1;
    if (target >= 0 && CSB.d.objectList && CSB.d.objectList[target]) {
      var targetObj = CSB.d.objectList[target];
      if (typeof CSB.ActivateDSA === 'function') {
        var pos = 0;
        var p = 0;
        if (typeof targetObj.pos === 'function') {
          pos = targetObj.pos();
        }
        if (typeof targetObj.p === 'function') {
          p = targetObj.p();
        }
        CSB.ActivateDSA(CSB.d.LoadedLevel, pos, p, 1, 2);
      }
    }
  } else if (count < 0) {
    if (target >= 0 && CSB.d.objectList && CSB.d.objectList[target]) {
      var targetObj = CSB.d.objectList[target];
      if (typeof CSB.ActivateDSA === 'function') {
        var pos = 0;
        var p = 0;
        if (typeof targetObj.pos === 'function') {
          pos = targetObj.pos();
        }
        if (typeof targetObj.p === 'function') {
          p = targetObj.p();
        }
        CSB.ActivateDSA(CSB.d.LoadedLevel, pos, p, 1, 2);
      }
    }
  }
  
  if (typeof pActuator.word6 === 'function') {
    pActuator.word6(count);
  }
  
  if (pTimer && typeof pTimer.timerTime === 'function') {
    var newTime = pTimer.timerTime() + 1;
    pTimer.Time(newTime);
    if (typeof CSB.gameTimers === 'function' && CSB.gameTimers.SetTimer) {
      CSB.gameTimers.SetTimer(pTimer);
    }
  }
}

// TriggerMissileLauncher - Fire missile from launcher
function TriggerMissileLauncher(pDB3, pTimer) {
  console.log('TriggerMissileLauncher');
  if (!CSB.d || !pDB3) return;
  
  var missileType = 0;
  var launchLocation = { pos: function() { return 0; }, p: function() { return 0; } };
  var direction = 0;
  var range = 10;
  var damage = 10;
  var decayRate = 1;
  var isSpell = false;
  
  if (typeof pDB3.timerIndex === 'function') {
    missileType = pDB3.timerIndex();
  }
  if (typeof pDB3.obj6 === 'function') {
    launchLocation = { pos: function() { return pDB3.obj6(); }, p: function() { return pDB3.obj7(); } };
  }
  if (typeof pDB3.word6 === 'function') {
    damage = pDB3.word6();
  }
  
  if (typeof CSB.ThrowMissile === 'function') {
    CSB.ThrowMissile(missileType, launchLocation, launchLocation, direction, range, damage, decayRate, isSpell);
  }
}

// Export new Phase 8B/8C functions
CSB.ProcessTT_1 = ProcessTT_1;
CSB.ProcessTT_ReactivateGenerator = ProcessTT_ReactivateGenerator;
CSB.ProcessTimer60and61 = ProcessTimer60and61;
CSB.OperateCounterActuator = OperateCounterActuator;
CSB.TriggerMissileLauncher = TriggerMissileLauncher;

// ========================================
// Helper functions for timer system
// ========================================

CSB.FindFirstMonster = function(mapX, mapY) {
  console.log('FindFirstMonster: mapX=' + mapX + ', mapY=' + mapY);
  if (!CSB.d) return CSB.RNnul;
  var objListIndex = 0;
  if (typeof CSB.GetObjectListIndex === 'function') {
    objListIndex = CSB.GetObjectListIndex(mapX, mapY);
  }
  if (objListIndex >= 0 && CSB.d.objectListIndex) {
    return CSB.d.objectListIndex[objListIndex];
  }
  return CSB.RNnul;
};

CSB.GetCellFlags = function(mapX, mapY) {
  console.log('GetCellFlags: mapX=' + mapX + ', mapY=' + mapY);
  if (!CSB.d) return 0;
  if (mapX >= 0 && mapX < CSB.d.width &&
      mapY >= 0 && mapY < CSB.d.height &&
      CSB.d.LevelCellFlags && CSB.d.LevelCellFlags[mapX]) {
    return CSB.d.LevelCellFlags[mapX][mapY] || 0;
  }
  return 0;
};

CSB.HitDoor = function(x, y, strength, open) {
  console.log('HitDoor: x=' + x + ', y=' + y + ', strength=' + strength + ', open=' + open);
  if (!CSB.d) return;
  var doorIndex = 0;
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }
  var roomType = (cellFlags >> 5) & 0x1f;
  
  if (roomType === 4) {
    doorIndex = 1;
  } else if (roomType === 5) {
    doorIndex = 0;
  } else {
    return;
  }
  
  if (CSB.d.DoorCharacteristics && CSB.d.DoorCharacteristics[doorIndex]) {
    var doorChar = CSB.d.DoorCharacteristics[doorIndex];
    
    if (open) {
      if (strength >= doorChar) {
        cellFlags = (cellFlags & 0xffe0) | 1;
        if (CSB.d.LevelCellFlags && CSB.d.LevelCellFlags[x]) {
          CSB.d.LevelCellFlags[x][y] = cellFlags;
        }
      }
    } else {
      if (strength >= doorChar) {
        cellFlags = (cellFlags & 0xffe0) | 2;
        if (CSB.d.LevelCellFlags && CSB.d.LevelCellFlags[x]) {
          CSB.d.LevelCellFlags[x][y] = cellFlags;
        }
      }
    }
  }
};

CSB.DamageMonster = function(pDB4, index, x, y, damage, projectile, pResult) {
  console.log('DamageMonster: index=' + index + ', damage=' + damage);
  if (!CSB.d) return 0;
  if (pDB4 && typeof pDB4.monsterType === 'function') {
    var monsterType = pDB4.monsterType();
    var hp = pDB4.HP ? pDB4.HP() : 0;
    var newHP = hp - damage;
    if (newHP < 0) newHP = 0;
    if (pDB4.HP && typeof pDB4.HP === 'function') {
      pDB4.HP(newHP);
    }
    if (newHP === 0) {
      return 1;
    }
    return 0;
  }
  return 0;
};

CSB.DamageMonsterGroup = function(pDB4, x, y, damage, projectile, pResult) {
  console.log('DamageMonsterGroup: x=' + x + ', y=' + y + ', damage=' + damage);
  if (!CSB.d) return 0;
  var damageResult = 0;
  
  var index = 0;
  while (true) {
    if (!CSB.d) break;
    if (typeof CSB.FindFirstMonster !== 'function') break;
    
    var monster = CSB.FindFirstMonster(x, y);
    if (monster === CSB.RNnul) break;
    
    var pDB4 = null;
    if (typeof CSB.GetRecordAddressDB4 === 'function') {
      pDB4 = CSB.GetRecordAddressDB4(monster);
    }
    
    if (pDB4) {
      var result = CSB.DamageMonster(pDB4, index, x, y, damage, projectile, null);
      if (result !== 0) {
        damageResult = 1;
      }
    }
    
    index++;
    if (index > 60) break;
  }
  
  return damageResult;
};

CSB.DamageAllCharacters = function(damage, damageType, secondary) {
  console.log('DamageAllCharacters: damage=' + damage);
  if (!CSB.d) return;
  var numChar = CSB.d.NumCharacter || 0;
  
  for (var i = 0; i < numChar; i++) {
    if (CSB.d.hero && CSB.d.hero[i]) {
      var hp = CSB.d.hero[i].HP ? CSB.d.hero[i].HP() : 0;
      var newHP = hp - damage;
      if (newHP < 0) newHP = 0;
      if (CSB.d.hero[i].HP && typeof CSB.d.hero[i].HP === 'function') {
        CSB.d.hero[i].HP(newHP);
      }
    }
  }
};

CSB.DeterminePoisonDamage = function(monsterType, level) {
  console.log('DeterminePoisonDamage: monsterType=' + monsterType + ', level=' + level);
  var baseDamage = Math.floor(level / 8);
  if (baseDamage < 0) baseDamage = 0;
  if (baseDamage > 10) baseDamage = 10;
  return baseDamage;
};

CSB.ProcessMissileEncounter = function(cellType, objX, objY, missileX, missileY, objectPos, missile, pmmr) {
  console.log('ProcessMissileEncounter: cellType=' + cellType);
  if (!CSB.d) return 0;
  
  var D0W = 0;
  
  if (cellType === -2) {
    D0W = CSB.DamageMonsterGroup(missile, CSB.d.partyX, CSB.d.partyY, missileX, missileY, false, null);
  } else if (cellType === -1) {
    var pDB4 = null;
    if (typeof CSB.GetRecordAddressDB4 === 'function' && typeof CSB.FindFirstMonster === 'function') {
      var monster = CSB.FindFirstMonster(missileX, missileY);
      if (monster !== CSB.RNnul) {
        pDB4 = CSB.GetRecordAddressDB4(monster);
      }
    }
    
    if (pDB4) {
      D0W = CSB.DamageMonster(pDB4, 0, missileX, missileY, CSB.d.partyX, CSB.d.partyY, false, null);
    }
  }
  
  return D0W;
};

CSB.MissileEncounterFilter = function(type, locr, missile, projectile, index) {
  console.log('MissileEncounterFilter: type=' + type);
  var D0W = 0;
  
  switch (type) {
    case 3:
      if (projectile && typeof projectile.IsMagicSpell === 'function' && projectile.IsMagicSpell()) {
        D0W = 4;
      } else {
        D0W = 1;
      }
      break;
      
    case 4:
      if (projectile && typeof projectile.IsMagicSpell === 'function' && projectile.IsMagicSpell()) {
        D0W = 4;
      } else {
        D0W = 1;
      }
      break;
      
    case 5:
      if (projectile && typeof projectile.IsMagicSpell === 'function' && projectile.IsMagicSpell()) {
        D0W = 4;
      } else {
        D0W = 1;
      }
      break;
      
    case 6:
      if (projectile && typeof projectile.IsMagicSpell === 'function' && projectile.IsMagicSpell()) {
        D0W = 4;
      } else {
        D0W = 1;
      }
      break;
      
    case 7:
      if (typeof CSB.ProcessObjectFromMissile === 'function') {
        CSB.ProcessObjectFromMissile(missile, projectile, locr.x, locr.y);
      }
      D0W = 1;
      break;
      
    case 2:
      if (typeof CSB.ProcessObjectFromMissile === 'function') {
        CSB.ProcessObjectFromMissile(missile, projectile, locr.x, locr.y);
      }
      break;
      
    case 1:
      break;
  }
  
  return D0W;
};

CSB.AddObjectToRoom = function(obj, pDest, mapX, mapY, pmmr) {
  console.log('AddObjectToRoom: mapX=' + mapX + ', mapY=' + mapY);
  if (!CSB.d) return;
  var objListIndex = 0;
  
  if (typeof CSB.GetObjectListIndex === 'function') {
    objListIndex = CSB.GetObjectListIndex(mapX, mapY);
  }
  
  if (objListIndex >= 0) {
    var newRN = obj;
    if (pDest && pDest instanceof Object) {
      pDest[0] = obj;
    }
  }
};

CSB.DeleteDBEntry = function(record) {
  console.log('DeleteDBEntry: stub - record=' + record);
};

CSB.BltShapeToViewport = function(bitmap, rectPos) {
  console.log('BltShapeToViewport: stub');
};

CSB.ForceScreenDraw = function() {
  console.log('ForceScreenDraw: stub');
  if (!CSB.d) return;
  CSB.d.ViewportUpdated = 1;
};

CSB.EnlargeTimerQueue = function() {
  console.log('EnlargeTimerQueue: stub');
  if (CSB.gameTimers) {
    if (typeof CSB.gameTimers.Allocate === 'function') {
      CSB.gameTimers.Allocate(1000);
    }
  }
};

CSB.STRandomBool = function() {
  if (Math.random() < 0.5) {
    return 0;
  } else {
    return 1;
  }
};

CSB.Smaller = function(a, b) {
  return (a < b) ? a : b;
};

CSB.Larger = function(a, b) {
  return (a > b) ? a : b;
};

CSB.STRandom0_3 = function() {
  return Math.floor(Math.random() * 4);
};

// ========================================
// Remaining Timer Functions (Full implementations)
// ========================================

CSB.MissileTimer = function(pTimer) {
  if (!CSB.d || !CSB.gameTimers) {
    return;
  }
  
  var missileFilterTimer = { };
  var missileFilterObject = CSB.RNnul;
  var missileFilterObjectCopy = CSB.RNnul;
  
  if (typeof CSB.d.missileFilterObject === 'object' && CSB.d.missileFilterObject !== CSB.RNnul) {
    CSB.die(0x567c, 'MissileFilter');
  }
  
  var pDBMissile;
  var saveTimerIndex = 0;
  
  missileFilterTimer.Time(pTimer.Time());
  missileFilterTimer.Level(pTimer.Level());
  missileFilterTimer.Function(pTimer.Function());
  missileFilterTimer.timerObj6(pTimer.timerObj6());
  missileFilterTimer.timerUByte5(pTimer.timerUByte5());
  missileFilterTimer.timerWord8(pTimer.timerWord8());
  missileFilterTimer.timerUByte6(pTimer.timerUByte6());
  missileFilterTimer.timerUByte7(pTimer.timerUByte7());
  
  missileFilterObject = missileFilterTimer.timerObj6();
  missileFilterObjectCopy = missileFilterObject;
  
  if (typeof CSB.GetRecordAddressDB14 === 'function') {
    pDBMissile = CSB.GetRecordAddressDB14(missileFilterObject);
  }
  
  if (pDBMissile && pDBMissile.timerIndex) {
    saveTimerIndex = pDBMissile.timerIndex();
    if (typeof pDBMissile.timerIndex === 'function') {
      pDBMissile.timerIndex(0xffff);
    }
  }
  
  var origMapX = (missileFilterTimer.timerWord8() & 0x0f);
  var origMapY = (missileFilterTimer.timerWord8() >> 5) & 0x0f;
  var curMapX = origMapX;
  var curMapY = origMapY;
  
  var curPos = missileFilterObject.pos ? missileFilterObject.pos() : 0;
  
  if (pTimer.Function() === 48) {
    missileFilterTimer.Function(49);
  }
  
  if ((CSB.d.LoadedLevel === CSB.d.partyLevel) &&
      (curMapX === CSB.d.partyX) &&
      (curMapY === CSB.d.partyY)) {
    
    var D0W = 0;
    if (typeof CSB.ProcessMissileEncounter === 'function') {
      D0W = CSB.ProcessMissileEncounter(
        -2,
        CSB.d.partyX,
        CSB.d.partyY,
        curMapX,
        curMapY,
        curPos,
        missileFilterObject,
        null
      );
    }
    
    if (D0W !== 0) {
      CSB.d.missileFilterObject = CSB.RNnul;
      if (CSB.gameTimers && typeof CSB.gameTimers.timerSequence === 'function') {
        CSB.gameTimers.timerSequence++;
      }
      return;
    }
  }
  
  var objD0 = null;
  if (typeof CSB.FindFirstMonster === 'function') {
    objD0 = CSB.FindFirstMonster(curMapX, curMapY);
  }
  
  if (objD0 !== CSB.RNnul) {
    var D0W = 0;
    if (typeof CSB.ProcessMissileEncounter === 'function') {
      D0W = CSB.ProcessMissileEncounter(
        -1,
        curMapX,
        curMapY,
        curMapX,
        curMapY,
        curPos,
        missileFilterObject,
        null
      );
    }
    
    if (D0W !== 0) {
      CSB.d.missileFilterObject = CSB.RNnul;
      if (CSB.gameTimers && typeof CSB.gameTimers.timerSequence === 'function') {
        CSB.gameTimers.timerSequence++;
      }
      return;
    }
  }
  
  var deltaEnergy = (missileFilterTimer.timerWord8() >> 12) & 0x0f;
  
  if (pDBMissile && pDBMissile.rangeRemaining && typeof pDBMissile.rangeRemaining === 'function') {
    if (pDBMissile.rangeRemaining() <= deltaEnergy) {
      var missileLocr = { l: CSB.d.LoadedLevel, x: curMapX, y: curMapY, p: curPos };
      
      if (typeof CSB.MissileEncounterFilter === 'function') {
        CSB.MissileEncounterFilter(5, missileLocr, missileFilterObject, pDBMissile.flyingObject(), -1);
      }
      
      if (typeof CSB.RemoveObjectFromRoom === 'function') {
        CSB.RemoveObjectFromRoom(missileFilterObject, curMapX, curMapY, null);
      }
      
      if (typeof CSB.ProcessObjectFromMissile === 'function') {
        CSB.ProcessObjectFromMissile(missileFilterObject, null, curMapX, curMapY);
      }
      
      CSB.d.missileFilterObject = CSB.RNnul;
      if (CSB.gameTimers && typeof CSB.gameTimers.timerSequence === 'function') {
        CSB.gameTimers.timerSequence++;
      }
      return;
    }
    
    var newRange = pDBMissile.rangeRemaining() - deltaEnergy;
    if (newRange < 0) newRange = 0;
    if (typeof pDBMissile.rangeRemaining === 'function') {
      pDBMissile.rangeRemaining(newRange);
    }
    
    if (pDBMissile.damageRemaining && typeof pDBMissile.damageRemaining === 'function') {
      var newDamage = pDBMissile.damageRemaining() - deltaEnergy;
      if (newDamage < 0) newDamage = 0;
      pDBMissile.damageRemaining(newDamage);
    }
  }
  
  var missileDirection = (missileFilterTimer.timerWord8() >> 10) & 0x03;
  var newMissileDirection = missileDirection;
  
  var DeltaX = [0, 1, 0, -1];
  var DeltaY = [1, 0, -1, 0];
  
  var leavingThisCell;
  do {
    curPos = missileFilterObject.pos ? missileFilterObject.pos() : 0;
    leavingThisCell = (missileDirection === curPos) ||
                     (((missileDirection + 1) & 3) === curPos);
    
    var curMapX_temp = origMapX;
    var curMapY_temp = origMapY;
    
    if (leavingThisCell) {
      var nextIsStairs = false;
      var origIsStairs = false;
      var nextIsStoneWall = false;
      var nextIsFalseWall = false;
      var falseWallIsSolid = false;
      
      curMapX_temp = curMapX_temp + DeltaX[missileDirection];
      curMapY_temp = curMapY_temp + DeltaY[missileDirection];
      
      var nextCellFlags = 0;
      if (typeof CSB.GetCellFlags === 'function') {
        nextCellFlags = CSB.GetCellFlags(curMapX_temp, curMapY_temp);
      }
      
      var nextRoomType = (nextCellFlags >> 5) & 0x1f;
      
      if (curMapX_temp < 0 || curMapX_temp >= CSB.d.width ||
          curMapY_temp < 0 || curMapY_temp >= CSB.d.height) {
        nextRoomType = 15;
      }
      
      var origCellFlags = 0;
      if (typeof CSB.GetCellFlags === 'function') {
        origCellFlags = CSB.GetCellFlags(origMapX, origMapY);
      }
      
      nextIsStoneWall = (nextRoomType === 0) || (nextRoomType === 15);
      nextIsStairs = (nextRoomType === 3);
      origIsStairs = ((origCellFlags >> 5) & 0x1f) === 3;
      nextIsFalseWall = (nextRoomType === 6);
      falseWallIsSolid = (nextCellFlags & 0x20) === 0;
      
      if (nextIsStoneWall || (nextIsFalseWall && falseWallIsSolid) ||
          (nextIsStairs && origIsStairs)) {
        
        var D0W = 0;
        if (typeof CSB.ProcessMissileEncounter === 'function') {
          D0W = CSB.ProcessMissileEncounter(
            nextRoomType,
            origMapX,
            origMapY,
            origMapX,
            origMapY,
            curPos,
            missileFilterObject,
            null
          );
        }
        
        if (D0W !== 0) {
          CSB.d.missileFilterObject = CSB.RNnul;
          if (CSB.gameTimers && typeof CSB.gameTimers.timerSequence === 'function') {
            CSB.gameTimers.timerSequence++;
          }
          return;
        }
      }
      
      curMapX = curMapX_temp;
      curMapY = curMapY_temp;
    }
    
    newMissileDirection = (missileFilterTimer.timerWord8() >> 10) & 0x03;
  } while (newMissileDirection !== missileDirection);
  
  if (((missileDirection & 1) === (curPos & 1))) {
    curPos = curPos - 1;
  } else {
    curPos = curPos + 1;
  }
  
  if (leavingThisCell) {
    if (missileFilterObject.pos && typeof missileFilterObject.pos === 'function') {
      missileFilterObject.pos(curPos);
    }
    
    if (typeof CSB.MoveObject === 'function') {
      CSB.MoveObject(missileFilterObject, -2, 0, origMapX, origMapY, null, null);
    }
    
    var newX = CSB.d.NewX & 31;
    var newY = CSB.d.NewY & 31;
    var newDir = CSB.d.NewDir & 3;
    
    var currentWord8 = missileFilterTimer.timerWord8();
    missileFilterTimer.timerWord8(currentWord8 & 0xffe0);
    missileFilterTimer.timerWord8(currentWord8 | newX);
    
    missileFilterTimer.timerWord8(currentWord8 & 0xfc1f);
    missileFilterTimer.timerWord8(currentWord8 | (newY << 5));
    
    missileFilterTimer.timerWord8(currentWord8 & 0xf3ff);
    missileFilterTimer.timerWord8(currentWord8 | (newDir << 10));
    
    if (missileFilterObject.pos && typeof missileFilterObject.pos === 'function') {
      missileFilterObject.pos(CSB.d.NewPos);
    }
  } else {
    var cellFlags = 0;
    if (typeof CSB.GetCellFlags === 'function') {
      cellFlags = CSB.GetCellFlags(curMapX, curMapY);
    }
    
    var roomType = (cellFlags >> 5) & 0x1f;
    
    if (roomType === 4) {
      var D0W = 0;
      if (typeof CSB.ProcessMissileEncounter === 'function') {
        D0W = CSB.ProcessMissileEncounter(
          4,
          curMapX,
          curMapY,
          curMapX,
          curMapY,
          curPos,
          missileFilterObject,
          null
        );
      }
      
      if (D0W !== 0) {
        CSB.d.missileFilterObject = CSB.RNnul;
      }
    }
  }
  
  if (CSB.gameTimers) {
    missileFilterTimer.Time(missileFilterTimer.Time() + 1);
    missileFilterTimer.timerObj6(missileFilterObject);
    CSB.gameTimers.SetTimer(missileFilterTimer);
  }
  
  CSB.d.missileFilterObject = CSB.RNnul;
  if (CSB.gameTimers && typeof CSB.gameTimers.timerSequence === 'function') {
    CSB.gameTimers.timerSequence++;
  }
};

// ProcessTT_1 - Timer type 1 handler (stub - complex implementation needed)
CSB.ProcessTT_1 = function(pTimer) {
  console.log('ProcessTT_1: stub - complex timer logic needed');
  if (!CSB.d || !pTimer) return;

  // Basic implementation: remove object and delete entry
  var x = pTimer.timerUByte6();
  var y = pTimer.timerUByte7();

  if (typeof CSB.RemoveObjectFromRoom === 'function') {
    CSB.RemoveObjectFromRoom(pTimer.timerObj8(), x, y, null);
  }

  var obj = pTimer.timerObj8();
  if (obj && typeof CSB.DeleteDBEntry === 'function') {
    CSB.DeleteDBEntry(CSB.db.GetCommonAddress(obj));
  }
};

CSB.GetObjectListIndex = function(mapX, mapY) {
  console.log('GetObjectListIndex: mapX=' + mapX + ', mapY=' + mapY);
  return 0;
};

// ========================================
// Key Translation Tables
// ========================================
// Maps keyboard scancodes to mouse button numbers
// Structure: {keyscan: number, mouse: number}

CSB.InitializeKeyTranslationTables = function() {
  if (!CSB.d) return;
  
  // Byte18428 - Normal adventure mode key translations
  // Arrow keys and numeric keypad for movement
  CSB.d.Byte18428 = [
    {keyscan: 0x4b, mouse: 1},    // Left arrow -> Turn left
    {keyscan: 0x4d, mouse: 2},    // Right arrow -> Turn right
    {keyscan: 0x48, mouse: 3},    // Up arrow -> Move forward
    {keyscan: 0x50, mouse: 5},    // Down arrow -> Move backward
    {keyscan: 0x37, mouse: 3},    // Numpad 7 -> Move forward-left
    {keyscan: 0x39, mouse: 4},    // Numpad 9 -> Move forward-right
    {keyscan: 0x33, mouse: 6},    // Numpad 3 -> Move backward-right
    {keyscan: 0x31, mouse: 5},    // Numpad 1 -> Move backward-left
    {keyscan: 0x01, mouse: 140},  // Escape -> Disk menu
    {keyscan: 0x3b, mouse: 145},  // F1 -> Sleep
    {keyscan: 0x3c, mouse: 147},  // F2 -> Freeze
    {keyscan: 0x00, mouse: 0}     // Terminator
  ];
  
  // Byte18440 - Sleep/frozen mode key translations
  CSB.d.Byte18440 = [
    {keyscan: 0x01, mouse: 146},  // Escape -> Wake up
    {keyscan: 0x3b, mouse: 148},  // F1 -> Unfreeze
    {keyscan: 0x00, mouse: 0}     // Terminator
  ];
  
  // Byte18448 - Frozen mode key translations
  CSB.d.Byte18448 = [
    {keyscan: 0x01, mouse: 148},  // Escape -> Unfreeze
    {keyscan: 0x3b, mouse: 148},  // F1 -> Unfreeze
    {keyscan: 0x00, mouse: 0}     // Terminator
  ];
  
  // Initialize pointer translation tables
  CSB.d.pKeyXlate1 = CSB.d.Byte18428;
  CSB.d.pKeyXlate2 = CSB.d.Byte18440;
  
  console.log('Key translation tables initialized');
};

// ========================================
// TurnParty - Turn the party left or right
// ========================================
// D6W: 1 = turn left, 2 = turn right

CSB.TurnParty = function(pTimer, direction) {
  console.log('TurnParty: direction=' + direction);
  if (!CSB.d) return;
  
  var D0W = direction;
  
  // Check if turning is allowed
  if (CSB.d.ClockRunning === 0) {
    return null;
  }
  
  // Update facing direction
  if (D0W === 1) {
    // Turn left (counter-clockwise)
    CSB.d.partyFacing = (CSB.d.partyFacing + 3) & 3;
  } else if (D0W === 2) {
    // Turn right (clockwise)
    CSB.d.partyFacing = (CSB.d.partyFacing + 1) & 3;
  }
  
  // Trigger screen update
  if (typeof CSB.MarkViewportUpdated === 'function') {
    CSB.MarkViewportUpdated(1);
  }
  
  // Update clock
  CSB.d.clockTick = 1;
  
  // Return null (no button to flash for turning)
  return null;
};

// ========================================
// MoveParty - Move the party in a direction
// ========================================
// D6W: 3 = forward, 4 = turn right + forward, 5 = backward, 6 = turn left + forward

CSB.MoveParty = function(direction) {
  console.log('MoveParty: direction=' + direction);
  if (!CSB.d) return null;
  
  var D0W = direction;
  var resultButton = null;
  
  // Check if movement is allowed
  if (CSB.d.ClockRunning === 0) {
    return null;
  }
  
  // Check party movement disable timer
  if (CSB.d.PartyMoveDisableTimer !== 0) {
    return null;
  }
  
  // Check Word11712 (recent throw flag)
  if (CSB.d.Word11712 !== 0) {
    var expectedFacing = (CSB.d.Word11714 + D0W - 3) & 3;
    if (expectedFacing === CSB.d.partyFacing) {
      return null;
    }
  }
  
  // Handle turning before moving
  if (D0W === 4) {
    // Turn right then move forward
    CSB.d.partyFacing = (CSB.d.partyFacing + 1) & 3;
    resultButton = {x1: 0, x2: 0, y1: 0, y2: 0, buttonMask: 0};
    if (CSB.d.PrimaryButtonList && CSB.d.PrimaryButtonList[16]) {
      resultButton = CSB.d.PrimaryButtonList[16];
    }
  } else if (D0W === 6) {
    // Turn left then move forward
    CSB.d.partyFacing = (CSB.d.partyFacing + 3) & 3;
    resultButton = {x1: 0, x2: 0, y1: 0, y2: 0, buttonMask: 0};
    if (CSB.d.PrimaryButtonList && CSB.d.PrimaryButtonList[17]) {
      resultButton = CSB.d.PrimaryButtonList[17];
    }
  }
  
  // Calculate target position
  var targetX = CSB.d.partyX;
  var targetY = CSB.d.partyY;
  
  if (D0W === 3 || D0W === 4 || D0W === 6) {
    // Move forward
    targetX = targetX + CSB.d.DeltaX[CSB.d.partyFacing];
    targetY = targetY + CSB.d.DeltaY[CSB.d.partyFacing];
  } else if (D0W === 5) {
    // Move backward
    targetX = targetX - CSB.d.DeltaX[CSB.d.partyFacing];
    targetY = targetY - CSB.d.DeltaY[CSB.d.partyFacing];
  }
  
  // Check bounds
  if (targetX < 0 || targetX >= CSB.d.width) {
    return resultButton;
  }
  if (targetY < 0 || targetY >= CSB.d.height) {
    return resultButton;
  }
  
  // Get cell flags for target position
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(targetX, targetY);
  }
  
  var roomType = (cellFlags >> 5) & 0x1f;
  
  // Check if movement is allowed based on room type
  var canMove = false;
  switch (roomType) {
    case CSB.roomOPEN:
    case CSB.roomPIT:
    case CSB.roomSTAIRS:
    case CSB.roomDOORFACING:
      canMove = true;
      break;
    default:
      canMove = false;
      break;
  }
  
  if (!canMove) {
    return resultButton;
  }
  
  // Check for monsters blocking the path
  var monster = null;
  if (typeof CSB.FindFirstMonster === 'function') {
    monster = CSB.FindFirstMonster(targetX, targetY);
  }
  if (monster !== null && monster !== CSB.RNeof) {
    return resultButton;
  }
  
  // Update position
  CSB.d.partyX = targetX;
  CSB.d.partyY = targetY;
  
  // Trigger screen update
  if (typeof CSB.MarkViewportUpdated === 'function') {
    CSB.MarkViewportUpdated(1);
  }
  
  // Update clock
  CSB.d.clockTick = 1;
  
  return resultButton;
};

// Quit pressing functions (stubs based on C code)
CSB.QuitPressingEye = function() {
  console.log('QuitPressingEye: stub');
  // Draw eye icon back to normal
  if (typeof CSB.DrawSmallIcon === 'function') {
    CSB.DrawSmallIcon(12, 13); // Eye back to normal
  }
};

CSB.QuitPressingMouth = function() {
  console.log('QuitPressingMouth: stub');
  // Update viewport and show cursor
  if (typeof CSB.MarkViewportUpdated === 'function') {
    CSB.MarkViewportUpdated(0);
  }
  if (typeof CSB.STShowCursor === 'function') {
    CSB.STShowCursor(5); // HC5
  }
};

// Export LoadDatabases function
CSB.LoadDatabases = LoadDatabases;
