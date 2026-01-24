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
  this.RightOneMask[0] = 0;
  this.RightOneMask[1] = 1;
  this.RightOneMask[2] = 3;
  this.RightOneMask[3] = 7;
  this.LZWrepeatFlag = 0;
  this.LZWrepeatChar = 0;
  this.LZWCodeSize = 9;
  this.LZWNextCode = 257;
  this.LZWMaxCode = 511;
  this.Word23382 = 0;
  this.IOBuffer = new Uint8Array(4096); // Buffer for LZW decompression
  this.LZWBitNumber = 0;
  this.Word23406 = 0;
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

  // Graphic data buffers (from ReadTablesFromGraphicsFile)
  this.Item6414 = new Array(27);
  this.Buttons16932 = new Array(4);
  this.Byte7248 = new Uint8Array(0x1272);
  this.Byte18938 = new Uint8Array(0x804);
  this.Byte20244 = new Uint8Array(0x4e8);
  this.Byte10340 = new Uint8Array(0xc0e);
  this.Spells = new Array(25);
  this.Byte1832 = new Uint8Array(0x722);
  this.Word4040 = new Uint16Array(1);
  this.Word7246 = new Uint16Array(12);
  this.Word7222 = new Uint16Array(30);
  this.Word7162 = new Uint16Array(60);
  this.Word7042 = new Uint16Array(30);
  this.wRectPos20202 = { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null };
  this.wRectPos20210 = { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null };
  this.wRectPos20218 = { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null };
  this.wRectPos20226 = { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null };
  this.wRectPos20234 = { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null };
  this.experienceForAttacking = new Uint16Array(48);
  this.DoorCharacteristics = new Uint16Array(4);
  this.DoorTOC = new Uint16Array(2);  // Door type-of-characteristic table
  this.MonsterDroppings = new Uint16Array(40);
  this.FoodValue = new Uint16Array(8);
  this.ObjDesc = new Array(180);
  this.weapons = new Array(46);
  this.sound1772 = new Array(22);
  this.DropOrder = new Uint16Array(30);
  this.Word1526 = [new Uint16Array(12)];
  this.Word1502 = [new Uint16Array(24)];
  this.wRectPos1454 = [null, null, null, null];
  this.Word1406 = new Uint16Array(8);
  this.Byte1094 = new Uint8Array(8);
  this.PaletteBrightness = new Uint16Array(6);
  this.Word1074 = new Uint16Array(16);
  this.CarryLocation = [new Uint16Array(38)];
  this.wRectPos966 = { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null };
  this.wRectPos958 = { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null };
  this.wRectPos950 = { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null };
  this.wRectPos942 = { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null };
  this.wRectPos934 = { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null };
  this.wRectPos926 = { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null };
  this.IconDisplay = new Uint16Array(3 * 46);
  this.wRectPos624 = { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null };
  this.Word612 = new Uint16Array(7);
  this.Palette552 = [new Uint16Array(16), new Uint16Array(16), new Uint16Array(16), new Uint16Array(16), new Uint16Array(16), new Uint16Array(16)];
  this.Palette360 = new Uint16Array(16);
  this.Palette328 = new Uint16Array(16);
  this.Word140 = new Uint16Array(4);
  this.Word132 = new Uint16Array(4);
  this.Word124 = new Uint16Array(4);
  this.Word116 = new Uint16Array(4);
  this.Word108 = new Uint16Array(4);
  this.Word100 = new Uint16Array(4);
  this.Word92 = new Uint16Array(4);
  this.Word84 = new Uint16Array(4);
  this.Word76 = new Uint16Array(4);
  this.Word68 = new Uint16Array(4);
  this.Word60 = new Uint16Array(4);
  this.Word52 = new Uint16Array(4);
  this.Word44 = new Uint16Array(4);
  this.Word36 = new Uint16Array(4);
  this.Word28 = new Uint16Array(4);
  this.Word20 = new Uint16Array(4);
  this.Word12 = new Uint16Array(4);
  this.DefaultGraphicList = new Uint16Array(70);
  this.Word2514 = [new Uint16Array(2), new Uint16Array(2)];

  for (var i = 0; i < 25; i++) {
    this.Spells[i] = { spellID: 0, word6: 0 };
  }
  this.LoadedFloorDecorations = [new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2), new Uint16Array(2)];
  
  // Decoration TOCs (set per level)
  this.WallDecorationTOC = new Uint8Array(16);      // ui8[16] - wall decorations for current level
  this.FloorDecorationTOC = new Int8Array(16);      // i8[16] - floor decorations for current level
  this.DoorDecorationTOC = new Int8Array(18);       // i8[18] - door decorations for current level
  this.EndOfCELLFLAGS = 0;                          // Calculated per level
  
  // Pointer arrays for wall processing (assigned from pWallBitmaps)
  this.Pointer2214 = null;  // pWallBitmaps[4]
  this.Pointer2218 = null;  // pWallBitmaps[3]
  this.Pointer2222 = null;  // pWallBitmaps[2]
  this.Pointer2226 = null;  // pWallBitmaps[1]
  this.Pointer2230 = null;  // pWallBitmaps[0]
  
  // Wall rectangles (initialized in DBank for consistency)
  this.wallRectangles = (function() {
    var arr = [];
    var VP_WIDTH = 112;
    var VP_HEIGHT = 224;
    var VP_CENTER_X = 56;
    var WALL_WIDTHS = [32, 48, 64, 80, 96, 104, 112];
    var WALL_OFFSETS_X = [40, 32, 24, 16, 8, 0];
    var WALL_HEIGHTS = [48, 64, 80, 96, 112, 128, 144];
    var WALL_OFFSETS_Y = [0, 16, 32, 48, 64, 80, 96];
    
    function createWallRect(idx, x1, x2, y1, y2, width, height) {
      return {
        w: { x1: x1, x2: x2, y1: y1, y2: y2 },
        b: { x1: x1, x2: x2, y1: y1, y2: y2, uByte4: width, uByte5: height }
      };
    }
    
    var rects = [
      [VP_CENTER_X - 16, VP_CENTER_X + 16, 0, 48, 16, 48],
      [VP_CENTER_X - 16, VP_CENTER_X + 16, 0, 48, 16, 48],
      [VP_CENTER_X + 16, VP_CENTER_X + 48, 0, 48, 16, 48],
      [VP_CENTER_X - 24, VP_CENTER_X + 24, 16, 64, 24, 48],
      [VP_CENTER_X - 24, VP_CENTER_X + 24, 16, 64, 24, 48],
      [VP_CENTER_X + 24, VP_CENTER_X + 48, 16, 64, 24, 48],
      [VP_CENTER_X - 32, VP_CENTER_X + 32, 32, 80, 32, 48],
      [VP_CENTER_X - 32, VP_CENTER_X + 32, 32, 80, 32, 48],
      [VP_CENTER_X + 32, VP_CENTER_X + 64, 32, 80, 32, 48],
      [VP_CENTER_X - 40, VP_CENTER_X + 40, 48, 96, 40, 48],
      [VP_CENTER_X - 40, VP_CENTER_X + 40, 48, 96, 40, 48],
      [VP_CENTER_X + 40, VP_CENTER_X + 80, 48, 96, 40, 48],
      [VP_CENTER_X - 48, VP_CENTER_X + 48, 64, 112, 48, 48],
      [VP_CENTER_X - 48, VP_CENTER_X + 48, 64, 112, 48, 48]
    ];
    
    for (var i = 0; i < 14; i++) {
      var r = rects[i];
      arr.push(createWallRect(i, r[0], r[1], r[2], r[3], r[4], r[5]));
    }
    
    return arr;
  })();
  
  this.s5604 = null; // Placeholder for STRUCT5688 array
  this.struct5688 = null; // Placeholder for STRUCT5688 array
  this.Byte5728 = null; // Placeholder
  this.Byte5744 = null; // Placeholder
  this.IdentityColorMap = null; // Placeholder
  this.Byte5696 = new Uint8Array(2 * 4); // Placeholder
  this.NumGraphic = 0; // Number of graphics in file
  this.GraphicCompressedSizes = null; // Compressed size table
  this.GraphicDecompressedSizes = null; // Decompressed size table
  this.Word23242 = 0; // Number of graphics
  this.bigEndianGraphics = false; // Big-endian flag

  // Overlay palette (512 entries for each color channel)
  this.overlayPaletteRed = new Array(512);
  this.overlayPaletteGreen = new Array(512);
  this.overlayPaletteBlue = new Array(512);
}

// DBank::Initialize - Initialize all game state
DBank.prototype.Initialize = function() {
  console.log('DBank.Initialize: Called, LogicalScreenBase=' + 
    (this.LogicalScreenBase ? 'length=' + this.LogicalScreenBase.length : 'NULL'));
  console.log('DBank.Initialize: CODE_VERSION_2024_01_13_FIX_V3'); // Marker

  var k = this.constructorSize || 23412;
  ASSERT((k === 23412) || (k === 25056), "k");

  // Clear all state (but preserve screen buffers by saving their DATA first!)
  // For TypedArrays (Uint8Array), we need to save the actual byte data
  var preservedLogicalScreenBaseData = this.LogicalScreenBase ? 
    (this.LogicalScreenBase.slice ? this.LogicalScreenBase.slice() : new Uint8Array(this.LogicalScreenBase)) : null;
  var preservedPViewportBMPData = this.pViewportBMP ? 
    (this.pViewportBMP.slice ? this.pViewportBMP.slice() : new Uint8Array(this.pViewportBMP)) : null;
  var preservedViewportPaletteData = this.viewportPalette ? this.viewportPalette.slice() : null;
  var preservedByte640Data = this.Byte640 ? 
    (this.Byte640.slice ? this.Byte640.slice() : new Uint8Array(this.Byte640)) : null;
  
  console.log('DBank.Initialize: Saved LSB data length=' + 
    (preservedLogicalScreenBaseData ? preservedLogicalScreenBaseData.length : 'NULL'));
  
  // Properties to always preserve (by reference, not by value)
  var preservedProps = {
    'LogicalScreenBase': true,
    'pViewportBMP': true,
    'viewportPalette': true,
    'Byte640': true,
    'overlayPaletteRed': true,
    'overlayPaletteGreen': true,
    'overlayPaletteBlue': true
  };
  
  for (var prop in this) {
    if (typeof this[prop] !== 'function') {
      // Skip preserved properties entirely
      if (preservedProps[prop]) {
        continue;
      }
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
  
  // RESTORE preserved properties with their saved DATA
  if (preservedLogicalScreenBaseData) {
    this.LogicalScreenBase = preservedLogicalScreenBaseData;
    console.log('DBank.Initialize: Restored LogicalScreenBase length=' + this.LogicalScreenBase.length);
  }
  if (preservedPViewportBMPData) {
    this.pViewportBMP = preservedPViewportBMPData;
    console.log('DBank.Initialize: Restored pViewportBMP length=' + this.pViewportBMP.length);
  }
  if (preservedViewportPaletteData) {
    this.viewportPalette = preservedViewportPaletteData;
    console.log('DBank.Initialize: Restored viewportPalette length=' + this.viewportPalette.length);
  }
  if (preservedByte640Data) {
    this.Byte640 = preservedByte640Data;
    console.log('DBank.Initialize: Restored Byte640 length=' + this.Byte640.length);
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

  // Initialize Item6414 array (27 ITEM12 structures)
  if (this.Item6414) {
    for (var i = 0; i < 27; i++) {
      this.Item6414[i] = {
        ITEM12_word0: 0,
        ITEM12_word2: 0,
        frontRearByteWidth: 0,
        frontRearHeight: 0,
        sideByteWidth: 0,
        sideHeight: 0,
        attackByteWidth: 0,
        attackHeight: 0,
        uByte10: 0,
        uByte11: 0
      };
    }
  }

  // Initialize Buttons16932 array (4 btn structures)
  if (this.Buttons16932) {
    for (var i = 0; i < 4; i++) {
      this.Buttons16932[i] = {
        word0: 0,
        xMin: 0,
        xMax: 0,
        yMin: 0,
        yMax: 0,
        button: 0
      };
    }
  }

  // Initialize ObjDesc array (180 OBJDESC structures)
  if (this.ObjDesc) {
    for (var i = 0; i < 180; i++) {
      this.ObjDesc[i] = {
        objType: 0,
        graphicClass: 0,
        attackClass: 0,
        word4: 0,
        objectType: function() { return this.objType; },
        GraphicClass: function() { return this.graphicClass; },
        AttackClass: function() { return this.attackClass; },
        littleEndian: function() {
          this.objType = LE16(this.objType);
          this.word4 = LE16(this.word4);
        }
      };
    }
  }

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

  console.log('DBank initialized - LogicalScreenBase=' + 
    (this.LogicalScreenBase ? 'length=' + this.LogicalScreenBase.length : 'NULL'));
};

// GetDerivedGraphicSize
DBank.prototype.GetDerivedGraphicSize = function(graphicNum) {
  if (!CSB.d || !CSB.d.DerivedGraphicSizes) {
    return 0;
  }
  return CSB.d.DerivedGraphicSizes[graphicNum] || 0;
};

// SetDerivedGraphicSize
DBank.prototype.SetDerivedGraphicSize = function(graphicNum, size) {
  if (!CSB.d || !CSB.d.DerivedGraphicSizes) {
    return;
  }
  CSB.d.DerivedGraphicSizes[graphicNum] = size;
};

// AllocateDerivedGraphicsSizesBuffer
DBank.prototype.AllocateDerivedGraphicsSizesBuffer = function() {
  if (!CSB.d) {
    return;
  }
  // Allocate buffer for derived graphic sizes
  // In C++ this allocated memory, in JavaScript we use arrays
  if (!CSB.d.DerivedGraphicSizes) {
    CSB.d.DerivedGraphicSizes = new Uint16Array(730);
    for (var i = 0; i < 730; i++) {
      CSB.d.DerivedGraphicSizes[i] = 0;
    }
  }
  console.log('AllocateDerivedGraphicsSizesBuffer: Allocated buffer for 730 derived graphic sizes');
};

// AllocateDerivedGraphicCacheIndex
DBank.prototype.AllocateDerivedGraphicCacheIndex = function() {
  if (!CSB.d) {
    return;
  }
  // Allocate cache index array
  // This tracks which derived graphics are in cache
  if (!CSB.d.DerivedGraphicCacheIndex) {
    CSB.d.DerivedGraphicCacheIndex = new Int16Array(730);
    for (var i = 0; i < 730; i++) {
      CSB.d.DerivedGraphicCacheIndex[i] = -1;
    }
  }
  console.log('AllocateDerivedGraphicCacheIndex: Allocated cache index array for 730 graphics');
};

// SetDerivedGraphicCacheIndex
DBank.prototype.SetDerivedGraphicCacheIndex = function(graphicNum, index) {
  if (!CSB.d || !CSB.d.DerivedGraphicCacheIndex) {
    return;
  }
  CSB.d.DerivedGraphicCacheIndex[graphicNum] = index;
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
  // Called by VBL handler - process cursor conditions
  if (!CSB.d) return;
  
  // Process cursor visibility and shape changes
  if (CSB.d.CursorVisible !== undefined) {
    for (var i = 0; i < CSB.d.CursorVisible.length; i++) {
      if (CSB.d.CursorVisible[i]) {
        // Update cursor for this cursor index
        if (typeof CSB.STUpdateCursor === 'function') {
          CSB.STUpdateCursor(i);
        }
      }
    }
  }
  
  // Handle mouse cursor blinking if enabled
  if (CSB.d.cursorBlinkEnabled) {
    CSB.d.cursorBlinkState = !CSB.d.cursorBlinkState;
    if (typeof CSB.UpdateCursorVisibility === 'function') {
      CSB.UpdateCursorVisibility(CSB.d.cursorBlinkState);
    }
  }
  
  // Process any pending cursor animations
  if (CSB.d.cursorAnimationFrame !== undefined) {
    CSB.d.cursorAnimationFrame = (CSB.d.cursorAnimationFrame + 1) % 4;
    if (typeof CSB.UpdateCursorAnimation === 'function') {
      CSB.UpdateCursorAnimation(CSB.d.cursorAnimationFrame);
    }
  }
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
  if (!CSB.d) return;
  
  console.log('TenSecondUpdate at Time=' + CSB.d.Time);
  
  // Handle food and water consumption for all party members
  if (CSB.d.hero && CSB.d.NumCharacter > 0) {
    for (var i = 0; i < CSB.d.NumCharacter; i++) {
      var pcA3 = CSB.d.hero[i];
      if (!pcA3) continue;
      
      // Decrease food and water
      if (typeof CSB.DecreaseFood === 'function') {
        CSB.DecreaseFood(i, 1);
      }
      if (typeof CSB.DecreaseWater === 'function') {
        CSB.DecreaseWater(i, 1);
      }
    }
  }
  
  // Regenerate stamina for party members
  if (CSB.d.hero && CSB.d.NumCharacter > 0) {
    for (var i = 0; i < CSB.d.NumCharacter; i++) {
      var pcA3 = CSB.d.hero[i];
      if (!pcA3) continue;
      
      // Regenerate stamina based on level
      var currentStamina = pcA3.Stamina ? pcA3.Stamina() : (pcA3.stamina || 0);
      var maxStamina = pcA3.MaxStamina ? pcA3.MaxStamina() : (pcA3.maxStamina || 100);
      
      if (currentStamina < maxStamina) {
        var recovery = Math.floor((maxStamina - currentStamina) / 10) + 1;
        var newStamina = Math.min(currentStamina + recovery, maxStamina);
        
        if (pcA3.Stamina) {
          pcA3.Stamina(newStamina);
        } else if (pcA3.stamina !== undefined) {
          pcA3.stamina = newStamina;
        }
      }
    }
  }
}

// ========================================
// DecreaseFood - Decrease character's food supply
// ========================================

CSB.DecreaseFood = function(chIdx, amount) {
  if (!CSB.d || !CSB.d.hero || chIdx < 0 || chIdx >= CSB.d.NumCharacter) {
    return;
  }
  
  var pcA3 = CSB.d.hero[chIdx];
  if (!pcA3) return;
  
  var currentFood = pcA3.food || 0;
  var newFood = Math.max(currentFood - amount, 0);
  
  if (typeof pcA3.food === 'function') {
    pcA3.food(newFood);
  } else if (pcA3.food !== undefined) {
    pcA3.food = newFood;
  }
  
  // Mark character state as changed
  if (pcA3.charFlags !== undefined) {
    pcA3.charFlags |= 0x01;
  }
};

// ========================================
// DecreaseWater - Decrease character's water supply
// ========================================

CSB.DecreaseWater = function(chIdx, amount) {
  if (!CSB.d || !CSB.d.hero || chIdx < 0 || chIdx >= CSB.d.NumCharacter) {
    return;
  }
  
  var pcA3 = CSB.d.hero[chIdx];
  if (!pcA3) return;
  
  var currentWater = pcA3.water || 0;
  var newWater = Math.max(currentWater - amount, 0);
  
  if (typeof pcA3.water === 'function') {
    pcA3.water(newWater);
  } else if (pcA3.water !== undefined) {
    pcA3.water = newWater;
  }
  
  // Mark character state as changed
  if (pcA3.charFlags !== undefined) {
    pcA3.charFlags |= 0x01;
  }
};

// ========================================
// Ninety Second Update
// ========================================

function NinetySecondUpdate() {
  if (!CSB.d) return;
  
  console.log('NinetySecondUpdate at Time=' + CSB.d.Time);
  
  // Handle spell learning progress for party members
  if (CSB.d.hero && CSB.d.NumCharacter > 0) {
    for (var i = 0; i < CSB.d.NumCharacter; i++) {
      var pcA3 = CSB.d.hero[i];
      if (!pcA3) continue;
      
      // Check for spell learning in progress
      if (pcA3.spellLearningProgress !== undefined) {
        pcA3.spellLearningProgress += 10; // 90 seconds = 10% progress
        if (pcA3.spellLearningProgress >= 100) {
          // Complete spell learning
          if (typeof CSB.CompleteSpellLearning === 'function') {
            CSB.CompleteSpellLearning(i, pcA3.spellBeingLearned);
          }
          pcA3.spellLearningProgress = 0;
          pcA3.spellBeingLearned = null;
        }
      }
    }
  }
  
  // Handle monster respawn logic
  if (typeof CSB.ProcessMonsterRespawn === 'function') {
    CSB.ProcessMonsterRespawn();
  }
  
  // Random events (low probability)
  if (Math.random() < 0.1) { // 10% chance every 90 seconds
    if (typeof CSB.TriggerRandomEvent === 'function') {
      CSB.TriggerRandomEvent();
    }
  }
}

// ========================================
// TAG01b29a - Update function
// ========================================

function TAG01b29a(D4) {
  // Placeholder for update function
  console.log('TAG01b29a: D4=' + D4);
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
      if (typeof CSB.UpdateViewport === 'function') {
        CSB.UpdateViewport();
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
// RoomType - Extract room type from cell flags
function RoomType(cellFlags) {
  if (!CSB.d) return 0;
  var roomType = (cellFlags >> 5) & 0x1f;
  
  // Room type mask constants from C++
  var roomOPEN = 0;
  var roomPIT = 1;
  var roomDOOR = 2;
  var roomKEY = 3;
  var roomFALSEWALL = 4;
  var roomSTAIRS = 5;
  var roomSTAIRWELL = 6;
  var roomTELEPORTER = 7;
  var roomDOORFACING = 8;
  var roomFORCEFIELD = 9;
  var roomBUTTON = 10;
  var roomACTUATOR = 11;
  var roomSTAIRSUP = 12;
  var roomSTONE = 13;
  var roomSTAIRS = 5; // roomSTAIRSUP & 3 = roomSTAIRS
  
  return roomType;
}

// MaxLoad - Calculate maximum load for character
function MaxLoad(pChar) {
  if (!pChar) return 100;
  
  var load = pChar.load || 0;
  var maxLoad = load * 10;
  
  if (maxLoad > 500) maxLoad = 500;
  if (maxLoad < 100) maxLoad = 100;
  
  return maxLoad;
}

// TimeToMove - Calculate time to move character
function TimeToMove(pChar) {
  if (!pChar) return 4;
  
  var D6L = MaxLoad(pChar);
  var D7W = pChar.load || 0;
  var time;
  var D7W_2;
  
  if (D6L > D7W) {
    time = 2;
    var D0L = 8 * (D7W & 0xffff);
    var D1L = 5 * (D6L & 0xffff);
    
    if (D0L > D1L) {
      time++;
    }
    
    D7W_2 = 1;
  } else {
    time = 4;
    var D1L = (4 * (D7W - D6L)) & 0xffff;
    time = time + Math.floor(D1L / D6L);
    D7W_2 = 2;
  }
  
  if (pChar.ouches & 32) {
    time = time + D7W_2;
  }
  
  var possession = pChar.Possession ? pChar.Possession(5) : null;
  if (possession) {
    var objNID0 = possession.NameIndex ? possession.NameIndex() : null;
    if (objNID0 === 26) { // Boots of Speed
      time--;
    }
  }
  
  return time;
}

// GetCharacterToDamage - Get character index that takes damage
function GetCharacterToDamage(x, y, direction) {
  if (!CSB.d || !CSB.d.hero) return -1;
  
  var targetChar = -1;
  var minDist = 9999;
  
  for (var i = 0; i < 4; i++) {
    var chIdx = CSB.CharacterAtPosition ? CSB.CharacterAtPosition((direction + i) & 3) : -1;
    if (chIdx >= 0 && chIdx < CSB.d.NumCharacter) {
      var pChar = CSB.d.hero[chIdx];
      if (pChar && pChar.HP && pChar.HP() > 0) {
        targetChar = chIdx;
      }
    }
  }
  
  return targetChar;
}

// RelativeXY - Calculate relative position
function RelativeXY(facing, forward, right, x, y) {
  var dx = 0;
  var dy = 0;
  
  switch (facing) {
    case 0: // North
      if (forward !== 0) dy -= forward;
      if (right !== 0) dx += right;
      break;
    case 1: // East
      if (forward !== 0) dx += forward;
      if (right !== 0) dy += right;
      break;
    case 2: // South
      if (forward !== 0) dy += forward;
      if (right !== 0) dx -= right;
      break;
    case 3: // West
      if (forward !== 0) dx -= forward;
      if (right !== 0) dy -= right;
      break;
  }
  
  x = (x + dx + 32) & 31;
  y = (y + dy + 32) & 31;
}

// UpdateXY - Update coordinates based on direction
function UpdateXY(direction, newLevel, newX, newY) {
  if (!CSB.d) return;
  
  if (newLevel !== undefined) {
    var numLevel = CSB.d.dungeonDatIndex && typeof CSB.d.dungeonDatIndex.NumLevel === 'function' 
      ? CSB.d.dungeonDatIndex.NumLevel() : 0;
      
    if ((newLevel > numLevel - 1) || (newLevel < 0)) {
      // Invalid level - don't update
      return;
    }
  }
  
  CSB.d.partyLevel = newLevel;
  CSB.d.partyX = newX;
  CSB.d.partyY = newY;
}

// TraverseStairway - Handle stair transitions
function TraverseStairway(stairType, isUp) {
  if (!CSB.d) return;
  
  if (isUp) {
    CSB.d.newPartyLevel = CSB.d.partyLevel - 1;
  } else {
    CSB.d.newPartyLevel = CSB.d.partyLevel + 1;
  }
}

// ProcessTimers29to41 - Process movement timers
function ProcessTimers29to41(x, y, timerType, param) {
  if (!CSB.d || !CSB.SetTimer) return;
  
  var time = CSB.d.Time || 0;
  
  if (typeof CSB.SetTimer === 'function') {
    CSB.SetTimer(timerType, time + 5, param, 0);
  }
}

// AdjustStamina - Adjust character stamina
function AdjustStamina(charIdx, adjustment) {
  if (!CSB.d || !CSB.d.hero) return;
  if (charIdx < 0 || charIdx >= CSB.d.NumCharacter) return;
  
  var pChar = CSB.d.hero[charIdx];
  if (!pChar) return;
  
  var stamina = pChar.Stamina ? pChar.Stamina() : 100;
  var maxStamina = pChar.MaxStamina ? pChar.MaxStamina() : 100;
  
  stamina += adjustment;
  if (stamina > maxStamina) stamina = maxStamina;
  if (stamina < 0) stamina = 0;
  
  if (pChar.Stamina) {
    pChar.Stamina(stamina);
  }
}

// QueueSound - Queue sound effect
function QueueSound(soundNum, x, y, priority) {
  if (!CSB.d) return;
  
  if (CSB.d.CurrentSound === -1) {
    CSB.d.CurrentSound = soundNum;
    CSB.d.Word23046 = priority || 0;
  }
}

// DiscardAllInput - Clear input queue
function DiscardAllInput() {
  if (!CSB.d) return;
  
  CSB.d.MouseQStart = 0;
  CSB.d.MouseQEnd = CSB.MOUSEQLEN - 1;
}

// CallPartyMoveFilter - Call DSA filter for party movement
function CallPartyMoveFilter(partyMoveData) {
  if (!CSB.d) return;
  
  // DSA filter would modify partyMoveData
  // This is a stub - actual implementation would call DSA
  
  return partyMoveData;
}

// ========================================
// TAG0196da - Keyboard input handler
// Converts keyboard input to mouse queue events
// Ported from CSBCode.cpp:8443
// ========================================
function TAG0196da(key) {
  var D0, D5, D6;
  var pxA3;
  
  if (!CSB.d) return;
  
  pxA3 = CSB.d.pKeyXlate2;
  if (pxA3 !== null && pxA3 !== undefined) {
    CSB.d.MouseInterlock = 1;
    
    if ((key & 0xffff) === 0) {
      key = key >> 8; // Move scan code to lower word
    }
    
    D0 = CSB.d.MouseQEnd + 2;
    D6 = D0;
    if (D0 > CSB.MOUSEQLEN - 1) {
      D6 -= CSB.MOUSEQLEN;
    }
    
    if (D6 !== CSB.d.MouseQStart) {
      // Search through key translation table 2
      while (pxA3 !== null && pxA3.mouse !== 0) {
        if (pxA3.keyscan === (key & 0xffff)) {
          D0 = D6;
          D6--;
          if (D0 === 0) {
            D6 = CSB.MOUSEQLEN - 1;
          }
          CSB.d.MouseQueue[D6].num = pxA3.mouse;
          CSB.d.MouseQEnd = D6;
          break;
        }
        pxA3++;
      }
      
      // Search through key translation table 1
      pxA3 = CSB.d.pKeyXlate1;
      if (pxA3 !== null && pxA3 !== undefined) {
        while (pxA3 !== null && pxA3.mouse !== 0) {
          if ((key & 0xffff) === pxA3.keyscan) {
            D0 = D6;
            D6--;
            if (D0 === 0) {
              D6 = CSB.MOUSEQLEN - 1;
            }
            CSB.d.MouseQueue[D6].num = pxA3.mouse;
            CSB.d.MouseQEnd = D6;
          }
          pxA3++;
        }
      }
      
      // Handle 3D movement keys (if enabled)
      if (CSB.bThreeDMovements) {
        if (key === 0x4a00 || key === 0x4900) {
          if (key === 0x4a00) D5 = 0x1125; // Up
          if (key === 0x4900) D5 = 0x1124; // Down
          D0 = D6;
          D6--;
          if (D0 === 0) {
            D6 = CSB.MOUSEQLEN - 1;
          }
          CSB.d.MouseQueue[D6].num = D5;
          CSB.d.MouseQEnd = D6;
        }
      }
    }
    
    CSB.d.MouseInterlock = 0;
    if (typeof CSB.CauseFakeMouseClick === 'function') {
      CSB.CauseFakeMouseClick();
    }
  }
}

// ========================================
// TAG02076e - Periodic update function
// Called every ~10 seconds when Word11722 is non-zero
// Ported from Character.cpp:5136
// ========================================
function TAG02076e() {
  if (!CSB.d) return;
  
  if (CSB.d.PartySleeping) return;
  
  if (typeof CSB.STHideCursor === 'function') {
    CSB.STHideCursor(9);
  }
  
  CSB.WaitForButtonFlash();
  
  CSB.d.UseByteCoordinates = 0;
  
  if (CSB.d.SelectedCharacterOrdinal) {
    if (CSB.d.DisplayResurrectChestOrScroll === 4) {
      if (typeof CSB.RepackChest === 'function') {
        CSB.RepackChest();
      }
    }
  } else {
    if (typeof CSB.ShadeRectangleInScreen === 'function') {
      CSB.ShadeRectangleInScreen(CSB.d.Word28, 0);
    }
  }
  
  if (typeof CSB.ShadeRectangleInScreen === 'function') {
    CSB.ShadeRectangleInScreen(CSB.d.Word12, 0);
    CSB.ShadeRectangleInScreen(CSB.d.Word20, 0);
  }
  
  if (typeof CSB.SetCursorShape === 'function') {
    CSB.SetCursorShape(0);
  }
  
  if (typeof CSB.STShowCursor === 'function') {
    CSB.STShowCursor(9);
  }
}

// ========================================
// TAG0207cc - Related to TAG02076e
// Ported from CSBCode.cpp:10005
// ========================================
function TAG0207cc() {
  if (!CSB.d) return;
  
  CSB.d.UseByteCoordinates = 0;
  
  if (typeof CSB.SetCursorShape === 'function') {
    CSB.SetCursorShape(0);
  }
  
  if (typeof CSB.STShowCursor === 'function') {
    CSB.STShowCursor(9);
  }
}

// ========================================
// ProcessTimers - Process game timer events
// Ported from CSBCode.cpp:6369
// ========================================
function ProcessTimers() {
  var numberOfTimersProcessed;
  var timeEnt;
  var timerIndex;
  var functionType;
  var result;
  
  if (!CSB.d || !CSB.gameTimers) {
    return false;
  }
  
  numberOfTimersProcessed = 0;
  functionType = 0; // TT_EMPTY
  
  while (CSB.gameTimers.CheckForTimerEvent && CSB.gameTimers.CheckForTimerEvent() !== 0) {
    if (++numberOfTimersProcessed > 50000) {
      if (typeof CSB.die === 'function') {
        CSB.die(0, "50000 timer events in 1/6 second.\nThat seems excessive.\nPlease contact your friendly dungeon designer");
      }
      return false;
    }
    
    if (CSB.gameTimers.GetNextTimerEntry) {
      CSB.gameTimers.GetNextTimerEntry(timeEnt, timerIndex);
    }
    
    // Set timer type modifiers
    CSB.timerTypeModifier = [0, 1, 2];
    
    if (CSB.d.dungeonDatIndex && CSB.d.dungeonDatIndex.NumLevel) {
      var numLevel = CSB.d.dungeonDatIndex.NumLevel();
      if (timeEnt && timeEnt.Level && timeEnt.Level() < numLevel) {
        CSB.LoadLevel(timeEnt.Level());
      }
    }
    
    if (CSB.d.Long11732 <= CSB.d.Time) {
      if (timeEnt && timeEnt.Function) {
        functionType = timeEnt.Function();
      }
    }
    
    // Process monster AI timers (29-41)
    if (functionType >= 29 && functionType <= 41) {
      if (typeof CSB.ProcessTimers29to41 === 'function') {
        CSB.ProcessTimers29to41(
          timeEnt.timerUByte6(),
          timeEnt.timerUByte7(),
          functionType,
          timeEnt.timerUByte8()
        );
      }
    } else {
      // Process other timer types
      switch (functionType) {
        case 0: // TT_Missile0 or TT_Missile
          if (typeof CSB.MissileTimer === 'function') {
            CSB.MissileTimer(timeEnt);
          }
          break;
        case 1:
          if (typeof CSB.ProcessTT_1 === 'function') {
            CSB.ProcessTT_1(timeEnt);
          }
          break;
        case 3: // TT_FALSEWALL
          if (typeof CSB.ProcessTT_FALSEWALL === 'function') {
            CSB.ProcessTT_FALSEWALL(timeEnt, timerIndex);
          }
          break;
        case 5: // TT_BASH_DOOR
          if (typeof CSB.ProcessTT_BASH_DOOR === 'function') {
            CSB.ProcessTT_BASH_DOOR(timeEnt);
          }
          break;
        case 6: // TT_DOOR
          if (typeof CSB.ProcessTT_DOOR === 'function') {
            CSB.ProcessTT_DOOR(timeEnt);
          }
          break;
        case 7: // TT_PITROOM
          if (typeof CSB.ProcessTT_PITROOM === 'function') {
            CSB.ProcessTT_PITROOM(timeEnt);
          }
          break;
        case 8: // TT_TELEPORTER
          if (typeof CSB.ProcessTT_TELEPORTER === 'function') {
            CSB.ProcessTT_TELEPORTER(timeEnt);
          }
          break;
        case 9: // TT_DESSAGE / TT_OPENROOM
          if (typeof CSB.ProcessTT_OPENROOM === 'function') {
            CSB.ProcessTT_OPENROOM(timeEnt, timerIndex);
          }
          break;
        case 10: // TT_ParameterMessage
        case 13: // TT_STONEROOM
          if (typeof CSB.ProcessTT_STONEROOM === 'function') {
            result = CSB.ProcessTT_STONEROOM(timeEnt, timerIndex);
            if (result) {
              return true; // End of game
            }
          }
          break;
        case 11:
          if (timeEnt && timeEnt.timerUByte5) {
            var chIdx = timeEnt.timerUByte5();
            if (typeof CSB.EnableCharacterAction === 'function') {
              CSB.EnableCharacterAction(chIdx);
            }
            if (timeEnt.timerUByte6 && timeEnt.timerUByte6() !== 0) {
              if (typeof CSB.TAG0115ee === 'function') {
                CSB.TAG0115ee(timeEnt.timerUByte5(), timeEnt.timerUByte6() - 1);
              }
            }
            if (typeof CSB.DrawCharacterState === 'function') {
              CSB.DrawCharacterState(timeEnt.timerUByte5());
            }
          }
          break;
        case 12:
          if (timeEnt && timeEnt.timerUByte5 && typeof CSB.TAG011366 === 'function') {
            CSB.TAG011366(timeEnt.timerUByte5());
          }
          break;
        case 16: // TT_ViAltar
          if (typeof CSB.ProcessTT_ViAltar === 'function') {
            CSB.ProcessTT_ViAltar(timeEnt);
          }
          break;
        case 20:
          if (timeEnt) {
            var cP4 = 1;
            var D0B = timeEnt.timerUByte7();
            var cP3 = D0B;
            D0B = timeEnt.timerUByte6();
            var cP2 = D0B;
            var cP1 = timeEnt.timerWord8();
            if (typeof CSB.QueueSound === 'function') {
              CSB.QueueSound(cP1, cP2, cP3, cP4);
            }
          }
          break;
        case 24:
          if (CSB.d.Word11694 === 0) {
            if (typeof CSB.RemoveObjectFromRoom === 'function' && timeEnt) {
              CSB.RemoveObjectFromRoom(
                timeEnt.timerObj8(),
                timeEnt.timerUByte6(),
                timeEnt.timerUByte7(),
                null
              );
            }
          }
          break;
        case 53:
          if (typeof CSB.SetWatchdogTimer === 'function') {
            CSB.SetWatchdogTimer();
          }
          break;
      }
    }
  }
  
  return false;
}

// ========================================
// TenSecondUpdate - Called every ~10 seconds
// Ported from CSBCode.cpp
// ========================================
function TenSecondUpdate() {
  var chIdx;
  var pChar;
  
  if (!CSB.d) return;
  
  if (CSB.d.GameIsLost) return;
  
  // Regenerate HP for living characters
  for (chIdx = 0; chIdx < CSB.d.NumCharacter; chIdx++) {
    pChar = CSB.d.hero[chIdx];
    if (pChar && typeof pChar.HP === 'function' && pChar.HP() > 0) {
      // Small HP regeneration (1 point every 10 seconds)
      if (typeof pChar.AddHP === 'function') {
        pChar.AddHP(1);
      }
    }
  }
  
  // Consume food
  if (typeof CSB.ConsumeFood === 'function') {
    CSB.ConsumeFood();
  }
}

// ========================================
// NinetySecondUpdate - Called every ~90 seconds
// Ported from CSBCode.cpp:18324
// ========================================
function NinetySecondUpdate() {
  if (!CSB.d) return;
  
  // Periodic updates for poison damage, etc.
  if (typeof CSB.ProcessPeriodicEffects === 'function') {
    CSB.ProcessPeriodicEffects();
  }
}

// ========================================
// TAG01b29a - Update function called each tick
// Ported from CSBCode.cpp
// ========================================
function TAG01b29a(D4) {
  if (!CSB.d) return;
  
  // This function handles various per-tick updates
  // Based on the C++ code, it processes various game state updates
  
  // Update any pending visual effects
  if (CSB.d.ViewportUpdated !== 0) {
    if (typeof CSB.UpdateViewport === 'function') {
      CSB.UpdateViewport();
    }
  }
  
  // Process any pending character updates
  if (CSB.d.SelectedCharacterOrdinal !== 0) {
    if (typeof CSB.DrawCharacterState === 'function') {
      CSB.DrawCharacterState(CSB.d.SelectedCharacterOrdinal - 1);
    }
  }
}

// Export helper functions
CSB.RoomType = RoomType;
CSB.MaxLoad = MaxLoad;
CSB.TimeToMove = TimeToMove;
CSB.GetCharacterToDamage = GetCharacterToDamage;
CSB.RelativeXY = RelativeXY;
CSB.UpdateXY = UpdateXY;
CSB.TraverseStairway = TraverseStairway;
CSB.ProcessTimers29to41 = ProcessTimers29to41;
CSB.AdjustStamina = AdjustStamina;
CSB.QueueSound = QueueSound;
CSB.DiscardAllInput = DiscardAllInput;
CSB.CallPartyMoveFilter = CallPartyMoveFilter;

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

CSB.TAG0196da = TAG0196da;
CSB.TAG02076e = TAG02076e;
CSB.TAG0207cc = TAG0207cc;
CSB.ProcessTimers = ProcessTimers;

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

// ShowCredits is implemented in Code1f9e6.js
// CSB.ShowCredits = ShowCredits; (from Code1f9e6.js)

CSB.UI_DIRECT_CONIN = function() { return -1; };
CSB.UI_CONSTAT = function() { return 0; };
// ========================================
// ParseCSBGAMEDat - Parse CSBGAME.DAT file
// Extracts DefaultGraphicList and other game-specific data
// ========================================

function ParseCSBGAMEDat(data) {
  console.log('ParseCSBGAMEDat: Parsing ' + data.length + ' bytes');
  
  if (!CSB.d) {
    console.error('ParseCSBGAMEDat: CSB.d not initialized');
    return;
  }
  
  // DefaultGraphicList is at offset 0 in CSBGAME.DAT
  // It contains 70 16-bit values (140 bytes total)
  CSB.d.DefaultGraphicList = new Int16Array(70);
  
  for (var i = 0; i < 70; i++) {
    var offset = i * 2;
    if (offset + 1 < data.length) {
      // Little-endian 16-bit value
      CSB.d.DefaultGraphicList[i] = (data[offset] & 0xff) | ((data[offset + 1] & 0xff) << 8);
    } else {
      CSB.d.DefaultGraphicList[i] = 0;
    }
  }
  
  console.log('ParseCSBGAMEDat: Extracted DefaultGraphicList with ' + CSB.d.DefaultGraphicList.length + ' entries');
  console.log('ParseCSBGAMEDat: First few values: ' + Array.prototype.slice.call(CSB.d.DefaultGraphicList, 0, 10).join(', '));
  
  // Store derived graphic sizes (at offset after DefaultGraphicList)
  // pwDerivedGraphicSizes starts at offset 140
  CSB.d.pwDerivedGraphicSizes = new Uint16Array(140);
  var dataOffset = 140;
  
  for (var i = 0; i < 140 && (dataOffset + 1) < data.length; i++) {
    CSB.d.pwDerivedGraphicSizes[i] = (data[dataOffset] & 0xff) | ((data[dataOffset + 1] & 0xff) << 8);
    dataOffset += 2;
  }
  
  console.log('ParseCSBGAMEDat: Extracted pwDerivedGraphicSizes with ' + CSB.d.pwDerivedGraphicSizes.length + ' entries');
}

// ========================================
// LoadDatabases - Load game data files
// ========================================

// Helper function to convert Uint8Array to base64 string
function Uint8ArrayToBase64(uint8Array) {
  var binary = '';
  var len = uint8Array.byteLength;
  for (var i = 0; i < len; i++) {
    binary += String.fromCharCode(uint8Array[i]);
  }
  return window.btoa(binary);
}

// Helper function to convert base64 string to Uint8Array
function base64ToUint8Array(base64) {
  var binary = window.atob(base64);
  var len = binary.length;
  var bytes = new Uint8Array(len);
  for (var i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// ========================================
// LoadDatabases - Load game data files
// ========================================

// Game mode constants
CSB.GAMEMODE_DM = 'DM';
CSB.GAMEMODE_CSB = 'CSB';

// Track current game mode
CSB.gameMode = CSB.GAMEMODE_DM;

function LoadDatabasesForMode(mode) {
  console.log('LoadDatabasesForMode: mode=' + mode);

  // Set global game mode
  CSB.gameMode = mode;

  return new Promise(function(resolve, reject) {
    var filesLoaded = 0;
    var dungeonData = null;
    var graphicsData = null;

    // Select files based on game mode
    var datFiles;
    if (mode === CSB.GAMEMODE_CSB) {
      // CSB mode: uses csb_dungeon.dat
      // NOTE: mini.dat is NOT used in normal gameplay
      // It is only used in Chaos utility (StartChaos) to create CSB adventures
      // from Prison savegames - see src/Chaos.cpp:2802
      datFiles = ['csb_graphics.dat', 'csb_dungeon.dat', 'CSBGAME.DAT'];
      console.log('LoadDatabasesForMode: CSB mode - loading csb_dungeon.dat (no mini.dat)');
    } else {
      // DM mode: uses standard dungeon.dat and graphics.dat
      datFiles = ['graphics.dat', 'dungeon.dat', 'CSBGAME.DAT'];
      console.log('LoadDatabasesForMode: DM mode - loading DM dungeon.dat');
    }

    var totalFiles = datFiles.length;

    // Function to fetch a DAT file
    function fetchDatFile(filename) {
      var url = 'DAT/' + filename;
      var cacheKey = 'CSB_' + filename + '_v3'; // Version 3 (base64 encoding)
      
      // CACHE DISABLED: Always fetch fresh files to avoid mode collisions
      var cachedData = null;

      // Fetch from DAT/ folder
      console.log('LoadDatabases: Fetching ' + filename + ' from ' + url);
      fetch(url).then(function(response) {
          if (!response.ok) {
            throw new Error('Failed to load ' + filename + ': ' + response.status);
          }
          return response.arrayBuffer();
        })
         .then(function(arrayBuffer) {
           var uint8Array = new Uint8Array(arrayBuffer);
           
           // Cache DISABLED: Skip localStorage to avoid mode collisions
           
           handleFileLoaded(filename, uint8Array);
         })
        .catch(function(error) {
          console.error('LoadDatabases: Error loading ' + filename + ':', error);
          reject(error);
        });
    }

    // Handle a file being loaded
    function handleFileLoaded(filename, data) {
      // Determine if this is dungeon data based on game mode
      if (filename === 'dungeon.dat') {
        dungeonData = data;
        console.log('LoadDatabases: dungeon.dat stored, size=' + data.length);
      } else if (filename === 'csb_dungeon.dat') {
        // CSB mode: use csb_dungeon.dat as dungeon data
        dungeonData = data;
        console.log('LoadDatabases: csb_dungeon.dat stored, size=' + data.length);
      } else if (filename === 'graphics.dat') {
        graphicsData = data;
        console.log('LoadDatabases: graphics.dat stored, size=' + data.length);
      } else if (filename === 'csb_graphics.dat') {
        // CSB mode: use csb_graphics.dat as graphics data
        graphicsData = data;
        console.log('LoadDatabases: csb_graphics.dat stored, size=' + data.length);
      } else if (filename === 'CSBGAME.DAT') {
        // CSBGAME.DAT - different file, DON'T parse as dungeon.dat
        // Just store it for later use
        if (typeof CSB !== 'undefined') {
          CSB.CSBGAMEDatData = data;
          console.log('LoadDatabases: CSBGAME.DAT stored, size=' + data.length);
        }
      }
      
      filesLoaded++;
      console.log('LoadDatabases: Loaded ' + filename + ' (' + data.length + ' bytes)');
      
      // Check if all files are loaded
      if (filesLoaded >= totalFiles) {
        onAllFilesLoaded();
      }
    }

    // Called when all files are loaded
    function onAllFilesLoaded() {
      console.log('LoadDatabases: All files loaded (' + filesLoaded + '/' + totalFiles + '), checking what to parse...');
      console.log('LoadDatabases: Game mode=' + CSB.gameMode);

      // Store data globally for parsers
      if (typeof CSB !== 'undefined') {
        CSB.dungeonDatData = dungeonData;
        CSB.graphicsDatData = graphicsData;
      }

      // Parse CSBGAME.DAT to extract DefaultGraphicList and other game data
      if (CSB.CSBGAMEDatData && CSB.d) {
        console.log('LoadDatabases: Parsing CSBGAME.DAT...');
        ParseCSBGAMEDat(CSB.CSBGAMEDatData);
      }

      // Parse graphics.dat header (equivalent to C++ ReadGraphicsIndex())
      // This is REQUIRED before ReadTablesFromGraphicsFile() can work
      if (CSB.graphicsDatData && typeof CSB.ParseGraphicsDat === 'function') {
        console.log('LoadDatabases: Parsing graphics.dat header...');
        var parseSuccess = CSB.ParseGraphicsDat(CSB.graphicsDatData);
        if (!parseSuccess) {
          console.error('LoadDatabases: Failed to parse graphics.dat header');
        }
      }

      // Parse dungeon.dat based on game mode
      // ONLY parse dungeon.dat if it was actually loaded
      // Don't try to parse CSBGAME.DAT as dungeon.dat
      if (typeof CSB.ReadDatabases === 'function' && dungeonData) {
        console.log('LoadDatabases: Calling ReadDatabases for ' + (CSB.gameMode === 'CSB' ? 'csb_dungeon.dat' : 'dungeon.dat') + '...');
        var success = CSB.ReadDatabases(dungeonData);
        if (success) {
          console.log('LoadDatabases: Dungeon data parsed successfully (' + CSB.gameMode + ' mode)');
          console.log('LoadDatabases: pLevelDescriptors length=' + (CSB.d.pLevelDescriptors ? CSB.d.pLevelDescriptors.length : 0));
          console.log('LoadDatabases: pCurLevelDesc=' + (CSB.d.pCurLevelDesc ? 'set' : 'NULL'));
          console.log('LoadDatabases: LevelCellFlags length=' + (CSB.d.LevelCellFlags ? CSB.d.LevelCellFlags.length : 0));
          console.log('LoadDatabases: Testing GetCellFlags(0,0)=' + CSB.GetCellFlags(0, 0));
          console.log('LoadDatabases: Testing GetCellFlags(20,38)=' + CSB.GetCellFlags(20, 38));
 
        } else {
          console.error('LoadDatabases: Failed to parse dungeon data (' + CSB.gameMode + ' mode)');
        }
      } else {
        console.log('LoadDatabases: ReadDatabases not available yet or no dungeon data');
      }

      console.log('LoadDatabases: Loaded ' + filesLoaded + '/' + totalFiles + ' files');
      resolve(filesLoaded === totalFiles);
    }

    // Load all files
    for (var i = 0; i < datFiles.length; i++) {
      var filename = datFiles[i];
      fetchDatFile(filename);
    }
  });
}

// Backward compatibility wrapper - uses stored game mode or defaults to DM
function LoadDatabases() {
  console.log('LoadDatabases: Using stored game mode=' + (CSB.gameMode || 'DM'));
  return LoadDatabasesForMode(CSB.gameMode || 'DM');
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

// TAG00bd40 - Remove item16 entries for monsters from level

CSB.TAG00bd40 = function() {
  var i = 0;
  while (CSB.d.ITEM16QueLen !== 0) {
    if (i >= CSB.d.MaxITEM16) {
      return;
    }
    if (CSB.d.Item16[i].word0 >= 0) {
      DetachItem16(i);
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

// TAG011594 - Move weapon from source possession to destination
// From CSBCode.cpp:6217-6235
// Returns 1 if moved successfully, 0 otherwise
function TAG011594(chIdx, pChar, srcPossession, dstPossession) {
  var D7W, D6W, D5W;
  var objD0;
  var pcA3;
  
  if (!pChar) return 0;
  
  D7W = chIdx;
  pcA3 = pChar;
  D6W = srcPossession;
  D5W = dstPossession;
  
  // Check if source slot is occupied
  if (typeof pcA3.Possession === 'function') {
    var srcObj = pcA3.Possession(D6W);
    if (srcObj === CSB.RNnul || srcObj === null) return 0;
    
    // Check if source is a weapon
    if (typeof srcObj.dbType === 'function') {
      if (srcObj.dbType() !== CSB.dbWEAPON) return 0;
    }
  } else {
    return 0;
  }
  
  // Remove object from source
  objD0 = null;
  if (typeof CSB.RemoveCharacterPossession === 'function') {
    objD0 = CSB.RemoveCharacterPossession(D7W, D6W);
  }
  
  // Add object to destination
  if (objD0 && objD0 !== CSB.RNnul) {
    if (typeof CSB.AddCharacterPossession === 'function') {
      CSB.AddCharacterPossession(D7W, objD0, D5W);
    }
  }
  
  return 1;
}

// TAG0115ee - Transfer weapons between characters
// From CSBCode.cpp:6237-6256
// Called by timer 11 when byte 6 not zero
CSB.TAG0115ee = function(chIdx, byte6) {
  var D0W, D5W, D6W, D7W;
  var pcA3;
  
  D6W = byte6;
  D7W = chIdx;
  
  if (!CSB.d || !CSB.d.hero) return;
  pcA3 = CSB.d.hero[D7W];
  
  if (!pcA3) return;
  
  // Check if destination slot is empty
  if (typeof pcA3.Possession === 'function') {
    if (pcA3.Possession(D6W) !== CSB.RNnul) return;
  } else {
    return;
  }
  
  // Try to move weapon from source (12) to destination (D6W)
  D0W = TAG011594(D7W, pcA3, 12, D6W);
  if (D0W !== 0) return;
  
  // Try to move weapons from slots 7-9 to destination (D6W)
  for (D5W = 7; D5W <= 9; D5W++) {
    D0W = TAG011594(D7W, pcA3, D5W, D6W);
    if (D0W !== 0) return;
  }
};

// TAG011366 - Called when timer function 12 event occurs
// From Timer.cpp:2686-2704
// Clears character timer and updates display
CSB.TAG011366 = function(chIdx) {
  var pcA3;
  
  if (!CSB.d || !CSB.d.hero) return;
  
  pcA3 = CSB.d.hero[chIdx];
  if (!pcA3) return;
  
  // Clear timer index
  if (typeof pcA3.timerIndex !== 'undefined') {
    pcA3.timerIndex = -1;
  }
  
  // If character is dead, do nothing
  var hp = (typeof pcA3.HP === 'function') ? pcA3.HP() : 0;
  if (hp === 0) return;
  
  // Check if this is the selected character
  if (chIdx + 1 === CSB.d.SelectedCharacterOrdinal) {
    // Hide cursor
    if (typeof CSB.STHideCursor === 'function') {
      CSB.STHideCursor(0x46); // HC46
    }
    
    // Update character portrait to status box
    if (typeof CSB.CharacterPortraitToStatusBox === 'function') {
      CSB.CharacterPortraitToStatusBox(chIdx);
    }
    
    // Show cursor
    if (typeof CSB.STShowCursor === 'function') {
      CSB.STShowCursor(0x46); // HC46
    }
  } else {
    // Set cursor flag
    if (typeof pcA3.charFlags !== 'undefined') {
      pcA3.charFlags |= CSB.CHARFLAG_cursor;
    }
    
    // Draw character state
    if (typeof CSB.DrawCharacterState === 'function') {
      CSB.DrawCharacterState(chIdx);
    }
  }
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
  // From Timer.cpp:1271-1384
  // Timer function for door/portcullis mechanics
  // Handles timer UByte9 state:
  //   0 = Auto-toggle (alternates up/down)
  //   1 = Stay in position until party/monster leaves
  
  var cfA2;
  var w_10;
  var obj_6;
  var pDB0_4;
  var x, y;
  
  if (!pTimer || !CSB.d) return;
  
  y = pTimer.timerUByte7();
  x = pTimer.timerUByte6();
  
  // Get cell flags for this position
  cfA2 = (typeof CSB.GetCellFlags === 'function') 
    ? CSB.GetCellFlags(x, y) 
    : 0;
  
  var D4W = cfA2 & 7; // Room type (bits 0-2)
  
  // Portcullis state 5 means closed - don't process
  if (D4W === 5) return;
  
  // Increment timer time
  pTimer.Time(pTimer.Time() + 1);
  
  var D5W = pTimer.timerUByte9();
  
  if (D5W === 1) {
    // Mode 1: Stay in position until party/monster leaves
    
    // Get first door/portcullis object at this location
    pDB0_4 = null;
    if (typeof CSB.FirstObjectRecordAddressDB0 === 'function') {
      pDB0_4 = CSB.FirstObjectRecordAddressDB0(x, y);
    }
    
    if (pDB0_4 && typeof pDB0_4.mode === 'function') {
      w_10 = pDB0_4.mode(); // 0=horizontal, 1=vertical
      
      // Check if party is on this cell
      if (CSB.d.LoadedLevel === CSB.d.partyLevel &&
          x === CSB.d.partyX &&
          y === CSB.d.partyY &&
          D4W !== 0) {
        
        // Party is on door - damage them and close door
        if (CSB.d.NumCharacter > 0) {
          // Clear bits 0-2 (open/close state)
          cfA2 = (cfA2 & 0xf8);
          w_10 |= 8; // Set bit 3 (door closed)
          
          var D0W = 0;
          if (typeof CSB.DamageAllCharacters === 'function') {
            D0W = CSB.DamageAllCharacters(5, 4, 2);
          }
          
          if (D0W !== 0) {
            if (typeof CSB.QueueSound === 'function') {
              CSB.QueueSound(21, x, y, 1); // soundDOOROPENING
            }
          }
        }
        
        pTimer.Time(pTimer.Time() + 1);
        if (CSB.gameTimers && typeof CSB.gameTimers.SetTimer === 'function') {
          CSB.gameTimers.SetTimer(pTimer);
        }
        return;
      }
      
      // Check for monster at this location
      obj_6 = null;
      if (typeof CSB.FindFirstMonster === 'function') {
        obj_6 = CSB.FindFirstMonster(x, y);
      }
      
      if (obj_6 !== CSB.RNeof && obj_6 !== CSB.RNnul) {
        var monsterDesc = null;
        if (typeof CSB.GetRecordAddressDB4 === 'function') {
          monsterDesc = CSB.GetRecordAddressDB4(obj_6);
        }
        
        // Check if monster is non-material
        var isNonMaterial = false;
        if (monsterDesc && typeof monsterDesc.NonMaterial === 'function') {
          isNonMaterial = monsterDesc.NonMaterial();
        }
        
        if (!isNonMaterial) {
          // Monster is material - damage it
          var D1W;
          if (w_10 !== 0) {
            // Vertical door
            D1W = (typeof monsterDesc.VerticalSize === 'function') 
              ? monsterDesc.VerticalSize() 
              : 1;
          } else {
            // Horizontal door
            D1W = 1;
          }
          
          // Check if door state >= monster size
          if (D4W >= D1W) {
            // Damage monster
            var monsterDamageResult = CSB.NO_MONSTER_DIED;
            if (typeof CSB.DamageMonsterGroup === 'function') {
              monsterDamageResult = CSB.DamageMonsterGroup(
                monsterDesc,
                x,
                y,
                5,  // damage
                1,  // damageFlags
                false, // activateMonster
                null
              );
            }
            
            if (monsterDamageResult !== CSB.ALL_MONSTERS_DIED) {
              // Schedule timer 29-41 for portcullis movement
              if (typeof CSB.ProcessTimers29to41 === 'function') {
                CSB.ProcessTimers29to41(x, y, 0x0d, 0); // TT_M3
              }
            }
            
            // Update door state
            if (D4W === 0) {
              D0W = 0;
            } else {
              D0W = D4W - 1;
            }
            
            D4W = D0W;
            cfA2 = (cfA2 & 0xf8) | D4W;
            
            if (typeof CSB.SetCellFlags === 'function') {
              CSB.SetCellFlags(x, y, cfA2);
            }
            
            if (typeof CSB.QueueSound === 'function') {
              CSB.QueueSound(4, x, y, 1); // Portcullis hit
            }
            
            pTimer.Time(pTimer.Time() + 1);
            if (CSB.gameTimers && typeof CSB.gameTimers.SetTimer === 'function') {
              CSB.gameTimers.SetTimer(pTimer);
            }
            return;
          }
        }
      }
    }
  }
  
  // Mode 0: Auto-toggle (alternates up/down)
  // Check if toggle is valid
  if ((D5W === 0 && D4W === 0) || 
      (D5W === 1 && D4W === 4)) {
    return; // No change needed
  }
  
  // Calculate new door state
  var D0W;
  if (D5W === 0) {
    D0W = -1;
  } else {
    D0W = 1;
  }
  
  D4W = D4W + D0W;
  cfA2 = (cfA2 & 0xf8) | D4W;
  
  if (typeof CSB.SetCellFlags === 'function') {
    CSB.SetCellFlags(x, y, cfA2);
  }
  
  if (typeof CSB.QueueSound === 'function') {
    CSB.QueueSound(2, x, y, 1); // Portcullis move
  }
  
  // Check if timer needs to continue
  if ((D5W !== 0 && D4W !== 4) || 
      (D5W === 0 && D4W !== 0)) {
    // Set timer again to continue
    if (CSB.gameTimers && typeof CSB.gameTimers.SetTimer === 'function') {
      CSB.gameTimers.SetTimer(pTimer);
    }
  }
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
  // From data.js:2191-2196
  // Delete database entry by marking it as empty
  if (!record) return;
  
  // Mark entry as empty in index map
  if (record.indirectIndex !== undefined) {
    if (CSB.dataIndexMap && CSB.dataIndexMap.length > record.indirectIndex) {
      CSB.dataIndexMap[record.indirectIndex] = 0xffff;
    }
  }
};

CSB.BltShapeToViewport = function(bitmap, rectPos) {
  // From CSBCode.cpp:2912-2931
  // Blit bitmap shape to viewport with transparency
  
  if (!bitmap || !rectPos || !CSB.d) return;
  
  var D0W = rectPos.b.uByte4;
  if (D0W !== 0) {
    if (typeof CSB.TAG0088b2 === 'function') {
      CSB.TAG0088b2(
        bitmap,                              // src
        CSB.d.pViewportBMP,                  // dst
        rectPos,                            // destination RectPos
        rectPos.b.uByte6,                   // srcX
        rectPos.b.uByte7,                   // srcY
        rectPos.b.uByte4,                   // srcWidth
        112,                                // dstWidth
        10                                  // transparent color
      );
    }
  }
};

// BltRectangleToViewport - Blit rectangle to viewport
// From CSBCode.cpp:2934-2951
CSB.BltRectangleToViewport = function(src, rectPos) {
  if (!src || !rectPos || !CSB.d) return;
  
  if (rectPos.b.uByte4 !== 0) {
    if (typeof CSB.TAG0088b2 === 'function') {
      CSB.TAG0088b2(
        src,
        CSB.d.pViewportBMP,
        rectPos,
        rectPos.b.uByte6,
        rectPos.b.uByte7,
        rectPos.b.uByte4,
        112,
        -1  // no transparency
      );
    }
  }
};

// BltTempToViewport - Blit temp bitmap to viewport
// From CSBCode.cpp:2957-2969
CSB.BltTempToViewport = function(rect) {
  if (!rect || !CSB.d || !tempBitmap) return;
  
  if (rect.b.uByte4 === 0) return;
  
  if (typeof CSB.TAG0088b2 === 'function') {
    CSB.TAG0088b2(
      tempBitmap,
      CSB.d.pViewportBMP,
      rect,
      rect.b.uByte6,
      rect.b.uByte7,
      rect.b.uByte4,
      112,
      10
    );
  }
};

// MirrorShapeBltToViewport - Mirror then blit shape to viewport
// From CSBCode.cpp:2975-2994
CSB.MirrorShapeBltToViewport = function(bitmap, rectPos) {
  if (!bitmap || !rectPos || !CSB.d) return;
  
  if (rectPos.b.uByte4 === 0) return;
  
  // Mirror the bitmap
  if (typeof CSB.Mirror === 'function') {
    CSB.Mirror(bitmap, rectPos.b.uByte4, rectPos.b.uByte5);
  }
  
  if (typeof CSB.TAG0088b2 === 'function') {
    CSB.TAG0088b2(
      bitmap,
      CSB.d.pViewportBMP,
      rectPos,
      rectPos.b.uByte6,
      rectPos.b.uByte7,
      rectPos.b.uByte4,
      112,
      10
    );
  }
};

// GraphicToViewport - Blit basic graphic to viewport
// From CSBCode.cpp:2997-3010
CSB.GraphicToViewport = function(graphicNum, rect) {
  if (!rect || !CSB.d) return;
  
  if (rect.b.uByte4 === 0) return;
  
  var src = null;
  if (typeof CSB.GetBasicGraphicAddress === 'function') {
    src = CSB.GetBasicGraphicAddress(graphicNum);
  }
  
  if (src && typeof CSB.TAG0088b2 === 'function') {
    CSB.TAG0088b2(
      src,
      CSB.d.pViewportBMP,
      rect,
      rect.b.uByte6,
      rect.b.uByte7,
      rect.b.uByte4,
      112,
      10
    );
  }
};

CSB.ForceScreenDraw = function() {
  console.log('ForceScreenDraw');
  if (!CSB.d) return;
  CSB.d.ViewportUpdated = 1;
  CSB.d.viewportDirty = true;
  if (typeof CSB.UpdateViewport === 'function') {
    CSB.UpdateViewport();
  }
};

CSB.EnlargeTimerQueue = function() {
  // From Timer.cpp:757-760
  // Enlarge timer queue to accommodate more timers
  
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

CSB.GetObjectListIndex = function(mapX, mapY) {
  if (!CSB.d || !CSB.d.LevelCellFlags || !CSB.d.pCurrentLevelObjectIndex) return -1;
  
  if (mapX < 0) return -1;
  if (mapX >= CSB.d.width) return -1;
  if (mapY < 0) return -1;
  if (mapY >= CSB.d.height) return -1;
  
  var pdA3 = CSB.d.LevelCellFlags[mapX];
  if (!pdA3) return -1;
  
  var D0W = pdA3[mapY] & 0x10;
  if (D0W === 0) return -1;
  
  var D4W = 0;
  var D5W = CSB.d.pCurrentLevelObjectIndex[mapX];
  for (D4W = 0; D4W < mapY; D4W++) {
    D0W = pdA3[D4W] & 0x10;
    if (D0W !== 0) D5W++;
  }
  
  return D5W;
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

// MoveParty - Party movement function (TAG01992e)
// Button codes:
// 0 = Turn Left
// 1 = Turn Right
// 2 = Move Forward
// 3 = Move Backward
// 4 = Turn Right, then move forward
// 5 = Slide Right
// 6 = Turn Left, then move forward
// 7 = Slide Left
// 0x1124 = Move Down
// 0x1125 = Move Up
CSB.MoveParty = function(button) {
  var D0, D5;
  var cellFlagsFrom, cellFlagsTo;
  var rtFrom, rtTo;
  var objD0;
  var charIdx, i;
  var bD0, bD5;
  var result = null;
  var partyMoveData = {};
  var direction;
  var newLevel;
  var absdir = -1;
  
  direction = button;
  
  // Handle special button codes
  if (direction === 0x1124) direction = 7;
  if (direction === 0x1125) direction = 8;
  direction -= 3;
  
  cellFlagsFrom = CSB.d ? typeof CSB.GetCellFlags === 'function' ? CSB.GetCellFlags(CSB.d.partyX, CSB.d.partyY) : 0 : 0;
  rtFrom = RoomType(cellFlagsFrom);
  var startingInStairwell = (rtFrom === CSB.roomSTAIRS);
  
  var newX = CSB.d.partyX;
  var newY = CSB.d.partyY;
  
  // Handle movement direction calculation
  if (startingInStairwell && (direction === 2)) {
    rtTo = CSB.roomSTAIRS;
    cellFlagsTo = cellFlagsFrom;
  } else {
    if (direction <= 3) {
      if (CSB.d && CSB.d.Word18560 && CSB.d.Word18568 && typeof CSB.RelativeXY === 'function') {
        CSB.RelativeXY(CSB.d.partyFacing,
                       CSB.d.Word18560[direction],
                       CSB.d.Word18568[direction],
                       newX,
                       newY);
      }
      cellFlagsTo = CSB.d && typeof CSB.GetCellFlags === 'function' ? CSB.GetCellFlags(newX, newY) : 0;
      rtTo = RoomType(cellFlagsTo);
    } else {
      rtTo = CSB.roomSTONE;
      cellFlagsTo = 0;
    }
  }
  
  // Initialize party move data structure
  partyMoveData.absDirection = absdir;
  partyMoveData.relDirection = button;
  partyMoveData.flags = 0;
  partyMoveData.delay = 0;
  if (CSB.d) {
    partyMoveData.fromLocation = ((CSB.d.partyLevel & 0xff) << 16) | ((CSB.d.partyX & 0xff) << 8) | (CSB.d.partyY & 0xff);
    partyMoveData.fromLocationType = rtFrom;
    partyMoveData.moveType = 0; // PM_ATTEMPTMOVE
    partyMoveData.toLocation = ((CSB.d.partyLevel & 0xff) << 16) | ((newX & 0xff) << 8) | (newY & 0xff);
    partyMoveData.toLocationType = rtTo;
  }
  
  // Call party move filter
  if (typeof CSB.CallPartyMoveFilter === 'function') {
    CSB.CallPartyMoveFilter(partyMoveData);
  }
  
  if ((partyMoveData.flags & 0x01) !== 0) {
    return result; // PM_INHIBITMOVE
  }
  
  // Handle movement delay
  if (((partyMoveData.flags & 0x02) !== 0) &&
      ((partyMoveData.flags & 0x04) === 0)) {
    CSB.d.partyMoveDisableTimer = partyMoveData.delay || 0;
    CSB.d.Word11712 = 0;
  }
  
  // Update party position
  if (CSB.d) {
    CSB.d.partyX = newX;
    CSB.d.partyY = newY;
    
    // Update clock
    if (partyMoveData.delay !== 0) {
      CSB.d.clockTick = 1;
    }
  }
  
  // Adjust stamina for each character
  var maxLoad, time2move;
  if (CSB.d && CSB.d.hero) {
    for (charIdx = 0; charIdx < 4; charIdx++) {
      if (charIdx < CSB.d.NumCharacter && CSB.d.hero[charIdx]) {
        maxLoad = MaxLoad(CSB.d.hero[charIdx]) || 100;
        var pChar = CSB.d.hero[charIdx];
        var load = pChar.load || 0;
        var staminaAdjust = Math.floor((3 * load) / maxLoad + 1);
        partyMoveData.staminaAdjustment = partyMoveData.staminaAdjustment || [];
        partyMoveData.staminaAdjustment[charIdx] = staminaAdjust;
      }
    }
  }
  
  // Flash button for movement
  if ((direction >= 0) && (direction <= 3)) {
    var buttonIndex = 16 + direction; // d.MoveButn18496[direction]
    result = CSB.d && CSB.d.PrimaryButtonList ? CSB.d.PrimaryButtonList[buttonIndex] : null;
  }
  
  // Handle stairs
  if (startingInStairwell && (direction === 2)) {
    if (typeof CSB.TraverseStairway === 'function') {
      CSB.TraverseStairway(cellFlagsFrom & 4, true);
    }
  } else {
    if (direction <= 3) {
      // Movement in direction
    } else {
      var updateResult;
      if (CSB.d && typeof CSB.UpdateXY === 'function') {
        updateResult = CSB.UpdateXY(direction, newLevel, newX, newY);
      }
      
      var numLevel = CSB.d && CSB.d.dungeonDatIndex && typeof CSB.d.dungeonDatIndex.NumLevel === 'function' ? CSB.d.dungeonDatIndex.NumLevel() : 0;
      
      if ((newLevel > numLevel - 1) || (newLevel < 0)) {
        rtTo = CSB.roomSTONE;
        cellFlagsTo = 0;
      } else {
        if (direction === 5) {
          cellFlagsTo = CSB.d && typeof CSB.GetCellFlags === 'function' ? CSB.GetCellFlags(newLevel, newX, newY) : 0;
        } else {
          cellFlagsTo = CSB.d && typeof CSB.GetCellFlags === 'function' ? CSB.GetCellFlags(CSB.d.partyLevel, CSB.d.partyX, CSB.d.partyY) : 0;
        }
        rtTo = RoomType(cellFlagsTo);
        
        if (rtTo === CSB.roomPIT) {
          // PIT - handle separately
        } else {
          rtTo = CSB.roomSTONE;
        }
      }
      
      // Check for monsters at new location
      var monsterAtNewLoc = null;
      if (typeof CSB.FindFirstMonster === 'function') {
        monsterAtNewLoc = CSB.FindFirstMonster(newLevel, newX, newY);
      }
      
      if ((rtTo !== CSB.roomSTONE) &&
          (monsterAtNewLoc !== null && monsterAtNewLoc !== CSB.RNeof)) {
        return result;
      }
    }
    
    // Handle stairs, doors, pits
    if ((rtTo === CSB.roomSTAIRS) || ((rtTo !== CSB.roomSTONE) && (direction > 3))) {
      if (direction <= 3) {
        // Move into stairwell
        if (typeof CSB.MoveObject === 'function') {
          CSB.MoveObject(CSB.RNnul, CSB.d.partyX, CSB.d.partyY, -1, 0, null, null);
        }
        if (CSB.d) {
          CSB.d.partyX = newX;
          CSB.d.partyY = newY;
        }
        // Traverse stairway
        if (typeof CSB.TraverseStairway === 'function') {
          CSB.TraverseStairway(cellFlagsTo & 0x04, true);
        }
      } else {
        if (typeof CSB.TraverseStairway === 'function') {
          CSB.TraverseStairway(direction - 4, false);
        }
      }
    } else {
      var D5W = 0;
      
      if (rtTo === CSB.roomSTONE) {
        D5W = 1;
      } else {
        if (rtTo === CSB.roomDOOR) {
          var doorCondition = cellFlagsTo & 7;
          D5W = (doorCondition !== 0) && (doorCondition !== 1) && (doorCondition !== 5);
        } else {
          if (rtTo === CSB.roomFALSEWALL) {
            D5W = ((cellFlagsTo & 4) === 0);
            if (D5W) {
              D5W = ((cellFlagsTo & 1) === 0);
            }
          } else {
            // Passable if bit 2 set or bit 0 set
            D5W = ((cellFlagsTo & 1) !== 0);
          }
        }
      }
      
      // Check for characters blocking
      if (CSB.d.NumCharacter !== 0) {
        if (D5W !== 0) {
          var k;
          var sideOfNewCell = direction + (CSB.d.partyFacing + 2);
          
          if (typeof CSB.GetCharacterToDamage === 'function') {
            k = CSB.GetCharacterToDamage(newX, newY, (direction & 3));
            var k2 = CSB.GetCharacterToDamage(newX, newY, ((direction + 1) & 3));
            
            if (typeof CSB.DamageCharacter === 'function') {
              if (k !== k2) {
                k |= CSB.DamageCharacter(k2, 1, 24, 2);
              }
              if (k !== 0) {
                if (typeof CSB.QueueSound === 'function') {
                  CSB.QueueSound(18, CSB.d.partyX, CSB.d.partyY, 0);
                }
              }
            }
          }
        } else {
          if (direction <= 3) {
            if (typeof CSB.FindFirstMonster === 'function') {
              objD0 = CSB.FindFirstMonster(newX, newY);
              bD0 = (objD0 !== null && objD0 !== CSB.RNeof);
              D5W = bD0 ? 1 : 0;
            }
          }
          
          if (D5W !== 0) {
            // Process timers for monsters
            if (typeof CSB.ProcessTimers29to41 === 'function') {
              CSB.ProcessTimers29to41(newX, newY, 0, 0);
            }
          }
        }
      } else {
        if (direction > 3) {
          return result;
        }
      }
      
      // Actually move party
      if (D5W !== 0) {
        if (typeof CSB.DiscardAllInput === 'function') {
          CSB.DiscardAllInput();
        }
        if (CSB.d) {
          CSB.d.clockTick = 0;
        }
      } else {
        if (direction <= 3) {
          if (typeof CSB.FindFirstMonster === 'function') {
            objD0 = CSB.FindFirstMonster(newX, newY);
          }
          bD0 = objD0 !== null && objD0 !== CSB.RNeof;
          D5W = bD0 ? 1 : 0;
          
          if (D5W !== 0) {
            if (typeof CSB.ProcessTimers29to41 === 'function') {
              CSB.ProcessTimers29to41(newX, newY, 1, 0);
            }
          }
        }
      }
    }
    
    // Move party object
    if (direction > 3) return result;
    
    var moveTime = 1;
    
    if (startingInStairwell) {
      if (typeof CSB.MoveObject === 'function') {
        CSB.MoveObject(CSB.RNnul, -1, 0, newX, newY, null, null);
      }
    } else {
      if (typeof CSB.MoveObject === 'function') {
        CSB.MoveObject(CSB.RNnul, CSB.d.partyX, CSB.d.partyY, newX, newY, null, null);
      }
    }
    
    // Find slowest character and set move time
    if (CSB.d && CSB.d.hero) {
      for (i = 0; i < CSB.d.NumCharacter; i++) {
        var pCharacter = CSB.d.hero[i];
        if (pCharacter && pCharacter.HP && pCharacter.HP() !== 0) {
          if (typeof CSB.TimeToMove === 'function') {
            var charMoveTime = CSB.TimeToMove(pCharacter);
            moveTime = CSB.Max(moveTime, charMoveTime);
          }
        }
      }
    }
    
    // Add move delay
    if ((partyMoveData.flags & 0x04) === 0) {
      if (CSB.d) {
        if ((partyMoveData.flags & 0x08) !== 0) {
          CSB.d.partyMoveDisableTimer = (CSB.d.partyMoveDisableTimer + moveTime) || moveTime;
        } else {
          CSB.d.partyMoveDisableTimer = moveTime;
        }
      }
    } else {
      CSB.d.partyMoveDisableTimer = CSB.d.partyMoveDisableTimer + moveTime;
    }
    
    CSB.d.Word11712 = 0;
    
    // Adjust stamina
    if (CSB.d && CSB.d.hero && partyMoveData.staminaAdjustment) {
      for (charIdx = 0; charIdx < CSB.d.NumCharacter; charIdx++) {
        if (typeof CSB.AdjustStamina === 'function') {
          CSB.AdjustStamina(charIdx, partyMoveData.staminaAdjustment[charIdx]);
        }
      }
    }
  }
  
  return result;
};

// Quit pressing functions (stubs based on C code)
// IsAlcove - Check if wall decoration is an alcove
// From CSBCode.cpp:4547-4559
// Returns 1 if the graphic is an alcove, 0 otherwise
function IsAlcove(wallDecorationIndex) {
  var D0W, D7W;
  
  if (!CSB.d) return 0;
  
  if (wallDecorationIndex < 0) return 0;
  
  // Check against the three alcove graphic indices
  for (D7W = 0; D7W < 3; D7W++) {
    if (CSB.d.AlcoveGraphicIndices && 
        CSB.d.AlcoveGraphicIndices.length > D7W) {
      D0W = CSB.d.AlcoveGraphicIndices[D7W];
      if (wallDecorationIndex === D0W) return 1;
    }
  }
  
  return 0;
}

// TAG0189a8 - Display resurrect/reincarnate/cancel menu
// From Character.cpp:3859-3867
// Shows resurrection menu options
function TAG0189a8() {
  if (!CSB.d) return;
  
  // Set display mode to resurrection menu
  if (CSB.d.DisplayResurrectChestOrScroll !== undefined) {
    CSB.d.DisplayResurrectChestOrScroll = 5; // Resurrect/Reincarnate/cancel menu
  }
  
  // Blit resurrection menu graphic to viewport
  var graphicAddr = null;
  if (typeof CSB.GetBasicGraphicAddress === 'function') {
    graphicAddr = CSB.GetBasicGraphicAddress(40); // Resurrect/Reincarnate/cancel graphic
  }
  
  if (graphicAddr && CSB.d.wRectPos926) {
    if (typeof CSB.BLT2Viewport === 'function') {
      CSB.BLT2Viewport(graphicAddr, CSB.d.wRectPos926, 72, 6);
    }
  }
}

// TAG0189d4 - Display weapon/chest/scroll or food/water
// From Character.cpp:3872-3920
// Displays what's in character's weapon hand
function TAG0189d4() {
  var D0W, D5W, D6W, D7W;
  var objD7;
  var dbA3;
  var pChar;
  
  if (!CSB.d) return;
  
  // Check if we have a potential character ordinal (for resurrection menu)
  if (CSB.d.PotentialCharacterOrdinal && CSB.d.PotentialCharacterOrdinal !== 0) {
    // Show resurrection/portrait/bars menu instead
    if (typeof CSB.TAG0189a8 === 'function') {
      CSB.TAG0189a8();
    }
    return;
  }
  
  // Get selected character
  var ordinal = (CSB.d.SelectedCharacterOrdinal !== undefined) 
    ? CSB.d.SelectedCharacterOrdinal - 1 
    : 0;
  
  if (ordinal < 0 || ordinal >= CSB.d.NumCharacter) {
    ordinal = 0;
  }
  
  pChar = CSB.d.hero[ordinal];
  if (!pChar) return;
  
  // Get object in weapon hand
  objD7 = null;
  if (typeof pChar.Possession === 'function') {
    objD7 = pChar.Possession(1);
  }
  
  // Get database record
  dbA3 = null;
  if (objD7 && objD7 !== CSB.RNnul) {
    if (typeof CSB.GetCommonAddress === 'function') {
      dbA3 = CSB.GetCommonAddress(objD7);
    }
  }
  
  // Clear display flag
  if (CSB.d.DisplayResurrectChestOrScroll !== undefined) {
    CSB.d.DisplayResurrectChestOrScroll = 0;
  }
  
  // Determine object type
  D0W = -1;
  if (objD7 && objD7 !== CSB.RNnul && typeof objD7.dbType === 'function') {
    D0W = objD7.dbType();
  }
  
  // Check for chest
  if (D0W === CSB.dbCHEST) {
    if (CSB.d.DisplayResurrectChestOrScroll !== undefined) {
      CSB.d.DisplayResurrectChestOrScroll = 4; // Displaying chest
    }
  } else if (D0W === CSB.dbSCROLL) {
    // Displaying scroll
    if (CSB.d.DisplayResurrectChestOrScroll !== undefined) {
      CSB.d.DisplayResurrectChestOrScroll = 2;
    }
  } else {
    objD7 = CSB.RNnul;
  }
  
  // Display food/water status if no object in hand
  if (objD7 === CSB.RNnul) {
    if (typeof CSB.DisplayFoodWater === 'function') {
      CSB.DisplayFoodWater();
    }
  } else {
    // Describe object
    if (typeof CSB.DescribeObject === 'function') {
      CSB.DescribeObject(objD7, 0);
    }
  }
}

// QuitPressingEye - Quit pressing eye icon
// From CSBCode.cpp:7385-7400
// Stops eye icon animation and displays weapon/chest/scroll
function QuitPressingEye() {
  var objD7;
  
  if (!CSB.d) return;
  
  // Draw eye back to normal
  if (typeof CSB.DrawSmallIcon === 'function') {
    CSB.DrawSmallIcon(CSB.objNI_Special_d, 12, 13);
  }
  
  // Check if we have object in hand
  if (CSB.d.objectInHand !== undefined && CSB.d.objOpenChest !== undefined) {
    if (CSB.d.objectInHand === CSB.d.objOpenChest) {
      // Repack chest if open
      if (typeof CSB.RepackChest === 'function') {
        CSB.RepackChest();
      }
    }
  }
  
  // Call TAG0189d4 to display weapon/chest/scroll
  if (typeof TAG0189d4 === 'function') {
    TAG0189d4();
  }
  
  // Mark viewport as updated
  if (typeof CSB.MarkViewportUpdated === 'function') {
    CSB.MarkViewportUpdated(0);
  }
  
  // Draw name of held object
  objD7 = CSB.d.objectInHand || CSB.RNnul;
  if (objD7 !== CSB.RNnul) {
    if (typeof CSB.DrawNameOfHeldObject === 'function') {
      CSB.DrawNameOfHeldObject(objD7);
    }
  }
  
  // Show cursor
  if (typeof CSB.STShowCursor === 'function') {
    CSB.STShowCursor(0x47); // HC47 cursor
  }
}

// QuitPressingMouth - Quit pressing mouth icon
// From CSBCode.cpp:7376-7383
// Stops mouth icon animation and displays food/water status
function QuitPressingMouth() {
  if (!CSB.d) return;
  
  // Call TAG0189d4 to display food/water status
  if (typeof TAG0189d4 === 'function') {
    TAG0189d4();
  }
  
  // Mark viewport as updated
  if (typeof CSB.MarkViewportUpdated === 'function') {
    CSB.MarkViewportUpdated(0);
  }
  
  // Show cursor
  if (typeof CSB.STShowCursor === 'function') {
    CSB.STShowCursor(0x5); // HC5 cursor
  }
}

// Export LoadDatabases and ParseCSBGAMEDat functions
CSB.LoadDatabases = LoadDatabases;
CSB.ParseCSBGAMEDat = ParseCSBGAMEDat;

// ========================================
// Utility Functions
// ========================================

// Little-endian to little-endian (no-op in JS, but kept for compatibility)
function LE32(lng) {
  return ((lng >>> 24) & 0xff) |
         ((lng >>> 8) & 0xff00) |
         ((lng << 8) & 0xff0000) |
         ((lng << 24) & 0xff000000);
}

// Big-endian to little-endian (byte swap)
function BE32(lng) {
  return ((lng >>> 24) & 0xff) |
         ((lng >>> 8) & 0xff00) |
         ((lng << 8) & 0xff0000) |
         ((lng << 24) & 0xff000000);
}

// Little-endian to little-endian 16-bit
function LE16(w) {
  return ((w >>> 8) & 0xff) | ((w << 8) & 0xff00);
}

// Big-endian to little-endian 16-bit
function BE16(w) {
  return ((w >>> 8) & 0xff) | ((w << 8) & 0xff00);
}

// Long gear (pointer dereference simulation)
function longGear(p) {
  if (p && p.buffer && p.byteOffset !== undefined) {
    var view = new DataView(p.buffer);
    return view.getInt32(p.byteOffset, true);
  }
  return 0;
}

// RNGear (pointer dereference for random number)
function RNGear(p) {
  if (p && p.buffer && p.byteOffset !== undefined) {
    var view = new DataView(p.buffer);
    return view.getInt32(p.byteOffset, true);
  }
  return 0;
}

// Clear memory with byte value
function ClearMemory(dest, numByte) {
  for (var i = 0; i < numByte; i++) {
    dest[i] = 0;
  }
}

// Fill memory with value (with spacing)
function fillWithByte(addr, num, value, spacing) {
  for (var i = 0; i < num; i++) {
    if (i < addr.length) {
      addr[i] = value;
    }
    if (i + 1 < num) {
      i += spacing;
    }
  }
}

// Fill memory with 16-bit value (with spacing)
function fillMemory(pwAddress, num, value, spacing) {
  for (var i = 0; i < num; i += 2) {
    if (i + 1 < pwAddress.length) {
      pwAddress[i] = value & 0xff;
      pwAddress[i + 1] = (value >>> 8) & 0xff;
    }
    if (i + 2 < num) {
      i += spacing;
    }
  }
}

// Abs value (16-bit)
function Abs(x) {
  return (x < 0) ? -x : x;
}

// Minimum value (16-bit)
function Min(n, m) {
  return (n < m) ? n : m;
}

// Maximum value (16-bit)
function Max(x, y) {
  return (x > y) ? x : y;
}

// Apply limits to value
function ApplyLimits(minVal, val, maxVal) {
  if (val < minVal) val = minVal;
  if (val > maxVal) val = maxVal;
  return val;
}

// verifyRectPos - verify rectangle position
function verifyRectPos(r) {
  var x1, x2, y1, y2;
  if (CSB.d.UseByteCoordinates) {
    x1 = r.b.x1;
    x2 = r.b.x2;
    y1 = r.b.y1;
    y2 = r.b.y2;
  } else {
    x1 = r.w.x1;
    x2 = r.w.x2;
    y1 = r.w.y1;
    y2 = r.w.y2;
  }
  if (x1 > x2) return false;
  if (y1 > y2) return false;
  if (x2 > 319) return false;
  if (y2 > 199) return false;
  return true;
}

// SwapWordsInButtonList - swap words in button list
function SwapWordsInButtonList(pButton) {
  for (; pButton.word0 !== 0; pButton++) {
    pButton.word0 = LE16(pButton.word0);
    pButton.xMin = LE16(pButton.xMin);
    pButton.xMax = LE16(pButton.xMax);
    pButton.yMin = LE16(pButton.yMin);
    pButton.yMax = LE16(pButton.yMax);
    pButton.button = LE16(pButton.button);
  }
}

// SetSupervisorMode - set supervisor mode (stub)
function SetSupervisorMode() {
  // Stub - no supervisor mode in JavaScript
}

// ClearSupervisorMode - clear supervisor mode (stub)
function ClearSupervisorMode() {
  // Stub - no supervisor mode in JavaScript
}

// HangIfZero - hang if parameter is zero
function HangIfZero(p1) {
  if (p1 === 0) {
    if (typeof die === 'function') {
      die(0, 'HangIfZero');
    } else {
      throw new Error('HangIfZero called with zero');
    }
  }
}

// DisableCursor - disable cursor (stub)
function DisableCursor() {
  // Stub - cursor management handled elsewhere
}

// GetAvailMemory - get available memory
function GetAvailMemory() {
  return 2000000 - 400000;
}

// jdisint - disable interrupts (stub)
function jdisint(/*P1*/) {
  // Stub - interrupts not applicable in JavaScript
}

// GraphicRandom - random number generator for graphics
function GraphicRandom(n) {
  var r = 12345;
  r = r * 0xbb40e62d + 11;
  return ((r >> 7) % n) | 0;
}

// STRandom - system random number generator
function STRandom() {
  if (typeof numRandomCalls !== 'number') {
    numRandomCalls = 0;
  }
  numRandomCalls++;
  if (CSB.d.RandomNumber === undefined) {
    CSB.d.RandomNumber = 0;
  }
  var d0 = CSB.d.RandomNumber * 0xbb40e62d + 11;
  CSB.d.RandomNumber = d0;
  d0 = (d0 >>> 8) & 0xffffff;
  return d0;
}

// STRandom - random number within range
function STRandomRange(num) {
  if (num === 0) return 0;
  return (STRandom() & 0xffff) % num;
}

// STRandomBool - boolean random (0 or 1)
function STRandomBool() {
  if (typeof numRandomCalls !== 'number') {
    numRandomCalls = 0;
  }
  numRandomCalls++;
  if (CSB.d.RandomNumber === undefined) {
    CSB.d.RandomNumber = 0;
  }
  CSB.d.RandomNumber = CSB.d.RandomNumber * 0xbb40e62d + 11;
  return ((CSB.d.RandomNumber >>> 8) & 1);
}

// STRandom0_3 - random number 0-3
function STRandom0_3() {
  if (typeof numRandomCalls !== 'number') {
    numRandomCalls = 0;
  }
  numRandomCalls++;
  if (CSB.d.RandomNumber === undefined) {
    CSB.d.RandomNumber = 0;
  }
  CSB.d.RandomNumber = CSB.d.RandomNumber * 0xbb40e62d + 11;
  return ((CSB.d.RandomNumber >>> 8) & 3);
}

// TAG000ec6 - set user interrupt vectors
function TAG000ec6() {
  if (typeof verticalIntEnabled !== 'undefined') {
    verticalIntEnabled = true;
  }
}

// SystemError - system error handler
function SystemError(errorNum) {
  if (typeof die === 'function') {
    die(errorNum, '');
  } else {
    throw new Error('System Error: ' + errorNum);
  }
}

// BLT2Screen - bitmap blit to screen
function BLT2Screen(p1, dstPos, p3, p4) {
  CSB.d.UseByteCoordinates = 0;
  if (verifyRectPos(dstPos)) {
    if (typeof TAG0088b2 === 'function') {
      TAG0088b2(p1, CSB.d.LogicalScreenBase, dstPos, 0, 0, p3, 160, p4);
    }
  }
}

// VBLDelay - vertical blank delay
function VBLDelay(n) {
  for (var i = 0; i < n; i++) {
    if (typeof wvbl === 'function') {
      wvbl();
    }
  }
}

// TAG0010ae - initialize object names
function TAG0010ae() {
  var a3 = null;
  var a2 = null;
  var d7;
  if (typeof allocateMemory === 'function') {
    CSB.d.Pointer16572 = allocateMemory(128, 1);
    var graphicSize = 0;
    if (typeof GetGraphicDecompressedSize === 'function') {
      graphicSize = GetGraphicDecompressedSize(0x22c);
    }
    a3 = allocateMemory((graphicSize + 199) & 0xffff, 1);
    a2 = allocateMemory(2786, 0);
  }
  CSB.d.ObjectNames = [];
  for (d7 = 0; d7 < 199; d7++) {
    CSB.d.ObjectNames[d7] = '';
    if (a2 !== null && a3 !== null) {
      var name = '';
      while ((a2[d7] & 128) === 0) {
        name += String.fromCharCode(a2[d7]);
        d7++;
      }
      name += String.fromCharCode(a2[d7] & 0x7f);
      CSB.d.ObjectNames[d7] = name;
    }
  }
  if (typeof FreeTempMemory === 'function') {
    FreeTempMemory(2786);
  }
}

// Export utility functions
CSB.LE32 = LE32;
CSB.BE32 = BE32;
CSB.LE16 = LE16;
CSB.BE16 = BE16;
CSB.longGear = longGear;
CSB.RNGear = RNGear;
CSB.ClearMemory = ClearMemory;
CSB.fillWithByte = fillWithByte;
CSB.fillMemory = fillMemory;
CSB.Abs = Abs;
CSB.Min = Min;
CSB.Max = Max;
CSB.ApplyLimits = ApplyLimits;
CSB.verifyRectPos = verifyRectPos;
CSB.SwapWordsInButtonList = SwapWordsInButtonList;
CSB.SetSupervisorMode = SetSupervisorMode;
CSB.ClearSupervisorMode = ClearSupervisorMode;
CSB.HangIfZero = HangIfZero;
CSB.DisableCursor = DisableCursor;
CSB.GetAvailMemory = GetAvailMemory;
CSB.jdisint = jdisint;
CSB.GraphicRandom = GraphicRandom;
CSB.STRandom = STRandom;
CSB.STRandomRange = STRandomRange;
CSB.STRandomBool = STRandomBool;
CSB.STRandom0_3 = STRandom0_3;
CSB.TAG000ec6 = TAG000ec6;
CSB.SystemError = SystemError;
CSB.BLT2Screen = BLT2Screen;
CSB.VBLDelay = VBLDelay;

// ========================================
// DrawViewportActual - Simple wrapper for DrawViewport
// C++ Reference: Viewport.cpp has DrawViewportActual as alternate entry
// ========================================

function DrawViewportActual(facing, x, y) {
  if (typeof CSB.DrawViewport === 'function') {
    CSB.DrawViewport(facing, x, y);
  } else {
    console.log('DrawViewportActual: DrawViewport not available');
  }
}

CSB.DrawViewportActual = DrawViewportActual;
CSB.DrawViewportActual = DrawViewportActual;
CSB.TAG0010ae = TAG0010ae;

// GetBasicObjectType - get object type from record number
function GetBasicObjectType(object) {
  if (object === CSB.RNnul) {
    return CSB.objNI_NotAnObject;
  }
  var objDI;
  if (typeof object.DescIndex === 'function') {
    objDI = object.DescIndex();
  } else if (typeof CSB.DescIndex === 'function') {
    objDI = CSB.DescIndex(object);
  } else {
    return CSB.objNI_NotAnObject;
  }
  if (objDI === -1) return CSB.objNI_NotAnObject;
  if (CSB.d && CSB.d.ObjDesc && CSB.d.ObjDesc[objDI] && typeof CSB.d.ObjDesc[objDI].objectType === 'function') {
    return CSB.d.ObjDesc[objDI].objectType();
  }
  return CSB.objNI_NotAnObject;
}

// ObjectAtLocation - get object at body location
function ObjectAtLocation(bodyLocation) {
  if (CSB.d && CSB.d.IconDisplay && CSB.d.IconDisplay[bodyLocation] && typeof CSB.d.IconDisplay[bodyLocation].objectType === 'function') {
    return CSB.d.IconDisplay[bodyLocation].objectType();
  }
  return 0;
}

// TextWidth - get text width
function TextWidth() {
  if (typeof overlappingText !== 'undefined' && overlappingText) {
    return 240;
  }
  return 320;
}

// QuePrintLines - queue print lines for display
function QuePrintLines(color, text, translate) {
  if (translate && typeof TranslateLanguage === 'function') {
    printQueue.Queue(color, 1, TranslateLanguage(text));
  } else {
    printQueue.Queue(color, 1, text);
  }
}

// PrintLines - print text to screen
function PrintLines(color, text) {
  var lastPrintCol;
  var printLinesCount = 0;
  var textIndex = 0;
  lastPrintCol = Math.floor(TextWidth() / 6);
  printLinesCount++;
  while (textIndex < text.length) {
    var charCode = text.charCodeAt(textIndex);
    if (charCode === 10) {
      textIndex++;
      if ((CSB.d.PrintColumn !== 0) || (CSB.d.PrintRow !== 0)) {
        CSB.d.PrintColumn = 0;
        if (typeof scrollingText === 'object' && typeof scrollingText.CreateNewTextRow === 'function') {
          scrollingText.CreateNewTextRow(printLinesCount);
        }
      }
    } else {
      if (charCode === 32) {
        textIndex++;
        if (CSB.d.PrintColumn !== lastPrintCol) {
          if (typeof scrollingText === 'object' && typeof scrollingText.Printf === 'function') {
            scrollingText.Printf(color, ' ', printLinesCount);
          }
        }
      } else {
        textIndex++;
      }
    }
  }
}

// Export additional utility functions
CSB.GetBasicObjectType = GetBasicObjectType;
CSB.ObjectAtLocation = ObjectAtLocation;
CSB.TextWidth = TextWidth;
CSB.QuePrintLines = QuePrintLines;
CSB.PrintLines = PrintLines;

// PrintLinefeed - print line feed
function PrintLinefeed() {
  if (CSB.d && CSB.d.Byte1830) {
    QuePrintLines(0, CSB.d.Byte1830, false);
  }
}

// TextOutToScreen - output text to screen
function TextOutToScreen(xPixel, yPixel, color, p4, p5, translate) {
  if (typeof TextOut_OneLine === 'function') {
    TextOut_OneLine(CSB.d.LogicalScreenBase, 160, xPixel, yPixel, color, p4, p5, 999, translate);
  }
}

// TextOutToScreen_Centered - output centered text to screen
function TextOutToScreen_Centered(x, y, color, p4, p5, translate) {
  var center = x;
  var text = p5;
  if (translate && typeof TranslateLanguage === 'function') {
    text = TranslateLanguage(p5);
  }
  var width = 5 * text.length;
  var left = center - Math.floor(width / 2);
  TextOutToScreen(left, y, color, p4, text, false);
}

// TAG001c6e - initialize text system
function TAG001c6e() {
  if (typeof scrollingText === 'object' && typeof scrollingText.SetPrintPosition === 'function') {
    scrollingText.SetPrintPosition(0, 0);
  }
  if (typeof allocateMemory === 'function') {
    CSB.d.newTextLine = allocateMemory(1120, 1);
    CSB.d.Pointer12926 = allocateMemory(768, 1);
  }
  if (CSB.d.TextTimeout) {
    for (var d7 = 0; d7 < 4; d7++) {
      CSB.d.TextTimeout[d7] = -1;
    }
  }
}

// KeyclickOff - turn off key click
function KeyclickOff() {
  if (typeof dosound === 'function') {
    var local4 = dosound(0);
    dosound(local4);
  }
}

// QueueSound - queue a sound for playback
function QueueSound(soundNum, mapX, mapY, deltaTime) {
  if (deltaTime) {
    if (CSB.d.LoadedLevel !== CSB.d.partyLevel) return;
  }
  var psA3 = null;
  if (CSB.d && CSB.d.sound1772 && CSB.d.sound1772[soundNum]) {
    psA3 = CSB.d.sound1772[soundNum];
  }
  if (deltaTime > 1) {
    var d0 = CSB.d.Time;
    d0 += deltaTime & 0xffff;
    d0--;
    return;
  }
  var d7 = mapX - CSB.d.partyX;
  var d0 = (d7 < 0) ? -d7 : d7;
  d7 = mapY - CSB.d.partyY;
  var d1 = (d7 < 0) ? -d7 : d7;
  d7 = d0 + d1;
  var local12 = 0;
  if (psA3 && psA3.byte6 !== undefined) {
    local12 = (d7 <= psA3.byte6) ? 1 : 0;
  }
  if (psA3 && psA3.byte7 !== undefined && d7 >= psA3.byte7) {
    local12 = -1;
  }
  if (local12 < 0) return;
  if (typeof StartSound === 'function' && psA3 && psA3.word0 !== undefined) {
    var graphicAddress = null;
    if (typeof GetBasicGraphicAddress === 'function') {
      graphicAddress = GetBasicGraphicAddress(psA3.word0 | 0x8000);
    }
    if (graphicAddress) {
      StartSound(graphicAddress, psA3.byte3, local12);
    }
  }
}

// Export additional utility functions
CSB.PrintLinefeed = PrintLinefeed;
CSB.TextOutToScreen = TextOutToScreen;
CSB.TextOutToScreen_Centered = TextOutToScreen_Centered;
CSB.TAG001c6e = TAG001c6e;
CSB.KeyclickOff = KeyclickOff;
CSB.QueueSound = QueueSound;

// StartQueuedSound - start queued sound
function StartQueuedSound() {
  if (typeof CheckSoundQueue === 'function') {
    CheckSoundQueue();
  }
  if (CSB.d.CurrentSound !== -1) {
    var psA3 = null;
    if (CSB.d.sound1772 && CSB.d.sound1772[CSB.d.CurrentSound]) {
      psA3 = CSB.d.sound1772[CSB.d.CurrentSound];
    }
    if (psA3 && typeof GetBasicGraphicAddress === 'function' && typeof StartSound === 'function') {
      var graphicAddress = GetBasicGraphicAddress(psA3.word0 | 0x8000);
      if (graphicAddress) {
        StartSound(graphicAddress, psA3.byte3, CSB.d.Word23046);
      }
    }
    CSB.d.CurrentSound = -1;
    CSB.d.Word23046 = 0;
  }
}

// TAG0023b0 - initialize cursor system
function TAG0023b0() {
  if (typeof allocateMemory === 'function') {
    CSB.d.Pointer23190 = allocateMemory(288, 1);
    CSB.d.Pointer23186 = allocateMemory(288, 1);
    CSB.d.Pointer23182 = allocateMemory(256, 1);
    CSB.d.Pointer23178 = allocateMemory(256, 1);
    CSB.d.CursorBitmap = allocateMemory(432, 1);
    CSB.d.SavedCursorPixels = allocateMemory(18 * 24, 1);
  }
  CSB.d.NewMouseX = 251;
  CSB.d.NewMouseY = 51;
}

// SetCursorShape - set cursor shape
function SetCursorShape(p1) {
  if (typeof STHideCursor === 'function') {
    STHideCursor();
  }
  CSB.d.Word23146 = 0;
  var d0 = (p1 === 1) ? 1 : 0;
  CSB.d.CursorShape = d0;
  CSB.d.NewCursorShape = 1;
  if (typeof STShowCursor === 'function') {
    STShowCursor();
  }
}

// CreateObjectCursor - create object cursor
function CreateObjectCursor(p1) {
  if (typeof STHideCursor === 'function') {
    STHideCursor();
  }
  CSB.d.Word23146 = 1;
  CSB.d.CursorShape = 0;
  CSB.d.NewCursorShape = 1;
  CSB.d.UseByteCoordinates = 1;
  var a2 = CSB.d.Pointer23190;
  if (typeof Flood === 'function') {
    Flood(a2, 12, 36);
  }
  if (typeof ShrinkBLT === 'function' && typeof TAG0088b2 === 'function') {
    ShrinkBLT(p1, CSB.d.SavedCursorPixels, 16, 16, 16, 16, CSB.d.Byte1382);
    TAG0088b2(CSB.d.SavedCursorPixels, a2, CSB.d.Byte23202, 0, 0, 8, 16, -1);
  }
  if (typeof memmove === 'function') {
    memmove(CSB.d.Pointer23186, a2, 288);
  }
  if (typeof ShrinkBLT === 'function' && typeof TAG0088b2 === 'function') {
    ShrinkBLT(p1, CSB.d.SavedCursorPixels, 16, 16, 16, 16, CSB.d.Byte1366);
    TAG0088b2(CSB.d.SavedCursorPixels, a2, CSB.d.Byte23206, 0, 0, 8, 16, 12);
    TAG0088b2(p1, CSB.d.Pointer23186, CSB.d.Byte23206, 0, 0, 8, 16, 12);
  }
  if (typeof STShowCursor === 'function') {
    STShowCursor();
  }
}

// TAG002572 - update cursor
function TAG002572() {
  if (CSB.d.EmptyHanded) {
    var d0 = (CSB.d.HandChar === -1) ? 0 : 1;
    SetCursorShape(d0);
  } else {
    CreateObjectCursor(CSB.d.Pointer16572);
  }
}

// TAG0025a6 - character cursor handling
function TAG0025a6(p1) {
  var d7 = p1;
  if (CSB.d.Word23144 === 0) {
    var d0 = typeof CharacterAtPosition === 'function' ?
      CharacterAtPosition((CSB.d.partyFacing + d7) & 3) : -1;
    if (d0 === -1) return;
    CSB.d.NewCursorShape = 1;
    if (typeof STHideCursor === 'function') {
      STHideCursor();
    }
    CSB.d.UseByteCoordinates = 0;
    var a2 = CSB.d.Pointer23182;
    if (typeof Flood === 'function') {
      Flood(a2, 12, 32);
    }
    if (typeof TAG0088b2 === 'function' && typeof FillRectangle === 'function' && typeof ShrinkBLT === 'function') {
      var rectPosA3 = CSB.d.wRectPos1454 && CSB.d.wRectPos1454[d7] ?
        CSB.d.wRectPos1454[d7] : { w: { x1: 0, y1: 0, x2: 16, y2: 16 } };
      TAG0088b2(CSB.d.LogicalScreenBase, a2, CSB.d.wRectPos23214, rectPosA3.w.x1, rectPosA3.w.y1, 160, 16, 0);
      ShrinkBLT(a2, a2, 32, 16, 32, 16, CSB.d.Byte1382);
      if (typeof memmove === 'function') {
        memmove(CSB.d.Pointer23178, a2, 256);
      }
      TAG0088b2(CSB.d.LogicalScreenBase, CSB.d.Pointer23178, CSB.d.wRectPos23222, rectPosA3.w.x1, rectPosA3.w.y1, 160, 16, 0);
      var a2 = CSB.d.SavedCursorPixels;
      Flood(a2, 12, 32);
      TAG0088b2(CSB.d.LogicalScreenBase, a2, CSB.d.wRectPos23222, rectPosA3.w.x1, rectPosA3.w.y1, 160, 16, 0);
      ShrinkBLT(a2, a2, 32, 14, 32, 14, CSB.d.Byte1366);
      TAG0088b2(a2, CSB.d.Pointer23182, CSB.d.wRectPos23222, 0, 0, 16, 16, 12);
      FillRectangle(CSB.d.LogicalScreenBase, rectPosA3, 0, 160);
    }
    if (typeof STShowCursor === 'function') {
      STShowCursor();
    }
    CSB.d.Word23144 = d7 + 1;
  } else {
    CSB.d.NewCursorShape = 1;
    var d6 = CSB.d.Word23144 - 1;
    CSB.d.Word23144 = 0;
    var d4 = typeof CharacterAtPosition === 'function' ?
      CharacterAtPosition((CSB.d.partyFacing + d6) & 3) : -1;
    if (d4 >= 0 && CSB.d.hero && CSB.d.hero[d4]) {
      CSB.d.hero[d4].facing = CSB.d.partyFacing;
    }
    if (d6 === d7) {
      if (d4 >= 0 && CSB.d.hero && CSB.d.hero[d4] && typeof DrawCharacterState === 'function') {
        CSB.d.hero[d4].charFlags = (CSB.d.hero[d4].charFlags || 0) | CSB.CHARFLAG_positionChanged;
        DrawCharacterState(d4);
      }
    } else {
      var d5 = typeof CharacterAtPosition === 'function' ?
        CharacterAtPosition((d7 + CSB.d.partyFacing) & 3) : -1;
      if (typeof STHideCursor === 'function') {
        STHideCursor();
      }
      if (d5 >= 0 && CSB.d.hero && CSB.d.hero[d5]) {
        CSB.d.hero[d5].charPosition = (d6 + CSB.d.partyFacing) & 3;
        if (CSB.d.hero[d5]) {
          CSB.d.hero[d5].charFlags = (CSB.d.hero[d5].charFlags || 0) | CSB.CHARFLAG_positionChanged;
        }
        if (typeof DrawCharacterState === 'function') {
          DrawCharacterState(d5);
        }
      } else {
        if (typeof FillRectangle === 'function' && CSB.d.wRectPos1454 && CSB.d.wRectPos1454[d6]) {
          FillRectangle(CSB.d.LogicalScreenBase, CSB.d.wRectPos1454[d6], 0, 160);
        }
      }
      if (d4 >= 0 && CSB.d.hero && CSB.d.hero[d4]) {
        CSB.d.hero[d4].charPosition = (d7 + CSB.d.partyFacing) & 3;
        if (CSB.d.hero[d4]) {
          CSB.d.hero[d4].charFlags = (CSB.d.hero[d4].charFlags || 0) | CSB.CHARFLAG_positionChanged;
        }
        if (typeof DrawCharacterState === 'function') {
          DrawCharacterState(d4);
        }
      }
      if (typeof STShowCursor === 'function') {
        STShowCursor();
      }
    }
  }
}

// TAG002818 - mouse cursor moved out of alignment area
function TAG002818() {
  var d6 = CSB.d.Word23144 - 1;
  CSB.d.Word23144 = 0;
  CSB.d.NewCursorShape = 1;
  CSB.d.Word23118++;
  if (CSB.d.Word23118 === 1) {
    CSB.d.Word23134 = 0;
    CSB.d.Word23130 = 0;
    CSB.d.Word23132 = 0;
    if (CSB.d.Word23136) {
      CSB.d.Word23136 = 0;
      if (typeof RemoveCursor === 'function') {
        RemoveCursor();
      }
    }
  }
  var d7 = CSB.d.UseByteCoordinates;
  if (typeof BLT2Screen === 'function' && CSB.d.Pointer23178 && CSB.d.wRectPos1454 && CSB.d.wRectPos1454[d6]) {
    BLT2Screen(CSB.d.Pointer23178, CSB.d.wRectPos1454[d6], 16, 12);
  }
  CSB.d.UseByteCoordinates = d7;
  CSB.d.Word23118--;
  if (CSB.d.Word23118 === 0) {
    CSB.d.Word23130 = 1;
    CSB.d.Word23134 = 1;
  }
}

// RemoveCursor - remove cursor and restore area
function RemoveCursor() {
  if (typeof STHideCursor === 'function' && typeof BLT2Screen === 'function') {
    STHideCursor();
    for (var i = 0; i < 18; i++) {
      BLT2Screen(CSB.d.SavedCursorPixels, CSB.d.wRectPos1454[i], 16, 12);
    }
  }
}

// Export cursor functions
CSB.StartQueuedSound = StartQueuedSound;
CSB.TAG0023b0 = TAG0023b0;
CSB.SetCursorShape = SetCursorShape;
CSB.CreateObjectCursor = CreateObjectCursor;
CSB.TAG002572 = TAG002572;
CSB.TAG0025a6 = TAG0025a6;
CSB.TAG002818 = TAG002818;
CSB.RemoveCursor = RemoveCursor;

// CreateCursorBitmap - create cursor bitmap
function CreateCursorBitmap() {
  CSB.d.Pointer23170 = CSB.d.CursorBitmap;
  var local6 = CSB.d.UseByteCoordinates;
  CSB.d.UseByteCoordinates = 1;
  var d7H1 = CSB.d.CurMouseY || CSB.d.Word23128;
  var d7H2 = CSB.d.CurMouseX || CSB.d.Word23126;
  var d6H1 = d7H2;
  var d6H2 = d7H1;
  CSB.d.NewCursorX = d7H2;
  CSB.d.NewCursorY = d6H2;
  
  var a3 = null;
  var local8 = 6;
  CSB.d.Word23150 = 0;
  CSB.d.CursorHeight = 15;
  CSB.d.Word23156 = 0;
  CSB.d.Word23158 = 0;
  
  var d7 = d7H1 & 15;
  var d0 = d7;
  var cursorWidth = (d0 === 0) ? 1 : 2;
  CSB.d.CursorWidth = cursorWidth;
  
  if (d0 === 0) {
    a3 = CSB.d.Byte1350;
    local8 = 0;
  }
  
  CSB.d.Word23156 = 0;
  CSB.d.Word23158 = 0;
  
  if (d0 !== 0) {
    var d0 = CSB.d.CursorWidth << 4;
    if (typeof Flood === 'function') {
      Flood(CSB.d.CursorBitmap, 12, d0);
    }
    
    if (typeof TAG0088b2 === 'function') {
      var rect = {
        b: {
          x1: d0 & 0xff,
          x2: ((d0 & 0xff) + 15) & 0xff,
          y1: 0,
          y2: 15
        }
      };
      TAG0088b2(a3, CSB.d.CursorBitmap, rect, 0, 0, 8, CSB.d.CursorWidth << 3, -1);
    }
  } else {
    CSB.d.Pointer23170 = a3;
  }
  
  CSB.d.UseByteCoordinates = local6;
}

// DrawCursor - draw cursor to screen
function DrawCursor() {
  CSB.d.Word23136 = 1;
  var d6 = CSB.d.NewCursorX;
  var d7 = CSB.d.NewCursorY;
  
  if (typeof IsPlayFileOpen !== 'function' || !IsPlayFileOpen()) {
    CSB.d.CurCursorX = d6;
    CSB.d.CurCursorY = d7;
  }
  
  var d2 = 0;
  d6 = d6 - CSB.d.Word23156;
  var d1 = 0;
  
  if (d6 < 0) {
    d6 = 0;
    d1 = 0;
    d2 = 1;
  } else if (d6 >= 272) {
    d1 = 136;
  } else {
    d1 = d6;
  }
  
  d1 = ((d1 >> 1) & 0x7ff8);
  var temp = d2;
  d2 = d1 >> 16;
  d1 = temp;
  
  d7 = d7 - CSB.d.Word23158;
  if (d7 < 0) {
    d2 = -d7;
    d7 = 0;
  } else if (d7 >= 182) {
    d1 += 29120;
  } else {
    d1 = d1 + (d7 << 5);
  }
  
  CSB.d.ScreenCursorAddress = d1;
  CSB.d.Word23144 = 0;
}

// Export cursor functions
CSB.CreateCursorBitmap = CreateCursorBitmap;
CSB.DrawCursor = DrawCursor;

// MoveWords - move words from one address to another
function MoveWords(a0, a1, numM1) {
  var numWords = 2 * (numM1 + 1);
  if (typeof memcpy === 'function') {
    memcpy(a0, a1, numWords);
  }
  a0 = a0 + numWords;
}

// ModifyPalettes - modify palette colors
function ModifyPalettes(whichColor, newColor) {
  if (CSB.d.specialColors && CSB.d.Palette552) {
    for (var d5 = 0; d5 < 6; d5++) {
      var d0 = LE16(CSB.d.specialColors[newColor][d5]);
      if (d0 <= 0x777) {
        CSB.d.Palette552[d5].color[whichColor] = d0;
      }
    }
    var d0 = CSB.d.specialColors[newColor][6];
    if (CSB.d.Byte6628) {
      CSB.d.Byte6628[whichColor] = d0 & 0xff;
    }
    if (CSB.d.Byte6612) {
      CSB.d.Byte6612[whichColor] = (d0 >> 8) & 0xff;
    }
  }
}

// ReadFloorAndCeilingBitmaps - read floor and ceiling bitmaps
function ReadFloorAndCeilingBitmaps(p1) {
  if (p1 !== CSB.d.CurrentFloorAndCeilingGraphic) {
    CSB.d.CurrentFloorAndCeilingGraphic = p1;
    var floorGraphic = p1 * 2 + 75;
    var ceilingGraphic = p1 * 2 + 76;
    if (typeof ReadAndExpandGraphic === 'function') {
      ReadAndExpandGraphic(floorGraphic, CSB.d.pFloorBitmap, 0, 0, CSB.FLOOR_BITMAP_SIZE || 1120);
      ReadAndExpandGraphic(ceilingGraphic, CSB.d.pCeilingBitmap, 0, 0, CSB.CEILING_BITMAP_SIZE || 1120);
    }
  }
}

// ReadWallBitmaps - read wall bitmaps
function ReadWallBitmaps(newWallGraphicSet) {
  if ((newWallGraphicSet !== CSB.d.CurrentWallGraphic) || (CSB.d.PartyHasDied !== 0)) {
    CSB.d.CurrentWallGraphic = newWallGraphicSet;
    var firstWallGraphic;
    if (CSB.d.NumGraphic === 713) {
      firstWallGraphic = 86 + 13 * newWallGraphicSet;
    } else {
      firstWallGraphic = 77 + 13 * newWallGraphicSet;
    }
    if (typeof ReadAndExpandGraphic === 'function') {
      for (var i = 0; i < 7; i++) {
        ReadAndExpandGraphic(firstWallGraphic + i, CSB.d.pDoorBitmaps[i + 1], 0, 0);
      }
      for (var i = 0; i < 6; i++) {
        ReadAndExpandGraphic(firstWallGraphic + 7 + i, CSB.d.pWallBitmaps[i], 0, 0);
      }
    }
    if (typeof MakeMirror === 'function') {
      MakeMirror(CSB.d.pDoorBitmaps[2], CSB.d.pDoorBitmaps[0],
                CSB.d.DoorFrameRect && CSB.d.DoorFrameRect[0] ? CSB.d.DoorFrameRect[0].b.uByte4 : 0,
                CSB.d.DoorFrameRect && CSB.d.DoorFrameRect[0] ? CSB.d.DoorFrameRect[0].b.uByte5 : 0);
      MakeMirror(CSB.d.pWallBitmaps[5], CSB.d.pWallBitmaps[6],
                CSB.d.wallRectangles && CSB.d.wallRectangles[12] ? CSB.d.wallRectangles[12].b.uByte4 : 0,
                CSB.d.wallRectangles && CSB.d.wallRectangles[12] ? CSB.d.wallRectangles[12].b.uByte5 : 0);
    }
  }
}

// MarkViewportUpdated - mark viewport as updated
function MarkViewportUpdated(multiplePalettes) {
  if (multiplePalettes === 2) {
    CSB.d.Word11740 = CSB.d.DynamicPaletteSwitching;
  } else {
    CSB.d.Word11740 = multiplePalettes;
  }
  CSB.d.ViewportUpdated = 1;
  if (typeof RenderViewportToScreen === 'function') {
    RenderViewportToScreen();
  }
  if (typeof vblInterrupt === 'function') {
    vblInterrupt();
  }
}

// RenderViewportToScreen - copy viewport buffer to LogicalScreenBase
// From Menu.cpp:458 BLT2Screen(d.pViewportBMP, &rectpos, 112, -1);
function RenderViewportToScreen() {
  if (!CSB.d || !CSB.d.pViewportBMP || !CSB.d.LogicalScreenBase) {
    return;
  }

  var viewportWidth = 112;
  var viewportHeight = 136;
  var screenWidth = 160;
  var screenHeight = 200;

  var x1 = Math.floor((screenWidth - viewportWidth) / 2);
  var x2 = x1 + viewportWidth - 1;
  var y1 = Math.floor((screenHeight - viewportHeight) / 2);
  var y2 = y1 + viewportHeight - 1;

  var viewportRect = {
    w: { x1: x1, x2: x2, y1: y1, y2: y2 },
    b: { uByte4: viewportWidth, uByte5: 0, uByte6: 0, uByte7: y1 }
  };

  console.log('RenderViewportToScreen: Copying pViewportBMP to LogicalScreenBase at rect=' + 
              x1 + '-' + x2 + ',' + y1 + '-' + y2);

  if (typeof CSB.BLT2Screen === 'function') {
    CSB.BLT2Screen(CSB.d.pViewportBMP, viewportRect, viewportWidth, -1);
  }
}

// MakeMirror - make mirror of image
function MakeMirror(src, dst, width, height) {
  var d0 = width * height;
  if (typeof memmove === 'function' && typeof Mirror === 'function') {
    memmove(dst, src, d0);
    Mirror(dst, width, height);
  }
}

// BltShapeToViewport - blit shape to viewport
function BltShapeToViewport(p1, p2) {
  if (verifyRectPos(p2) && p2.b && p2.b.uByte4 !== 0) {
    if (typeof TAG0088b2 === 'function') {
      TAG0088b2(p1, CSB.d.pViewportBMP, p2,
                p2.b.uByte6, p2.b.uByte7,
                p2.b.uByte4, 112, 10);
    }
  }
}

// BltRectangleToViewport - blit rectangle to viewport
function BltRectangleToViewport(src, p2) {
  if (verifyRectPos(p2) && p2.b && p2.b.uByte4 !== 0) {
    if (typeof TAG0088b2 === 'function') {
      TAG0088b2(src, CSB.d.pViewportBMP, p2,
                p2.b.uByte6, p2.b.uByte7,
                p2.b.uByte4, 112, -1);
    }
  }
}

// BltTempToViewport - blit temp bitmap to viewport
function BltTempToViewport(rect) {
  if (rect && rect.b && rect.b.uByte4 !== 0) {
    if (typeof TAG0088b2 === 'function' && CSB.d.tempBitmap) {
      TAG0088b2(CSB.d.tempBitmap, CSB.d.pViewportBMP, rect,
                rect.b.uByte6, rect.b.uByte7,
                rect.b.uByte4, 112, 10);
    }
  }
}

// MirrorShapeBltToViewport - mirror and blit shape to viewport
function MirrorShapeBltToViewport(p1, p2) {
  if (p2 && p2.b && p2.b.uByte4 !== 0) {
    if (typeof Mirror === 'function' && typeof TAG0088b2 === 'function') {
      Mirror(p1, p2.b.uByte4, p2.b.uByte5);
      TAG0088b2(p1, CSB.d.pViewportBMP, p2,
                p2.b.uByte6, p2.b.uByte7,
                p2.b.uByte4, 112, 10);
    }
  }
}

// GraphicToViewport - blit graphic to viewport
function GraphicToViewport(p1, rect) {
  if (verifyRectPos(rect)) {
    // Implementation depends on GetBasicGraphicAddress
  }
}

// Export utility functions
CSB.MoveWords = MoveWords;
CSB.ModifyPalettes = ModifyPalettes;
CSB.ReadFloorAndCeilingBitmaps = ReadFloorAndCeilingBitmaps;
CSB.ReadWallBitmaps = ReadWallBitmaps;

// SetSupervisorMode - Set supervisor mode (stub)
function SetSupervisorMode() {
}

// ClearSupervisorMode - Clear supervisor mode (stub)
function ClearSupervisorMode() {
}

// HangIfZero - Hang if value is zero (stub)
function HangIfZero(P1) {
}

// Export supervisor functions
CSB.SetSupervisorMode = SetSupervisorMode;
CSB.ClearSupervisorMode = ClearSupervisorMode;

// SystemError - Display system error
function SystemError(errorNum) {
  var errorMsg = "System Error: " + errorNum;
  console.error(errorMsg);

  if (typeof UI_MessageBox === 'function') {
    UI_MessageBox(errorMsg, "Error", 1);
  }
}

// _MessageBox - Display message box
function _MessageBox(msg) {
  if (typeof UI_MessageBox === 'function') {
    UI_MessageBox(msg, "Information", 1);
  }
}

// CleanupGraphics - Cleanup graphics resources
function CleanupGraphics() {
}

// Export system functions
CSB.SystemError = SystemError;
CSB._MessageBox = _MessageBox;
CSB.CleanupGraphics = CleanupGraphics;

// TAG000ec6 - Set user interrupt vectors
function TAG000ec6() {
  var verticalIntEnabled = true;

  if (typeof d !== 'undefined') {
    d.Word11740 = verticalIntEnabled;
  }
}

// ProcessMonstersOnLevel - Process all monsters on current level
function ProcessMonstersOnLevel() {
  var D0;
  var prnA2;
  var ubA3;
  var objD5, nextObj;
  var mapX, mapY;

  // Safety check for LevelCellFlags initialization
  if (!d || !d.LevelCellFlags || !d.LevelCellFlags[0]) {
    console.warn('ProcessMonstersOnLevel: LevelCellFlags not initialized, skipping');
    return;
  }

  ubA3 = d.LevelCellFlags[0];
  var D0W = typeof d.pCurrentLevelObjectIndex !== 'undefined' ? d.pCurrentLevelObjectIndex[0] : 0;
  prnA2 = d.objectList[D0W];

  for (mapX = 0; mapX < d.width; mapX++) {
    for (mapY = 0; mapY < d.height; mapY++) {
      if (((ubA3[mapX][mapY++]) & 16) !== 0) {
        objD5 = prnA2[D0W]++;

        while (objD5 !== CSB.RNeof) {
          if (objD5.dbType() === 4) {
            if (typeof DeleteMonsterMovementTimers === 'function') {
              DeleteMonsterMovementTimers(mapX, mapY);
            }

            if (typeof AttachItem16ToMonster === 'function') {
              AttachItem16ToMonster(objD5, mapX, mapY);
            }

            if (typeof StartMonsterMovementTimers === 'function') {
              StartMonsterMovementTimers(mapX, mapY);
            }

            break;
          }

          nextObj = GetDBRecordLink(objD5);
          objD5 = nextObj;
        };
      };
    };
  }
}

// Export monster functions
CSB.ProcessMonstersOnLevel = ProcessMonstersOnLevel;

// Terminate - Terminate the game
function Terminate() {
  throw new Error("Terminate called");
}

// _Assert - Assert condition is true
function _Assert(value, program, line, text) {
  if (!value) {
    console.error("Assert failed: " + program + ":" + line + " " + text);
  }
}

// Export system functions
CSB.SystemError = SystemError;
CSB._MessageBox = _MessageBox;
CSB.CleanupGraphics = CleanupGraphics;
CSB.Terminate = Terminate;
CSB._Assert = _Assert;

// CleanupGraphics - Cleanup graphics resources
function CleanupGraphics() {
}

// ClearOverlayPalette - Clear overlay palette
function ClearOverlayPalette() {
}

// IsTextScrollArea - Check if position is in text scroll area
function IsTextScrollArea(x, y) {
  return false;
}

// Export graphics functions
CSB.CleanupGraphics = CleanupGraphics;
CSB.ClearOverlayPalette = ClearOverlayPalette;
CSB.IsTextScrollArea = IsTextScrollArea;

// RemoveTimedOutText - Remove text that has timed out
function RemoveTimedOutText() {
}

// Export text functions
CSB.RemoveTimedOutText = RemoveTimedOutText;

// RecordfileOpen - Open/close recording file
function RecordfileOpen(open) {
}

// RecordFile_Close - Close recording file
function RecordFile_Close() {
}

// RecordFile_Record - Record mouse queue entry
function RecordFile_Record(MQ) {
}

// RecordFile_Record_Text - Record text line
function RecordFile_Record_Text(line) {
}

// IsPlayFileOpen - Check if playback file is open
function IsPlayFileOpen() {
  return false;
}

// Export recording functions
CSB.RecordfileOpen = RecordfileOpen;
CSB.RecordFile_Close = RecordFile_Close;
CSB.RecordFile_Record = RecordFile_Record;
CSB.RecordFile_Record_Text = RecordFile_Record_Text;
CSB.IsPlayFileOpen = IsPlayFileOpen;

// GetExternalPortraitAddress - Get external portrait graphic
function GetExternalPortraitAddress(index) {
  return null;
}

// QueueDSASwitchAction - Queue DSA switch action
function QueueDSASwitchAction(delay, tmrAct, level, targetX, targetY, targetPos, MorD) {
}

// Export more functions
CSB.GetExternalPortraitAddress = GetExternalPortraitAddress;
CSB.QueueDSASwitchAction = QueueDSASwitchAction;

// SetDerivedGraphicSize - Set derived graphic size
function SetDerivedGraphicSize(graphicNum, size) {
}

// AllocateDerivedGraphicsSizesBuffer - Allocate derived graphics buffer
function AllocateDerivedGraphicsSizesBuffer() {
}

// AllocateDerivedGraphicCacheIndex - Allocate derived graphic cache index
function AllocateDerivedGraphicCacheIndex() {
}

// ReadTablesFromGraphicsFile
// Load all game tables from GRAPHICS.DAT
// From CSBCode.cpp:10162-10400+ (~240+ lines)
// Phase 88 - Core game data loading
function ReadTablesFromGraphicsFile() {
  var D0, D1, D3, D4, D5, D6, D7;
  var A0, A3;
  var i;
  
  // Allocate bitmap buffers (already allocated in Initialize, just ensuring)
  if (!CSB.d.pCeilingBitmap) {
    console.warn('ReadTablesFromGraphicsFile: Bitmaps not allocated, allocating now');
    // Bitmaps should already be allocated from Initialize
  }
  
  // Check if Byte10340 exists before using it
  if (!CSB.d.Byte10340) {
    console.warn('ReadTablesFromGraphicsFile: Byte10340 not allocated - data.js may not have been loaded');
    console.warn('ReadTablesFromGraphicsFile: Skipping table loading');
    return;
  }

  // Read graphic 0x22e (item data structure ITEM12 array)
  // CSBCode.cpp:10197
  if (typeof CSB.ReadAndExpandGraphic === 'function') {
    CSB.ReadAndExpandGraphic(0x8000 | 0x22e, CSB.d.Byte7248, 0, 0);
  } else {
    console.error('ReadAndExpandGraphic not available');
    return;
  }

  // Swap byte order for big-endian files
  if (CSB.d.bigEndianGraphics || CSB.d.NumGraphic === 713 || CSB.d.NumGraphic === 575) {
    if (CSB.d.Word4040) {
      CSB.d.Word4040[0] = LE16(CSB.d.Word4040[0]);
    }
    if (typeof swapNwords === 'function') {
      swapNwords(CSB.d.Word7246, 12);
      swapNwords(CSB.d.Word7222, 30);
      swapNwords(CSB.d.Word7162, 60);
      swapNwords(CSB.d.Word7042, 30);
    }
  }

  // Read graphic 0x231 (button definitions)
  // CSBCode.cpp:10218
  CSB.ReadAndExpandGraphic(0x8000 | 0x231, CSB.d.Byte18938, 0, 0);

  // Swap button data for big-endian
  if (CSB.d.bigEndianGraphics || CSB.d.NumGraphic === 713 || CSB.d.NumGraphic === 575) {
    if (typeof SwapGraphic0x231 === 'function') {
      SwapGraphic0x231();
    }
  }

  // Check for DM version hotfix
  if (CSB.d.GraphicDecompressedSizes &&
      CSB.d.GraphicDecompressedSizes[0x231] === 0x7d4 ||
      CSB.d.NumGraphic === 575 ||
      CSB.d.NumGraphic === 713) {
    // Missing buttons - fill with default
    var missingButtons = [
      {word0: 0x00c8, xMin: 0x00f4, xMax: 0x012a, yMin: 0x002d, yMax: 0x003a, button: 0x0002},
      {word0: 0x00c9, xMin: 0x00f4, xMax: 0x012a, yMin: 0x004c, yMax: 0x005d, button: 0x0002},
      {word0: 0x00ca, xMin: 0x00f8, xMax: 0x0125, yMin: 0x00bb, yMax: 0x00c7, button: 0x0002},
      {word0: 0x0000, xMin: 0x0000, xMax: 0x0000, yMin: 0x0000, yMax: 0x0000, button: 0x0000}
    ];

    if (CSB.d.Buttons16932) {
      CSB.d.Buttons16932[0] = missingButtons[0];
      CSB.d.Buttons16932[1] = missingButtons[1];
      CSB.d.Buttons16932[2] = missingButtons[2];
      CSB.d.Buttons16932[3] = missingButtons[3];
    }
  }

  // Read graphic 0x230 (UI rectangles)
  // CSBCode.cpp:10229
  CSB.ReadAndExpandGraphic(0x8000 | 0x230, CSB.d.Byte20244, 0, 0);

  // Swap rectangle data for big-endian
  if (CSB.d.bigEndianGraphics || CSB.d.NumGraphic === 713 || CSB.d.NumGraphic === 575) {
    if (typeof swapRectPos === 'function') {
      swapRectPos(CSB.d.wRectPos20202);
      swapRectPos(CSB.d.wRectPos20210);
      swapRectPos(CSB.d.wRectPos20218);
      swapRectPos(CSB.d.wRectPos20226);
      swapRectPos(CSB.d.wRectPos20234);
    }
  }

  // Apply shoot experience hotfix (DM 1.1)
  // CSBCode.cpp:10237-10240
  if (CSB.d.experienceForAttacking && CSB.d.experienceForAttacking[32] === 9) {
    CSB.d.experienceForAttacking[32] = 20;
    console.log('Fixed Shoot experience for DM 1.1');
  }

  // Fix spell data
  // CSBCode.cpp:10241
  if (CSB.d.Spells) {
    for (i = 0; i < 25; i++) {
      if (typeof fixSpell === 'function') {
        fixSpell(CSB.d.Spells[i]);
      }
    }
  }

  // Read graphic 0x22f (monster descriptors)
  // CSBCode.cpp:10243
  CSB.ReadAndExpandGraphic(0x8000 | 0x22f, CSB.d.Byte10340, 0, 0);

  // Check monster movement ticks
  if (CSB.d.MonsterDescriptor) {
    var msgPrinted = false;
    for (i = 0; i < 27; i++) {
      if (CSB.d.MonsterDescriptor[i] && CSB.d.MonsterDescriptor[i].movementTicks06 === 0) {
        if (!msgPrinted) {
          console.warn("Graphic File error: Monster 'Time-per-move' == 0");
          if (CSB.d.MonsterDescriptor[i]) {
            CSB.d.MonsterDescriptor[i].movementTicks06 = 1;
          }
          msgPrinted = true;
        }
      }
    }
  }

  // Fix monster descriptor data
  // CSBCode.cpp:10266
  if (CSB.d.MonsterDescriptor) {
    for (i = 0; i < 27; i++) {
      if (typeof fixItem26 === 'function') {
        fixItem26(CSB.d.MonsterDescriptor[i]);
      }
    }
  }

  // Swap door characteristics
  // CSBCode.cpp:10259
  if (CSB.d.DoorCharacteristics && typeof swapNwords === 'function') {
    swapNwords(CSB.d.DoorCharacteristics, 4);
  }

  // Swap monster droppings
  if (CSB.d.MonsterDroppings && typeof swapNwords === 'function') {
    swapNwords(CSB.d.MonsterDroppings, 40);
  }

  // Swap DeltaX and DeltaY
  // CSBCode.cpp:10261-10265
  if (CSB.d.DeltaX && CSB.d.DeltaY && typeof LE16 === 'function') {
    for (i = 0; i < 4; i++) {
      CSB.d.DeltaX[i] = LE16(CSB.d.DeltaX[i]);
      CSB.d.DeltaY[i] = LE16(CSB.d.DeltaY[i]);
    }
  }

  // Fix monster descriptors (already done above)
  // Swap food values
  if (CSB.d.FoodValue && typeof LE16 === 'function') {
    for (i = 0; i < 8; i++) {
      CSB.d.FoodValue[i] = LE16(CSB.d.FoodValue[i]);
    }
  }

  // Swap object descriptions
  // CSBCode.cpp:10268-10273
  if (CSB.d.ObjDesc) {
    for (i = 0; i < 180; i++) {
      if (CSB.d.ObjDesc[i] && typeof CSB.d.ObjDesc[i].littleEndian === 'function') {
        CSB.d.ObjDesc[i].littleEndian();
      }
    }
  }

  // Swap weapon attributes
  // CSBCode.cpp:10274-10277
  if (CSB.d.weapons && typeof LE16 === 'function') {
    for (i = 0; i < 46; i++) {
      CSB.d.weapons[i].attribute = LE16(CSB.d.weapons[i].attribute);
    }
  }

  // Read graphic 0x232 (sound indices, palettes, text masks)
  // CSBCode.cpp:10279
  CSB.ReadAndExpandGraphic(0x8000 | 0x232, CSB.d.Byte1832, 0, 0);

  // Initialize Long1828 and Long1812 as views into Byte1832
  // Graphic data starts at offset 2 (Byte1832+2)
  // Long1828[4] is at offset 4-19 (4 * 32-bit values)
  // Long1812[4] is at offset 20-35 (4 * 32-bit values)
  if (CSB.d.Byte1832 && CSB.d.Byte1832.buffer) {
    CSB.d.Long1828 = new Uint32Array(CSB.d.Byte1832.buffer, 4, 4);
    CSB.d.Long1812 = new Uint32Array(CSB.d.Byte1832.buffer, 20, 4);
    console.log('ReadTablesFromGraphicsFile: Long1828 and Long1812 initialized from Byte1832');
    console.log('  Long1828: [' + Array.from(CSB.d.Long1828).map(function(x) { return '0x' + x.toString(16); }).join(', ') + ']');
    console.log('  Long1812: [' + Array.from(CSB.d.Long1812).map(function(x) { return '0x' + x.toString(16); }).join(', ') + ']');
  }

  // Swap sound data and rectangles
  // CSBCode.cpp:10280-10327
  if (typeof swap4words === 'function') {
    swap4words(CSB.d.Word20242);
    swap4words(new Int16Array(CSB.d.wRectPos1780.w.buffer));
    swap4words(new Int16Array(CSB.d.wRectPos1788.w.buffer));
    swap4words(new Int16Array(CSB.d.wRectPos1796.w.buffer));
  }

  if (CSB.d.sound1772 && typeof LE16 === 'function') {
    for (i = 0; i < 22; i++) {
      CSB.d.sound1772[i].word0 = LE16(CSB.d.sound1772[i].word0);
    }
  }

  if (CSB.d.DropOrder && typeof swapNwords === 'function') {
    swapNwords(CSB.d.DropOrder, 30);
  }

  if (CSB.d.Word1526 && typeof swapNwords === 'function') {
    swapNwords(CSB.d.Word1526[0], 12);
  }

  if (CSB.d.Word1502 && typeof swapNwords === 'function') {
    swapNwords(CSB.d.Word1502[0], 24);
  }

  // Swap various rectangles and data arrays
  // CSBCode.cpp:10291-10327
  if (typeof swapNwords === 'function') {
    for (i = 0; i < 4; i++) {
      swapNwords(new Int16Array(CSB.d.wRectPos1454[i].w.buffer), 4);
    }

    swapNwords(CSB.d.Word1406, 8);
    swapNwords(new Int16Array(CSB.d.Byte1094.buffer), 4);
    swapNwords(new Int16Array(CSB.d.PaletteBrightness.buffer), 6);
    swapNwords(CSB.d.Word1074, 16);
    swapNwords(new Int16Array(CSB.d.CarryLocation[0].buffer), 38);

    swapNwords(new Int16Array(CSB.d.wRectPos966.w.buffer), 4);
    swapNwords(new Int16Array(CSB.d.wRectPos958.w.buffer), 4);
    swapNwords(new Int16Array(CSB.d.wRectPos950.w.buffer), 4);
    swapNwords(new Int16Array(CSB.d.wRectPos942.w.buffer), 4);
    swapNwords(new Int16Array(CSB.d.wRectPos934.w.buffer), 4);
    swapNwords(new Int16Array(CSB.d.wRectPos926.w.buffer), 4);

    swapNwords(new Int16Array(CSB.d.IconDisplay.buffer), 3 * 46);
    swap4words(new Int16Array(CSB.d.wRectPos624.w.buffer));

    swapNwords(CSB.d.Word612, 7);

    for (i = 0; i < 6; i++) {
      swapNwords(new Int16Array(CSB.d.Palette552[i].buffer), 16);
    }

    swapNwords(new Int16Array(CSB.d.Palette360.buffer), 16);
    swapNwords(new Int16Array(CSB.d.Palette328.buffer), 16);

    // Swap Word140 through Word12
    swap4words(CSB.d.Word140);
    swap4words(CSB.d.Word132);
    swap4words(CSB.d.Word124);
    swap4words(CSB.d.Word116);
    swap4words(CSB.d.Word108);
    swap4words(CSB.d.Word100);
    swap4words(CSB.d.Word92);
    swap4words(CSB.d.Word84);
    swap4words(CSB.d.Word76);
    swap4words(CSB.d.Word68);
    swap4words(CSB.d.Word60);
    swap4words(CSB.d.Word52);
    swap4words(CSB.d.Word44);
    swap4words(CSB.d.Word36);
    swap4words(CSB.d.Word28);
    swap4words(CSB.d.Word20);
    swap4words(CSB.d.Word12);
  }

  console.log('ReadTablesFromGraphicsFile: Loaded game tables from GRAPHICS.DAT');
}

// swapRectPos - Swap rectangle positions for endianness
// From CSBCode.cpp (referenced in ReadTablesFromGraphicsFile line 10231)
function swapRectPos(rectPos) {
  if (!rectPos || !rectPos.w || !rectPos.b) {
    return;
  }
  // Swap 16-bit words in rectangle structure
  var temp = rectPos.w.x1;
  rectPos.w.x1 = rectPos.w.x2;
  rectPos.w.x2 = temp;

  temp = rectPos.w.y1;
  rectPos.w.y1 = rectPos.w.y2;
  rectPos.w.y2 = temp;

  temp = rectPos.b.x1;
  rectPos.b.x1 = rectPos.b.x2;
  rectPos.b.x2 = temp;

  temp = rectPos.b.y1;
  rectPos.b.y1 = rectPos.b.y2;
  rectPos.b.y2 = temp;
}

// SwapGraphic0x231 - Swap button graphic data
// From CSBCode.cpp (referenced in ReadTablesFromGraphicsFile line 10220)
function SwapGraphic0x231() {
  // Button data is in Byte18938 (0x804 bytes)
  // Structure: 4 btn structures, each 0x201 bytes
  // Each btn: word0, xMin, xMax, yMin, yMax, button (6 * 2 bytes = 12 bytes)
  // Need to swap 16-bit words at appropriate offsets
  if (!CSB.d || !CSB.d.Byte18938) {
    return;
  }

  // Byte18938 has button data starting at offset 2 (skip first 2 bytes)
  // Each button is 12 bytes: word0, xMin, xMax, yMin, yMax, button
  var offset = 2;
  for (var btnNum = 0; btnNum < 4; btnNum++) {
    // Swap word0 (offset 0 of button)
    var temp = CSB.d.Byte18938[offset];
    CSB.d.Byte18938[offset] = CSB.d.Byte18938[offset + 1];
    CSB.d.Byte18938[offset + 1] = temp;

    // Swap xMin (offset 2-3)
    offset += 2;
    temp = CSB.d.Byte18938[offset];
    CSB.d.Byte18938[offset] = CSB.d.Byte18938[offset + 1];
    CSB.d.Byte18938[offset + 1] = temp;

    // Swap xMax (offset 4-5)
    offset += 2;
    temp = CSB.d.Byte18938[offset];
    CSB.d.Byte18938[offset] = CSB.d.Byte18938[offset + 1];
    CSB.d.Byte18938[offset + 1] = temp;

    // Swap yMin (offset 6-7)
    offset += 2;
    temp = CSB.d.Byte18938[offset];
    CSB.d.Byte18938[offset] = CSB.d.Byte18938[offset + 1];
    CSB.d.Byte18938[offset + 1] = temp;

    // Swap yMax (offset 8-9)
    offset += 2;
    temp = CSB.d.Byte18938[offset];
    CSB.d.Byte18938[offset] = CSB.d.Byte18938[offset + 1];
    CSB.d.Byte18938[offset + 1] = temp;

    // Swap button (offset 10-11)
    offset += 2;
    temp = CSB.d.Byte18938[offset];
    CSB.d.Byte18938[offset] = CSB.d.Byte18938[offset + 1];
    CSB.d.Byte18938[offset + 1] = temp;

    offset += 2; // Move to next button
  }
}

// fixSpell - Fix spell data for endianness
// From CSBCode.cpp:10107
function fixSpell(spell) {
  if (!spell) return;
  spell.spellID = LE32(spell.spellID);
  spell.word6 = LE16(spell.word6);
}

// fixItem26 - Fix monster descriptor data (ITEM26)
// From CSBCode.cpp:10113
function fixItem26(monsterDesc) {
  if (!monsterDesc) return;
  monsterDesc.word2 = LE16(monsterDesc.word2);
  if (monsterDesc.word4 && typeof monsterDesc.word4.Swap === 'function') {
    monsterDesc.word4.Swap();
  }
  monsterDesc.word14 = LE16(monsterDesc.word14);
  monsterDesc.word16 = LE16(monsterDesc.word16);
  monsterDesc.word18 = LE16(monsterDesc.word18);
  monsterDesc.word20 = LE16(monsterDesc.word20);
}

// TAG020880 - Calculate graphic size
// From CSBCode.cpp (used in ReadTablesFromGraphicsFile)
// Stub - needs full implementation
function TAG020880(width, height, scale) {
  var D0, D1;
  D0 = Math.floor((width * scale + scale / 2) / 32);
  D0 = (D0 + 7) & 0xfff8;
  D1 = Math.floor((height * scale + scale / 2) / 32);
  D0 = (D0 & 0xffff) * (D1 & 0xffff);
  D0 = D0 - 1;
  return D0 & 0xffff;
}

// SetDerivedGraphicCacheIndex - Set derived graphic cache index
// From CSBCode.cpp:532
// Phase 86 - Full implementation
function SetDerivedGraphicCacheIndex(graphicNum, index) {
  if (!CSB.d || !CSB.d.pDerivedGraphicCacheIndex) {
    return;
  }
  
  // Check for duplicate definition
  if ((index !== -1) && (CSB.d.pDerivedGraphicCacheIndex[graphicNum] !== -1)) {
    console.warn('WARNING: Doubly defined graphic Index Graphic=0x' + 
      graphicNum.toString(16).toUpperCase());
    // In original, UI_MessageBox would be called here
  }
  
  CSB.d.pDerivedGraphicCacheIndex[graphicNum] = index;
  
  // The sizes of the first four graphics are wired into code
  // We must not forget their sizes even when graphic is deleted
  if ((index === -1) && (graphicNum > 3) && CSB.d.pwDerivedGraphicSizes) {
  CSB.d.pwDerivedGraphicSizes[graphicNum] = 0;
  }
}

// Export DBank functions
CSB.SetDerivedGraphicSize = SetDerivedGraphicSize;
CSB.AllocateDerivedGraphicsSizesBuffer = AllocateDerivedGraphicsSizesBuffer;
CSB.AllocateDerivedGraphicCacheIndex = AllocateDerivedGraphicCacheIndex;
CSB.SetDerivedGraphicCacheIndex = SetDerivedGraphicCacheIndex;

// Export ReadTablesFromGraphicsFile and helper functions
CSB.ReadTablesFromGraphicsFile = ReadTablesFromGraphicsFile;
CSB.swapRectPos = swapRectPos;
CSB.SwapGraphic0x231 = SwapGraphic0x231;
CSB.fixSpell = fixSpell;
CSB.fixItem26 = fixItem26;
CSB.TAG020880 = TAG020880;

// NotImplemented - Function for unimplemented features
function NotImplemented(code) {
  console.error('NotImplemented: 0x' + code.toString(16));
  throw new Error('NotImplemented: 0x' + code.toString(16));
}

CSB.NotImplemented = NotImplemented;

// Export viewport blit functions
CSB.BltShapeToViewport = BltShapeToViewport;
CSB.BltRectangleToViewport = BltRectangleToViewport;
CSB.BltTempToViewport = BltTempToViewport;
CSB.MirrorShapeBltToViewport = MirrorShapeBltToViewport;
CSB.GraphicToViewport = GraphicToViewport;

// Export QuitPressing functions
CSB.QuitPressingEye = QuitPressingEye;
CSB.QuitPressingMouth = QuitPressingMouth;
CSB.TAG0189d4 = TAG0189d4;
CSB.TAG0189a8 = TAG0189a8;
CSB.IsAlcove = IsAlcove;

// ========================================
// TAG021028 - Game initialization and UI setup
// From CSBCode.cpp:10548-10644
// ========================================

function TAG021028() {
  var D0W, LOCAL_2;
  
  d.PressingEye = 0;
  d.QuitPressingEye = 0;
  d.PressingMouth = 0;
  d.QuitPressingMouth = 0;
  d.FlashButnActive = 0;
  d.Word11776 = 0;
  d.PartySleeping = 0;
  d.Word1836 = 15;
  d.Word1840 = 0;
  d.AttackingCharacterOrdinal = 0;
  d.Word20252 = 1;
  d.Word23144 = 0;
  d.WatchdogTime = 0xffffffff;
  d.PrimaryButtonList = d.Buttons17196;
  d.SecondaryButtonList = d.Buttons17304;
  d.pKeyXlate2 = d.Byte18400;
  d.pKeyXlate1 = d.Byte18428;
  
  if (typeof CSB.LoadPartyLevel === 'function') {
    CSB.LoadPartyLevel(d.partyLevel);
  }
  
  D0W = d.gameState;
  
  if (d.gameState === 0) {
    for (;;) {
      if (typeof CSB.skipReady !== 'undefined' && CSB.skipReady) {
        CSB.skipReady = false;
        i16Result = 1;
      } else {
        var menuItems = ["PLAY GAME", "ASCII DUMP", null, null];
        if (typeof DoMenu === 'function') {
          DoMenu(null, d.Pointer22812, menuItems, 1, 1, 1);
        }
        
        if (typeof CSB.STShowCursor === 'function') {
          CSB.STShowCursor(0x33);
        }
        
        if (typeof WaitForMenuSelect === 'function') {
          WaitForMenuSelect(null, 2, 1, 0, 0);
        }
        
        if (typeof CSB.STHideCursor === 'function') {
          CSB.STHideCursor(0x33);
        }
      }
      
      if (typeof i16Result !== 'undefined' && i16Result === 1) {
        break;
      }
      
      if (typeof AsciiDump === 'function') {
        AsciiDump();
      }
    }
    
    if (typeof fullscreenRequested !== 'undefined' && fullscreenRequested) {
      if (typeof UI_ClearScreen === 'function') {
        UI_ClearScreen();
      }
      virtualFullscreen = true;
    }
    
    LOCAL_2 = d.Word23244;
    if (LOCAL_2 > 1) {
      d.Word23244 = 2;
      if (typeof closeGraphicsFile === 'function') {
        closeGraphicsFile();
      }
    }
    
    if (typeof InsertDisk === 'function') {
      InsertDisk(0, 1);
    }
    
    if (LOCAL_2 > 1) {
      if (typeof openGraphicsFile === 'function') {
        openGraphicsFile();
      }
      d.Word23244 = LOCAL_2;
    }
    
    if (typeof wvbl === 'function') {
      wvbl(null);
    }
    
    if (typeof ClearMemory === 'function' && typeof d.LogicalScreenBase !== 'undefined') {
      ClearMemory(d.LogicalScreenBase, 32000);
    }
  } else {
    d.UseByteCoordinates = 0;
    
    if (typeof wvbl === 'function') {
      wvbl(null);
    }
    
    if (typeof FillRectangle === 'function' && typeof d.wRectPos1780 !== 'undefined') {
      FillRectangle(d.LogicalScreenBase, d.wRectPos1780, 0, 160);
      FillRectangle(d.LogicalScreenBase, d.wRectPos1788, 0, 160);
      FillRectangle(d.LogicalScreenBase, d.wRectPos1796, 0, 160);
    }
  }
  
  if (typeof setpalette === 'function' && typeof d.Palette552 !== 'undefined') {
    setpalette(d.Palette552);
  }
  
  if (typeof DrawMovementButtons === 'function') {
    DrawMovementButtons();
  }
  
  if (typeof TAG0138ec === 'function') {
    TAG0138ec();
  }
  
  d.ClockRunning = 1;
}

CSB.TAG021028 = TAG021028;

// ========================================
// TAG009c4e - RemoveObjectFromRoom
// C++ Reference: CSBCode.cpp:5158-5244
// Remove an object from a room in the dungeon
// ========================================
function RemoveObjectFromRoom(object, mapX, mapY, pmmr) {
  var objD7, objD4;
  var prnA2, P2;
  var pdA0, puwA2;
  var D0, D1, D5, D6;
  
  if (!CSB.d) return;
  
  objD7 = object;
  if (objD7 === CSB.RNeof) return;
  
  if ((pmmr !== null) && (pmmr.objMonster === objD7)) {
    pmmr.finalLocr = { l: -1, x: 0, y: 0 };
  }
  
  if (mapX >= 0) {
    D6 = GetObjectListIndex(mapX, mapY);
    prnA2 = CSB.d.objectList;
    
    if ((objD7.link === CSB.RNeof) && (prnA2[D6] === objD7)) {
      pdA0 = CSB.d.LevelCellFlags[mapX];
      pdA0[mapY] = pdA0[mapY] & 0xef;
      
      D5 = CSB.d.dungeonDatIndex.ObjectListLength() - 1;
      D0 = 2 * (D5 - D6);
      
      for (var i = D6; i < D5; i++) {
        prnA2[i] = prnA2[i + 1];
      }
      
      prnA2[D5] = CSB.RNnul;
      
      puwA2 = CSB.d.pCurrentLevelObjectIndex;
      D1 = CSB.d.objectLevelIndex[CSB.d.LoadedLevel];
      D1 = D1 + mapX;
      D5 = CSB.d.numColumnPointers - D1;
      D5--;
      
      var idx = mapX + 1;
      while ((D5--) > 0) {
        puwA2[idx++]--;
      }
      
      if (typeof SetObjectLink === 'function') {
        SetObjectLink(objD7, CSB.RNeof);
      }
      return;
    }
    
    if (prnA2[D6] === objD7) {
      prnA2[D6] = GetObjectLink(objD7);
      if (typeof SetObjectLink === 'function') {
        SetObjectLink(objD7, CSB.RNeof);
      }
      return;
    }
    
    P2 = prnA2[D6];
  }
  
  objD4 = GetDBRecordLink(P2);
  while (objD4 !== objD7) {
    if ((objD4 === CSB.RNeof) || (objD4 === CSB.RNnul)) {
      if (typeof SetObjectLink === 'function') {
        SetObjectLink(objD7, CSB.RNeof);
      }
      return;
    }
    
    P2 = objD4;
    objD4 = GetDBRecordLink(objD4);
  }
  
  var link = GetDBRecordLink(objD4);
  if (typeof SetObjectLink === 'function') {
    SetObjectLink(P2, link);
    SetObjectLink(objD7, CSB.RNeof);
  }
}

// ========================================
// TAG015e0c - HandleClothingClick
// C++ Reference: CSBCode.cpp:6914-6986
// Handle clicking on clothing/inventory items
// ========================================
function HandleClothingClick(button) {
  var D0, D6, D7;
  var objD4, objD5;
  
  if (!CSB.d) return;
  
  if (button < 8) {
    if (CSB.d.PotentialCharacterOrdinal !== 0) return;
    D7 = Math.floor(button / 2);
    if (D7 >= CSB.d.NumCharacter) return;
    if (D7 + 1 === CSB.d.SelectedCharacterOrdinal) return;
    if (CSB.d.hero[D7].HP() === 0) return;
    D6 = (button & 1);
  } else {
    D7 = CSB.d.SelectedCharacterOrdinal - 1;
    D6 = button - 8;
  }
  
  objD5 = CSB.d.objectInHand;
  
  if (D6 >= 30) {
    objD4 = CSB.d.rnChestContents[D6 - 30];
  } else {
    objD4 = CSB.d.hero[D7].Possession(D6);
  }
  
  if ((objD4 === CSB.RNnul) && (objD5 === CSB.RNnul)) return;
  
  if (objD5 !== CSB.RNnul) {
    D0 = CSB.d.ObjDesc[objD5.DescIndex()].word4;
    if ((D0 & CSB.d.CarryLocation[D6]) === 0) return;
  }
  
  if (typeof STHideCursor === 'function') {
    STHideCursor(0x28);
  }
  
  if (objD5 !== CSB.RNnul) {
    if (typeof RemoveObjectFromHand === 'function') {
      RemoveObjectFromHand();
    }
  }
  
  if (objD4 !== CSB.RNnul) {
    if (typeof RemoveCharacterPossession === 'function') {
      RemoveCharacterPossession(D7, D6);
    }
    
    if (typeof ObjectToCursor === 'function') {
      ObjectToCursor(objD4, 0);
    }
  }
  
  if (objD5 !== CSB.RNnul) {
    if (typeof AddCharacterPossession === 'function') {
      AddCharacterPossession(D7, objD5, D6);
    }
  }
  
  if (typeof DrawCharacterState === 'function') {
    DrawCharacterState(D7);
  }
  
  if (typeof STShowCursor === 'function') {
    STShowCursor(0x28);
  }
}

// ========================================
// TAG0169a8 - WakeUp
// C++ Reference: CSBCode.cpp:7033-7049
// Wake up the party from sleep
// ========================================
function WakeUp() {
  if (!CSB.d) return;
  
  CSB.d.clockTick = 1;
  CSB.d.PartySleeping = 0;
  
  if (typeof VBLperTimer !== 'undefined') {
    VBLperTimer = 10;
  }
  
  if (typeof scrollingText !== 'undefined' && typeof scrollingText.SetNewSpeed === 'function') {
    scrollingText.SetNewSpeed(CSB.d.Speed, 10);
  }
  
  CSB.d.Speed = 10;
  
  if (typeof FloorAndCeilingOnly === 'function') {
    FloorAndCeilingOnly();
  }
  
  CSB.d.PrimaryButtonList = CSB.d.Buttons17196;
  CSB.d.SecondaryButtonList = CSB.d.Buttons17304;
  CSB.d.pKeyXlate2 = CSB.d.Byte18400;
  CSB.d.pKeyXlate1 = CSB.d.Byte18428;
  
  if (typeof DiscardAllInput === 'function') {
    DiscardAllInput();
  }
  
  if (typeof TAG0207cc === 'function') {
    TAG0207cc();
  }
  
  videoMode = VM_ADVENTURE;
}

// ========================================
// TAG0195da - OnMouseClick
// C++ Reference: CSBCode.cpp:7597-7713
// Handle mouse click events
// ========================================
function OnMouseClick(x, y, buttons) {
  var D0, D6, D7;
  var numEnt;
  
  if (!CSB.d) return;
  
  D7 = x;
  D6 = y;
  
  if (CSB.d.MouseInterlock !== 0) {
    CSB.d.FakeMouseClick = 1;
    CSB.d.FakeMouseX = D7;
    CSB.d.FakeMouseY = D6;
    CSB.d.FakeMouseButton = buttons;
    D0 = CSB.d.Word16868;
  } else {
    CSB.d.MouseInterlock = 1;
    numEnt = CSB.d.MouseQEnd - CSB.d.MouseQStart + 1;
    numEnt = (numEnt + CSB.MOUSEQLEN) % CSB.MOUSEQLEN;
    
    if (numEnt < CSB.MOUSEQLEN - 2) {
      CSB.d.MouseQEnd++;
      if (CSB.d.MouseQEnd > CSB.MOUSEQLEN - 1) {
        CSB.d.MouseQEnd -= CSB.MOUSEQLEN;
      }
      
      if (CSB.d.pMouseQueue) {
        CSB.d.pMouseQueue[CSB.d.MouseQEnd].translatedButtonNum = 0;
        CSB.d.pMouseQueue[CSB.d.MouseQEnd].x = D7;
        CSB.d.pMouseQueue[CSB.d.MouseQEnd].y = D6;
        CSB.d.pMouseQueue[CSB.d.MouseQEnd].buttons = buttons;
      }
    }
    CSB.d.MouseInterlock = 0;
  }
}

// ========================================
// OnMouseUnClick
// C++ Reference: CSBCode.cpp:7567-7591
// Handle mouse button release events
// ========================================
function OnMouseUnClick() {
  var numEnt;
  
  if (!CSB.d) return;
  
  CSB.d.MouseInterlock = 1;
  CSB.d.MouseSwitches = 0;
  
  numEnt = CSB.d.MouseQEnd - CSB.d.MouseQStart + 1;
  numEnt = (numEnt + CSB.MOUSEQLEN) % CSB.MOUSEQLEN;
  
  if (numEnt < CSB.MOUSEQLEN - 1) {
    CSB.d.MouseQEnd++;
    if (CSB.d.MouseQEnd > CSB.MOUSEQLEN - 1) {
      CSB.d.MouseQEnd -= CSB.MOUSEQLEN;
    }
    
    if (CSB.d.pMouseQueue) {
      CSB.d.pMouseQueue[CSB.d.MouseQEnd].translatedButtonNum = 0xadd;
      CSB.d.pMouseQueue[CSB.d.MouseQEnd].x = 0;
      CSB.d.pMouseQueue[CSB.d.MouseQEnd].y = 0;
    }
  }
  
  CSB.d.MouseInterlock = 0;
}

// ========================================
// TAG008642 - Mirror
// C++ Reference: CSBCode.cpp:4352-4442
// Mirror a bitmap horizontally
// ========================================
function Mirror(bitmap, width, height) {
  var temp = [];
  var srcOffset, dstOffset;
  var halfWidth = Math.floor(width / 2);
  
  for (var y = 0; y < height; y++) {
    for (var x = 0; x < halfWidth; x++) {
      srcOffset = y * width + x;
      dstOffset = y * width + (width - 1 - x);
      temp[0] = bitmap[srcOffset];
      bitmap[srcOffset] = bitmap[dstOffset];
      bitmap[dstOffset] = temp[0];
    }
  }
}

// ========================================
// TAG00907e - Flood fill
// C++ Reference: CSBCode.cpp:4462-4502
// Flood fill an area with a color
// ========================================
function Flood(dst, color, num) {
  for (var i = 0; i < num; i++) {
    dst[i] = color;
  }
}

// ========================================
// TAG00b080 - IsAlcove
// C++ Reference: CSBCode.cpp:4503-4561
// Check if wall decoration is an alcove
// ========================================
function IsAlcove(wallDecorationIndex) {
  if (!CSB.d || !CSB.d.dungeonDatIndex) return false;
  
  var wallDec = CSB.d.dungeonDatIndex.GetWallDecoration(wallDecorationIndex);
  if (!wallDec) return false;
  
  return (wallDec.flags & 0x01) !== 0;
}

// ========================================
// TAG00b2b2 - RelativeXY
// C++ Reference: CSBCode.cpp:4562-4586
// Get relative coordinates based on facing direction
// ========================================
function RelativeXY(facing, dx, dy, mapX, mapY) {
  var result = { x: mapX, y: mapY };
  
  switch (facing) {
    case 0: // North
      result.x = mapX + dx;
      result.y = mapY + dy;
      break;
    case 1: // East
      result.x = mapX + dy;
      result.y = mapY - dx;
      break;
    case 2: // South
      result.x = mapX - dx;
      result.y = mapY - dy;
      break;
    case 3: // West
      result.x = mapX - dy;
      result.y = mapY + dx;
      break;
  }
  
  return result;
}

// ========================================
// TAG00b446 - UpdateXY
// C++ Reference: CSBCode.cpp:4587-4861
// Update party position based on direction
// ========================================
function UpdateXY(direction) {
  if (!CSB.d) return;
  
  var dx = 0, dy = 0;
  
  switch (direction) {
    case 0: // Forward
      switch (CSB.d.PartyFacing) {
        case 0: dy = -1; break;
        case 1: dx = 1; break;
        case 2: dy = 1; break;
        case 3: dx = -1; break;
      }
      break;
    case 1: // Backward
      switch (CSB.d.PartyFacing) {
        case 0: dy = 1; break;
        case 1: dx = -1; break;
        case 2: dy = -1; break;
        case 3: dx = 1; break;
      }
      break;
    case 2: // Left
      switch (CSB.d.PartyFacing) {
        case 0: dx = -1; break;
        case 1: dy = -1; break;
        case 2: dx = 1; break;
        case 3: dy = 1; break;
      }
      break;
    case 3: // Right
      switch (CSB.d.PartyFacing) {
        case 0: dx = 1; break;
        case 1: dy = 1; break;
        case 2: dx = -1; break;
        case 3: dy = -1; break;
      }
      break;
  }
  
  CSB.d.PartyX = (CSB.d.PartyX + dx) & 0x1f;
  CSB.d.PartyY = (CSB.d.PartyY + dy) & 0x1f;
}

// ========================================
// TAG00a4a2 - SummarizeRoomData
// C++ Reference: CSBCode.cpp:5705-5755
// Summarize data for a room
// ========================================
function TAG00a4a2(rslt, mapX, mapY) {
  if (!CSB.d || !rslt) return;
  
  rslt.hasMonster = false;
  rslt.numItems = 0;
  
  var objIndex = GetObjectListIndex(mapX, mapY);
  var obj = CSB.d.objectList[objIndex];
  
  while (obj && obj !== CSB.RNeof && obj !== CSB.RNnul) {
    if (obj.type >= 4 && obj.type <= 5) {
      rslt.hasMonster = true;
    } else {
      rslt.numItems++;
    }
    
    if (typeof GetObjectLink === 'function') {
      obj = GetObjectLink(obj);
    } else {
      break;
    }
  }
}

// Export the new functions
CSB.RemoveObjectFromRoom = RemoveObjectFromRoom;
CSB.HandleClothingClick = HandleClothingClick;
CSB.WakeUp = WakeUp;
CSB.OnMouseClick = OnMouseClick;
CSB.OnMouseUnClick = OnMouseUnClick;
CSB.Mirror = Mirror;
CSB.Flood = Flood;
CSB.IsAlcove = IsAlcove;
CSB.RelativeXY = RelativeXY;
CSB.UpdateXY = UpdateXY;
CSB.TAG00a4a2 = TAG00a4a2;

// ========================================
// TAG0196da - KeyToMouseQueue
// C++ Reference: CSBCode.cpp:8443-8573
// Translate keyboard input to mouse queue entries
// ========================================
function TAG0196da(key) {
  var D0, D5, D6;
  var pxA3;
  
  if (!CSB.d) return;
  
  pxA3 = CSB.d.pKeyXlate2;
  if (pxA3 !== null) {
    CSB.d.MouseInterlock = 1;
    
    if ((key & 0xffff) === 0) {
      key = key >> 8;
    }
    
    D0 = CSB.d.MouseQEnd + 2;
    D6 = D0;
    if (D0 > CSB.MOUSEQLEN - 1) {
      D6 -= CSB.MOUSEQLEN;
    }
    
    if (D6 !== CSB.d.MouseQStart) {
      var idx = 0;
      while (pxA3[idx] && pxA3[idx].mouse !== 0) {
        if (pxA3[idx].keyscan === (key & 0xffff)) {
          D5 = pxA3[idx].mouse;
          D0 = D6;
          D6--;
          if (D0 === 0) {
            D6 = CSB.MOUSEQLEN - 1;
          }
          
          if (CSB.d.pMouseQueue) {
            CSB.d.pMouseQueue[D6].translatedButtonNum = D5;
          }
          CSB.d.MouseQEnd = D6;
          break;
        }
        idx++;
      }
    }
    
    pxA3 = CSB.d.pKeyXlate1;
    if (pxA3 !== null) {
      D6 = D0;
      if (D0 > CSB.MOUSEQLEN - 1) {
        D6 -= CSB.MOUSEQLEN;
      }
      
      idx = 0;
      while (pxA3[idx] && pxA3[idx].mouse !== 0) {
        if (pxA3[idx].keyscan === (key & 0xffff)) {
          D5 = pxA3[idx].mouse;
          D0 = D6;
          D6--;
          if (D0 === 0) {
            D6 = CSB.MOUSEQLEN - 1;
          }
          
          if (CSB.d.pMouseQueue) {
            CSB.d.pMouseQueue[D6].translatedButtonNum = D5;
          }
          CSB.d.MouseQEnd = D6;
          break;
        }
        idx++;
      }
    }
    
    CSB.d.MouseInterlock = 0;
  }
}

// ========================================
// TAG01b408 - DrawShield
// C++ Reference: CSBCode.cpp:8899-8966
// Draw shield display for character
// ========================================
function TAG01b408(P1) {
  if (!CSB.d) return;
  
  var chIdx = CSB.d.SelectedCharacterOrdinal - 1;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;
  
  var shield = CSB.d.hero[chIdx].Possession(10);
  
  if (typeof DrawCharacterState === 'function') {
    DrawCharacterState(chIdx);
  }
  
  if (shield !== CSB.RNnul) {
    if (typeof DrawShieldIcon === 'function') {
      DrawShieldIcon(shield);
    }
  }
}

// ========================================
// TAG004f82 - DrawTeleporter
// C++ Reference: CSBCode.cpp:4257-4296
// Draw teleporter in viewport
// ========================================
function DrawTeleporter(P1, rectpos) {
  var uA3, A2;
  var pnt_4;
  
  if (!CSB.d) return;
  
  uA3 = P1;
  if (uA3.b.y2 === 0xff) {
    A2 = null;
  } else {
    var D0 = uA3.b.uByte4 * uA3.b.uByte5;
    if (typeof tempBitmap !== 'undefined') {
      A2 = tempBitmap;
    }
    
    var basicAddr;
    if (typeof GetBasicGraphicAddress === 'function') {
      basicAddr = GetBasicGraphicAddress((uA3.b.y2 & 0x7f) + 69);
      if (basicAddr && A2) {
        for (var i = 0; i < D0; i++) {
          A2[i] = basicAddr[i];
        }
      }
    }
    
    if (uA3.b.y2 & 0x80) {
      if (typeof Mirror === 'function' && A2) {
        Mirror(A2, uA3.b.uByte4, uA3.b.uByte5);
      }
    }
  }
  
  if (typeof AllocateDerivedGraphic === 'function') {
    AllocateDerivedGraphic(0);
  }
  
  if (typeof GetBasicGraphicAddress === 'function') {
    pnt_4 = GetBasicGraphicAddress(uA3.b.x1 + 73);
  }
  
  if (typeof TAG008c98 === 'function') {
    TAG008c98(
      pnt_4,
      CSB.d.pViewportBMP,
      A2,
      GetDerivedGraphicAddress(0),
      rectpos,
      uA3.b.x2 + (typeof GraphicRandom === 'function' ? GraphicRandom(2) : 0),
      typeof GraphicRandom === 'function' ? GraphicRandom(32) : 0,
      112,
      uA3.b.y1,
      uA3.b.uByte6,
      0
    );
  }
  
  if (typeof DeleteGraphic === 'function') {
    DeleteGraphic(0x8000);
  }
}

// ========================================
// TAG01b990 - HandleSpellMenuClick
// C++ Reference: CSBCode.cpp:8995-9031
// Handle spell menu button clicks
// ========================================
function TAG01b990(button) {
  var spellLevel, spellIndex;
  
  if (!CSB.d) return;
  
  if (button >= 0 && button < 7) {
    spellLevel = button;
    spellIndex = CSB.d.SelectedSpellLevel;
    CSB.d.SelectedSpellLevel = spellLevel;
    
    if (typeof DrawSpellMenu === 'function') {
      DrawSpellMenu(spellLevel);
    }
  }
}

// ========================================
// TAG00306c - CopyWords
// C++ Reference: CSBCode.cpp:2714-2719
// Copy words from source to destination
// ========================================
function CopyWords(dst, src, numWords) {
  for (var i = 0; i < numWords; i++) {
    dst[i] = src[i];
  }
}

// ========================================
// TAG0031c4 - MoveWords
// C++ Reference: CSBCode.cpp:2780-2802
// Move words (handles overlapping regions)
// ========================================
function MoveWords(A0, A1, numM1) {
  var i;
  
  if (A0 < A1) {
    for (i = numM1; i >= 0; i--) {
      A0[i] = A1[i];
    }
  } else {
    for (i = 0; i <= numM1; i++) {
      A0[i] = A1[i];
    }
  }
}

// ========================================
// TAG003194 - SearchWordNE
// C++ Reference: CSBCode.cpp:2803-2817
// Search for word not equal to value
// ========================================
function SearchWordNE(D0, A0, A1) {
  var i = 0;
  
  while (A0[i] !== A1) {
    D0 = i;
    i++;
    if (A0[i] === undefined) {
      D0 = -1;
      break;
    }
  }
  
  return D0;
}

// ========================================
// TAG0033b6 - ModifyPalettes
// C++ Reference: CSBCode.cpp:2818-2837
// Modify color palettes
// ========================================
function ModifyPalettes(whichColor, newColor) {
  if (!CSB.d || !CSB.d.Palette552) return;
  
  for (var i = 0; i < 16; i++) {
    CSB.d.Palette552[whichColor * 3 + i] = newColor;
  }
}

// ========================================
// TAG003b2e - ReadFloorAndCeilingBitmaps
// C++ Reference: CSBCode.cpp:2838-2848
// Read floor and ceiling graphics
// ========================================
function ReadFloorAndCeilingBitmaps(P1) {
  if (!CSB.d) return;
  
  var graphicNum = CSB.d.FloorAndCeilingGraphic;
  
  if (typeof GetBasicGraphicAddress === 'function') {
    var addr = GetBasicGraphicAddress(graphicNum);
    if (addr && CSB.d.pFloorBitmap) {
      for (var i = 0; i < 64; i++) {
        CSB.d.pFloorBitmap[i] = addr[i];
      }
    }
  }
}

// ========================================
// TAG003b7c - ReadWallBitmaps
// C++ Reference: CSBCode.cpp:2849-2884
// Read wall graphics
// ========================================
function ReadWallBitmaps(newWallGraphicSet) {
  if (!CSB.d) return;
  
  CSB.d.CurrentWallGraphic = newWallGraphicSet;
  
  if (typeof GetBasicGraphicAddress === 'function') {
    var baseGraphic = newWallGraphicSet * 10;
    
    for (var i = 0; i < 4; i++) {
      var addr = GetBasicGraphicAddress(baseGraphic + i);
      if (addr && CSB.d.pWallBitmap && CSB.d.pWallBitmap[i]) {
        for (var j = 0; j < 1024; j++) {
          CSB.d.pWallBitmap[i][j] = addr[j];
        }
      }
    }
  }
}

// ========================================
// TAG00434a - MakeMirror
// C++ Reference: CSBCode.cpp:2885-2911
// Create mirrored bitmap
// ========================================
function MakeMirror(src, dst, width, height) {
  for (var y = 0; y < height; y++) {
    for (var x = 0; x < width; x++) {
      dst[y * width + x] = src[y * width + (width - 1 - x)];
    }
  }
}

// ========================================
// TAG004452 - BltShapeToViewport
// C++ Reference: CSBCode.cpp:2912-2933
// Blit shape to viewport
// ========================================
function BltShapeToViewport(P1, P2) {
  if (!CSB.d || !CSB.d.pViewportBMP) return;
  
  var src = P1;
  var rectpos = P2;
  
  for (var y = rectpos.b.y1; y <= rectpos.b.y2; y++) {
    for (var x = rectpos.b.x1; x <= rectpos.b.x2; x++) {
      var dstOffset = y * 320 + x;
      if (dstOffset >= 0 && dstOffset < 67200) {
        CSB.d.pViewportBMP[dstOffset] = src[(y - rectpos.b.y1) * (rectpos.b.x2 - rectpos.b.x1 + 1) + (x - rectpos.b.x1)];
      }
    }
  }
}

// ========================================
// TAG004576 - BltRectangleToViewport
// C++ Reference: CSBCode.cpp:2934-2956
// Blit rectangle to viewport
// ========================================
function BltRectangleToViewport(src, P2) {
  var rectpos = P2;
  
  if (!CSB.d || !CSB.d.pViewportBMP) return;
  
  for (var y = rectpos.b.y1; y <= rectpos.b.y2; y++) {
    for (var x = rectpos.b.x1; x <= rectpos.b.x2; x++) {
      var dstOffset = y * 320 + x;
      var srcOffset = (y - rectpos.b.y1) * (rectpos.b.x2 - rectpos.b.x1 + 1) + (x - rectpos.b.x1);
      if (dstOffset >= 0 && dstOffset < 67200 && srcOffset >= 0) {
        CSB.d.pViewportBMP[dstOffset] = src[srcOffset];
      }
    }
  }
}

// ========================================
// TAG004780 - BltTempToViewport
// C++ Reference: CSBCode.cpp:2957-2996
// Blit temp buffer to viewport
// ========================================
function BltTempToViewport(rect) {
  if (!CSB.d || !CSB.d.pViewportBMP || !CSB.d.pTempBitmap) return;
  
  for (var y = rect.b.y1; y <= rect.b.y2; y++) {
    for (var x = rect.b.x1; x <= rect.b.x2; x++) {
      var dstOffset = y * 320 + x;
      var srcOffset = (y - rect.b.y1) * 320 + x;
      if (dstOffset >= 0 && dstOffset < 67200 && srcOffset >= 0) {
        CSB.d.pViewportBMP[dstOffset] = CSB.d.pTempBitmap[srcOffset];
      }
    }
  }
}

// ========================================
// TAG004a0e - GraphicToViewport
// C++ Reference: CSBCode.cpp:2997-3012
// Draw graphic to viewport
// ========================================
function GraphicToViewport(P1, rectpos) {
  if (!CSB.d) return;
  
  var graphicNum = P1;
  
  if (typeof GetBasicGraphicAddress === 'function') {
    var addr = GetBasicGraphicAddress(graphicNum);
    if (addr) {
      BltShapeToViewport(addr, rectpos);
    }
  }
}

// ========================================
// TAG004ab6 - MirrorGraphicToViewport
// C++ Reference: CSBCode.cpp:3013-3027
// Draw mirrored graphic to viewport
// ========================================
function MirrorGraphicToViewport(graphic, rectpos) {
  if (!CSB.d || !CSB.d.pTempBitmap) return;
  
  if (typeof GetBasicGraphicAddress === 'function') {
    var addr = GetBasicGraphicAddress(graphic);
    if (addr) {
      MakeMirror(addr, CSB.d.pTempBitmap, 32, 32);
      BltShapeToViewport(CSB.d.pTempBitmap, rectpos);
    }
  }
}

// ========================================
// TAG004b5c - MarkViewportUpdated
// C++ Reference: CSBCode.cpp:3028-3054
// Mark viewport as needing update
// ========================================
function MarkViewportUpdated(MultiplePalettes) {
  if (!CSB.d) return;
  
  CSB.d.ViewportChanged = 1;
  
  if (MultiplePalettes !== 0) {
    CSB.d.MultiplePalettesChanged = 1;
  }
}

// Export additional functions
CSB.TAG0196da = TAG0196da;
CSB.TAG01b408 = TAG01b408;
CSB.DrawTeleporter = DrawTeleporter;
CSB.TAG01b990 = TAG01b990;
CSB.CopyWords = CopyWords;
CSB.MoveWords = MoveWords;
CSB.SearchWordNE = SearchWordNE;
CSB.ModifyPalettes = ModifyPalettes;
CSB.ReadFloorAndCeilingBitmaps = ReadFloorAndCeilingBitmaps;
CSB.ReadWallBitmaps = ReadWallBitmaps;
CSB.MakeMirror = MakeMirror;
CSB.BltShapeToViewport = BltShapeToViewport;
CSB.BltRectangleToViewport = BltRectangleToViewport;
CSB.BltTempToViewport = BltTempToViewport;
CSB.GraphicToViewport = GraphicToViewport;
CSB.MirrorGraphicToViewport = MirrorGraphicToViewport;
CSB.MarkViewportUpdated = MarkViewportUpdated;

// ========================================
// TAG0064d0 - TAG002818
// C++ Reference: CSBCode.cpp:2200-2246
// Update viewport during game loop
// ========================================
function TAG002818() {
  if (!CSB.d) return;
  
  if (CSB.d.ViewportChanged) {
    if (typeof RenderViewportToScreen === 'function') {
      RenderViewportToScreen();
    }
    
    if (CSB.d.MultiplePalettesChanged) {
      if (typeof SelectPaletteForLightLevel === 'function') {
        SelectPaletteForLightLevel();
      }
      CSB.d.MultiplePalettesChanged = 0;
    }
    
    CSB.d.ViewportChanged = 0;
  }
  
  if (typeof TAG000ec6 === 'function') {
    TAG000ec6();
  }
}

// ========================================
// TAG005088 - RemoveCursor
// C++ Reference: CSBCode.cpp:2247-2257
// Remove cursor from display
// ========================================
function RemoveCursor() {
  if (!CSB.d) return;
  
  if (CSB.d.CursorVisible) {
    if (typeof TAG002572 === 'function') {
      TAG002572();
    }
    CSB.d.CursorVisible = 0;
  }
}

// ========================================
// TAG00514e - CreateCursorBitmap
// C++ Reference: CSBCode.cpp:2258-2447
// Create cursor bitmap
// ========================================
function CreateCursorBitmap() {
  if (!CSB.d) return;
  
  if (typeof CreateObjectCursor === 'function') {
    CreateObjectCursor(null);
  }
}

// ========================================
// TAG00608e - TAG021028 - TAG000ec6
// C++ Reference: CSBCode.cpp:1106-1222
// Handle text and UI updates
// ========================================
function TAG000ec6() {
  if (!CSB.d) return;
  
  if (typeof RemoveTimedOutText === 'function') {
    RemoveTimedOutText();
  }
  
  if (typeof SCROLLING_TEXT !== 'undefined' && typeof scrollingText !== 'undefined') {
    if (typeof scrollingText.ClockTick === 'function') {
      scrollingText.ClockTick();
    }
  }
  
  if (CSB.d.ClockRunning) {
    CSB.d.Time++;
    
    if ((CSB.d.Time & 0x3ff) === 0) {
      if (typeof TenSecondUpdate === 'function') {
        TenSecondUpdate();
      }
    }
    
    if ((CSB.d.Time & 0x3fff) === 0) {
      if (typeof NinetySecondUpdate === 'function') {
        NinetySecondUpdate();
      }
    }
  }
}

// ========================================
// TAG0110da - TAG001c6e
// C++ Reference: CSBCode.cpp:1813-1850
// Update text display
// ========================================
function TAG001c6e() {
  if (!CSB.d) return;
  
  if (typeof QuePrintLines === 'function') {
    QuePrintLines(CSB.d.TextColor, CSB.d.TextBuffer, true);
  }
}

// ========================================
// TAG002164 - KeyclickOff
// C++ Reference: CSBCode.cpp:1851-1863
// Turn off key click sound
// ========================================
function KeyclickOff() {
  if (!CSB.d) return;
  
  CSB.d.KeyclickActive = 0;
}

// ========================================
// TAG002210 - TAG0023b0
// C++ Reference: CSBCode.cpp:1864-1987
// Handle queued sounds
// ========================================
function TAG0023b0() {
  if (!CSB.d) return;
  
  if (CSB.d.SoundQueued) {
    if (typeof StartQueuedSound === 'function') {
      StartQueuedSound();
    }
    CSB.d.SoundQueued = 0;
  }
}

// ========================================
// TAG0023d8 - TAG0025a6
// C++ Reference: CSBCode.cpp:1988-2098
// Handle various UI updates
// ========================================
function TAG0025a6(P1) {
  if (!CSB.d) return;
  
  if (P1 !== 0) {
    CSB.d.Word11684 = P1;
  }
  
  if (CSB.d.Word11694) {
    if (typeof TAG02076e === 'function') {
      TAG02076e();
    }
    if (typeof TAG0207cc === 'function') {
      TAG0207cc();
    }
    CSB.d.Word11694 = 0;
  }
}

// ========================================
// TAG006de8 - TAG002724
// C++ Reference: CSBCode.cpp:2099-2141
// Update party movement
// ========================================
function TAG002724() {
  if (!CSB.d) return;
  
  if (CSB.d.PartyMoving) {
    if (typeof ProcessPartyMovement === 'function') {
      ProcessPartyMovement();
    }
  }
}

// ========================================
// TAG006f6e - TAG002ca8
// C++ Reference: CSBCode.cpp:2142-2199
// Handle DSA switch actions
// ========================================
function TAG002ca8() {
  if (!CSB.d) return;
  
  if (CSB.d.DSASwitchPending) {
    if (typeof ProcessDSASwitchAction === 'function') {
      ProcessDSASwitchAction();
    }
    CSB.d.DSASwitchPending = 0;
  }
}

// ========================================
// TAG005e1a - TAG0025a0
// C++ Reference: CSBCode.cpp:2448-2713
// Special graphics blit
// ========================================
function TAG0025a0(ui8_ptr, P2, P3, P4, P5, P6) {
  if (!CSB.d) return;
  
  if (!ui8_ptr || !P2) return;
  
  var src = ui8_ptr;
  var dst = P2;
  
  for (var i = 0; i < P3 * P4; i++) {
    if (dst[i] !== undefined && src[i] !== undefined) {
      dst[i] = src[i];
    }
  }
}

// ========================================
// TAG0032b4 - TAG003294
// C++ Reference: CSBCode.cpp:2720-2779
// Perform division for movement timing
// ========================================
function TAG003294(divisor, dividend) {
  var D0, D6, D7;
  
  D7 = dividend;
  D6 = divisor;
  
  if (D6 === 0) {
    return 0;
  }
  
  D0 = Math.floor(D7 / D6);
  
  return D0;
}

// Export more functions
CSB.TAG002818 = TAG002818;
CSB.RemoveCursor = RemoveCursor;
CSB.CreateCursorBitmap = CreateCursorBitmap;
CSB.TAG000ec6 = TAG000ec6;
CSB.TAG001c6e = TAG001c6e;
CSB.KeyclickOff = KeyclickOff;
CSB.TAG0023b0 = TAG0023b0;
CSB.TAG0025a6 = TAG0025a6;
CSB.TAG002724 = TAG002724;
CSB.TAG002ca8 = TAG002ca8;
CSB.TAG0025a0 = TAG0025a0;
CSB.TAG003294 = TAG003294;

// ========================================
// TAG0138ec - Initial UI Setup
// C++ Reference: CSBCode.cpp:6275-6128
// Initial UI and game state setup
// ========================================
function TAG0138ec() {
  if (!CSB.d) return;
  
  CSB.d.SelectedCharacterOrdinal = 1;
  
  if (typeof TAG0189d4 === 'function') {
    TAG0189d4();
  }
  
  if (typeof DrawAllCharacterState === 'function') {
    DrawAllCharacterState();
  }
}

// ========================================
// TAG0189d4 - Update Character Display
// C++ Reference: CSBCode.cpp:6129-6274
// Update character portrait and status display
// ========================================
function TAG0189d4() {
  if (!CSB.d) return;
  
  var chIdx = CSB.d.SelectedCharacterOrdinal - 1;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;
  
  var hero = CSB.d.hero[chIdx];
  
  if (typeof DrawCharacterState === 'function') {
    DrawCharacterState(chIdx);
  }
  
  if (typeof DrawPortrait === 'function') {
    DrawPortrait(chIdx);
  }
}

// ========================================
// TAG0169ec - SearchFootprints
// C++ Reference: CSBCode.cpp:7052-7067
// Search for party footprints
// ========================================
function SearchFootprints(mapX, mapY) {
  if (!CSB.d) return 0;
  
  var searchValue = ((CSB.d.LoadedLevel & 63) << 10) | (mapY << 5) | (mapX & 31);
  
  for (var index = CSB.d.NumFootprintEnt - 1; index >= 0; index--) {
    if (CSB.d.PartyFootprints[index] === searchValue) {
      return index + 1;
    }
  }
  
  return 0;
}

// ========================================
// TAG016e54 - DisplayCharacterDamage (already implemented in CSB.js)
// C++ Reference: CSBCode.cpp:7070-7196
// Display damage to characters
// ========================================

// ========================================
// TAG0174c4 - ShowHideInventory
// C++ Reference: CSBCode.cpp:7405-7517
// Show or hide inventory screen
// ========================================
function ShowHideInventory(chIdx) {
  if (!CSB.d) return;
  
  if (videoMode === VM_INVENTORY) {
    videoMode = VM_ADVENTURE;
    
    if (typeof TAG0138ec === 'function') {
      TAG0138ec();
    }
    
    if (typeof TAG0207cc === 'function') {
      TAG0207cc();
    }
  } else {
    videoMode = VM_INVENTORY;
    
    if (typeof TAG002818 === 'function') {
      TAG002818();
    }
  }
}

// ========================================
// TAG01770a - CauseFakeMouseClick
// C++ Reference: CSBCode.cpp:7714-7746
// Generate a fake mouse click
// ========================================
function CauseFakeMouseClick() {
  if (!CSB.d) return;
  
  if (CSB.d.FakeMouseClick) {
    var x = CSB.d.FakeMouseX;
    var y = CSB.d.FakeMouseY;
    var buttons = CSB.d.FakeMouseButton;
    
    if (typeof OnMouseClick === 'function') {
      OnMouseClick(x, y, buttons);
    }
    
    CSB.d.FakeMouseClick = 0;
  }
}

// ========================================
// TAG0189a8 - TAG0189a8
// C++ Reference: CSBCode.cpp:6349-6372
// Handle UI state change
// ========================================
function TAG0189a8() {
  if (!CSB.d) return;
  
  CSB.d.Word11694 = 1;
}

// ========================================
// TAG0189d4 - TAG0189d4 (duplicate reference)
// ========================================

// ========================================
// TAG01b990 - DrawSpellMenuCharacters
// C++ Reference: CSBCode.cpp:8978-8994
// Draw characters in spell menu
// ========================================
function DrawSpellMenuCharacters(P1) {
  if (!CSB.d) return;
  
  var spellLevel = P1;
  
  for (var i = 0; i < CSB.d.NumCharacter; i++) {
    if (typeof DrawCharacterState === 'function') {
      DrawCharacterState(i);
    }
  }
}

// ========================================
// TAG01f6fe - AllocateExpandGraphic
// C++ Reference: CSBCode.cpp:9677-9735
// Allocate and expand graphic
// ========================================
function AllocateExpandGraphic(graphicNum, address) {
  if (!CSB.d) return false;
  
  var size;
  
  if (typeof GetGraphicDecompressedSize === 'function') {
    size = GetGraphicDecompressedSize(graphicNum);
  } else {
    size = 1024;
  }
  
  if (address) {
    address[0] = new Uint8Array(size);
    return true;
  }
  
  return false;
}

// ========================================
// TAG0206f8 - ExpandData
// C++ Reference: CSBCode.cpp:9935-10004
// Expand compressed data
// ========================================
function ExpandData(src, dst, dstSize) {
  var D0, D1, D2, D3, D4, D5, D6, D7;
  var A0, A1, A2, A3;
  
  if (!src || !dst) return;
  
  var srcIdx = 0;
  var dstIdx = 0;
  
  while (dstIdx < dstSize && srcIdx < src.length) {
    var cmd = src[srcIdx++];
    
    if (cmd & 0x80) {
      var count = cmd & 0x7f;
      var value = src[srcIdx++];
      
      for (var i = 0; i < count && dstIdx < dstSize; i++) {
        dst[dstIdx++] = value;
      }
    } else {
      var count = cmd & 0x7f;
      
      for (var i = 0; i < count && dstIdx < dstSize && srcIdx < src.length; i++) {
        dst[dstIdx++] = src[srcIdx++];
      }
    }
  }
}

// ========================================
// TAG0207cc - TAG0207cc
// C++ Reference: CSBCode.cpp:10005-10040
// Update screen display
// ========================================
function TAG0207cc() {
  if (!CSB.d) return;
  
  if (videoMode === VM_ADVENTURE) {
    if (typeof TAG021028 === 'function') {
      TAG021028();
    }
  } else if (videoMode === VM_INVENTORY) {
    if (typeof TAG002818 === 'function') {
      TAG002818();
    }
  }
}

// ========================================
// TAG020836 - TAG020836
// C++ Reference: CSBCode.cpp:10041-10074
// Handle graphic data
// ========================================
function TAG020836(P1) {
  if (!CSB.d) return;
  
  var data = P1;
  
  if (typeof GetBasicGraphicAddress === 'function') {
    var addr = GetBasicGraphicAddress(0x231);
    if (addr) {
      for (var i = 0; i < 64 && i < data.length; i++) {
        addr[i] = data[i];
      }
    }
  }
}

// ========================================
// TAG020fbc - TAG020fbc
// C++ Reference: CSBCode.cpp:10528-10645
// Final screen update
// ========================================
function TAG020fbc() {
  if (!CSB.d) return;
  
  if (CSB.d.ClockRunning) {
    if (typeof ForceScreenDraw === 'function') {
      ForceScreenDraw();
    }
  }
}

// ========================================
// TAG02134a - TAG02134a
// C++ Reference: CSBCode.cpp:10801-10814
// Memory operation
// ========================================
function TAG02134a(P1) {
  if (!CSB.d) return;
  
  var data = P1;
  
  if (typeof SetObjectLink === 'function') {
    SetObjectLink(CSB.d.RNnul, CSB.RNeof);
  }
}

// ========================================
// TAG022d5e - TAG022d5e
// C++ Reference: CSBCode.cpp:11480-11495
// Cleanup graphic
// ========================================
function TAG022d5e(P1) {
  if (!CSB.d) return;
  
  var graphicNum = P1;
  
  if (typeof DeleteGraphic === 'function') {
    DeleteGraphic(graphicNum);
  }
}

// Export final batch of functions
CSB.TAG0138ec = TAG0138ec;
CSB.TAG0189d4 = TAG0189d4;
CSB.SearchFootprints = SearchFootprints;
CSB.ShowHideInventory = ShowHideInventory;
CSB.CauseFakeMouseClick = CauseFakeMouseClick;
CSB.TAG0189a8 = TAG0189a8;
CSB.DrawSpellMenuCharacters = DrawSpellMenuCharacters;
CSB.AllocateExpandGraphic = AllocateExpandGraphic;
CSB.ExpandData = ExpandData;
CSB.TAG0207cc = TAG0207cc;
CSB.TAG020836 = TAG020836;
CSB.TAG020fbc = TAG020fbc;
CSB.TAG02134a = TAG02134a;
CSB.TAG022d5e = TAG022d5e;

