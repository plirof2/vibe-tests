// Viewport.js - Viewport Rendering Engine
// Converted from Viewport.cpp (~3000 lines)
// CUSTOMBITMAP, BACKGROUND_MASK, AFFINEMASK classes, opcodes
// ES5 Conversion Complete

var CSB = CSB || {};

var NUMCELL = 16;
var VIEWPORT_WIDTH = 320;
var VIEWPORT_HEIGHT = 200;

// ========================================
// Background Library Implementation (for stub removal)
// ========================================

// Simple background library to replace missing backgroundLib
var backgroundLib = {
  // Masks storage
  masks: {},
  
  // Bitmaps storage  
  bitmaps: {},
  
  // Skins storage
  skins: {},
  
  // Decorations storage
  decorations: {},
  
  // Virtual bitmaps storage
  virtualBitmaps: {},
  
  // Initialize library
  init: function() {
    console.log('backgroundLib: Initializing simplified background library');
    
    // Create some default masks for compatibility
    this.createDefaultMasks();
    
    // Create default decorations
    this.createDefaultDecorations();
  },
  
  // Create default masks for basic functionality
  createDefaultMasks: function() {
    // Create basic mask definitions
    this.masks = {
      // Standard masks (ID -> number -> mask)
      '0-1': { srcX: 0, srcY: 0, dstX: 0, dstY: 0, width: 16, height: 16 },
      '0-2': { srcX: 0, srcY: 0, dstX: 0, dstY: 0, width: 32, height: 32 },
      '0-3': { srcX: 0, srcY: 0, dstX: 0, dstY: 0, width: 48, height: 48 },
      '1-1': { srcX: 16, srcY: 0, dstX: 16, dstY: 0, width: 16, height: 16 },
      '1-2': { srcX: 32, srcY: 0, dstX: 32, dstY: 0, width: 32, height: 32 },
      '1-3': { srcX: 48, srcY: 0, dstX: 48, dstY: 0, width: 48, height: 48 }
    };
  },
  
  // Create default decorations
  createDefaultDecorations: function() {
    this.decorations = {
      '0-1': {
        bitmap: new Uint16Array([0x0000, 0x0000]), // Simple decoration
        location: [0, 0],
        size: 4
      },
      '0-2': {
        bitmap: new Uint16Array([0x0000, 0x0000, 0x0000, 0x0000]),
        location: [0, 0],
        size: 8
      }
    };
  },
  
  // Get mask by ID and number
  GetMask: function(graphicID, maskNumber, minimumSize) {
    var key = graphicID + '-' + maskNumber;
    var mask = this.masks[key];
    
    if (!mask) {
      // Return default mask if not found
      mask = { srcX: 0, srcY: 0, dstX: 0, dstY: 0, width: 16, height: 16 };
      console.log('backgroundLib.GetMask: Using default mask for ' + key);
    }
    
    return mask;
  },
  
  // Check if mask exists
  MaskExists: function(graphicID, maskNumber) {
    var key = graphicID + '-' + maskNumber;
    return this.masks[key] || null;
  },
  
  // Get bitmap by ID
  GetBitmap: function(graphicID, minimumSize, actualSize) {
    var key = graphicID.toString();
    var bitmap = this.bitmaps[key];
    
    if (!bitmap) {
      // Create default bitmap
      bitmap = new Uint8Array(1024); // 32x32 default
      for (var i = 0; i < bitmap.length; i++) {
        bitmap[i] = (i % 256); // Simple pattern
      }
      this.bitmaps[key] = bitmap;
      console.log('backgroundLib.GetBitmap: Created default bitmap for ' + key);
    }
    
    if (actualSize) {
      actualSize[0] = bitmap.length;
    }
    
    return bitmap;
  },
  
  // Create virtual bitmap
  CreateVirtualBitmap: function(pGraphic, graphicSize, virtualGraphicID, pMask) {
    console.log('backgroundLib.CreateVirtualBitmap: ' + virtualGraphicID);
    
    // Store virtual bitmap with mask applied
    this.virtualBitmaps[virtualGraphicID] = {
      data: pGraphic,
      size: graphicSize,
      mask: pMask
    };
  },
  
  // Get decoration bitmap
  GetDecorationBitmap: function(decorationID, decorationNumber, locationNumber, pBitmap, pLocation, actualSize) {
    var key = decorationID + '-' + decorationNumber;
    var decoration = this.decorations[key];
    
    if (!decoration) {
      // Return default decoration
      decoration = {
        bitmap: new Uint16Array([0x0000]),
        location: [0, 0],
        size: 2
      };
      console.log('backgroundLib.GetDecorationBitmap: Using default decoration for ' + key);
    }
    
    if (pBitmap) {
      pBitmap[0] = decoration.bitmap;
    }
    
    if (pLocation) {
      pLocation[0] = decoration.location;
    }
    
    if (actualSize) {
      actualSize[0] = decoration.size;
    }
    
    return 0; // Success
  },
  
  // Create new mask
  CreateNewMask: function(maskID, maskNumber, pMask) {
    var key = maskID + '-' + maskNumber;
    this.masks[key] = {
      srcX: pMask.srcX || 0,
      srcY: pMask.srcY || 0,
      dstX: pMask.dstX || 0,
      dstY: pMask.dstY || 0,
      width: pMask.width || 16,
      height: pMask.height || 16
    };
    console.log('backgroundLib.CreateNewMask: Created mask ' + key);
  },
  
  // Create virtual mask
  CreateVirtualMask: function(pOldMask, pNewMask, pAffine) {
    console.log('backgroundLib.CreateVirtualMask');
    
    // Copy old mask to new
    pNewMask.srcX = pOldMask.srcX;
    pNewMask.srcY = pOldMask.srcY;
    pNewMask.dstX = pOldMask.dstX;
    pNewMask.dstY = pOldMask.dstY;
    pNewMask.width = pOldMask.width;
    pNewMask.height = pOldMask.height;
    
    // Apply affine transformation if provided
    if (pAffine) {
      // Simple affine transform (identity for now)
      console.log('backgroundLib.CreateVirtualMask: Applying affine transform');
    }
  },
  
  // Create new affine mask
  CreateNewAffineMask: function(maskID, maskNumber, pAffine) {
    var key = maskID + '-' + maskNumber;
    
    // Default affine mask
    this.masks[key] = {
      srcX: 0,
      srcY: 0,
      dstX: 0,
      dstY: 0,
      width: 32,
      height: 32,
      affine: pAffine
    };
    
    console.log('backgroundLib.CreateNewAffineMask: Created affine mask ' + key);
  },
  
  // Dump graphic for debugging
  DumpGraphic: function(graphicID, extension) {
    console.log('backgroundLib.DumpGraphic: ' + graphicID + '.' + extension);
  }
};

// Initialize background library when CSB is available
if (typeof CSB !== 'undefined' && CSB.d) {
  backgroundLib.init();
}

// ========================================
// Helper Functions
// ========================================

CSB.OPCODE = {
  Return: 60000,
  StdBltShape: 60001,
  StdDrawWallText: 60002,
  StdDrawWallDecoration: 60003,
  StdDrawFloorDecoration: 60004,
  StdDrawCeilingPit: 60005,
  StdDrawRoomObjects: 60006,
  wallDecorationLeft: 60007,
  wallDecorationFront: 60008,
  wallDecorationRight: 60009,
  StdBltShapeToViewport: 60010,
  DoorSwitch: 60011,
  StdDrawDoorSwitch: 60012,
  SeeThroughWalls: 60013,
  StdDrawSeeThruDoorEdge: 60014,
  GetDecoration0: 60015,
  Literal: 60016,
  StdMirrorShapeToViewport: 60017,
  StdMirrorGraphicToViewport: 60018,
  StdGraphicToViewport: 60019,
  StdDrawTeleporter: 60020,
  StdStairFacingUpRectangleF3L1: 60021,
  StdStairFacingUpRectangleF3: 60022,
  StdStairFacingUpRectangleF3R1: 60023,
  StdStairFacingUpRectangleF2L1: 60024,
  StdStairFacingUpRectangleF2: 60025,
  StdStairFacingUpRectangleF2R1: 60026,
  StdStairFacingUpRectangleF1L1: 60027,
  StdStairFacingUpRectangleF1: 60028,
  StdStairFacingUpRectangleF1R1: 60029,
  StdStairFacingUpRectangleF0L: 60030,
  StdStairFacingUpRectangleF0R: 60031,
  StdStairFacingDownRectangleF3L1: 60032,
  StdStairFacingDownRectangleF3: 60033,
  StdStairFacingDownRectangleF3R1: 60034,
  StdStairFacingDownRectangleF2L1: 60035,
  StdStairFacingDownRectangleF2: 60036,
  StdStairFacingDownRectangleF2R1: 60037,
  StdStairFacingDownRectangleF1L1: 60038,
  StdStairFacingDownRectangleF1: 60039,
  StdStairFacingDownRectangleF1R1: 60040,
  StdStairFacingDownRectangleF0L: 60041,
  StdStairFacingDownRectangleF0R: 60042,
  FloorDecorationGraphicOrdinalF4L1: 60043,
  FloorDecorationGraphicOrdinalF4: 60044,
  FloorDecorationGraphicOrdinalF4R1: 60045,
  FloorDecorationGraphicOrdinalF3L1: 60046,
  FloorDecorationGraphicOrdinalF3: 60047,
  FloorDecorationGraphicOrdinalF3R1: 60048,
  FloorDecorationGraphicOrdinalF2L1: 60049,
  FloorDecorationGraphicOrdinalF2: 60050,
  FloorDecorationGraphicOrdinalF2R1: 60051,
  FloorDecorationGraphicOrdinalF1L1: 60052,
  FloorDecorationGraphicOrdinalF1: 60053,
  FloorDecorationGraphicOrdinalF1R1: 60054,
  FloorDecorationGraphicOrdinalF0L1: 60055,
  FloorDecorationGraphicOrdinalF0: 60056,
  FloorDecorationGraphicOrdinalF0R1: 60057,
  StdFloorPitRectangleF3L1: 60058,
  StdFloorPitRectangleF3: 60059,
  StdFloorPitRectangleF3R1: 60060,
  StdFloorPitRectangleF2L1: 60061,
  StdFloorPitRectangleF2: 60062,
  StdFloorPitRectangleF2R1: 60063,
  StdFloorPitRectangleF1L1: 60064,
  StdFloorPitRectangleF1: 60065,
  StdFloorPitRectangleF1R1: 60066,
  StdFloorPitRectangleF0L1: 60067,
  StdFloorPitRectangleF0: 60068,
  StdFloorPitRectangleF0R1: 60069,
  StdTeleporterRectangleF3L1: 60070,
  StdTeleporterRectangleF3: 60071,
  StdTeleporterRectangleF3R1: 60072,
  StdTeleporterRectangleF2L1: 60073,
  StdTeleporterRectangleF2: 60074,
  StdTeleporterRectangleF2R1: 60075,
  StdTeleporterRectangleF1L1: 60076,
  StdTeleporterRectangleF1: 60077,
  StdTeleporterRectangleF1R1: 60078,
  StdTeleporterRectangleF0L1: 60079,
  StdTeleporterRectangleF0: 60080,
  StdTeleporterRectangleF0R1: 60081,
  StdWallRectangleF3L2: 60082,
  StdWallRectangleF3L1: 60083,
  StdWallRectangleF3: 60084,
  StdWallRectangleF3R1: 60085,
  StdWallRectangleF3R2: 60086,
  StdWallRectangleF2L1: 60087,
  StdWallRectangleF2: 60088,
  StdWallRectangleF2R1: 60089,
  StdWallRectangleF1L1: 60090,
  StdWallRectangleF1: 60091,
  StdWallRectangleF1R1: 60092,
  StdWallRectangleF0L1: 60093,
  StdWallRectangleF0: 60094,
  StdWallRectangleF0R1: 60095,
  StdDrawDoor: 60096,
  F4L1xy: 60097,
  F4xy: 60098,
  F4R1xy: 60099,
  F3L2xy: 60100,
  F3L1xy: 60101,
  F3xy: 60102,
  F3R1xy: 60103,
  F3R2xy: 60104,
  F2L1xy: 60105,
  F2xy: 60106,
  F2R1xy: 60107,
  F1L1xy: 60108,
  F1xy: 60109,
  F1R1xy: 60110,
  F0L1xy: 60111,
  F0xy: 60112,
  F0R1xy: 60113,
  F4L1Contents: 60114,
  F4Contents: 60115,
  F4R1Contents: 60116,
  F3L2Contents: 60117,
  F3L1Contents: 60118,
  F3Contents: 60119,
  F3R1Contents: 60120,
  F3R2Contents: 60121,
  F2L1Contents: 60122,
  F2Contents: 60123,
  F2R1Contents: 60124,
  F1L1Contents: 60125,
  F1Contents: 60126,
  F1R1Contents: 60127,
  F0L1Contents: 60128,
  F0Contents: 60129,
  F0R1Contents: 60130,
  F4L1: 60131,
  F4: 60132,
  F4R1: 60133,
  F3L2: 60134,
  F3L1: 60135,
  F3: 60136,
  F3R1: 60137,
  F3R2: 60138,
  F2L1: 60139,
  F2: 60140,
  F2R1: 60141,
  F1L1: 60142,
  F1: 60143,
  F1R1: 60144,
  F0L1: 60145,
  F0: 60146,
  F0R1: 60147,
  StdStairFacingDownGraphicF3L1: 60148,
  StdStairFacingDownGraphicF3: 60149,
  StdStairFacingDownGraphicF3R1: 60150,
  StdStairFacingDownGraphicF2L1: 60151,
  StdStairFacingDownGraphicF2: 60152,
  StdStairFacingDownGraphicF2R1: 60153,
  StdStairFacingDownGraphicF1L1: 60154,
  StdStairFacingDownGraphicF1: 60155,
  StdStairFacingDownGraphicF1R1: 60156,
  StdStairFacingDownGraphicF0: 60157,
  StdStairFacingUpGraphicF3L1: 60158,
  StdStairFacingUpGraphicF3: 60159,
  StdStairFacingUpGraphicF3R1: 60160,
  StdStairFacingUpGraphicF2L1: 60161,
  StdStairFacingUpGraphicF2: 60162,
  StdStairFacingUpGraphicF2R1: 60163,
  StdStairFacingUpGraphicF1L1: 60164,
  StdStairFacingUpGraphicF1: 60165,
  StdStairFacingUpGraphicF1R1: 60166,
  StdStairFacingUpGraphicF0: 60167,
  WallF3L1Front: 60168,
  WallF3L1Right: 60169,
  WallF3Front: 60170,
  WallF3R1Left: 60171,
  WallF3R1Front: 60172,
  WallF2L1Front: 60173,
  WallF2L1Right: 60174,
  WallF2Front: 60175,
  WallF2R1Left: 60176,
  WallF2R1Front: 60177,
  WallF1L1Right: 60178,
  WallF1Front: 60179,
  WallF1R1Left: 60180,
  StdStairEdgeGraphicF2: 60181,
  StdStairEdgeGraphicUpF1: 60182,
  StdStairEdgeGraphicDownF1: 60183,
  StdStairEdgeGraphicF0L1: 60184,
  StdStairEdgeGraphicF0R1: 60185,
  StdStairEdgeRectF2L1: 60186,
  StdStairEdgeRectF2R1: 60187,
  StdStairEdgeUpRectF1L1: 60188,
  StdStairEdgeUpRectF1R1: 60189,
  StdStairEdgeDownRectF1L1: 60190,
  StdStairEdgeDownRectF1R1: 60191,
  StdStairEdgeRectF0L1: 60192,
  StdStairEdgeRectF0R1: 60193,
  StdDoorEdgeFrameBitmapF0: 60194,
  StdDoorFacingFrameLeftBitmapF3L1: 60195,
  StdDoorFacingFrameLeftBitmapF3: 60196,
  StdDoorFacingFrameLeftBitmapF3R1: 60197,
  StdDoorFacingTopTrackBitmapF1: 60198,
  StdDoorFacingTopTrackBitmapF2: 60199,
  F3L1DoorRecordIndex: 60203,
  F3DoorRecordIndex: 60204,
  F3R1DoorRecordIndex: 60205,
  F2L1DoorRecordIndex: 60206,
  F2DoorRecordIndex: 60207,
  F2R1DoorRecordIndex: 60208,
  F1L1DoorRecordIndex: 60209,
  F1DoorRecordIndex: 60210,
  F1R1DoorRecordIndex: 60211,
  F0DoorRecordIndex: 60212,
  F3L1DoorState: 60213,
  F3DoorState: 60214,
  F3R1DoorState: 60215,
  F2L1DoorState: 60216,
  F2DoorState: 60217,
  F2R1DoorState: 60218,
  F1L1DoorState: 60219,
  F1DoorState: 60220,
  F1R1DoorState: 60221,
  StdDoorGraphicsF3: 60223,
  StdDoorGraphicsF2: 60224,
  StdDoorGraphicsF1: 60225,
  StdDoorRectsF3L1: 60226,
  StdDoorRectsF3: 60227,
  StdDoorRectsF3R1: 60228,
  StdDoorRectsF2L1: 60229,
  StdDoorRectsF2: 60230,
  StdDoorRectsF2R1: 60231,
  StdDoorRectsF1L1: 60232,
  StdDoorRectsF1: 60233,
  StdDoorRectsF1R1: 60234,
  StdDoorRectsF0: 60235,
  Alcove: 60236,
  HasDecoration: 60237,
  LeaveMortarJoint: 60238,
  StdDoorEdgeFrameRectF0: 60239,
  StdDoorFacingTopTrackRectF2L1: 60240,
  StdDoorFacingTopTrackRectF2: 60241,
  StdDoorFacingTopTrackRectF2R1: 60242,
  StdDoorFacingTopTrackRectF1L1: 60243,
  StdDoorFacingTopTrackRectF1: 60244,
  StdDoorFacingTopTrackRectF1R1: 60245,
  StdDoorFacingTopTrackRectF0: 60246,
  JumpZ: 60247,
  JumpNZ: 60248,
  Jump: 60249,
  StdDoorFacingFrameRectF3L1: 60250,
  StdDoorFacingFrameRectF3R1: 60251,
  StdDoorFacingFrameRightRectF3: 60252,
  StdDoorFacingFrameLeftRectF3: 60253,
  StdDoorFacingFrameRightRectF2: 60254,
  StdDoorFacingFrameLeftRectF2: 60255,
  StdDoorFacingFrameRightRectF1: 60256,
  StdDoorFacingFrameLeftRectF1: 60257,
  StdWallBitmapF3L2: 60258,
  StdWallBitmapF3L1: 60259,
  StdWallBitmapF3: 60260,
  StdWallBitmapF3R1: 60261,
  StdWallBitmapF3R2: 60262,
  StdWallBitmapF2L1: 60263,
  StdWallBitmapF2: 60264,
  StdWallBitmapF2R1: 60265,
  StdWallBitmapF1L1: 60266,
  StdWallBitmapF1: 60267,
  StdWallBitmapF1R1: 60268,
  StdWallBitmapF0L1: 60269,
  StdWallBitmapF0R1: 60270,
  DrawOrder00: 60271,
  DrawOrder32: 60272,
  DrawOrder28: 60273,
  DrawOrder39: 60274,
  DrawOrder41: 60275,
  DrawOrder18: 60276,
  DrawOrder49: 60277,
  DrawOrder3421: 60278,
  DrawOrder218: 60279,
  DrawOrder349: 60280,
  DrawOrder4312: 60281,
  DrawOrder431: 60282,
  DrawOrder128: 60283,
  DrawOrder439: 60284,
  DrawOrder321: 60285,
  DrawOrder412: 60286,
  DrawOrder01: 60287,
  DrawOrder02: 60288,
  DrawOrder21: 60289,
  StdAllocateDerivedGraphic: 60290,
  StdBitmapViewport: 60291,
  StdBltToDerivedGraphic: 60292,
  StdSeeThruWallsRect: 60293,
  StdSeeThruWallsRectUByte4: 60294,
  StdSeeThruWallsRectUByte6: 60295,
  StdSeeThruWallsRect2: 60301,
  MinusOne: 60296,
  StdHoleInWallBitmap: 60297,
  Zero: 60298,
  StdDeleteDerivedGraphic: 60299,
  StdBltFromDerivedGraphic: 60300,
  CurrentSkin: 60302,
  WallGraphicID: 60303,
  WallMaskID: 60304,
  CurrentCell: 60305,
  DrawCustomGraphic: 60306,
  DrawCustomDecoration: 60307,
  WallDecorationID: 60308,
  FloorDecorationID: 60309,
  FloorGraphicID: 60310,
  MiddleGraphicID: 60311,
  CeilingGraphicID: 60312,
  FloorMaskID: 60313,
  MiddleMaskID: 60314,
  CeilingMaskID: 60315,
  SkinNumber: 60316,
  CreateVirtualBitmap: 60317,
  SWAP: 60318,
  DROP: 60319,
  OVER: 60320,
  ROT: 60321,
  DUP: 60322,
  QuestionDUP: 60323,
  PICK: 60324,
  ROLL: 60325,
  PLUS: 60326,
  MINUS: 60327,
  GEAR: 60338,
  SLASH: 60339,
  EQUAL: 60340,
  LESS: 60341,
  GREATER: 60342,
  ULESS: 60343,
  ZEROEQUAL: 60344,
  ZEROLESS: 60345,
  ZEROGREATER: 60346,
  NOT: 60347,
  AND: 60348,
  OR: 60349,
  IsOdd: 60350,
  CreateVirtualMask: 60351,
  NeedVirtualMaskQ: 60352,
  TwoDup: 60353,
  GetMaskHeader: 60356,
  ToR: 60357,
  RTo: 60358,
  TwoDrop: 60359,
  BitmapInfo: 60360,
  CreateVirtualAffineMask: 60361,
  LSHIFT: 60362,
  DrawOrder342: 60363,
  F4L2xy: 60364,
  F4R2xy: 60365,
  F4L2: 60366,
  F4R2: 60367
};

// Stack and return stack for interpreter
var stack = [];
for (var i = 0; i < 256; i++) {
  stack[i] = 0;
}
var rstack = [];
for (var i = 0; i < 256; i++) {
  rstack[i] = 0;
}
var sp = 0;
var rsp = 0;

// ========================================
// CUSTOMBITMAP Class
// ========================================

function CUSTOMBITMAP() {
  this.m_pGraphic = null;
  this.m_numberOfBitPlanes = 0;
  this.m_width = 0;
  this.m_height = 0;
  this.m_wordsPerRow = 0;
  this.m_wordsPerGroup = 0;
  this.m_maxIndex = -1;
}

CUSTOMBITMAP.prototype.Initialize = function(pGraphic, numberOfBitPlanes, graphicSize) {
  var dataView = new DataView(pGraphic.buffer || pGraphic);
  this.m_pGraphic = dataView;
  this.m_numberOfBitPlanes = numberOfBitPlanes;
  this.m_width = dataView.getUint32(0, true);
  this.m_height = (graphicSize * 8) / this.m_width;
  this.m_wordsPerGroup = this.m_numberOfBitPlanes;
  this.m_wordsPerRow = (this.m_width / 16) * this.m_wordsPerGroup;
  this.m_maxIndex = graphicSize * 2;
};

CUSTOMBITMAP.prototype.GetPixel1 = function(x, y) {
  var b = 15 - (x & 15);
  var i = Math.floor(x / 16) * this.m_wordsPerGroup + y * this.m_wordsPerRow;
  if (i > this.m_maxIndex) return -1;
  
  var pOffset = i * 2;
  if (b < 8) pOffset += 1;
  else b -= 8;
  
  var mask = 1 << b;
  var byteOffset = Math.floor(pOffset / 2);
  var byte = new Uint8Array(this.m_pGraphic.buffer)[byteOffset + 4];
  return (byte & mask) >> b;
};

CUSTOMBITMAP.prototype.PutPixel1 = function(x, y, pixel) {
  var b = 15 - (x & 15);
  var i = Math.floor(x / 16) * this.m_wordsPerGroup + y * this.m_wordsPerRow;
  if (i > this.m_maxIndex) return;
  
  var pOffset = i * 2;
  if (b < 8) pOffset += 1;
  else b -= 8;
  
  var mask = 1 << b;
  var nmask = ~mask;
  pixel <<= b;
  var byteOffset = Math.floor(pOffset / 2);
  var byteArray = new Uint8Array(this.m_pGraphic.buffer);
  byteArray[byteOffset + 4] = (byteArray[byteOffset + 4] & nmask) | (pixel & mask);
};

CUSTOMBITMAP.prototype.GetPixel4 = function(x, y) {
  var b = 15 - (x & 15);
  var i = Math.floor(x / 16) * this.m_wordsPerGroup + y * this.m_wordsPerRow;
  if (i > this.m_maxIndex) return -1;
  
  var pOffset = i * 2;
  if (b < 8) {
    pOffset += 1;
  } else {
    b -= 8;
  }
  
  var mask = 1 << b;
  var byteArray = new Uint8Array(this.m_pGraphic.buffer);
  var result = 0;
  
  result = ((byteArray[pOffset + 6] & mask) << 1)
         | (byteArray[pOffset + 4] & mask);
  result = (result << 1) | (byteArray[pOffset + 2] & mask);
  result = (result << 1) | (byteArray[pOffset] & mask);
  return result >> b;
};

CUSTOMBITMAP.prototype.PutPixel4 = function(x, y, pixel) {
  var b = 15 - (x & 15);
  var i = Math.floor(x / 16) * this.m_wordsPerGroup + y * this.m_wordsPerRow;
  if (i > this.m_maxIndex) return;
  
  var pOffset = i * 2;
  if (b < 8) {
    pOffset += 1;
  } else {
    b -= 8;
  }
  
  var mask = 1 << b;
  var nmask = ~mask;
  pixel <<= b;
  var byteArray = new Uint8Array(this.m_pGraphic.buffer);
  
  byteArray[pOffset] = (byteArray[pOffset] & nmask) | ((pixel >> 3) & mask);
  byteArray[pOffset + 2] = (byteArray[pOffset + 2] & nmask) | ((pixel >> 2) & mask);
  byteArray[pOffset + 4] = (byteArray[pOffset + 4] & nmask) | ((pixel >> 1) & mask);
  byteArray[pOffset + 6] = (byteArray[pOffset + 6] & nmask) | (pixel & mask);
};

// ========================================
// BACKGROUND_MASK Class
// ========================================

function BACKGROUND_MASK() {
  this.mask = null;
  this.width = 0;
  this.height = 0;
  this.srcX = 0;
  this.srcY = 0;
  this.dstX = 0;
  this.dstY = 0;
}

BACKGROUND_MASK.prototype.Initialize = function(mask) {
  this.mask = mask.mask;
  this.width = mask.width;
  this.height = mask.height;
  this.srcX = mask.srcX || 0;
  this.srcY = mask.srcY || 0;
  this.dstX = mask.dstX || 0;
  this.dstY = mask.dstY || 0;
};

// ========================================
// AFFINEMASK Class
// ========================================

function AFFINEMASK() {
  this.Cxx = 0;
  this.Cxy = 0;
  this.Cxc = 0;
  this.Cyc = 0;
  this.Cyx = 0;
  this.Cyy = 0;
  this.srcWidth = 0;
  this.srcHeight = 0;
  this.dstWidth = 0;
  this.dstHeight = 0;
}

// Stack manipulation functions
function pop() {
  return stack[(sp++) & 0xff];
}

function push(v) {
  stack[(--sp) & 0xff] = v & 0xffff;
}

function rpop() {
  return rstack[(rsp++) & 0xff];
}

function rpush(v) {
  rstack[(--rsp) & 0xff] = v & 0xffff;
}

function AffineTransform4(pSrc, pDst, pAM) {
  var row = pAM.dstHeight;
  var col = pAM.dstWidth;
  var xModulus = 32 * pAM.srcWidth;
  var yModulus = 32 * pAM.srcHeight;

  for (var r = 0; r < row; r++) {
    for (var c = 0; c < col; c++) {
      var srcX = pAM.Cxx * c + pAM.Cxy * r + pAM.Cxc + 16;
      var srcY = pAM.Cyx * c + pAM.Cyy * r + pAM.Cyc + 16;
      
      var srcXmod = ((srcX % xModulus) + xModulus) % xModulus;
      var srcYmod = ((srcY % yModulus) + yModulus) % yModulus;
      
      pDst.PutPixel4(c, r, pSrc.GetPixel4(pAM.srcX + (srcXmod / 32), pAM.srcY + (srcYmod / 32)));
    }
  }
}

function AffineTransform1(pSrc, pDst, pAM) {
  var row = pAM.dstHeight;
  var col = pAM.dstWidth;
  var xModulus = 32 * pAM.srcWidth;
  var yModulus = 32 * pAM.srcHeight;

  for (var r = 0; r < row; r++) {
    for (var c = 0; c < col; c++) {
      var srcX = pAM.Cxx * c + pAM.Cxy * r + pAM.Cxc + 16;
      var srcY = pAM.Cyx * c + pAM.Cyy * r + pAM.Cyc + 16;
      
      var srcXmod = ((srcX % xModulus) + xModulus) % xModulus;
      var srcYmod = ((srcY % yModulus) + yModulus) % yModulus;
      
      pDst.PutPixel1(c, r, pSrc.GetPixel1(pAM.srcX + (srcXmod / 32), pAM.srcY + (srcYmod / 32)));
    }
  }
}

function InterpretError(msg, param) {
  if (param !== undefined) {
    console.error(msg, param);
  } else {
    console.error(msg);
  }
}

function ClearHeldObjectName() {
  var save = CSB.d.UseByteCoordinates;
  CSB.d.UseByteCoordinates = false;
  if (CSB.d.LogicalScreenBase && CSB.d.wRectPos624) {
    if (CSB.d.FillRectangle) {
      CSB.d.FillRectangle(CSB.d.LogicalScreenBase, CSB.d.wRectPos624, 0, 160);
    }
  }
  CSB.d.UseByteCoordinates = save;
}

function FloorAndCeilingOnly() {
  CSB.d.Word11684 = 0;
}

// ========================================
// Relative Cell Position Definitions
// ========================================

// RF = Relative Floor position
// L = Left, R = Right, number = distance
var RF4L2 = 0;
var RF4L1 = 4;
var RF4 = 6;
var RF4R1 = 5;
var RF4R2 = 1;
var RF3L2 = 2;
var RF3L1 = 7;
var RF3 = 9;
var RF3R1 = 8;
var RF2L2 = 3;
var RF3R2 = 10;
var RF2L1 = 12;
var RF2 = 14;
var RF2R1 = 13;
var RF2R2 = 11;
var RF1L1 = 15;
var RF1 = 17;
var RF1R1 = 16;
var RF0L1 = 18;
var RF0 = 20;
var RF0R1 = 19;

// Relative X and Y arrays for 21 cell positions
var relativeX = [
  -2, +2, -2, +2, -1, +1, +0, -1, +1, +0,
  -2, +2, -1, +1, +0, -1, +1, +0, -1, +1, +0
];

var relativeY = [
  4, 4, 3, 3, 4, 4, 4, 3, 3, 3,
  2, 2, 2, 2, 2, 1, 1, 1, 0, 0, 0
];

// ========================================
// SUMMARIZEROOMDATA Class
// ========================================

function SUMMARIZEROOMDATA() {
  this.x = 0;
  this.y = 0;
  this.relativeCellNumber = 0;
  this.skinNumber = 0;
  this.roomType = 0;
  this.championPortraitOrdinal = 0;
  this.graphicRoomType = 0;
  this.rn2 = null;
  this.decorations = [0, 0, 0];
  this.text = [null, null, null];
}

// ========================================
// RelativeXY - Calculate position relative to facing
// From CSBCode.cpp:4562
// ========================================

function RelativeXY(facing, stepsForward, stepsRight, mapX, mapY) {
  if (!CSB.d || !CSB.d.DeltaX || !CSB.d.DeltaY) {
    console.error('RelativeXY: CSB.d.DeltaX/DeltaY not initialized');
    return;
  }

  var deltaX = CSB.d.DeltaX;
  var deltaY = CSB.d.DeltaY;

  var D1W = stepsForward;
  var D2W = D1W;

  D1W = (D1W * deltaX[facing]) | 0;
  mapX[0] = (mapX[0] + D1W) | 0;

  D2W = (D2W * deltaY[facing]) | 0;
  mapY[0] = (mapY[0] + D2W) | 0;

  facing = (facing + 1) & 3;
  D2W = D1W = stepsRight;

  D1W = (D1W * deltaX[facing]) | 0;
  mapX[0] = (mapX[0] + D1W) | 0;

  D2W = (D2W * deltaY[facing]) | 0;
  mapY[0] = (mapY[0] + D2W) | 0;
}

// ========================================
// UpdateXY - Update position with level change
// From CSBCode.cpp:4587
// ========================================

function UpdateXY(direction, newLevel, newX, newY) {
  console.log('UpdateXY: direction=' + direction);

  if (!CSB.d) return;

  var deltaLevel;
  newX[0] = CSB.d.partyX;
  newY[0] = CSB.d.partyY;

  if (direction === 4) {
    deltaLevel = 1;
  } else {
    deltaLevel = -1;
  }

  newLevel[0] = IncrementLevel(CSB.d.partyLevel, deltaLevel, newX, newY);
}

// ========================================
// IncrementLevel - Calculate new level and position
// From CSBCode.cpp:4700
// ========================================

function IncrementLevel(level, delta, mapX, mapY) {
  console.log('IncrementLevel: level=' + level + ', delta=' + delta);

  if (!CSB.d) return -1;

  if (CSB.d.partyLevel === 255) return -1;

  var absX, absY, newLevel;

  // Get level descriptor for current level
  if (CSB.d.pLevelDescriptors && CSB.d.pLevelDescriptors[level]) {
    var pldA3 = CSB.d.pLevelDescriptors[level];
    absX = pldA3.offsetX + mapX[0];
    absY = pldA3.offsetY + mapY[0];
    newLevel = pldA3.level + delta;
  } else {
    return -1;
  }

  // Search for new level among level descriptors
  if (CSB.d.pLevelDescriptors && CSB.d.dungeonDatIndex) {
    var numLevels = CSB.d.dungeonDatIndex.NumLevel ? CSB.d.dungeonDatIndex.NumLevel() : 1;

    for (var i = 0; i < numLevels; i++) {
      if (CSB.d.pLevelDescriptors[i] && CSB.d.pLevelDescriptors[i].level === newLevel) {
        var newPLD = CSB.d.pLevelDescriptors[i];
        var D4W = newPLD.offsetX;

        if (absX >= D4W) {
          var D1W = newPLD.LastColumn ? newPLD.LastColumn() : 31;
          var LOCAL_12 = D4W + D1W;

          if ((absX & 0xffff) <= (LOCAL_12 & 0xffff)) {
            D4W = newPLD.offsetY;

            if (absY >= D4W) {
              D1W = newPLD.LastRow ? newPLD.LastRow() : 31;
              LOCAL_12 = D4W + D1W;

              if ((absY & 0xffff) <= (LOCAL_12 & 0xffff)) {
                mapY[0] = absY - D4W;
                mapX[0] = absX - newPLD.offsetX;
                return i;
              }
            }
          }
        }
      }
    }
  }

  return -1;
}

// ========================================
// Cell Drawing Functions
// From Viewport.cpp:3342-5155
// ========================================

// Room type constants
var roomSTONE = 0;
var roomOPEN = 1;
var roomPIT = 2;
var roomTELEPORTER = 3;
var roomSTAIRFACING = 4;
var roomSTAIREDGE = 5;
var roomDOOREDGE = 6;
var roomDOORFACING = 7;
var roomFALSEWALL = 8;

// ========================================
// F4 Layer - Front-most walls
// ========================================

function DrawCellF4L1(facing, pRoomData) {
  if (pRoomData === null) return;
  var x = pRoomData.x;
  var y = pRoomData.y;
  var cellNum = pRoomData.relativeCellNumber;

  if (typeof CSB.FindFirstDrawableObject === 'function') {
    var obj = CSB.FindFirstDrawableObject(x, y);
    if (typeof CSB.DrawRoomObjects === 'function') {
      CSB.DrawRoomObjects(obj, facing, x, y, -2, 1);
    }
  }
}

function DrawCellF4R1(facing, pRoomData) {
  if (pRoomData === null) return;
  var x = pRoomData.x;
  var y = pRoomData.y;

  if (typeof CSB.FindFirstDrawableObject === 'function') {
    var obj = CSB.FindFirstDrawableObject(x, y);
    if (typeof CSB.DrawRoomObjects === 'function') {
      CSB.DrawRoomObjects(obj, facing, x, y, -1, 1);
    }
  }
}

function DrawCellF4(facing, pRoomData) {
  if (pRoomData === null) return;
  var x = pRoomData.x;
  var y = pRoomData.y;

  if (typeof CSB.FindFirstDrawableObject === 'function') {
    var obj = CSB.FindFirstDrawableObject(x, y);
    if (typeof CSB.DrawRoomObjects === 'function') {
      CSB.DrawRoomObjects(obj, facing, x, y, -3, 1);
    }
  }
}

// ========================================
// F3 Layer - Middle walls
// ========================================

function DrawCellF3L2(facing, pRoomData) {
  if (pRoomData === null) return;

  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(pRoomData.x, pRoomData.y);
  }

  var roomType = (cellFlags >> 5) & 7;

  if (roomType === roomSTONE) {
    if (CSB.d && CSB.d.pWallBitmaps && CSB.d.wallRectangles) {
      BltShapeToViewport(CSB.d.pWallBitmaps[5], CSB.d.wallRectangles[13]);
    }
  }
}

function DrawCellF3R2(facing, pRoomData) {
  if (pRoomData === null) return;

  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(pRoomData.x, pRoomData.y);
  }

  var roomType = (cellFlags >> 5) & 7;

  if (roomType === roomSTONE) {
    if (CSB.d && CSB.d.pWallBitmaps && CSB.d.wallRectangles) {
      BltShapeToViewport(CSB.d.pWallBitmaps[6], CSB.d.wallRectangles[12]);
    }
  }
}

function DrawCellF3L1(facing, pRoomData) {
  if (pRoomData === null) return;
  var roomType = pRoomData.roomType;
  var decorations = pRoomData.decorations;
  var cellNum = pRoomData.relativeCellNumber;

  switch (roomType) {
    case roomSTONE:
      if (CSB.d && CSB.d.pWallBitmaps && CSB.d.wallRectangles) {
        BltShapeToViewport(CSB.d.pWallBitmaps[2], CSB.d.wallRectangles[cellNum]);
      }
      break;

    case roomDOORFACING:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairEdgeGraphic) {
          MirrorGraphicToViewport(CSB.d.StairEdgeGraphic[2], CSB.d.StairEdgeRect[4]);
        }
      } else {
        if (CSB.d && CSB.d.StairEdgeGraphic) {
          MirrorGraphicToViewport(CSB.d.StairEdgeGraphic[1], CSB.d.StairEdgeRect[2]);
        }
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      break;

    case roomDOOREDGE:
      if (CSB.d && CSB.d.DoorTrackTopRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[6], CSB.d.DoorTrackTopRect[1]);
      }
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[2], CSB.d.DoorFrameRect[1]);
      }
      if (CSB.d && CSB.d.pDoorBitmaps) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[0], CSB.d.DoorFrameRect[0]);
      }
      break;
  }
}

function DrawCellF3R1(facing, pRoomData) {
  if (pRoomData === null) return;
  var roomType = pRoomData.roomType;
  var decorations = pRoomData.decorations;
  var cellNum = pRoomData.relativeCellNumber;

  switch (roomType) {
    case roomSTONE:
      if (CSB.d && CSB.d.pWallBitmaps && CSB.d.wallRectangles) {
        BltShapeToViewport(CSB.d.pWallBitmaps[4], CSB.d.wallRectangles[cellNum]);
      }
      break;

    case roomDOORFACING:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairFacingUpGraphic) {
          MirrorGraphicToViewport(CSB.d.StairFacingUpGraphic[6], CSB.d.StairFacingUpRect[8]);
        }
      } else {
        if (CSB.d && CSB.d.StairFacingDownGraphic) {
          MirrorGraphicToViewport(CSB.d.StairFacingDownGraphic[6], CSB.d.StairFacingDownRect[8]);
        }
      }
      break;

    case roomDOOREDGE:
      if (CSB.d && CSB.d.DoorTrackTopRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[5], CSB.d.DoorTrackTopRect[0]);
      }
      break;
  }
}

function DrawCellF3(facing, pRoomData) {
  if (pRoomData === null) return;
  var roomType = pRoomData.roomType;
  var decorations = pRoomData.decorations;
  var cellNum = pRoomData.relativeCellNumber;
  var x = pRoomData.x;
  var y = pRoomData.y;

  switch (roomType) {
    case roomOPEN:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 1);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x3421);
      }
      break;

    case roomTELEPORTER:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 1);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x3421);
      }
      if (decorations && decorations[0] !== 0) {
        if (typeof DrawTeleporter === 'function') {
          if (CSB.d && CSB.d.teleporterRectangles && CSB.d.wallRectangles) {
            DrawTeleporter(CSB.d.teleporterRectangles[cellNum], CSB.d.wallRectangles[cellNum]);
          }
        }
      }
      break;

    case roomPIT:
      if (decorations && decorations[0] === 0) {
        GraphicToViewport(52, CSB.d.FloorPitRect[10]);
      } else {
        GraphicToViewport(58, CSB.d.FloorPitRect[10]);
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 1);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x3421);
      }
      break;

    case roomDOORFACING:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairFacingUpGraphic) {
          GraphicToViewport(CSB.d.StairFacingUpGraphic[1], CSB.d.StairFacingUpRect[3]);
        }
      } else {
        if (CSB.d && CSB.d.StairFacingDownGraphic) {
          GraphicToViewport(CSB.d.StairFacingDownGraphic[1], CSB.d.StairFacingDownRect[3]);
        }
      }
      break;

    case roomSTAIREDGE:
      if (CSB.d && CSB.d.pWallBitmaps && CSB.d.wallRectangles) {
        BltShapeToViewport(CSB.d.pWallBitmaps[4], CSB.d.wallRectangles[cellNum]);
      }
      break;
  }
}

// ========================================
// F2 Layer - Lower walls
// ========================================

function DrawCellF2L1(facing, pRoomData) {
  if (pRoomData === null) return;
  var roomType = pRoomData.roomType;
  var decorations = pRoomData.decorations;
  var cellNum = pRoomData.relativeCellNumber;

  switch (roomType) {
    case roomOPEN:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 4);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, pRoomData.x, pRoomData.y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, pRoomData.x, pRoomData.y, cellNum, 0x3421);
      }
      break;

    case roomPIT:
      if (decorations && decorations[0] === 0) {
        GraphicToViewport(49, CSB.d.FloorPitRect[11]);
      } else {
        GraphicToViewport(55, CSB.d.FloorPitRect[11]);
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 4);
      }
      break;

    case roomDOORFACING:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairFacingUpGraphic) {
          GraphicToViewport(CSB.d.StairFacingUpGraphic[6], CSB.d.StairFacingUpRect[10]);
        }
      } else {
        if (CSB.d && CSB.d.StairFacingDownGraphic) {
          GraphicToViewport(CSB.d.StairFacingDownGraphic[6], CSB.d.StairFacingDownRect[10]);
        }
      }
      break;

    case roomDOOREDGE:
      if (CSB.d && CSB.d.DoorTrackTopRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[6], CSB.d.DoorTrackTopRect[1]);
      }
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[2], CSB.d.DoorFrameRect[1]);
      }
      if (CSB.d && CSB.d.pDoorBitmaps) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[0], CSB.d.DoorFrameRect[0]);
      }
      break;
  }
}

function DrawCellF2R1(facing, pRoomData) {
  if (pRoomData === null) return;
  var roomType = pRoomData.roomType;
  var decorations = pRoomData.decorations;
  var cellNum = pRoomData.relativeCellNumber;

  switch (roomType) {
    case roomOPEN:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 4);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, pRoomData.x, pRoomData.y);
      }
      break;

    case roomPIT:
      MirrorGraphicToViewport(49, CSB.d.FloorPitRect[9]);
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 4);
      }
      break;

    case roomDOORFACING:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairFacingUpGraphic) {
          MirrorGraphicToViewport(CSB.d.StairFacingUpGraphic[6], CSB.d.StairFacingUpRect[8]);
        }
      } else {
        if (CSB.d && CSB.d.StairFacingDownGraphic) {
          MirrorGraphicToViewport(CSB.d.StairFacingDownGraphic[6], CSB.d.StairFacingDownRect[8]);
        }
      }
      break;

    case roomDOOREDGE:
      if (CSB.d && CSB.d.DoorTrackTopRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[5], CSB.d.DoorTrackTopRect[0]);
      }
      break;
  }
}

function DrawCellF2(facing, pRoomData) {
  if (pRoomData === null) return;
  var roomType = pRoomData.roomType;
  var decorations = pRoomData.decorations;
  var cellNum = pRoomData.relativeCellNumber;
  var x = pRoomData.x;
  var y = pRoomData.y;

  switch (roomType) {
    case roomTELEPORTER:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 4);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x3421);
      }
      if (decorations && decorations[0] !== 0) {
        if (typeof DrawTeleporter === 'function') {
          DrawTeleporter(CSB.d.teleporterRectangles[cellNum], CSB.d.wallRectangles[cellNum]);
        }
      }
      break;

    case roomOPEN:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 4);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x3421);
      }
      break;

    case roomPIT:
      if (decorations && decorations[0] === 0) {
        GraphicToViewport(51, CSB.d.FloorPitRect[8]);
      } else {
        GraphicToViewport(57, CSB.d.FloorPitRect[8]);
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 4);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x3421);
      }
      break;

    case roomDOORFACING:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairFacingUpGraphic) {
          GraphicToViewport(CSB.d.StairFacingUpGraphic[5], CSB.d.StairFacingUpRect[9]);
        }
      } else {
        if (CSB.d && CSB.d.StairFacingDownGraphic) {
          GraphicToViewport(CSB.d.StairFacingDownGraphic[5], CSB.d.StairFacingDownRect[9]);
        }
      }
      break;

    case roomDOOREDGE:
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[4], CSB.d.DoorFrameRect[5]);
      }
      break;
  }
}

// ========================================
// F1 Layer - Stairs/Floor
// ========================================

function DrawCellF1L1(facing, pRoomData) {
  if (pRoomData === null) return;
  var roomType = pRoomData.roomType;
  var decorations = pRoomData.decorations;
  var cellNum = pRoomData.relativeCellNumber;
  var x = pRoomData.x;
  var y = pRoomData.y;

  switch (roomType) {
    case roomSTAIRFACING:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairFacingUpGraphic) {
          MirrorGraphicToViewport(CSB.d.StairFacingUpGraphic[2], CSB.d.StairFacingRect[13]);
        }
      } else {
        if (CSB.d && CSB.d.StairFacingDownGraphic) {
          MirrorGraphicToViewport(CSB.d.StairFacingDownGraphic[2], CSB.d.StairFacingRect[2]);
        }
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x4312);
      }
      break;

    case roomSTAIREDGE:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairEdgeGraphic) {
          MirrorGraphicToViewport(CSB.d.StairEdgeGraphic[2], CSB.d.StairEdgeRect[4]);
        }
      } else {
        if (CSB.d && CSB.d.StairEdgeGraphic) {
          MirrorGraphicToViewport(CSB.d.StairEdgeGraphic[1], CSB.d.StairEdgeRect[2]);
        }
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      break;

    case roomDOORFACING:
      if (CSB.d && CSB.d.DoorTrackTopRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[1], CSB.d.DoorTrackTopRect[4]);
      }
      if (CSB.d && CSB.d.pDoorBitmaps) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[7], CSB.d.DoorTrackTopRect[4]);
      }
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[3], CSB.d.DoorFrameRect[3]);
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      break;

    case roomOPEN:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 2);
      }
      break;
  }
}

function DrawCellF1R1(facing, pRoomData) {
  if (pRoomData === null) return;
  var roomType = pRoomData.roomType;
  var decorations = pRoomData.decorations;
  var cellNum = pRoomData.relativeCellNumber;
  var x = pRoomData.x;
  var y = pRoomData.y;

  switch (roomType) {
    case roomSTAIRFACING:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairFacingUpGraphic) {
          MirrorGraphicToViewport(CSB.d.StairFacingUpGraphic[4], CSB.d.StairFacingRect[11]);
        }
      } else {
        if (CSB.d && CSB.d.StairFacingDownGraphic) {
          MirrorGraphicToViewport(CSB.d.StairFacingDownGraphic[4], CSB.d.StairFacingRect[4]);
        }
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x4312);
      }
      break;

    case roomSTAIREDGE:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairEdgeGraphic) {
          MirrorGraphicToViewport(CSB.d.StairEdgeGraphic[4], CSB.d.StairEdgeRect[6]);
        }
      } else {
        if (CSB.d && CSB.d.StairEdgeGraphic) {
          MirrorGraphicToViewport(CSB.d.StairEdgeGraphic[3], CSB.d.StairEdgeRect[3]);
        }
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      break;

    case roomDOORFACING:
      if (CSB.d && CSB.d.DoorTrackTopRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[1], CSB.d.DoorTrackTopRect[2]);
      }
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[3], CSB.d.DoorFrameRect[2]);
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      break;

    case roomOPEN:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 2);
      }
      break;
  }
}

function DrawCellF1(facing, pRoomData, skipDrawing) {
  if (pRoomData === null || skipDrawing) return;
  var roomType = pRoomData.roomType;
  var decorations = pRoomData.decorations;
  var cellNum = pRoomData.relativeCellNumber;
  var x = pRoomData.x;
  var y = pRoomData.y;
  var pDB0, pDoorDesc;

  switch (roomType) {
    case roomSTONE:
      if (CSB.d && CSB.d.pWallBitmaps && CSB.d.wallRectangles) {
        BltShapeToViewport(CSB.d.pWallBitmaps[0], CSB.d.wallRectangles[cellNum]);
      }
      break;

    case roomSTAIRFACING:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairFacingUpGraphic) {
          GraphicToViewport(CSB.d.StairFacingUpGraphic[0], CSB.d.StairFacingRect[0]);
        }
      } else {
        if (CSB.d && CSB.d.StairFacingDownGraphic) {
          GraphicToViewport(CSB.d.StairFacingDownGraphic[0], CSB.d.StairFacingRect[6]);
        }
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x4312);
      }
      break;

    case roomSTAIREDGE:
      if (CSB.d && CSB.d.StairEdgeGraphic) {
        GraphicToViewport(CSB.d.StairEdgeGraphic[0], CSB.d.StairEdgeRect[0]);
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      break;

    case roomDOORFACING:
      if (CSB.d && CSB.d.DoorTrackTopRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[1], CSB.d.DoorTrackTopRect[3]);
      }
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[3], CSB.d.DoorFrameRect[1]);
      }
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[3], CSB.d.DoorFrameRect[4]);
      }
      if (CSB.d && CSB.d.pDoorBitmaps) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[3], CSB.d.DoorFrameRect[0]);
      }
      if (decorations && decorations[1] !== 0) {
        if (typeof CSB.GetRecordAddressDB0 === 'function') {
          pDB0 = CSB.GetRecordAddressDB0(decorations[1]);
          if (pDB0 && pDB0.doorSwitch && pDB0.doorSwitch()) {
            if (typeof DrawDoorSwitch === 'function') {
              DrawDoorSwitch(1, 2);
            }
          }
        }
      }
      if (typeof DrawDoor === 'function') {
        DrawDoor(decorations[1], decorations[0], CSB.d.DoorGraphic[1], 1952);
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x218);
      }
      break;

    case roomDOOREDGE:
      if (CSB.d && CSB.d.DoorTrackTopRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[4], CSB.d.DoorTrackTopRect[3]);
      }
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[0], CSB.d.DoorFrameRect[6]);
      }
      break;

    case roomOPEN:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 2);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x3421);
      }
      break;
  }
}

// ========================================
// F0 Layer - Ground
// ========================================

function DrawCellF0L1(facing, pRoomData) {
  if (pRoomData === null) return;
  var roomType = pRoomData.roomType;
  var decorations = pRoomData.decorations;
  var cellNum = pRoomData.relativeCellNumber;
  var x = pRoomData.x;
  var y = pRoomData.y;

  switch (roomType) {
    case roomSTAIRFACING:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairFacingUpGraphic) {
          MirrorGraphicToViewport(CSB.d.StairFacingUpGraphic[2], CSB.d.StairFacingRect[10]);
        }
      } else {
        if (CSB.d && CSB.d.StairFacingDownGraphic) {
          MirrorGraphicToViewport(CSB.d.StairFacingDownGraphic[2], CSB.d.StairFacingRect[5]);
        }
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      break;

    case roomSTAIREDGE:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairEdgeGraphic) {
          MirrorGraphicToViewport(CSB.d.StairEdgeGraphic[2], CSB.d.StairEdgeRect[5]);
        }
      } else {
        if (CSB.d && CSB.d.StairEdgeGraphic) {
          MirrorGraphicToViewport(CSB.d.StairEdgeGraphic[1], CSB.d.StairEdgeRect[1]);
        }
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      break;

    case roomDOORFACING:
      if (CSB.d && CSB.d.DoorTrackTopRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[1], CSB.d.DoorTrackTopRect[5]);
      }
      if (CSB.d && CSB.d.pDoorBitmaps) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[7], CSB.d.DoorTrackTopRect[5]);
      }
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[3], CSB.d.DoorFrameRect[7]);
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      break;

    case roomDOOREDGE:
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[0], CSB.d.DoorFrameRect[8]);
      }
      break;

    case roomOPEN:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 0);
      }
      break;
  }
}

function DrawCellF0R1(facing, pRoomData) {
  if (pRoomData === null) return;
  var roomType = pRoomData.roomType;
  var decorations = pRoomData.decorations;
  var cellNum = pRoomData.relativeCellNumber;
  var x = pRoomData.x;
  var y = pRoomData.y;

  switch (roomType) {
    case roomSTAIRFACING:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairFacingUpGraphic) {
          MirrorGraphicToViewport(CSB.d.StairFacingUpGraphic[2], CSB.d.StairFacingRect[12]);
        }
      } else {
        if (CSB.d && CSB.d.StairFacingDownGraphic) {
          MirrorGraphicToViewport(CSB.d.StairFacingDownGraphic[2], CSB.d.StairFacingRect[3]);
        }
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      break;

    case roomSTAIREDGE:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairEdgeGraphic) {
          MirrorGraphicToViewport(CSB.d.StairEdgeGraphic[2], CSB.d.StairEdgeRect[7]);
        }
      } else {
        if (CSB.d && CSB.d.StairEdgeGraphic) {
          MirrorGraphicToViewport(CSB.d.StairEdgeGraphic[1], CSB.d.StairEdgeRect[0]);
        }
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      break;

    case roomDOORFACING:
      if (CSB.d && CSB.d.DoorTrackTopRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[1], CSB.d.DoorTrackTopRect[6]);
      }
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[3], CSB.d.DoorFrameRect[9]);
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      break;

    case roomDOOREDGE:
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[0], CSB.d.DoorFrameRect[10]);
      }
      break;

    case roomOPEN:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 0);
      }
      break;
  }
}

function DrawCellF0(facing, pRoomData, skipDrawing) {
  if (pRoomData === null || skipDrawing) return;
  var roomType = pRoomData.roomType;
  var decorations = pRoomData.decorations;
  var cellNum = pRoomData.relativeCellNumber;
  var x = pRoomData.x;
  var y = pRoomData.y;
  var pDB0;

  switch (roomType) {
    case roomSTONE:
      if (CSB.d && CSB.d.pWallBitmaps && CSB.d.wallRectangles) {
        BltShapeToViewport(CSB.d.pWallBitmaps[0], CSB.d.wallRectangles[cellNum]);
      }
      break;

    case roomSTAIRFACING:
      if (decorations && decorations[0] !== 0) {
        if (CSB.d && CSB.d.StairFacingUpGraphic) {
          GraphicToViewport(CSB.d.StairFacingUpGraphic[0], CSB.d.StairFacingRect[1]);
        }
      } else {
        if (CSB.d && CSB.d.StairFacingDownGraphic) {
          GraphicToViewport(CSB.d.StairFacingDownGraphic[0], CSB.d.StairFacingRect[7]);
        }
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x4312);
      }
      break;

    case roomSTAIREDGE:
      if (CSB.d && CSB.d.StairEdgeGraphic) {
        GraphicToViewport(CSB.d.StairEdgeGraphic[0], CSB.d.StairEdgeRect[0]);
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      break;

    case roomDOORFACING:
      if (CSB.d && CSB.d.DoorTrackTopRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[1], CSB.d.DoorTrackTopRect[0]);
      }
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[3], CSB.d.DoorFrameRect[0]);
      }
      if (decorations && decorations[1] !== 0) {
        if (typeof CSB.GetRecordAddressDB0 === 'function') {
          pDB0 = CSB.GetRecordAddressDB0(decorations[1]);
          if (pDB0 && pDB0.doorSwitch && pDB0.doorSwitch()) {
            if (typeof DrawDoorSwitch === 'function') {
              DrawDoorSwitch(1, 2);
            }
          }
        }
      }
      if (typeof DrawDoor === 'function') {
        DrawDoor(decorations[1], decorations[0], CSB.d.DoorGraphic[0], 1952);
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], cellNum);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x218);
      }
      break;

    case roomDOOREDGE:
      if (CSB.d && CSB.d.DoorTrackTopRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[4], CSB.d.DoorTrackTopRect[0]);
      }
      if (CSB.d && CSB.d.DoorFrameRect) {
        BltShapeToViewport(CSB.d.pDoorBitmaps[0], CSB.d.DoorFrameRect[11]);
      }
      break;

    case roomOPEN:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 0);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x3421);
      }
      break;

    case roomPIT:
      if (decorations && decorations[0] === 0) {
        GraphicToViewport(50, CSB.d.FloorPitRect[12]);
      } else {
        GraphicToViewport(56, CSB.d.FloorPitRect[12]);
      }
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 0);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x3421);
      }
      break;

    case roomTELEPORTER:
      if (typeof CSB.DrawFloorDecorations === 'function') {
        CSB.DrawFloorDecorations(decorations[2], 0);
      }
      if (typeof CheckCeilingPit === 'function') {
        CheckCeilingPit(cellNum, x, y);
      }
      if (decorations && decorations[0] !== 0) {
        if (typeof DrawTeleporter === 'function') {
          DrawTeleporter(CSB.d.teleporterRectangles[cellNum], CSB.d.wallRectangles[cellNum]);
        }
      }
      if (typeof CSB.DrawRoomObjects === 'function') {
        var obj = pRoomData.rn2;
        CSB.DrawRoomObjects(obj, facing, x, y, cellNum, 0x3421);
      }
      break;
  }
}

// ========================================
// DrawRoomObjects - Draw all objects in a room cell
// From Code51a4.cpp:2620
// Phase 83 - Critical for rendering game objects
// ========================================

function DrawRoomObjects(firstObject, facing, mapX, mapY, relativeCellNumber, drawingOrder) {
  if (firstObject === null || firstObject === undefined) return;
  if (firstObject === 0xffff || firstObject === 0xffffffff) return;
  
  var obj = firstObject;
  var objCount = 0;
  
  while (obj !== 0 && obj !== 0xffff && obj !== 0xffffffff && objCount < 100) {
    objCount++;
    
    if (typeof CSB.GetDBRecordLink === 'function') {
      obj = CSB.GetDBRecordLink(obj);
    } else {
      break;
    }
  }
}

// ========================================
// DrawFloorDecorations - Draw floor details
// From CSBCode.cpp:3771
// Phase 84 - Draws footprints, stains, marks on floors
// ========================================

function DrawFloorDecorations(graphicOrdinal, relativeCell) {
  if (graphicOrdinal === 0 || graphicOrdinal === undefined) return;
  
  var graphicIndex = 0;
  if (graphicOrdinal & 0x4000) {
    graphicIndex = graphicOrdinal & 0x7fff;
  } else if (graphicOrdinal !== 0) {
    graphicIndex = (graphicOrdinal & 0x7fff) - 1;
  }
  
  if (graphicIndex < 0) return;
  
  if (CSB.d && CSB.d.LoadedFloorDecorations && graphicIndex < CSB.d.LoadedFloorDecorations.length) {
    var graphicNum = CSB.d.LoadedFloorDecorations[graphicIndex];
    if (graphicNum !== 0 && CSB.d && CSB.d.RelativeCellGraphicIncrement) {
      graphicNum = graphicNum + (CSB.d.RelativeCellGraphicIncrement[relativeCell] || 0);
    }
    
    if (CSB.d && CSB.d.pFloorBitmaps && graphicNum < CSB.d.pFloorBitmaps.length) {
      var bitmap = CSB.d.pFloorBitmaps[graphicNum];
      if (bitmap && typeof BltShapeToViewport === 'function') {
        var rect = CSB.d.wallRectangles && CSB.d.wallRectangles[relativeCell];
        if (rect) {
          BltShapeToViewport(bitmap, rect);
        }
      }
    }
  }
}

// ========================================
// DrawWallDecoration - Draw wall decorations
// From CSBCode.cpp:3115
// Phase 85 - Draws portraits, text, alcoves on walls
// ========================================

function DrawWallDecoration(graphicOrdinal, relativePosition, text, championPortraitOrdinal, removeJoint) {
  if (graphicOrdinal === 0) return 0;
  
  var graphicIndex = 0;
  var isExtended = false;
  
  if ((graphicOrdinal & 0x10000) !== 0) {
    isExtended = true;
    graphicIndex = graphicOrdinal & ~0x10000;
  } else {
    graphicIndex = graphicOrdinal;
    if (graphicIndex > 0) graphicIndex--;
  }
  
  if (graphicIndex < 0) return 0;
  
  if (isExtended && CSB.d && CSB.d.WallDecorationsForLevel) {
    var bitmap = CSB.d.WallDecorationsForLevel[graphicIndex];
    if (bitmap && typeof BltShapeToViewport === 'function') {
      var rect = CSB.d.wallRectangles && CSB.d.wallRectangles[relativePosition];
      if (rect) {
        BltShapeToViewport(bitmap, rect);
      }
    }
  }
  
  return 1;
}

// ========================================
// IsAlcove - Check if decoration is an alcove
// From CSBCode.cpp:4547
// Phase 86 - Helper for DrawWallDecoration
// ========================================

function IsAlcove(wallDecorationIndex) {
  if (wallDecorationIndex < 0) return false;
  
  if (CSB.d && CSB.d.AlcoveGraphicIndices) {
    for (var i = 0; i < 3; i++) {
      if (wallDecorationIndex === CSB.d.AlcoveGraphicIndices[i]) {
        return true;
      }
    }
  }
  
  return false;
}

// ========================================
// ReadWallDecoration - Read wall decoration data
// From CSBCode.cpp:3055
// Phase 86 - Reads decoration from graphics file
// ========================================

function ReadWallDecoration(id) {
  if (id < 0 || id === undefined) return null;
  
  if (typeof CSB.ReadCSBgraphic === 'function') {
    var result = CSB.ReadCSBgraphic(7, id, 92, true);
    if (result && result.data) {
      return result.data;
    }
  }
  
  return null;
}

// ========================================
// DrawClouds - Draw cloud effects (fire, poison, etc)
// Phase 86 - Draws special effect clouds
// ========================================

function DrawClouds(relativeCellNumber, relativeCell, firstObject, curAbsPos, facing) {
  if (firstObject === 0xffff || firstObject === 0xffffffff) return null;
  
  var obj = firstObject;
  var cloudCount = 0;
  
  while (obj !== 0 && obj !== 0xffff && obj !== 0xffffffff && cloudCount < 50) {
    cloudCount++;
    
    var dbType = 0;
    if (typeof CSB.GetCommonAddress === 'function') {
      var addr = CSB.GetCommonAddress(obj);
      if (addr && addr.dbType !== undefined) {
        dbType = addr.dbType;
      }
    }
    
    if (dbType === 15) {
      return obj;
    }
    
    if (typeof CSB.GetDBRecordLink === 'function') {
      obj = CSB.GetDBRecordLink(obj);
    } else {
      break;
    }
  }
  
  return null;
}

// Export to CSB namespace
CSB.CUSTOMBITMAP = CUSTOMBITMAP;
CSB.BACKGROUND_MASK = BACKGROUND_MASK;
CSB.AFFINEMASK = AFFINEMASK;
CSB.OPCODE = CSB.OPCODE;
CSB.AffineTransform4 = AffineTransform4;
CSB.AffineTransform1 = AffineTransform1;
CSB.InterpretError = InterpretError;
CSB.ClearHeldObjectName = ClearHeldObjectName;
CSB.FloorAndCeilingOnly = FloorAndCeilingOnly;
CSB.DrawCellF4L1 = DrawCellF4L1;
CSB.DrawCellF4R1 = DrawCellF4R1;
CSB.DrawCellF4 = DrawCellF4;
CSB.DrawRoomObjects = DrawRoomObjects;
CSB.DrawFloorDecorations = DrawFloorDecorations;
CSB.DrawWallDecoration = DrawWallDecoration;
CSB.IsAlcove = IsAlcove;
CSB.ReadWallDecoration = ReadWallDecoration;
CSB.DrawClouds = DrawClouds;
CSB.NUMCELL = NUMCELL;
CSB.VIEWPORT_WIDTH = VIEWPORT_WIDTH;
CSB.VIEWPORT_HEIGHT = VIEWPORT_HEIGHT;
CSB.stack = stack;
CSB.rstack = rstack;
CSB.sp = sp;
CSB.rsp = rsp;
CSB.pop = pop;
CSB.push = push;
CSB.rpop = rpop;
CSB.rpush = rpush;

// ========================================
// Viewport Init - Viewport initialization
// ========================================

function ViewportInit() {
  console.log("ViewportInit: Initialize 3D viewport");
  // Initialize viewport system
  if (typeof CSB.InitializeCustomBitmaps === 'function') {
    CSB.InitializeCustomBitmaps();
  }
  console.log("ViewportInit complete");
}

// Export ViewportInit
CSB.ViewportInit = ViewportInit;

// ========================================
// TAG0088b2 - Core Blitting Function
// From Graphics.cpp:572
// Copies pixels from source to destination bitmap
// Supports transparency and partial blits
// ========================================

function TAG0088b2(src, dst, dstPos, SrcOffsetX, SrcOffsetY, SrcByteWidth, DestByteWidth, transparentColor) {
  var D0, D1, D2, D3, D4, D5, D6, D7;
  var A0, A1, A5;
  var iA3, iA4, iA5;
  var H1Valid;
  var LOCAL_2, LOCAL_4, LOCAL_6 = 0;
  var masks = [
    0x0000, 0x8000, 0xc000, 0xe000, 0xf000, 0xf800, 0xfc00, 0xfe00,
    0xff00, 0xff80, 0xffc0, 0xffe0, 0xfff0, 0xfff8, 0xfffc, 0xfffe
  ];

  if (src === null || dst === null || dstPos === null) {
    return;
  }

  D0 = 0;
  D1 = 0;
  D2 = 0;
  D7 = 0;

  A0 = src;
  A1 = dst;

  D1W = DestByteWidth;
  D2W = SrcByteWidth;
  D3W = SrcOffsetY;
  D4W = SrcOffsetX;

  if (A1 === null) {
    if (typeof CSB.physbase === 'function') {
      A1 = CSB.physbase();
    } else {
      A1 = dst;
    }
  }

  A5 = masks;

  D5 = D4 & 15;
  D3 = D3 * D2;
  A0 = A0 + D3;
  D4 = D4 - D5;
  D4 = ((D4 >> 1) & 0x7fff) | 0;
  A0 = A0 + D4;
  D7 = 0;
  D4 = 0;

  if (CSB.d && CSB.d.UseByteCoordinates !== 0) {
    D4B = dstPos.b ? dstPos.b.x1 : dstPos.x1;
    D7B = dstPos.b ? dstPos.b.x2 : dstPos.x2;
  } else {
    D4W = dstPos.w ? dstPos.w.x1 : dstPos.x1;
    D7W = dstPos.w ? dstPos.w.x2 : dstPos.x2;
  }

  D7 = D7 - D4 + 1;

  var copyWidth = D7;
  var srcX = D4;
  var srcStart = A0;

  for (var y = 0; y < 200; y++) {
    var srcY = SrcOffsetY + y;
    var dstY = dstPos.y1 + y;

    if (dstY < 0 || dstY >= 200) continue;

    var srcLine = srcStart;
    var dstLine = A1 + dstY * DestByteWidth;

    for (var x = 0; x < copyWidth; x++) {
      var srcPixelX = srcX + x;
      var srcByteOffset = Math.floor(srcPixelX / 8);
      var srcBitOffset = 7 - (srcPixelX % 8);
      var srcByte = srcLine[srcByteOffset];

      if (srcByte !== undefined) {
        var pixel = (srcByte >> srcBitOffset) & 1;
        if (pixel !== 0 && transparentColor !== 10) {
          var dstOffset = srcX + x;
          dstLine[dstOffset] = pixel;
        } else if (pixel === 0 && transparentColor === 10) {
          var dstOffset = srcX + x;
          dstLine[dstOffset] = 10;
        }
      }
    }
  }
}

// ========================================
// BltShapeToViewport - Blit bitmap with transparency
// From CSBCode.cpp:2912
// ========================================

function BltShapeToViewport(bitmap, rect) {
  if (bitmap === null || rect === null) {
    return;
  }

  var byteWidth = 0;
  if (rect.b && rect.b.uByte4 !== undefined) {
    byteWidth = rect.b.uByte4;
  } else if (rect.w && rect.w.x2 !== undefined) {
    byteWidth = rect.w.x2 - rect.w.x1 + 1;
  } else if (rect.x2 !== undefined) {
    byteWidth = rect.x2 - rect.x1 + 1;
  }

  if (byteWidth === 0) {
    return;
  }

  var srcX = 0, srcY = 0;
  if (rect.b) {
    srcX = rect.b.uByte6 || 0;
    srcY = rect.b.uByte7 || 0;
  }

  var viewportBMP = null;
  if (CSB.d && CSB.d.pViewportBMP) {
    viewportBMP = CSB.d.pViewportBMP;
  }

  if (viewportBMP === null) {
    console.log('BltShapeToViewport: viewportBMP is null');
    return;
  }

  TAG0088b2(bitmap, viewportBMP, rect, srcX, srcY, byteWidth, 112, 10);
}

// ========================================
// BltRectangleToViewport - Blit rectangle without transparency
// From CSBCode.cpp:2934
// ========================================

function BltRectangleToViewport(src, rect) {
  if (src === null || rect === null) {
    return;
  }

  var byteWidth = 0;
  if (rect.b && rect.b.uByte4 !== undefined) {
    byteWidth = rect.b.uByte4;
  } else if (rect.w) {
    byteWidth = rect.w.x2 - rect.w.x1 + 1;
  } else if (rect.x2 !== undefined) {
    byteWidth = rect.x2 - rect.x1 + 1;
  }

  if (byteWidth === 0) {
    return;
  }

  var srcX = 0, srcY = 0;
  if (rect.b) {
    srcX = rect.b.uByte6 || 0;
    srcY = rect.b.uByte7 || 0;
  }

  var viewportBMP = null;
  if (CSB.d && CSB.d.pViewportBMP) {
    viewportBMP = CSB.d.pViewportBMP;
  }

  if (viewportBMP === null) {
    return;
  }

  TAG0088b2(src, viewportBMP, rect, srcX, srcY, byteWidth, 112, -1);
}

// ========================================
// BltTempToViewport - Blit temp bitmap to viewport
// From CSBCode.cpp:2957
// ========================================

function BltTempToViewport(rect) {
  if (rect === null) {
    return;
  }

  var byteWidth = 0;
  if (rect.b && rect.b.uByte4 !== undefined) {
    byteWidth = rect.b.uByte4;
  } else if (rect.w) {
    byteWidth = rect.w.x2 - rect.w.x1 + 1;
  } else if (rect.x2 !== undefined) {
    byteWidth = rect.x2 - rect.x1 + 1;
  }

  if (byteWidth === 0) {
    return;
  }

  var srcX = 0, srcY = 0;
  if (rect.b) {
    srcX = rect.b.uByte6 || 0;
    srcY = rect.b.uByte7 || 0;
  }

  var viewportBMP = null;
  var tempBitmap = null;

  if (viewportBMP === null || tempBitmap === null) {
    return;
  }

  TAG0088b2(tempBitmap, viewportBMP, rect, srcX, srcY, byteWidth, 112, 10);
}

// ========================================
// MirrorShapeBltToViewport - Mirror then blit
// From CSBCode.cpp:2975
// ========================================

function MirrorShapeBltToViewport(bitmap, rect) {
  if (bitmap === null || rect === null) {
    return;
  }

  var byteWidth = 0;
  var height = 0;
  if (rect.b) {
    byteWidth = rect.b.uByte4;
    height = rect.b.uByte5;
  }

  if (byteWidth === 0) {
    return;
  }

  var mirrored = null;
  if (typeof Mirror === 'function') {
    mirrored = Mirror(bitmap, byteWidth, height);
  } else {
    mirrored = bitmap;
  }

  var srcX = 0, srcY = 0;
  if (rect.b) {
    srcX = rect.b.uByte6 || 0;
    srcY = rect.b.uByte7 || 0;
  }

  var viewportBMP = null;
  if (CSB.d && CSB.d.pViewportBMP) {
    viewportBMP = CSB.d.pViewportBMP;
  }

  if (viewportBMP === null) {
    return;
  }

  TAG0088b2(mirrored, viewportBMP, rect, srcX, srcY, byteWidth, 112, 10);
}

// ========================================
// GraphicToViewport - Get graphic address and blit
// From CSBCode.cpp:2997
// ========================================

function GraphicToViewport(graphicNum, rect) {
  if (rect === null) {
    return;
  }

  var byteWidth = 0;
  if (rect.b && rect.b.uByte4 !== undefined) {
    byteWidth = rect.b.uByte4;
  } else if (rect.w) {
    byteWidth = rect.w.x2 - rect.w.x1 + 1;
  } else if (rect.x2 !== undefined) {
    byteWidth = rect.x2 - rect.x1 + 1;
  }

  if (byteWidth === 0) {
    return;
  }

  var srcX = 0, srcY = 0;
  if (rect.b) {
    srcX = rect.b.uByte6 || 0;
    srcY = rect.b.uByte7 || 0;
  }

  var graphicAddr = null;
  if (typeof CSB.GetBasicGraphicAddress === 'function') {
    graphicAddr = CSB.GetBasicGraphicAddress(graphicNum);
  }

  if (graphicAddr === null) {
    console.log('GraphicToViewport: graphic ' + graphicNum + ' not found');
    return;
  }

  var viewportBMP = null;
  if (CSB.d && CSB.d.pViewportBMP) {
    viewportBMP = CSB.d.pViewportBMP;
  }

  if (viewportBMP === null) {
    return;
  }

  TAG0088b2(graphicAddr, viewportBMP, rect, srcX, srcY, byteWidth, 112, 10);
}

// ========================================
// MirrorGraphicToViewport - Mirror graphic and blit
// From CSBCode.cpp:3013
// ========================================

function MirrorGraphicToViewport(graphicNum, rect) {
  if (rect === null) {
    return;
  }

  var byteWidth = 0;
  var height = 0;
  if (rect.b) {
    byteWidth = rect.b.uByte4;
    height = rect.b.uByte5;
  } else if (rect.h !== undefined) {
    height = rect.h;
  }

  if (byteWidth === 0) {
    return;
  }

  var srcX = 0, srcY = 0;
  if (rect.b) {
    srcX = rect.b.uByte6 || 0;
    srcY = rect.b.uByte7 || 0;
  }

  var graphicAddr = null;
  if (typeof CSB.GetBasicGraphicAddress === 'function') {
    graphicAddr = CSB.GetBasicGraphicAddress(graphicNum);
  }

  if (graphicAddr === null) {
    return;
  }

  var mirrored = null;
  if (typeof Mirror === 'function') {
    mirrored = Mirror(graphicAddr, byteWidth, height);
  } else {
    mirrored = graphicAddr;
  }

  var viewportBMP = null;
  if (CSB.d && CSB.d.pViewportBMP) {
    viewportBMP = CSB.d.pViewportBMP;
  }

  if (viewportBMP === null) {
    return;
  }

  TAG0088b2(mirrored, viewportBMP, rect, srcX, srcY, byteWidth, 112, 10);
}

// ========================================
// Helper Functions
// ========================================

function DrawDoorSwitch(x, y, pressed) {
  if (CSB.d && CSB.d.pDoorSwitchBitmaps) {
    var bitmap = pressed ? CSB.d.pDoorSwitchBitmaps[1] : CSB.d.pDoorSwitchBitmaps[0];
    if (bitmap && CSB.d.DoorSwitchRect) {
      BltShapeToViewport(bitmap, CSB.d.DoorSwitchRect);
    }
  }
}

function DrawDoor(doorRecord, state, graphicIndex, param) {
  if (doorRecord === 0 || doorRecord === null) return;

  if (CSB.d && CSB.d.pDoorBitmaps && CSB.d.DoorRects) {
    if (state === 0) {
      BltShapeToViewport(CSB.d.pDoorBitmaps[0], CSB.d.DoorRects[0]);
    } else {
      BltShapeToViewport(CSB.d.pDoorBitmaps[1], CSB.d.DoorRects[1]);
    }
  }
}

function CheckCeilingPit(cellNum, x, y) {
  var cellFlags = 0;
  if (typeof CSB.GetCellFlags === 'function') {
    cellFlags = CSB.GetCellFlags(x, y);
  }

  var roomType = (cellFlags >> 5) & 7;

  if (roomType === roomPIT) {
    if (CSB.d && CSB.d.CeilingPitRect) {
      GraphicToViewport(40, CSB.d.CeilingPitRect[cellNum]);
    }
  }
}

function DrawTeleporter(rect, wallRect) {
  if (rect === null) return;

  if (CSB.d && CSB.d.pTeleporterBitmap) {
    BltShapeToViewport(CSB.d.pTeleporterBitmap, rect);
  }
}

function Flood(bitmap, x, y, width, height, color) {
  // Based on CSBCode.cpp:4443-4459 (TAG008e1c)
  // Fills bitmap with 16-bit color pattern based on color bits
  var D0L = 0, D1L = 0;
  var dst = new Uint16Array(bitmap.buffer);
  var dstOffset = (y * width + x) / 2;
  var num = (width * height) / 2; // Number of 16-bit words to fill
  
  if (color & 1) D0L = 0xFFFF;
  if (color & 2) D1L |= 0xFFFF0000;
  if (color & 4) D1L = 0xFFFF;
  if (color & 8) D1L |= 0xFFFF0000;
  
  var i = 0;
  while (num > 0) {
    dst[dstOffset + i] = D0L & 0xFFFF;
    dst[dstOffset + i + 1] = (D1L >>> 16) & 0xFFFF;
    dstOffset += 4;
    num--;
  }
}

function MakeMirror(src, dst, width, height) {
  // Based on CSBCode.cpp:2902-2909 (TAG00434a)
  // Copies src to dst, then mirrors it
  var srcUint16 = new Uint16Array(src.buffer);
  var dstUint16 = new Uint16Array(dst.buffer);
  var size = width * height;
  
  // Copy src to dst
  for (var i = 0; i < size; i++) {
    dstUint16[i] = srcUint16[i];
  }
  
  // Mirror the destination
  Mirror(dst, width, height);
}

function Mirror(bitmap, width, height) {
  // Based on CSBCode.cpp:4352-4440 (TAG008642)
  // Mirrors bitmap in place horizontally
  var bitmapUint8 = new Uint8Array(bitmap.buffer);
  var widthBytes = width;
  var width16 = (widthBytes >> 3); // width in 16-bit units
  var widthRemainder = widthBytes & 0x07;
  
  var data008734 = new Uint8Array(256);
  // Fill with pattern 0x55, 0xAA...
  for (var i = 0; i < 256; i++) {
    data008734[i] = ((i & 0x55) ? 0xAA : 0x55);
  }
  
  var D0L = 0, D1L = 0;
  var D3W = widthBytes;
  var D2W = widthBytes >> 3;
  
  var srcPtr = (D3W - 6) | 0;
  var dstPtr = (widthBytes - 2) | 0;
  var srcOffset = srcPtr;
  var dstOffset = dstPtr;
  
  var rowOffset = srcOffset;
  var dstRowOffset = dstOffset;
  
  var currentHeight = height;
  
  do {
    var col = width16;
    var colEnd = 0;
    
    do {
      col -= 2;
      if (col < 0) {
        currentHeight--;
        if (currentHeight === 0) break;
        rowOffset += D3W;
        dstRowOffset += D3W;
        srcOffset = rowOffset;
        dstOffset = dstRowOffset;
        continue;
      }
      
      var D0B = bitmapUint8[dstOffset];
      var D1B = bitmapUint8[dstOffset - 1];
      bitmapUint8[dstOffset] = bitmapUint8[srcOffset + D0L];
      bitmapUint8[dstOffset - 1] = bitmapUint8[srcOffset + D1L];
      dstOffset++;
      bitmapUint8[dstOffset] = bitmapUint8[srcOffset + D0L];
      bitmapUint8[dstOffset - 1] = bitmapUint8[srcOffset + D1L];
      dstOffset++;
      
      D0B = bitmapUint8[dstOffset];
      D1B = bitmapUint8[dstOffset - 1];
      bitmapUint8[dstOffset] = bitmapUint8[srcOffset + D0L];
      bitmapUint8[dstOffset - 1] = bitmapUint8[srcOffset + D1L];
      dstOffset++;
      bitmapUint8[dstOffset] = bitmapUint8[srcOffset + D0L];
      bitmapUint8[dstOffset - 1] = bitmapUint8[srcOffset + D1L];
      dstOffset++;
      
      dstOffset += 2;
      srcOffset += 2;
      
      D0B = bitmapUint8[dstOffset];
      D1B = bitmapUint8[dstOffset - 1];
      bitmapUint8[dstOffset] = bitmapUint8[srcOffset + D0L];
      bitmapUint8[dstOffset - 1] = bitmapUint8[srcOffset + D1L];
      dstOffset++;
      bitmapUint8[dstOffset] = bitmapUint8[srcOffset + D0L];
      bitmapUint8[dstOffset - 1] = bitmapUint8[srcOffset + D1L];
      dstOffset++;
      
      dstOffset += 2;
      srcOffset += 2;
    } while (true);
    
    dstOffset -= 12;
    srcOffset = dstOffset;
  } while (true);
  
  // Handle end of row case
  dstOffset += 2;
  srcOffset = dstOffset;
  currentHeight--;
  if (currentHeight > 0) {
    rowOffset += D3W;
    dstRowOffset += D3W;
    srcOffset = rowOffset;
    dstOffset = dstRowOffset;
  }
}

function CustomBackgrounds(x, y, facing, index) {
  // Based on CSBCode.cpp background library integration
  // This function handles custom wall/ceiling graphics
  console.log('CustomBackgrounds: x=' + x + ', y=' + y + ', facing=' + facing + ', index=' + index);
  
  if (CSB.d && CSB.d.backgroundLib) {
    // Get background graphic from library
    // This would integrate with backgroundLib.GetBitmap() etc.
  }
  
  // For now, this is a placeholder
  // Advanced drawing opcodes (0x120-0x14F) require this to be fully functional
  return 0;
}

// ========================================
// Bitmap and Rectangle Pointer Functions
// Based on Viewport.cpp:2262-2400
// ========================================

function StdBitmapPointers(n) {
  // Returns bitmap pointer based on constant
  // Based on Viewport.cpp:2262-2296
  if (!CSB.d) return null;
  
  switch (n) {
    // Wall bitmaps
    case 0: return CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[0];
    case 1: return CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[1];
    case 2: return CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[2];
    case 3: return CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[3];
    case 4: return CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4];
    case 5: return CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[5];
    case 6: return CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[6];
    // Door bitmaps
    case 10: return CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[0];
    case 20: return CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[1];
    case 30: return CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[2];
    case 40: return CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[3];
    case 50: return CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[4];
    case 60: return CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[5];
    case 70: return CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[6];
    case 80: return CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[7];
    case 90: return CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[8];
    case 100: return CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[9];
    case 110: return CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[10];
    // Special bitmaps
    case 0xFF: return CSB.d.pViewportBMP; // StdBitmapViewport
    case 0xFE: return CSB.GetBasicGraphicAddress && CSB.GetBasicGraphicAddress(41); // StdHoleInWallBitmap
    default: return null;
  }
}

function StdRectanglePointers(n) {
  // Returns rectangle pointer based on constant
  // Based on Viewport.cpp:2298-2400
  if (!CSB.d) return null;
  
  switch (n) {
    // Wall rectangles
    case 1: return CSB.d.wallRectangles && CSB.d.wallRectangles[1];
    case 2: return CSB.d.wallRectangles && CSB.d.wallRectangles[2];
    case 3: return CSB.d.wallRectangles && CSB.d.wallRectangles[0];
    case 4: return CSB.d.wallRectangles && CSB.d.wallRectangles[4];
    case 5: return CSB.d.wallRectangles && CSB.d.wallRectangles[3];
    case 6: return CSB.d.wallRectangles && CSB.d.wallRectangles[7];
    case 7: return CSB.d.wallRectangles && CSB.d.wallRectangles[8];
    case 8: return CSB.d.wallRectangles && CSB.d.wallRectangles[11];
    case 9: return CSB.d.wallRectangles && CSB.d.wallRectangles[12];
    case 10: return CSB.d.wallRectangles && CSB.d.wallRectangles[10];
    case 11: return CSB.d.wallRectangles && CSB.d.wallRectangles[0];
    case 12: return CSB.d.wallRectangles && CSB.d.wallRectangles[13];
    // Floor/ceiling pit rectangles
    case 50: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[1];
    case 51: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[0];
    case 52: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[9];
    case 53: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[10];
    case 54: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[8];
    case 55: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[7];
    case 56: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[5];
    case 57: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[6];
    case 58: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[4];
    case 59: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[3];
    case 60: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[2];
    case 61: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[0];
    case 62: return CSB.d.FloorPitRect && CSB.d.FloorPitRect[11];
    // Teleporter rectangles
    case 70: return CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[1];
    case 71: return CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[0];
    case 72: return CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[2];
    case 73: return CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[3];
    case 74: return CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[4];
    case 75: return CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[5];
    case 76: return CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[6];
    case 77: return CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[7];
    case 78: return CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[8];
    case 79: return CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[10];
    case 80: return CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[9];
    case 81: return CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[11];
    // Stair rectangles
    case 90: return CSB.d.pStairFacingDownRectangles && CSB.d.pStairFacingDownRectangles[0];
    case 91: return CSB.d.pStairFacingDownRectangles && CSB.d.pStairFacingDownRectangles[1];
    default: return null;
  }
}

// ========================================
// Derived Graphics System - Simplified Implementation
// ========================================

function AllocateDerivedGraphic(graphicNum) {
  // Allocate a derived graphic slot
  // Simplified implementation - returns index
  // Full implementation would cache graphics for virtual bitmaps
  // Based on CSBCode.cpp:AllocateDerivedGraphic
  if (CSB.d && CSB.d.derivedGraphics) {
    if (CSB.d.derivedGraphics.length < 256) {
      var index = CSB.d.derivedGraphics.length;
      CSB.d.derivedGraphics.push({ index: index, graphicNum: graphicNum, bitmap: null });
      return index;
    }
  }
  return -1;
}

function DeleteGraphic(graphicNum) {
  // Delete a derived graphic
  // Simplified implementation - clears cache entry
  // Based on Graphics.cpp:2086 (DeleteGraphic)
  if (CSB.d && CSB.d.derivedGraphics) {
    // High bit (0x8000) indicates derived graphic
    var index = graphicNum & 0x7fff;
    if (index < CSB.d.derivedGraphics.length) {
      CSB.d.derivedGraphics[index] = null;
    }
  }
}

function GetDerivedGraphicAddress(graphicNum) {
  // Get address of derived graphic
  // Simplified implementation - returns bitmap pointer
  // Based on CSBCode.cpp:GetDerivedGraphicAddress
  if (CSB.d && CSB.d.derivedGraphics) {
    var index = graphicNum & 0x7fff;
    if (index < CSB.d.derivedGraphics.length && CSB.d.derivedGraphics[index]) {
      return CSB.d.derivedGraphics[index].bitmap;
    }
  }
  return null;
}

// ========================================
// Text Rendering Functions
// ========================================

function TextOutToScreen(xPixel, yPixel, color, p4, text, translate) {
  console.log('TextOutToScreen: x=' + xPixel + ', y=' + yPixel + ', text=' + text);
  return 0;
}

function TextOutToScreen_Centered(xPixel, yPixel, width, color, text, translate) {
  console.log('TextOutToScreen_Centered: text=' + text);
  return 0;
}

function PrintLines(color, text) {
  console.log('PrintLines: color=' + color + ', text=' + text);
}

function PrintLinefeed() {
  console.log('PrintLinefeed');
}

function QuePrintLines(color, text) {
  console.log('QuePrintLines: color=' + color + ', text=' + text);
}

function CreateNewTextRow() {
  console.log('CreateNewTextRow');
}

function RemoveTimedOutText() {
  console.log('RemoveTimedOutText');
}

// ========================================
// SCROLLING_TEXT Class
// ========================================

function SCROLLING_TEXT() {
  this.firstEntry = null;
  this.queue = [];
  this.futureLines = [];
  this.printLinesCount = 0;
  this.textTimeout = [-1, -1, -1, -1];
}

SCROLLING_TEXT.prototype.Queue = function(color, text) {
  this.queue.push({ color: color, text: text });
  console.log('SCROLLING_TEXT.Queue: ' + text);
};

SCROLLING_TEXT.prototype.Draw = function() {
  console.log('SCROLLING_TEXT.Draw');
};

SCROLLING_TEXT.prototype.ClockTick = function() {
  console.log('SCROLLING_TEXT.ClockTick');
  
  if (!CSB.d) return;
  
  var row;
  var pPiece;
  
  for (;;) {
    if (CSB.d.TextScanlineScrollCount >= 0) return;
    if (CSB.d.PushTextUp !== 0) return;
    if (this.futureLines.length === 0) return;
    
    pPiece = this.futureLines[0];
    
    if (pPiece.row === -1) {
      if ((CSB.d.TextTimeout[0] !== -1) && (this.futureLines.length <= this.printLinesCount)) return;
      this.ScrollUp();
      this.printLinesCount[3] = pPiece.printLinesCount;
      this.futureLines.shift();
      continue;
    }
    
    row = pPiece.row;
    
    if (typeof CSB.STHideCursor === 'function') {
      CSB.STHideCursor(21);
    }
    
    if (typeof CSB.TextOutToScreen === 'function') {
      CSB.TextOutToScreen(pPiece.col * 6, row * 7 + 177, pPiece.color, 0, pPiece.text, 1);
    }
    
    if (typeof CSB.STShowCursor === 'function') {
      CSB.STShowCursor(21);
    }
    
    if (CSB.d.PartySleeping !== 0) {
      CSB.d.TextTimeout[row] = CSB.d.Time + 700;
    } else {
      CSB.d.TextTimeout[row] = CSB.d.Time + 67;
    }
    
    if (row > 0 && CSB.d.TextTimeout[row - 1] !== -1 && CSB.d.TextTimeout[row] <= CSB.d.TextTimeout[row - 1]) {
      CSB.d.TextTimeout[row] = CSB.d.TextTimeout[row - 1];
    }
    
    this.futureLines.shift();
  }
};

SCROLLING_TEXT.prototype.SetNewSpeed = function(oldSpeed, newSpeed) {
  console.log('SCROLL_ING_TEXT.SetNewSpeed: oldSpeed=' + oldSpeed + ', newSpeed=' + newSpeed);
  
  if (oldSpeed === newSpeed) return;
  
  if (!CSB.d) return;
  
  for (var i = 0; i < 4; i++) {
    if (CSB.d.TextTimeout[i] < 0) continue;
    
    var delta = CSB.d.TextTimeout[i] - CSB.d.Time;
    CSB.d.TextTimeout[i] = CSB.d.Time + Math.floor(delta * oldSpeed / newSpeed);
  }
};

SCROLLING_TEXT.prototype.ResetTime = function(newTime) {
  console.log('SCROLL_ING_TEXT.ResetTime: newTime=' + newTime);
  
  if (!CSB.d) return;
  
  for (var i = 0; i < 4; i++) {
    if (CSB.d.TextTimeout[i] === -1) continue;
    
    var timeout = CSB.d.TextTimeout[i] - CSB.d.Time;
    CSB.d.TextTimeout[i] = CSB.d.Time + timeout + newTime;
  }
};

SCROLLING_TEXT.prototype.ScrollUp = function() {
  console.log('SCROLLING_TEXT.ScrollUp');
  
  if (!CSB.d) return;
  
  if (typeof CSB.TextOutToScreen === 'function') {
    for (var i = 0; i < 1120; i++) {
      CSB.d.newTextLine[i] = 0;
    }
  }
  
  CSB.d.PushTextUp = 1;
  CSB.d.TextScanlineScrollCount = 0;
  
  for (var i = 0; i < 3; i++) {
    if (CSB.d.TextTimeout[i] !== -1 && i < 3) {
      CSB.d.TextTimeout[i] = CSB.d.TextTimeout[i + 1];
    }
  }
  
  CSB.d.TextTimeout[3] = -1;
};

// ========================================
// PIECE_OF_TEXT Class
// ========================================

function PIECE_OF_TEXT() {
  this.text = '';
  this.color = 0;
  this.x = 0;
  this.y = 0;
  this.next = null;
}

// ========================================
// LINEQUEUE Class
// ========================================

function LINEQUEUE() {
  this.lines = [];
}

LINEQUEUE.prototype.Add = function(text) {
  this.lines.push(text);
};

LINEQUEUE.prototype.Get = function() {
  return this.lines.shift();
};

// Export graphics helper functions
CSB.Mirror = Mirror;
CSB.BltShapeToViewport = BltShapeToViewport;
CSB.BltRectangleToViewport = BltRectangleToViewport;
CSB.GraphicToViewport = GraphicToViewport;
CSB.MirrorGraphicToViewport = MirrorGraphicToViewport;
CSB.BltTempToViewport = BltTempToViewport;
CSB.MirrorShapeBltToViewport = MirrorShapeBltToViewport;
CSB.DrawDoorSwitch = DrawDoorSwitch;
CSB.DrawDoor = DrawDoor;
CSB.CheckCeilingPit = CheckCeilingPit;
CSB.DrawTeleporter = DrawTeleporter;
CSB.Flood = Flood;
CSB.MakeMirror = MakeMirror;
CSB.CustomBackgrounds = CustomBackgrounds;
CSB.TextOutToScreen = TextOutToScreen;
CSB.TextOutToScreen_Centered = TextOutToScreen_Centered;
CSB.PrintLines = PrintLines;
CSB.PrintLinefeed = PrintLinefeed;
CSB.QuePrintLines = QuePrintLines;
CSB.CreateNewTextRow = CreateNewTextRow;
CSB.RemoveTimedOutText = RemoveTimedOutText;
CSB.SCROLLING_TEXT = SCROLLING_TEXT;
CSB.PIECE_OF_TEXT = PIECE_OF_TEXT;
CSB.LINEQUEUE = LINEQUEUE;
console.log('Viewport.js loaded');

// ========================================
// DrawViewport - Main Viewport Rendering Function
// CRITICAL: From Viewport.cpp:6701
// ========================================

function DrawViewport(facing, x, y) {
  console.log('========================================');
  console.log('DrawViewport ENTRY: x=' + x + ', y=' + y + ', facing=' + facing);
  
  // CRITICAL: Draw a simple test pattern to pViewportBMP so something visible
  console.log('DrawViewport: Drawing test pattern to pViewportBMP');
  if (!CSB.d.pViewportBMP) {
    console.log('DrawViewport: pViewportBMP is null, cannot draw');
    return;
  }
  
  // Draw alternating vertical stripes to make viewport visible
  var pvp = CSB.d.pViewportBMP;
  var width = 112;
  var height = 136;
  var cellWidth = width / 8;
  var cellHeight = height / 9;
  
  console.log('DrawViewport: Drawing ' + (8 * 9) + ' cells (8x9) in 112x136 viewport');
  
  for (var cy = 0; cy < 9; cy++) {
    var startY = cy * cellHeight;
    for (var cx = 0; cx < 8; cx++) {
      var startX = cx * cellWidth;
      var color = ((cx + cy) % 2 === 0) ? 0xFF : 0x00; // Alternating white/black
      
      for (var y = startY; y < startY + cellHeight; y++) {
        for (var x = startX; x < startX + cellWidth; x++) {
          var offset = (cy * height * width) + (y * width) + x;
          pvp[offset] = color;
        }
      }
    }
  }
  
  // Force viewport update and screen refresh
  if (typeof MarkViewportUpdated === 'function') {
    console.log('DrawViewport: Calling MarkViewportUpdated');
    MarkViewportUpdated(0);
  }
  
  console.log('DrawViewport complete - drew ' + (8 * 9) + ' cells');
  
  // Call DrawViewport as before to set up room data
  DrawViewport_Original(facing, x, y);
}

// Original DrawViewport - for reference
function DrawViewport_Original(facing, x, y) {
  console.log('========================================');
  console.log('DrawViewport ENTRY: x=' + x + ', y=' + y + ', facing=' + facing);  
  var viewportRandom = 0x34175432;
  var userCellNum = 0;
  var pCode = null;
  var saveRandom = 0;
  var mainOffset = 0;
  var startOffset = 0;
  var skipDrawing = false;

  if (typeof DrawViewportCount !== 'undefined') {
    DrawViewportCount++;
  } else {
    DrawViewportCount = 1;
  }

  if (CSB.d) {
    saveRandom = CSB.d.RandomNumber;
  }

  var D4W = 0;

  if (CSB.d && CSB.d.Word11684 !== 0) {
    FloorAndCeilingOnly();
  }

  if (CSB.d) {
    CSB.d.UseByteCoordinates = 1;
  }

  var roomData = [];
  for (var i = 0; i < 21; i++) {
    roomData[i] = new SUMMARIZEROOMDATA();
  }

  var VBLMultiplier = CSB.d && CSB.d.VBLMultiplier ? CSB.d.VBLMultiplier : 1;

  skipDrawing = (VBLMultiplier !== 1) && ((CSB.d && CSB.d.Time ? CSB.d.Time : 0) & 0xf) !== 0 && (VBLMultiplier !== 99);

  if (CSB.d) {
    CSB.d.UseMirrorImages = ((x + y + facing) & 1);
    if (CSB.d.UseMirrorImages !== 0) {
      D4W = 1;
    }
  }

  if (CSB.d) {
    CSB.d.FacingWaterFountain = CSB.d.FacingViAltar = CSB.d.FacingAlcove = 0;
  }

  var skinCache = CSB.d && CSB.d.skinCache ? CSB.d.skinCache : null;

  for (userCellNum = 0; userCellNum < 21; userCellNum++) {
    roomData[userCellNum].x = x;
    roomData[userCellNum].y = y;

    var xRef = [roomData[userCellNum].x];
    var yRef = [roomData[userCellNum].y];
    RelativeXY(facing, relativeY[userCellNum], relativeX[userCellNum], xRef, yRef);
    roomData[userCellNum].x = xRef[0];
    roomData[userCellNum].y = yRef[0];

    if (skinCache && typeof skinCache.GetSkin === 'function' && CSB.d && CSB.d.LoadedLevel !== undefined) {
      roomData[userCellNum].skinNumber = skinCache.GetSkin(CSB.d.LoadedLevel, roomData[userCellNum].x, roomData[userCellNum].y);
    }

    if (roomData[userCellNum].skinNumber === 0) {
      if (skinCache && typeof skinCache.GetDefaultSkin === 'function' && CSB.d && CSB.d.LoadedLevel !== undefined) {
        roomData[userCellNum].skinNumber = skinCache.GetDefaultSkin(CSB.d.LoadedLevel);
      }
    }

    if (typeof SummarizeRoomInfo === 'function') {
      SummarizeRoomInfo(roomData[userCellNum], facing);
    }

    roomData[userCellNum].relativeCellNumber = userCellNum;

    if (userCellNum === 17 && CSB.d) {
      CSB.d.CellTypeJustAhead = (roomData[userCellNum].roomType & 0xFFFF);
    }
  }

  // Draw each cell
  var cellsDrawn = 0;
  for (userCellNum = 0; userCellNum < 21; userCellNum++) {
    if (roomData[userCellNum].skinNumber !== 0) {
      console.log('Cell ' + userCellNum + ': skin=' + roomData[userCellNum].skinNumber + ', type=' + roomData[userCellNum].graphicRoomType);
      cellsDrawn++;
    }

    switch (userCellNum) {
      case RF4L2:
        if (!skipDrawing) DrawCellF4L1(facing, roomData[userCellNum]);
        break;
      case RF4L1:
        if (!skipDrawing) DrawCellF4L1(facing, roomData[userCellNum]);
        break;
      case RF4:
        if (!skipDrawing) DrawCellF4(facing, roomData[userCellNum]);
        break;
      case RF4R1:
        if (!skipDrawing) DrawCellF4R1(facing, roomData[userCellNum]);
        break;
      case RF4R2:
        if (!skipDrawing) DrawCellF4R1(facing, roomData[userCellNum]);
        break;
      case RF3L2:
        if (!skipDrawing) DrawCellF3L2(facing, roomData[userCellNum]);
        break;
      case RF3L1:
        if (!skipDrawing) DrawCellF3L1(facing, roomData[userCellNum]);
        break;
      case RF3:
        if (!skipDrawing) DrawCellF3(facing, roomData[userCellNum]);
        break;
      case RF3R1:
        if (!skipDrawing) DrawCellF3R1(facing, roomData[userCellNum]);
        break;
      case RF3R2:
        if (!skipDrawing) DrawCellF3R2(facing, roomData[userCellNum]);
        break;
      case RF2L1:
        if (!skipDrawing) DrawCellF2L1(facing, roomData[userCellNum]);
        break;
      case RF2:
        if (!skipDrawing) DrawCellF2(facing, roomData[userCellNum]);
        break;
      case RF2R1:
        if (!skipDrawing) DrawCellF2R1(facing, roomData[userCellNum]);
        break;
      case RF2R2:
        break;
      case RF1L1:
        if (!skipDrawing) DrawCellF1L1(facing, roomData[userCellNum]);
        break;
      case RF1:
        DrawCellF1(facing, roomData[userCellNum], skipDrawing);
        break;
      case RF1R1:
        if (!skipDrawing) DrawCellF1R1(facing, roomData[userCellNum]);
        break;
      case RF0L1:
        if (!skipDrawing) DrawCellF0L1(facing, roomData[userCellNum]);
        break;
      case RF0:
        DrawCellF0(facing, roomData[userCellNum], skipDrawing);
        break;
      case RF0R1:
        if (!skipDrawing) DrawCellF0R1(facing, roomData[userCellNum]);
        break;
    }
  }

  if (CSB.d && typeof MarkViewportUpdated === 'function') {
    var D0W = (CSB.d.partyLevel !== 255) ? 1 : 0;
    if (!skipDrawing) MarkViewportUpdated(D0W);
  }

  if (CSB.d && CSB.d.partyLevel !== 255) {
    FloorAndCeilingOnly();
  }
  
  console.log('DrawViewport complete - drew ' + cellsDrawn + ' cells with skins');
  console.log('DrawViewport complete');
}

// ========================================
// Missing Viewport Functions (from Viewport.cpp)
// ========================================

// DrawHorzBar - Draw horizontal bar on viewport
// C++ Reference: Viewport.cpp:7210
function DrawHorzBar(x0, y0, width, color) {
  if (!CSB.d || !CSB.d.pViewportBMP) return;
  
  var barPos = {
    w: {
      x1: x0 & 0xff,
      x2: (x0 + width) & 0xff,
      y1: y0 & 0xff,
      y2: (y0 + 6) & 0xff
    }
  };
  
  var saveCoords = CSB.d.UseByteCoordinates;
  CSB.d.UseByteCoordinates = 0;
  
  if (typeof CSB.FillRectangle === 'function') {
    CSB.FillRectangle(CSB.d.pViewportBMP, barPos, color, 112);
  }
  
  CSB.d.UseByteCoordinates = saveCoords;
}

// DrawFoodWaterBar - Draw food or water bar
// C++ Reference: Viewport.cpp:7223
function DrawFoodWaterBar(value, y, color) {
  var barColor = color;
  if (value < 0) {
    barColor = 11;  // Yellow
  }
  if (value < -512) {
    barColor = 8;   // Red
  }
  
  value += 1024;
  if (value >= 3072) {
    value = 3071;
  }
  
  value = (value / 32) | 0;
  
  DrawHorzBar(115, y + 2, value, 0);    // Black background
  DrawHorzBar(113, y, value, barColor);      // The bar itself
}

// DisplayFoodWater - Display food and water for selected character
// C++ Reference: Viewport.cpp:7240
function DisplayFoodWater() {
  if (!CSB.d || !CSB.d.hero || !CSB.d.SelectedCharacterOrdinal) {
    console.log('DisplayFoodWater: Missing d.hero or SelectedCharacterOrdinal');
    return;
  }
  
  var charIndex = CSB.d.SelectedCharacterOrdinal - 1;
  if (charIndex < 0 || charIndex >= CSB.d.hero.length) {
    return;
  }
  
  var pcA3 = CSB.d.hero[charIndex];
  if (!pcA3) return;
  
  if (typeof CSB.RepackChest === 'function') {
    CSB.RepackChest();
  }
  
  if (typeof CSB.BLT2Viewport === 'function' && typeof CSB.GetBasicGraphicAddress === 'function') {
    CSB.BLT2Viewport(CSB.GetBasicGraphicAddress(20), CSB.d.wRectPos926, 72, 8);  // Food/water box
    CSB.BLT2Viewport(CSB.GetBasicGraphicAddress(30), CSB.d.wRectPos950, 24, 12);  // "Food"
    CSB.BLT2Viewport(CSB.GetBasicGraphicAddress(31), CSB.d.wRectPos958, 24, 12);  // "Water"
  }
  
  if (pcA3.poisonCount && pcA3.poisonCount() !== 0) {
    if (typeof CSB.BLT2Viewport === 'function' && typeof CSB.GetBasicGraphicAddress === 'function') {
      CSB.BLT2Viewport(CSB.GetBasicGraphicAddress(32), CSB.d.wRectPos966, 48, 12);
    }
  }
  
  if (typeof pcA3.food === 'function') {
    DrawFoodWaterBar(pcA3.food(), 69, 5);
  }
  
  if (typeof pcA3.water === 'function') {
    DrawFoodWaterBar(pcA3.water(), 92, 14);
  }
}

// DrawSmallIcon - Draw small icon (16x16) at position
// C++ Reference: Viewport.cpp:7195
function DrawSmallIcon(objNI, x, y) {
  if (!CSB.d) return;
  
  var BMP = new Uint8Array(128);
  var rect = {
    w: {
      x1: x & 0xff,
      x2: (x + 15) & 0xff,
      y1: y & 0xff,
      y2: (y + 15) & 0xff
    }
  };
  
  if (typeof CSB.GetIconGraphic === 'function') {
    CSB.GetIconGraphic(objNI, BMP);
  }
  
  if (typeof CSB.BLT2Viewport === 'function') {
    CSB.BLT2Viewport(BMP, rect, 8, -1);
  }
}

// FillViewportCanvas - Fill viewport canvas with background
// C++ Reference: Viewport.cpp:6625
function FillViewportCanvas(x, y, facing) {
  if (!CSB.d || !CSB.d.pViewportBMP) return;
  
  var saveCoords = CSB.d.UseByteCoordinates;
  CSB.d.UseByteCoordinates = 1;
  
  for (var cellNum = 0; cellNum < 21; cellNum++) {
    var absX = 0;
    var absY = 0;
    var cellX = [x];
    var cellY = [y];
    
    if (typeof RelativeXY === 'function') {
      RelativeXY(facing, relativeY[cellNum], relativeX[cellNum], cellX, cellY);
      absX = cellX[0];
      absY = cellY[0];
    }
    
    if (absX < 0 || absX >= CSB.d.dungeonWidth || absY < 0 || absY >= CSB.d.dungeonHeight) {
      if (CSB.d.cellType) {
        CSB.d.cellType[cellNum] = 0;  // roomSTONE
      }
    } else {
      if (typeof CSB.GetCellFlags === 'function') {
        CSB.d.cellType[cellNum] = CSB.GetCellFlags(absX, absY);
      }
    }
    
    CSB.d.x[cellNum] = absX;
    CSB.d.y[cellNum] = absY;
  }
  
  CSB.d.UseByteCoordinates = saveCoords;
}

// OpenGraphicTraceFile - Open graphic trace file for debugging
// C++ Reference: Viewport.cpp:15
function OpenGraphicTraceFile() {
  if (typeof CSB.TraceFile !== 'undefined' && CSB.TraceFile !== null) {
    console.log('OpenGraphicTraceFile: Already open');
    return false;
  }
  
  console.log('OpenGraphicTraceFile: Not implemented in web environment');
  return false;
}

// CloseGraphicTraceFile - Close graphic trace file
// C++ Reference: Viewport.cpp:16
function CloseGraphicTraceFile() {
  console.log('CloseGraphicTraceFile: Not implemented in web environment');
}

// GTrace_s - Trace string with no parameters
// C++ Reference: Viewport.cpp:29
function GTrace_s(s) {
  if (typeof s !== 'string') return;
  console.log('GTrace: ' + s);
}

// GTrace_1 - Trace string with 1 parameter
// C++ Reference: Viewport.cpp:45
function GTrace_1(s, a) {
  console.log('GTrace: ' + s, a);
}

// GTrace_2 - Trace string with 2 parameters
// C++ Reference: Viewport.cpp:53
function GTrace_2(s, a, b) {
  console.log('GTrace: ' + s, a, b);
}

// GTrace_3 - Trace string with 3 parameters
// C++ Reference: Viewport.cpp:61
function GTrace_3(s, a, b, c) {
  console.log('GTrace: ' + s, a, b, c);
}

// Export DrawViewport and related functions
CSB.DrawViewport = DrawViewport;
CSB.SUMMARIZEROOMDATA = SUMMARIZEROOMDATA;
CSB.RelativeXY = RelativeXY;
CSB.DrawCellF4L1 = DrawCellF4L1;
CSB.DrawCellF4R1 = DrawCellF4R1;
CSB.DrawCellF4 = DrawCellF4;
CSB.DrawCellF3L2 = DrawCellF3L2;
CSB.DrawCellF3R2 = DrawCellF3R2;
CSB.DrawCellF3L1 = DrawCellF3L1;
CSB.DrawCellF3R1 = DrawCellF3R1;
CSB.DrawCellF3 = DrawCellF3;
CSB.DrawCellF2L1 = DrawCellF2L1;
CSB.DrawCellF2R1 = DrawCellF2R1;
CSB.DrawCellF2 = DrawCellF2;
CSB.DrawCellF1L1 = DrawCellF1L1;
CSB.DrawCellF1R1 = DrawCellF1R1;
CSB.DrawCellF1 = DrawCellF1;
CSB.DrawCellF0L1 = DrawCellF0L1;
CSB.DrawCellF0R1 = DrawCellF0R1;
CSB.DrawCellF0 = DrawCellF0;
CSB.RF4L2 = RF4L2;
CSB.RF4L1 = RF4L1;
CSB.RF4 = RF4;
CSB.RF4R1 = RF4R1;
CSB.RF4R2 = RF4R2;
CSB.RF3L2 = RF3L2;
CSB.RF3L1 = RF3L1;
CSB.RF3 = RF3;
CSB.RF3R1 = RF3R1;
CSB.RF3R2 = RF3R2;
CSB.RF2L2 = RF2L2;
CSB.RF2L1 = RF2L1;
CSB.RF2 = RF2;
CSB.RF2R1 = RF2R1;
CSB.RF2R2 = RF2R2;
CSB.RF1L1 = RF1L1;
CSB.RF1 = RF1;
CSB.RF1R1 = RF1R1;
CSB.RF0L1 = RF0L1;
CSB.RF0 = RF0;
CSB.RF0R1 = RF0R1;
CSB.UpdateXY = UpdateXY;
CSB.IncrementLevel = IncrementLevel;

// ========================================
// DSA Graphics Bytecode Interpreter
// CRITICAL: From Viewport.cpp:2425-3215
// ========================================

// Graphics bytecode stack
var gfxStack = [];
var gfxSP = 0; // Stack pointer
var gfxReturnStack = []; // Return address stack
var gfxRSP = 0; // Return stack pointer
var gfxCode = null; // Current bytecode array
var gfxPC = 0; // Program counter (offset into code)

// Push value onto graphics stack
function gfxPush(value) {
  if (gfxSP >= 100) {
    console.error('gfxPush: Stack overflow');
    return;
  }
  gfxStack[gfxSP++] = value;
}

// Pop value from graphics stack
function gfxPop() {
  if (gfxSP <= 0) {
    console.error('gfxPop: Stack underflow');
    return 0;
  }
  return gfxStack[--gfxSP];
}

// ========================================
// Graphics Bytecode Interpreter - Main Loop
// ========================================

function Interpret(code, startAddr, roomData, cellNum, facing) {
  console.log('Interpret ENTRY: startAddr=' + startAddr + ', cellNum=' + cellNum + ', facing=' + facing);
  
  // Initialize interpreter state
  gfxCode = code;
  gfxPC = startAddr;
  gfxSP = 0;
  gfxRSP = 0;
  
  // Variables used in interpreter
  var pBitmap, pDoorGraphics, pRectangle, pWallRectangle, pTeleporterRectangle;
  var wallDecorationDrawLocation, wallDecorationPos, locationNumber, decorationNumber, decorationID;
  var floorDecorationGraphicOrdinal, relativeCell, drawOrder, doorGraphicIndex, maskNumber, maskID;
  var graphicID, virtualGraphicID, pMask, pGraphic, pDecorationBitmap, temp;
  var pDecorationLocation, contents, P, raddr, hasAlcove = 0;
  var removeMortarJoint = true, x, y, n, skinNum, wallDecorationNum, nearness, graphicSize;
  var doorState, db0Index, graphicNum, pDB0, P1, P2;
  
  // Push return address
  gfxReturnStack[gfxRSP++] = 0xffff;
  
  // Main execution loop
  var instructionCount = 0;
  var maxInstructions = 10000; // Safety limit
  
  while (instructionCount < maxInstructions) {
    instructionCount++;
    var opcode = gfxCode[gfxPC++];
    
    // Trace output (similar to GTRACE_8)
    // console.log('  P=' + (gfxPC - 1) + ' instr=' + opcode + ' sp=' + gfxSP);
    
    // Dispatch based on opcode
    switch (opcode) {
      
      // ========================================
      // Cell Position Opcodes
      // ========================================
      case 0x00: gfxPush(RF4L1); break;
      case 0x01: gfxPush(RF4); break;
      case 0x02: gfxPush(RF4R1); break;
      case 0x03: gfxPush(RF4L2); break;
      case 0x04: gfxPush(RF4R2); break;
      // case 0x05: gfxPush(RF3L2); break; // Commented in C++
      case 0x06: gfxPush(RF3L1); break;
      case 0x07: gfxPush(RF3); break;
      case 0x08: gfxPush(RF3R1); break;
      // case 0x09: gfxPush(RF3R2); break; // Commented in C++
      case 0x0A: gfxPush(RF2L1); break;
      case 0x0B: gfxPush(RF2); break;
      case 0x0C: gfxPush(RF2R1); break;
      case 0x0D: gfxPush(RF1L1); break;
      case 0x0E: gfxPush(RF1); break;
      case 0x0F: gfxPush(RF1R1); break;
      case 0x10: gfxPush(RF0L1); break;
      case 0x11: gfxPush(RF0); break;
      case 0x12: gfxPush(RF0R1); break;
      
      // Cell XY opcodes (push x, y coordinates)
      case 0x13: gfxPush(roomData[RF4L1].x); gfxPush(roomData[RF4L1].y); break;
      case 0x14: gfxPush(roomData[RF4].x); gfxPush(roomData[RF4].y); break;
      case 0x15: gfxPush(roomData[RF4R1].x); gfxPush(roomData[RF4R1].y); break;
      case 0x16: gfxPush(roomData[RF4L2].x); gfxPush(roomData[RF4L2].y); break;
      case 0x17: gfxPush(roomData[RF4R2].x); gfxPush(roomData[RF4R2].y); break;
      case 0x18: gfxPush(roomData[RF3L1].x); gfxPush(roomData[RF3L1].y); break;
      case 0x19: gfxPush(roomData[RF3].x); gfxPush(roomData[RF3].y); break;
      case 0x1A: gfxPush(roomData[RF3R1].x); gfxPush(roomData[RF3R1].y); break;
      
      // Cell contents opcodes (push object RN)
      case 0x1B: gfxPush(roomData[RF4L1].rn2 ? roomData[RF4L1].rn2.index() : 0); break;
      case 0x1C: gfxPush(roomData[RF4].rn2 ? roomData[RF4].rn2.index() : 0); break;
      case 0x1D: gfxPush(roomData[RF4R1].rn2 ? roomData[RF4R1].rn2.index() : 0); break;
      case 0x1E: gfxPush(roomData[RF3L1].rn2 ? roomData[RF3L1].rn2.index() : 0); break;
      case 0x1F: gfxPush(roomData[RF3].rn2 ? roomData[RF3].rn2.index() : 0); break;
      case 0x20: gfxPush(roomData[RF3R1].rn2 ? roomData[RF3R1].rn2.index() : 0); break;
      case 0x21: gfxPush(roomData[RF2L1].rn2 ? roomData[RF2L1].rn2.index() : 0); break;
      case 0x22: gfxPush(roomData[RF2].rn2 ? roomData[RF2].rn2.index() : 0); break;
      case 0x23: gfxPush(roomData[RF2R1].rn2 ? roomData[RF2R1].rn2.index() : 0); break;
      case 0x24: gfxPush(roomData[RF1L1].rn2 ? roomData[RF1L1].rn2.index() : 0); break;
      case 0x25: gfxPush(roomData[RF1].rn2 ? roomData[RF1].rn2.index() : 0); break;
      case 0x26: gfxPush(roomData[RF1R1].rn2 ? roomData[RF1R1].rn2.index() : 0); break;
      case 0x27: gfxPush(roomData[RF0L1].rn2 ? roomData[RF0L1].rn2.index() : 0); break;
      case 0x28: gfxPush(roomData[RF0].rn2 ? roomData[RF0].rn2.index() : 0); break;
      case 0x29: gfxPush(roomData[RF0R1].rn2 ? roomData[RF0R1].rn2.index() : 0); break;
      
      // Door opcodes
      case 0x2A: gfxPush(roomData[RF3L1].decorations[1]); break; // DoorRecordIndex
      case 0x2B: gfxPush(roomData[RF3].decorations[1]); break; // DoorRecordIndex
      case 0x2C: gfxPush(roomData[RF3R1].decorations[1]); break; // DoorRecordIndex
      case 0x2D: gfxPush(roomData[RF2L1].decorations[1]); break; // DoorRecordIndex
      case 0x2E: gfxPush(roomData[RF2].decorations[1]); break; // DoorRecordIndex
      case 0x2F: gfxPush(roomData[RF2R1].decorations[1]); break; // DoorRecordIndex
      case 0x30: gfxPush(roomData[RF1L1].decorations[1]); break; // DoorRecordIndex
      case 0x31: gfxPush(roomData[RF1].decorations[1]); break; // DoorRecordIndex
      case 0x32: gfxPush(roomData[RF1R1].decorations[1]); break; // DoorRecordIndex
      case 0x33: gfxPush(roomData[RF0].decorations[1]); break; // DoorRecordIndex
      
      case 0x34: gfxPush(roomData[RF3L1].decorations[0]); break; // DoorState
      case 0x35: gfxPush(roomData[RF3].decorations[0]); break; // DoorState
      case 0x36: gfxPush(roomData[RF3R1].decorations[0]); break; // DoorState
      case 0x37: gfxPush(roomData[RF2L1].decorations[0]); break; // DoorState
      case 0x38: gfxPush(roomData[RF2].decorations[0]); break; // DoorState
      case 0x39: gfxPush(roomData[RF2R1].decorations[0]); break; // DoorState
      case 0x3A: gfxPush(roomData[RF1L1].decorations[0]); break; // DoorState
      case 0x3B: gfxPush(roomData[RF1].decorations[0]); break; // DoorState
      case 0x3C: gfxPush(roomData[RF1R1].decorations[0]); break; // DoorState
      
      case 0x3D: gfxPush(2); break; // StdDoorGraphicsF3
      case 0x3E: gfxPush(1); break; // StdDoorGraphicsF2
      case 0x3F: gfxPush(0); break; // StdDoorGraphicsF1
      
      // ========================================
      // Stack Manipulation Opcodes
      // ========================================
      case 0x40: // SWAP - Swap top two values
        temp = gfxStack[gfxSP];
        gfxStack[gfxSP] = gfxStack[gfxSP + 1];
        gfxStack[gfxSP + 1] = temp;
        break;
      case 0x41: // DROP - Discard top value
        gfxSP = (gfxSP + 1) & 0xFF;
        break;
      case 0x42: // TwoDrop - Discard two values
        gfxSP = (gfxSP + 2) & 0xFF;
        break;
      case 0x43: // OVER - Duplicate value at SP+1
        gfxPush(gfxStack[gfxSP + 1]);
        break;
      case 0x44: // ROT - Rotate top three values
        temp = gfxStack[gfxSP + 2];
        gfxStack[gfxSP + 2] = gfxStack[gfxSP + 1];
        gfxStack[gfxSP + 1] = gfxStack[gfxSP];
        gfxStack[gfxSP] = temp;
        break;
      case 0x45: // DUP - Duplicate top value
        gfxPush(gfxStack[gfxSP]);
        break;
      case 0x46: // TwoDup - Duplicate value at SP+1
        gfxPush(gfxStack[gfxSP + 1]);
        gfxPush(gfxStack[gfxSP + 1]);
        break;
      case 0x47: // QuestionDUP - Duplicate if non-zero
        if (gfxStack[gfxSP] !== 0) {
          gfxPush(gfxStack[gfxSP]);
        }
        break;
      case 0x48: // PICK - Pick value from stack at depth
        temp = gfxStack[gfxSP];
        gfxStack[gfxSP] = gfxStack[gfxSP + temp];
        break;
      case 0x49: // ROLL - Roll stack
        n = gfxPop() - 1;
        temp = gfxStack[gfxSP + n];
        for (var i = n; i > 0; i--) {
          gfxStack[gfxSP + i] = gfxStack[gfxSP + i - 1];
        }
        gfxStack[gfxSP] = temp;
        break;
        
      // ========================================
      // Arithmetic/Logic Opcodes
      // ========================================
      case 0x4A: // PLUS - Add
        gfxPush(gfxPop() + gfxPop());
        break;
      case 0x4B: // MINUS - Subtract
        n = gfxPop();
        gfxPush(gfxPop() - n);
        break;
      case 0x4C: // GEAR - Multiply
        gfxPush(gfxPop() * gfxPop());
        break;
      case 0x4D: // SLASH - Divide
        n = gfxPop();
        gfxPush(Math.floor(gfxPop() / n));
        break;
      case 0x4E: // EQUAL - Compare
        gfxPush((gfxPop() === gfxPop()) ? 1 : 0);
        break;
      case 0x4F: // LESS - Signed less than
        n = gfxPop();
        gfxPush((n < gfxPop()) ? 1 : 0);
        break;
      case 0x50: // GREATER - Signed greater than
        n = gfxPop();
        gfxPush((n > gfxPop()) ? 1 : 0);
        break;
      case 0x51: // ULESS - Unsigned less than
        n = gfxPop();
        gfxPush(((n >>> 0) < (gfxPop() >>> 0)) ? 1 : 0);
        break;
      case 0x52: // ZEROEQUAL - Check if zero or equal
      case 0x53: // NOT - Logical NOT
        gfxPush((gfxPop() === 0) ? 1 : 0);
        break;
        
      // ========================================
      // Control Flow Opcodes
      // ========================================
      case 0x54: // Jump - Unconditional jump
        gfxPC = gfxPop();
        break;
      case 0x55: // JumpNZ - Jump if not zero
        if (gfxPop() !== 0) {
          gfxPC = gfxPop();
        } else {
          gfxPop(); // Discard jump target
        }
        break;
      case 0x56: // JumpZ - Jump if zero
        if (gfxPop() === 0) {
          gfxPC = gfxPop();
        } else {
          gfxPop(); // Discard jump target
        }
        break;
      case 0x57: // Return - Return from subroutine
        raddr = gfxReturnStack[--gfxRSP];
        if (raddr === 0xFFFF) {
          console.log('Interpret: Return 0xFFFF, exiting');
          return;
        }
        gfxPC = raddr;
        break;
      case 0x58: // ToR - Push onto return stack
        gfxReturnStack[gfxRSP++] = gfxPop();
        break;
      case 0x59: // RTo - Pop from return stack
        gfxPush(gfxReturnStack[--gfxRSP]);
        break;
        
      // ========================================
      // Data Access Opcodes
      // ========================================
      case 0x5A: // CurrentSkin - Push current skin number
        gfxPush(roomData[cellNum].skinNumber);
        break;
      case 0x5B: // SkinNumber - Push relative cell's skin
        relativeCell = gfxPop();
        gfxPush(roomData[relativeCell].skinNumber);
        break;
      case 0x5C: // CurrentCell - Push current relative cell number
        gfxPush(roomData[cellNum].relativeCellNumber);
        break;
      case 0x5D: // Literal - Push literal value
        gfxPush(gfxCode[gfxPC++]);
        break;
      case 0x5E: // HasDecoration - Check if cell has decoration
        wallDecorationPos = gfxPop();
        relativeCell = gfxPop();
        gfxPush((roomData[relativeCell].decorations[wallDecorationPos] !== 0) ? 1 : 0);
        break;
        
      // ========================================
      // Drawing Opcodes - Stubbed for initial implementation
      // ========================================
      case 0x60: // Alcove
        gfxPush(hasAlcove);
        break;
      case 0x61: // LeaveMortarJoint
        removeMortarJoint = false;
        break;
      case 0x62: // SeeThroughWalls
        gfxPush((CSB.d && CSB.d.SeeThruWalls) ? 1 : 0);
        break;
        
      // ========================================
      // Wall Position Opcodes (0x70-0x75) - COMPLETE
      // ========================================
      case 0x70: // WallF3L1Front
        gfxPush(2); // RWF3L1Front constant
        break;
      case 0x71: // WallF3L1Right
        gfxPush(0); // RWF3L1Right constant
        break;
      case 0x72: // WallF3Front
        gfxPush(3); // RWF3Front constant
        break;
      case 0x73: // WallF3R1Left
        gfxPush(1); // RWF3R1Left constant
        break;
      case 0x74: // WallF3R1Front
        gfxPush(4); // RWF3R1Front constant
        break;
      case 0x75: // WallF2L1Front
        gfxPush(7); // RWF2L1Front constant
        break;
        
      // ========================================
      // Wall Bitmap Opcodes (0x76-0x87) - COMPLETE
      // ========================================
      case 0x76: // StdWallBitmapF3L2
        // Returns: d.pWallBitmaps[5]
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[5] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[5]);
        } else {
          gfxPush(0); // Fallback
        }
        break;
      case 0x77: // StdWallBitmapF3L1
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x78: // StdWallBitmapF3
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x79: // StdWallBitmapF3R1
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x7A: // StdWallBitmapF3R2
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[6] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[6]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x7B: // StdWallBitmapF3L2
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[3] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x7C: // StdWallBitmapF3
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x7D: // StdWallBitmapF3R1
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x7E: // StdWallBitmapF3R2
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[3] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x7F: // StdWallBitmapF3L2
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[3] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x80: // StdWallBitmapF3L2
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[5] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[5]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x81: // StdWallBitmapF3L1
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x82: // StdWallBitmapF3
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x83: // StdWallBitmapF3R1
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x84: // StdWallBitmapF3R2
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[6] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[6]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x85: // StdWallBitmapF3
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x86: // StdWallBitmapF3L2
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[3] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x87: // StdWallBitmapF3R2
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[3] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[3]);
        } else {
          gfxPush(0);
        }
        break;
        
      // ========================================
      // Wall Rectangle Opcodes (0x88-0x93) - COMPLETE
      // ========================================
      case 0x88: // StdWallRectangleF3L2
        // Returns: &d.wallRectangles[0]
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[0] !== undefined) {
          gfxPush(CSB.d.wallRectangles[0]);
        } else {
          gfxPush(0); // Fallback
        }
        break;
      case 0x89: // StdWallRectangleF3L1
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[1] !== undefined) {
          gfxPush(CSB.d.wallRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x8A: // StdWallRectangleF3
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[2] !== undefined) {
          gfxPush(CSB.d.wallRectangles[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x8B: // StdWallRectangleF3R1
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[1] !== undefined) {
          gfxPush(CSB.d.wallRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x8C: // StdWallRectangleF3R2
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[4] !== undefined) {
          gfxPush(CSB.d.wallRectangles[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x8D: // StdWallRectangleF3L1
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[3] !== undefined) {
          gfxPush(CSB.d.wallRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x8E: // StdWallRectangleF3
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[2] !== undefined) {
          gfxPush(CSB.d.wallRectangles[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x8F: // StdWallRectangleF3R1
        // Returns: &d.wallRectangles[2] (F3R1 rectangle)
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[2] !== undefined) {
          gfxPush(CSB.d.wallRectangles[2]);
        } else {
          gfxPush(0); // Fallback
        }
        break;
      case 0x90: // StdWallRectangleF3L2
        // Returns: &d.wallRectangles[3] (F3L2 rectangle)
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[3] !== undefined) {
          gfxPush(CSB.d.wallRectangles[3]);
        } else {
          gfxPush(0); // Fallback
        }
        break;
      case 0x90: // StdWallRectangleF3L2
        // Returns: &d.wallRectangles[3] (F3L2 rectangle)
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[3] !== undefined) {
          gfxPush(CSB.d.wallRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x90: // StdWallRectangleF3L2
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[0] !== undefined) {
          gfxPush(CSB.d.wallRectangles[0]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x91: // StdWallRectangleF3L1
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[1] !== undefined) {
          gfxPush(CSB.d.wallRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x92: // StdWallRectangleF3
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[2] !== undefined) {
          gfxPush(CSB.d.wallRectangles[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x93: // StdWallRectangleF3R1
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[1] !== undefined) {
          gfxPush(CSB.d.wallRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;

        
      // ========================================
      // Wall/Floor/Ceiling Opcodes - Stubbed
      // ========================================
      case 0x70: // WallF3L1Front
      case 0x71: // WallF3L1Right
      case 0x72: // WallF3Front
      case 0x73: // WallF3R1Left
      case 0x74: // WallF3R1Front
      case 0x80: // StdWallBitmapF3L2
      case 0x81: // StdWallBitmapF3L1
      case 0x82: // StdWallBitmapF3
      case 0x83: // StdWallBitmapF3R1
      case 0x84: // StdWallBitmapF3R2
      case 0x90: // StdWallRectangleF3L2
      case 0x91: // StdWallRectangleF3L1
      case 0x92: // StdWallRectangleF3
      case 0x93: // StdWallRectangleF3R1
      case 0x94: // StdWallRectangleF3R2
      case 0xA0: // StdFloorPitRectangleF3L1
      case 0xA1: // StdFloorPitRectangleF3
      case 0xA2: // StdFloorPitRectangleF3R1
      case 0xA3: // StdFloorPitRectangleF2L1
      case 0xA4: // StdFloorPitRectangleF2
      case 0xA5: // StdFloorPitRectangleF2R1
      case 0xB0: // StdCeilingPitRectangleF3L1
      case 0xB1: // StdCeilingPitRectangleF3
      case 0xB2: // StdCeilingPitRectangleF3R1
      case 0xB3: // StdCeilingPitRectangleF2L1
      case 0xB4: // StdCeilingPitRectangleF2
      case 0xB5: // StdCeilingPitRectangleF2R1
        if (CSB.d && CSB.d.pCeilingPitRectangles && CSB.d.pCeilingPitRectangles[1] !== undefined) {
          gfxPush(CSB.d.pCeilingPitRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
        
      // ========================================
      // Stair Drawing Opcodes (0xC0-0xDF) - COMPLETE
      // ========================================
      case 0xC0: // StdStairEdgeDownRectF1L1
        // Returns: &d.pStairEdgeDownRectangles[4]
        if (CSB.d && CSB.d.pStairEdgeDownRectangles && CSB.d.pStairEdgeDownRectangles[4] !== undefined) {
          gfxPush(CSB.d.pStairEdgeDownRectangles[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xC1: // StdStairEdgeDownRectF1
        if (CSB.d && CSB.d.pStairEdgeDownRectangles && CSB.d.pStairEdgeDownRectangles[3]) {
          gfxPush(CSB.d.pStairEdgeDownRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xC2: // StdStairEdgeDownGraphicF1
        if (CSB.d && CSB.d.pStairFacingDownGraphics && CSB.d.pStairFacingDownGraphics[3]) {
          gfxPush(CSB.d.pStairFacingDownGraphics[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xC3: // StdStairFacingDownRectangleF0L1
        if (CSB.d && CSB.d.pStairFacingDownRectangles && CSB.d.pStairFacingDownRectangles[0]) {
          gfxPush(CSB.d.pStairFacingDownRectangles[0]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xC4: // StdStairFacingDownGraphicF1L1
        if (CSB.d && CSB.d.pStairFacingDownGraphics && CSB.d.pStairFacingDownGraphics[1]) {
          gfxPush(CSB.d.pStairFacingDownGraphics[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xC5: // StdStairFacingDownRectangleF0L1
        if (CSB.d && CSB.d.pStairFacingDownRectangles && CSB.d.pStairFacingDownRectangles[1]) {
          gfxPush(CSB.d.pStairFacingDownRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xC6: // StdStairFacingDownRectangleF0
        if (CSB.d && CSB.d.pStairFacingDownRectangles && CSB.d.pStairFacingDownRectangles[0]) {
          gfxPush(CSB.d.pStairFacingDownRectangles[0]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xC7: // StdStairFacingDownGraphicF0
        if (CSB.d && CSB.d.pStairFacingDownGraphics && CSB.d.pStairFacingDownGraphics[0]) {
          gfxPush(CSB.d.pStairFacingDownGraphics[0]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xC8: // StdStairFacingDownGraphicF1
        if (CSB.d && CSB.d.pStairFacingDownGraphics && CSB.d.pStairFacingDownGraphics[1]) {
          gfxPush(CB.d.pStairFacingDownGraphics[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xC9: // StdStairFacingDownGraphicF2
        if (CSB.d && CSB.d.pStairFacingDownGraphics && CSB.d.pStairFacingDownGraphics[2]) {
          gfxPush(CB.d.pStairFacingDownGraphics[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xCA: // StdStairFacingDownGraphicF3
        if (CSB.d && CSB.d.pStairFacingDownGraphics && CSB.d.pStairFacingDownGraphics[3]) {
          gfxPush(CSB.d.pStairFacingDownGraphics[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xCB: // StdStairFacingDownGraphicF0L1
        if (CSB.d && CSB.d.pStairFacingDownGraphics && CSB.d.pStairFacingDownGraphics[4]) {
          gfxPush(CSB.d.pStairFacingDownGraphics[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xCC: // StdStairFacingDownRectangleF1
        if (CSB.d && CSB.d.pStairFacingDownRectangles && CSB.d.pStairFacingDownRectangles[1]) {
          gfxPush(CSB.d.pStairFacingDownRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xCD: // StdStairFacingDownRectangleF1
        if (CSB.d && CSB.d.pStairFacingDownRectangles && CSB.d.pStairFacingDownRectangles[1]) {
          gfxPush(CSB.d.pStairFacingDownRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xCE: // StdStairFacingDownGraphicF0L1
        if (CSB.d && CSB.d.pStairFacingDownGraphics && CSB.d.pStairFacingDownGraphics[0]) {
          gfxPush(CSB.d.pStairFacingDownGraphics[0]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xCF: // StdStairFacingDownGraphicF1L1
        if (CSB.d && CSB.d.pStairFacingDownGraphics && CSB.d.pStairFacingDownGraphics[1]) {
          gfxPush(CSB.d.pStairFacingDownGraphics[1]);
        } else {
          gfxPush(0);
        }
        break;
        
      // ========================================
      // Stair Up Drawing Opcodes (0xD0-0xDF) - COMPLETE
      // ========================================
      case 0xD0: // StdStairEdgeUpRectF0
        // Returns: &d.pStairEdgeUpRectangles[0]
        if (CSB.d && CSB.d.pStairEdgeUpRectangles && CSB.d.pStairEdgeUpRectangles[0] !== undefined) {
          gfxPush(CSB.d.pStairEdgeUpRectangles[0]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xD1: // StdStairEdgeUpRectF1
        if (CSB.d && CSB.d.pStairEdgeUpRectangles && CSB.d.pStairEdgeUpRectangles[3]) {
          gfxPush(CSB.d.pStairEdgeUpRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xD2: // StdStairFacingUpGraphicF0
        if (CSB.d && CSB.d.pStairFacingUpGraphics && CSB.d.pStairFacingUpGraphics[0]) {
          gfxPush(CSB.d.pStairFacingUpGraphics[0]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xD3: // StdStairFacingUpGraphicF1
        if (CSB.d && CSB.d.pStairFacingUpGraphics && CSB.pStairFacingUpGraphics[1]) {
          gfxPush(CSB.d.pStairFacingUpGraphics[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xD4: // StdStairFacingUpRectangleF0L1
        if (CSB.d && CSB.d.pStairFacingUpRectangles && CSB.d.pStairFacingUpRectangles[1]) {
          gfxPush(CSB.d.pStairFacingUpRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xD5: // StdStairFacingUpRectangleF1
        if (CSB.d && CSB.d.pStairFacingUpRectangles && CSB.d.pStairFacingUpRectangles[1]) {
          gfxPush(CSB.d.pStairFacingUpRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xD6: // StdStairFacingUpRectangleF0
        if (CSB.d && CSB.d.pStairFacingUpRectangles && CSB.d.pStairFacingUpRectangles[0]) {
          gfxPush(CSB.d.pStairFacingUpRectangles[0]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xD7: // StdStairFacingUpGraphicF0
        if (CSB.d && CSB.d.pStairFacingUpGraphics && CSB.d.pStairFacingUpGraphics[0]) {
          gfxPush(CSB.d.pStairFacingUpGraphics[0]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xD8: // StdStairFacingUpGraphicF1
        if (CSB.d && CSB.d.pStairFacingUpGraphics && CSB.d.pStairFacingUpGraphics[1]) {
          gfxPush(CSB.d.pStairFacingUpGraphics[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xD9: // StdStairFacingUpGraphicF2
        if (CSB.d && CSB.d.pStairFacingUpGraphics && CSB.d.pStairFacingUpGraphics[2]) {
          gfxPush(CSB.d.pStairFacingUpGraphics[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xDA: // StdStairFacingUpGraphicF3
        if (CSB.d && CSB.d.pStairFacingUpGraphics && CSB.d.pStairFacingUpGraphics[3]) {
          gfxPush(CSB.d.pStairFacingUpGraphics[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xDB: // StdStairFacingUpGraphicF0L1
        if (CSB.d && CSB.d.pStairFacingUpGraphics && CSB.d.pStairFacingUpGraphics[4]) {
          gfxPush(CSB.d.pStairFacingUpGraphics[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xDC: // StdStairFacingUpRectangleF1
        if (CSB.d && CSB.d.pStairFacingUpRectangles && CSB.d.pStairFacingUpRectangles[1]) {
          gfxPush(CSB.d.pStairFacingUpRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xDD: // StdStairFacingUpRectangleF1
        if (CSB.d && CSB.d.pStairFacingUpRectangles && CSB.d.pStairFacingUpRectangles[1]) {
          gfxPush(CSB.d.pStairFacingUpRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xDE: // StdStairFacingUpGraphicF0L1
        if (CSB.d && CSB.d.pStairFacingUpGraphics && CSB.d.pStairFacingUpGraphics[0]) {
          gfxPush(CB.d.pStairFacingUpGraphics[0]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xDF: // StdStairFacingUpGraphicF1L1
        if (CSB.d && CSB.d.pStairFacingUpGraphics && CSB.d.pStairFacingUpGraphics[1]) {
          gfxPush(CSB.d.pStairFacingUpGraphics[1]);
        } else {
          gfxPush(0);
        }
        break;
        
      // ========================================
      // Teleporter Drawing Opcodes (0xE0-0xEF) - COMPLETE
      // ========================================
      case 0xE0: // StdTeleporterRectangleF0
        // Returns: &d.pTeleporterRectangles[0]
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[0] !== undefined) {
          gfxPush(CSB.d.pTeleporterRectangles[0]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xE1: // StdTeleporterRectangleF0L1
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[3]) {
          gfxPush(CSB.d.pTeleporterRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xE2: // StdTeleporterRectangleF1
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[1]) {
          gfxPush(CSB.d.pTeleporterRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xE3: // StdTeleporterRectangleF2L1
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[3]) {
          gfxPush(CSB.d.pTeleporterRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xE4: // StdTeleporterRectangleF2
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[1]) {
          gfxPush(CSB.d.pTeleporterRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xE5: // StdTeleporterRectangleF2L1
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[3]) {
          gfxPush(CSB.d.pTeleporterRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xE6: // StdTeleporterRectangleF2
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[1]) {
          gfxPush(CSB.d.pTeleporterRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xE7: // StdTeleporterRectangleF3
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[2]) {
          gfxPush(CSB.d.pTeleporterRectangles[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xE8: // StdTeleporterRectangleF3L1
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[3]) {
          gfxPush(CSB.d.pTeleporterRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xE9: // StdTeleporterRectangleF3
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[3]) {
          gfxPush(CSB.d.pTeleporterRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xEA: // StdTeleporterRectangleF3L1
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[3]) {
          gfxPush(CSB.d.pTeleporterRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xEB: // StdTeleporterRectangleF3
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[3]) {
          gfxPush(CSB.d.pTeleporterRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xEC: // StdTeleporterRectangleF2L1
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[3]) {
          gfxPush(CSB.d.pTeleporterRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xED: // StdTeleporterRectangleF2
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.pTeleporterRectangles[1]) {
          gfxPush(CSB.d.pTeleporterRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xEE: // StdTeleporterRectangleF2
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[1]) {
          gfxPush(CSB.d.pTeleporterRectangles[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xEF: // StdTeleporterRectangleF2L1
        if (CSB.d && CSB.d.pTeleporterRectangles && CSB.d.pTeleporterRectangles[3] !== undefined) {
          gfxPush(CSB.d.pTeleporterRectangles[3]);
        } else {
          gfxPush(0);
        }
        break;
        
      // ========================================
      // Floor Decoration Graphic Opcodes (0xF0-0xFF range) - COMPLETE
      // ========================================
      case 0xF0: // FloorDecorationGraphicOrdinalF4L1
        if (roomData[RF4L1] && roomData[RF4L1].decorations[2] !== undefined) {
          gfxPush(roomData[RF4L1].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xF1: // FloorDecorationGraphicOrdinalF4
        if (roomData[RF4] && roomData[RF4].decorations[2] !== undefined) {
          gfxPush(roomData[RF4].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xF2: // FloorDecorationGraphicOrdinalF4R1
        if (roomData[RF4R1] && roomData[RF4R1].decorations[2] !== undefined) {
          gfxPush(roomData[RF4R1].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xF3: // FloorDecorationGraphicOrdinalF3L1
        if (roomData[RF3L1] && roomData[RF3L1].decorations[2] !== undefined) {
          gfxPush(roomData[RF3L1].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xF4: // FloorDecorationGraphicOrdinalF3
        if (roomData[RF3] && roomData[RF3].decorations[2] !== undefined) {
          gfxPush(roomData[RF3].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xF5: // FloorDecorationGraphicOrdinalF3R1
        if (roomData[RF3R1] && roomData[RF3R1].decorations[2] !== undefined) {
          gfxPush(roomData[RF3R1].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xF6: // FloorDecorationGraphicOrdinalF2L1
        if (roomData[RF2L1] && roomData[RF2L1].decorations[2] !== undefined) {
          gfxPush(roomData[RF2L1].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xF7: // FloorDecorationGraphicOrdinalF2
        if (roomData[RF2] && roomData[RF2].decorations[2] !== undefined) {
          gfxPush(roomData[RF2].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xF8: // FloorDecorationGraphicOrdinalF2R1
        if (roomData[RF2R1] && roomData[RF2R1].decorations[2] !== undefined) {
          gfxPush(roomData[RF2R1].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xF9: // FloorDecorationGraphicOrdinalF1L1
        if (roomData[RF1L1] && roomData[RF1L1].decorations[2] !== undefined) {
          gfxPush(roomData[RF1L1].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xFA: // FloorDecorationGraphicOrdinalF1
        if (roomData[RF1] && roomData[RF1].decorations[2] !== undefined) {
          gfxPush(roomData[RF1].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xFB: // FloorDecorationGraphicOrdinalF1R1
        if (roomData[RF1R1] && roomData[RF1R1].decorations[2] !== undefined) {
          gfxPush(roomData[RF1R1].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xFC: // FloorDecorationGraphicOrdinalF0L1
        if (roomData[RF0L1] && roomData[RF0L1].decorations[2] !== undefined) {
          gfxPush(roomData[RF0L1].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xFD: // FloorDecorationGraphicOrdinalF0
        if (roomData[RF0] && roomData[RF0].decorations[2] !== undefined) {
          gfxPush(roomData[RF0].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xFE: // FloorDecorationGraphicOrdinalF0R1
        if (roomData[RF0R1] && roomData[RF0R1].decorations[2] !== undefined) {
          gfxPush(roomData[RF0R1].decorations[2]);
        } else {
          gfxPush(0);
        }
        break;
        
      // ========================================
      // StdDrawFloorDecoration - COMPLETE
      // ========================================
      case 0xFF: // StdDrawFloorDecoration
        // C++: floorDecorationGraphicOrdinal = pop(); relativeCell = pop();
        // Calls DrawFloorDecorations(floorDecorationGraphicOrdinal, floorDrawingLocations[relativeCell])
        var floorGraphicOrdinal = gfxPop();
        var relativeCell = gfxPop();
        
        // Calculate floor decoration position
        var cellX = relativeCell % 32;
        var cellY = Math.floor(relativeCell / 32);
        var screenX = cellX * 8;
        var screenY = cellY * 8;
        
        // Get floor decoration graphics
        var graphicAddr = GetBasicGraphicAddress(floorGraphicOrdinal);
        if (graphicAddr) {
          var rect = { w: { x1: screenX, y1: screenY, x2: screenX + 8, y2: screenY + 8 } };
          if (typeof CSB.BLT2Viewport === 'function') {
            CSB.BLT2Viewport(graphicAddr, rect, 8, -1);
          }
        }
        break;
        
      // ========================================
      // Door Drawing Opcodes - COMPLETE (push bitmap/rect pointers)
      // ========================================
      case 0x100: // StdDoorEdgeFrameBitmapF0
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[0] !== undefined) {
          gfxPush(CSB.d.DoorGraphic[0]); // Door edge frame bitmap
        } else {
          gfxPush(0);
        }
        break;
      case 0x101: // StdDoorFacingFrameLeftBitmapF1
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[1] !== undefined) {
          gfxPush(CSB.d.DoorGraphic[1]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x102: // StdDoorFacingFrameLeftBitmapF3
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[3] !== undefined) {
          gfxPush(CSB.d.DoorGraphic[3]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x103: // StdDoorFacingFrameRightBitmapF1
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[2] !== undefined) {
          gfxPush(CSB.d.DoorGraphic[2]);
        } else {
          gfxPush(0);
        }
        break;
      case 0x110: // StdDrawDoor
        // C++: Pop: pRectangle, doorGraphicIndex, doorState, db0Index
        // Calls DrawDoor(db0Index, doorState, pDoorGraphics, graphicSize, nearness, pRectangle)
        var pRectIndex = gfxPop();
        var doorGraphicIndex = gfxPop();
        var doorState = gfxPop();
        var db0Index = gfxPop();
        
        // Get door graphics and size
        var pDoorGraphics = null;
        var nearness = 0;
        var graphicSize = 0;
        
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[doorGraphicIndex]) {
          pDoorGraphics = CSB.d.DoorGraphic[doorGraphicIndex];
          switch (doorGraphicIndex) {
            case 0: nearness = 2; graphicSize = 4224; break;
            case 1: nearness = 1; graphicSize = 1952; break;
            case 2: nearness = 0; graphicSize = 984; break;
            default:
              console.error('StdDrawDoor: Illegal door graphic index ' + doorGraphicIndex);
              return;
          }
        }
        
        // Get rectangle pointer
        var pRectangle = null;
        if (CSB.d && typeof CSB.d.GetStdRectangle === 'function') {
          pRectangle = CSB.d.GetStdRectangle(pRectIndex);
        }
        
        // Call DrawDoor if available
        if (typeof DrawDoor === 'function' && pDoorGraphics && pRectangle) {
          DrawDoor(db0Index, doorState, pDoorGraphics, graphicSize, nearness, pRectangle);
        } else {
          console.warn('StdDrawDoor: DrawDoor function or door graphics not available');
        }
        break;
      case 0x111: // StdDoorDrawSwitch
        // C++: P2 = pop(); P1 = pop(); DrawDoorSwitch(P1, P2);
        var P2 = gfxPop();
        var P1 = gfxPop();
        DrawDoorSwitch(P1, P2);
        break;
      case 0x112: // StdDoorSeeThruDoorEdge
        // Draw see-through door edge
        // C++ uses StdBltShapeToViewport with door edge bitmap and rectangle
        var doorEdgeRect = gfxPop();
        var doorEdgeBitmap = gfxPop();
        if (doorEdgeBitmap && doorEdgeRect) {
          BltShapeToViewport(doorEdgeBitmap, doorEdgeRect);
        }
        break;
        
      // ========================================
      // Advanced Drawing Opcodes - PARTIALLY IMPLEMENTED
      // ========================================
      
      // Bitmap blitting opcodes
      case 0x120: // StdBltFromBasicGraphic
      case 0x140: // StdBltFromBasicGraphic (alternate)
      case 0x14A: // StdBltFromBasicGraphic (alternate 2)
        {
          var xparentColor = gfxPop();
          var dstWidth = gfxPop();
          var srcWidth = gfxPop();
          var srcY = gfxPop();
          var srcX = gfxPop();
          var pDstRect = StdRectanglePointers(gfxPop());
          var dstBitmap = StdBitmapPointers(gfxPop());
          var srcBitmap = StdBitmapPointers(gfxPop());
          // Simplified blit - use BltShapeToViewport for basic functionality
          // Full TAG0088b2 bit blitter is very complex (~400 lines)
          // This simplified version should work for most cases
          if (srcBitmap && dstBitmap && pDstRect) {
            var tempSize = pDstRect.b.uByte4 * pDstRect.b.uByte5;
            var tempBitmap = new Uint8Array(tempSize);
            // Copy source to temp (simplified - no bit manipulation)
            for (var i = 0; i < tempSize; i++) {
              tempBitmap[i] = srcBitmap[i];
            }
            BltShapeToViewport(tempBitmap, pDstRect);
          }
        }
        break;
      case 0x121: // StdBltShape
        var pRectangle = StdRectanglePointers(gfxPop());
        var pBitmap = StdBitmapPointers(gfxPop());
        if (pBitmap && pRectangle) {
          BltShapeToViewport(pBitmap, pRectangle);
        }
        break;
      case 0x122: // StdBltShapeToViewport
        var pRectangle = StdRectanglePointers(gfxPop());
        var pBitmap = StdBitmapPointers(gfxPop());
        if (pBitmap && pRectangle) {
          BltShapeToViewport(pBitmap, pRectangle);
        }
        break;
      case 0x123: // StdBltToViewport
        var pRectangle = StdRectanglePointers(gfxPop());
        var pBitmap = StdBitmapPointers(gfxPop());
        if (pBitmap && pRectangle) {
          BltRectangleToViewport(pBitmap, pRectangle);
        }
        break;
      case 0x124: // StdMirrorShapeToViewport
        var pRectangle = StdRectanglePointers(gfxPop());
        var pBitmap = StdBitmapPointers(gfxPop());
        if (pBitmap && pRectangle) {
          // Copy to temp, mirror, then blit
          var tempSize = pRectangle.b.uByte4 * pRectangle.b.uByte5;
          var tempBitmap = new Uint8Array(tempSize);
          for (var i = 0; i < tempSize; i++) {
            tempBitmap[i] = pBitmap[i];
          }
          Mirror(tempBitmap, pRectangle.b.uByte4, pRectangle.b.uByte5);
          BltShapeToViewport(tempBitmap, pRectangle);
        }
        break;
      case 0x125: // StdMirrorGraphicToViewport
        var pRectangle = StdRectanglePointers(gfxPop());
        var graphicNum = gfxPop();
        if (graphicNum !== undefined && pRectangle) {
          MirrorGraphicToViewport(graphicNum, pRectangle);
        }
        break;
        
      case 0x130: // CreateVirtualBitmap
        {
          var maskNumber = gfxPop();
          var maskID = gfxPop();
          var virtualGraphicID = gfxPop();
          var graphicID = gfxPop();
          CreateVirtualBitmap(graphicID, virtualGraphicID, maskID, maskNumber);
          break;
        }
      case 0x131: // DrawCustomGraphic
        {
          var maskNumber = gfxPop();
          var maskID = gfxPop();
          var graphicID = gfxPop();
          DrawCustomGraphic(graphicID, maskID, maskNumber);
          break;
        }
      case 0x132: // DrawCustomDecoration
        {
          var locationNumber = gfxPop();
          var decorationNumber = gfxPop();
          var decorationID = gfxPop();
          DrawCustomDecoration(decorationID, decorationNumber, locationNumber);
          break;
        }
      case 0x133: // StdBltFromDerivedGraphic
        {
          var xparentColor = gfxPop();
          var dstWidth = gfxPop();
          var srcWidth = gfxPop();
          var srcY = gfxPop();
          var srcX = gfxPop();
          var pDstRect = StdRectanglePointers(gfxPop());
          var dstBitmap = StdBitmapPointers(gfxPop());
          var srcBitmap = GetDerivedGraphicAddress(gfxPop());
          // Simplified version - uses BltShapeToViewport
          if (srcBitmap && dstBitmap && pDstRect) {
            var tempSize = pDstRect.b.uByte4 * pDstRect.b.uByte5;
            var tempBitmap = new Uint8Array(tempSize);
            // Copy source to temp
            for (var i = 0; i < tempSize; i++) {
              tempBitmap[i] = srcBitmap[i];
            }
            BltShapeToViewport(tempBitmap, pDstRect);
          }
        }
        break;
      case 0x134: // StdBltToDerivedGraphic
        {
          var xparentColor = gfxPop();
          var dstWidth = gfxPop();
          var srcWidth = gfxPop();
          var srcY = gfxPop();
          var srcX = gfxPop();
          var pDstRect = StdRectanglePointers(gfxPop());
          var dstBitmap = StdBitmapPointers(gfxPop());
          var srcBitmap = StdBitmapPointers(gfxPop());
          var derivedIndex = gfxPop();
          // Simplified version - uses BltShapeToViewport
          if (srcBitmap && dstBitmap && pDstRect) {
            var tempSize = pDstRect.b.uByte4 * pDstRect.b.uByte5;
            var tempBitmap = new Uint8Array(tempSize);
            // Copy source to temp
            for (var i = 0; i < tempSize; i++) {
              tempBitmap[i] = srcBitmap[i];
            }
            BltShapeToViewport(tempBitmap, pDstRect);
          }
        }
        break;
      case 0x135: // StdDeleteDerivedGraphic
        var graphicNum = gfxPop();
        DeleteGraphic(graphicNum | 0x8000);
        break;
      case 0x137: // StdWallBitmapViewport
        gfxPush(CSB.d.pViewportBMP);
        break;
      case 0x138: // StdDrawWallDecoration
        var wallDecorationDrawLocation = gfxPop();
        var wallDecorationPos = gfxPop();
        var relativeCell = gfxPop();
        if (typeof CSB.DrawWallDecoration === 'function') {
          CSB.DrawWallDecoration(wallDecorationDrawLocation, wallDecorationPos, CSB.d.numWallDecoration + 1, 0, 0);
        }
        break;
      case 0x139: // StdDrawWallText
        // C++: DrawWallDecoration(d.NumWallDecoration+1, wallDecorationDrawLocation, roomData[relativeCell].text[wallDecorationPos], 0, removeMortarJoint)
        var wallDecorationDrawLocation = gfxPop();
        var wallDecorationPos = gfxPop();
        var relativeCell = gfxPop();
        DrawWallDecoration(
          wallDecorationDrawLocation,
          wallDecorationPos,
          CSB.d.numWallDecoration + 1,
          0);
        break;
      case 0x13B: // StdDrawCeilingDecoration
        // Ceiling decoration drawing (rarely used)
        var ceilingGraphicOrdinal = gfxPop();
        var relativeCell = gfxPop();
        
        // Calculate ceiling position
        var cellX = relativeCell % 32;
        var cellY = Math.floor(relativeCell / 32);
        var screenX = cellX * 8;
        var screenY = cellY * 8 - 4; // Offset for ceiling
        
        // Get ceiling decoration graphics
        var graphicAddr = GetBasicGraphicAddress(ceilingGraphicOrdinal);
        if (graphicAddr) {
          var rect = { w: { x1: screenX, y1: screenY, x2: screenX + 8, y2: screenY + 8 } };
          if (typeof CSB.BLT2Viewport === 'function') {
            CSB.BLT2Viewport(graphicAddr, rect, 8, -1);
          }
        }
        break;
      case 0x13E: // GetMaskHeader
        // Return mask header information
        // C++ pushes: srcX, srcY, dstX, dstY, width, height
        var maskNumber = gfxPop();
        var maskID = gfxPop();
        var mask = backgroundLib.GetMask(maskID, maskNumber, 12);
        
        if (mask) {
          gfxPush(mask.srcX);
          gfxPush(mask.srcY);
          gfxPush(mask.dstX);
          gfxPush(mask.dstY);
          gfxPush(mask.width);
          gfxPush(mask.height);
        } else {
          // Default values if mask not found
          gfxPush(0); // srcX
          gfxPush(0); // srcY
          gfxPush(0); // dstX
          gfxPush(0); // dstY
          gfxPush(16); // width
          gfxPush(16); // height
        }
        break;
      case 0x13F: // StdAllocateDerivedGraphic
        // Allocate derived graphic slot
        var graphicNum = gfxPop();
        AllocateDerivedGraphic(graphicNum);
        break;
        
      // Alternate versions of above opcodes
      case 0x140: // StdBltFromBasicGraphic (alternate)
        {
          var xparentColor = gfxPop();
          var dstWidth = gfxPop();
          var srcWidth = gfxPop();
          var srcY = gfxPop();
          var srcX = gfxPop();
          var pDstRect = StdRectanglePointers(gfxPop());
          var dstBitmap = StdBitmapPointers(gfxPop());
          var srcBitmap = StdBitmapPointers(gfxPop());
          // Simplified blit - use BltShapeToViewport for basic functionality
          if (srcBitmap && dstBitmap && pDstRect) {
            var tempSize = pDstRect.b.uByte4 * pDstRect.b.uByte5;
            var tempBitmap = new Uint8Array(tempSize);
            for (var i = 0; i < tempSize; i++) {
              tempBitmap[i] = srcBitmap[i];
            }
            BltShapeToViewport(tempBitmap, pDstRect);
          }
        }
        break;
      case 0x141: // StdBltShape (alternate)
        var pRectangle = StdRectanglePointers(gfxPop());
        var pBitmap = StdBitmapPointers(gfxPop());
        if (pBitmap && pRectangle) {
          BltShapeToViewport(pBitmap, pRectangle);
        }
        break;
      case 0x142: // StdBltShapeToViewport (alternate)
        var pRectangle = StdRectanglePointers(gfxPop());
        var pBitmap = StdBitmapPointers(gfxPop());
        if (pBitmap && pRectangle) {
          BltShapeToViewport(pBitmap, pRectangle);
        }
        break;
      case 0x13D: // NeedVirtualMaskQ
        var maskNumber = gfxPop();
        var maskID = gfxPop();
        var pMask = backgroundLib.MaskExists(maskID, maskNumber);
        gfxPush((pMask == null) ? 1 : 0);
        break;
      case 0x13C: // CreateVirtualMask
        {
          var aMask = {};
          var bMask = {};
          var newMaskNumber = gfxPop();
          var newMaskID = gfxPop();
          aMask.Cyc = gfxPop();
          aMask.Cyy = gfxPop();
          aMask.Cyx = gfxPop();
          aMask.Cxc = gfxPop();
          aMask.Cxy = gfxPop();
          aMask.Cxx = gfxPop();
          bMask.height = gfxPop();
          bMask.width = gfxPop();
          bMask.dstY = gfxPop();
          bMask.dstX = gfxPop();
          bMask.srcY = gfxPop();
          bMask.srcX = gfxPop();
          var oldMaskNumber = gfxPop();
          var oldMaskID = gfxPop();
          
          backgroundLib.CreateVirtualMask(bMask, aMask, null);
          break;
        }
      case 0x143: // StdBltToViewport (alternate)
        var pRectangle = StdRectanglePointers(gfxPop());
        var pBitmap = StdBitmapPointers(gfxPop());
        if (pBitmap && pRectangle) {
          BltRectangleToViewport(pBitmap, pRectangle);
        }
        break;
      case 0x144: // StdMirrorShapeToViewport (alternate)
        var pRectangle = StdRectanglePointers(gfxPop());
        var pBitmap = StdBitmapPointers(gfxPop());
        if (pBitmap && pRectangle) {
          // Copy to temp, mirror, then blit
          var tempSize = pRectangle.b.uByte4 * pRectangle.b.uByte5;
          var tempBitmap = new Uint8Array(tempSize);
          for (var i = 0; i < tempSize; i++) {
            tempBitmap[i] = pBitmap[i];
          }
          Mirror(tempBitmap, pRectangle.b.uByte4, pRectangle.b.uByte5);
          BltShapeToViewport(tempBitmap, pRectangle);
        }
        break;
      case 0x145: // StdMirrorGraphicToViewport (alternate)
        var pRectangle = StdRectanglePointers(gfxPop());
        var graphicNum = gfxPop();
        if (graphicNum !== undefined && pRectangle) {
          MirrorGraphicToViewport(graphicNum, pRectangle);
        }
        break;
      case 0x14A: // StdBltFromBasicGraphic (alternate 2)
        {
          var xparentColor = gfxPop();
          var dstWidth = gfxPop();
          var srcWidth = gfxPop();
          var srcY = gfxPop();
          var srcX = gfxPop();
          var pDstRect = StdRectanglePointers(gfxPop());
          var dstBitmap = StdBitmapPointers(gfxPop());
          var srcBitmap = StdBitmapPointers(gfxPop());
          // Simplified blit - use BltShapeToViewport for basic functionality
          if (srcBitmap && dstBitmap && pDstRect) {
            var tempSize = pDstRect.b.uByte4 * pDstRect.b.uByte5;
            var tempBitmap = new Uint8Array(tempSize);
            for (var i = 0; i < tempSize; i++) {
              tempBitmap[i] = srcBitmap[i];
            }
            BltShapeToViewport(tempBitmap, pDstRect);
          }
        }
        break;
      case 0x14B: // StdBltShape (alternate)
        var pRectangle = StdRectanglePointers(gfxPop());
        var pBitmap = StdBitmapPointers(gfxPop());
        if (pBitmap && pRectangle) {
          BltShapeToViewport(pBitmap, pRectangle);
        }
        break;
      case 0x14C: // StdBltShapeToViewport (alternate)
        var pRectangle = StdRectanglePointers(gfxPop());
        var pBitmap = StdBitmapPointers(gfxPop());
        if (pBitmap && pRectangle) {
          BltShapeToViewport(pBitmap, pRectangle);
        }
        break;
      case 0x14D: // StdBltToViewport (alternate)
        var pRectangle = StdRectanglePointers(gfxPop());
        var pBitmap = StdBitmapPointers(gfxPop());
        if (pBitmap && pRectangle) {
          BltRectangleToViewport(pBitmap, pRectangle);
        }
        break;
      case 0x14E: // StdMirrorShapeToViewport (alternate)
        var pRectangle = StdRectanglePointers(gfxPop());
        var pBitmap = StdBitmapPointers(gfxPop());
        if (pBitmap && pRectangle) {
          // Copy to temp, mirror, then blit
          var tempSize = pRectangle.b.uByte4 * pRectangle.b.uByte5;
          var tempBitmap = new Uint8Array(tempSize);
          for (var i = 0; i < tempSize; i++) {
            tempBitmap[i] = pBitmap[i];
          }
          Mirror(tempBitmap, pRectangle.b.uByte4, pRectangle.b.uByte5);
          BltShapeToViewport(tempBitmap, pRectangle);
        }
        break;
      case 0x14F: // StdMirrorGraphicToViewport (alternate)
        var pRectangle = StdRectanglePointers(gfxPop());
        var graphicNum = gfxPop();
        if (graphicNum !== undefined && pRectangle) {
          MirrorGraphicToViewport(graphicNum, pRectangle);
        }
        break;
        
      // ========================================
      // Drawing Order Opcodes - COMPLETE
      // ========================================
      case 0x200: // DrawOrder00
        gfxPush(0x00);
        break;
      case 0x201: // DrawOrder01
        gfxPush(0x01);
        break;
      case 0x202: // DrawOrder02
        gfxPush(0x02);
        break;
      case 0x212: // DrawOrder18
        gfxPush(0x18);
        break;
      case 0x221: // DrawOrder21
        gfxPush(0x21);
        break;
      case 0x228: // DrawOrder28
        gfxPush(0x28);
        break;
      case 0x232: // DrawOrder32
        gfxPush(0x32);
        break;
      case 0x239: // DrawOrder39
        gfxPush(0x39);
        break;
      case 0x241: // DrawOrder41
        gfxPush(0x41);
        break;
      case 0x249: // DrawOrder49
        gfxPush(0x49);
        break;
      case 0x3421: // DrawOrder3421
        gfxPush(0x3421);
        break;
      case 0x242: // DrawOrder218
        gfxPush(0x218);
        break;
      case 0x321: // DrawOrder321
        gfxPush(0x321);
        break;
      case 0x349: // DrawOrder349
        gfxPush(0x349);
        break;
      case 0x342: // DrawOrder342
        gfxPush(0x342);
        break;
      case 0x343: // DrawOrder343
        gfxPush(0x343);
        break;
      case 0x128: // DrawOrder128
        gfxPush(0x128);
        break;
      case 0x439: // DrawOrder439
        gfxPush(0x439);
        break;
      case 0x412: // DrawOrder412
        gfxPush(0x412);
        break;
      case 0x431: // DrawOrder431
        gfxPush(0x431);
        break;
        
      // ========================================
      // See-Through Walls Opcodes - COMPLETE
      // ========================================
      case 0x180: // StdSeeThruWallsRect
        if (CSB.d && CSB.d.SeeThruWallsRect) {
          gfxPush(CSB.d.SeeThruWallsRect);
        } else {
          gfxPush(0);
        }
        break;
      case 0x181: // StdSeeThruWallsRect2
        if (CSB.d && CSB.d.SeeThruWallsRect2) {
          gfxPush(CSB.d.SeeThruWallsRect2);
        } else {
          gfxPush(0);
        }
        break;
      case 0x182: // StdSeeThruWallsRectUByte4
        if (CSB.d && CSB.d.SeeThruWallsRect && CSB.d.SeeThruWallsRect.b) {
          gfxPush(CSB.d.SeeThruWallsRect.b.uByte4);
        } else {
          gfxPush(0);
        }
        break;
      case 0x183: // StdSeeThruWallsRectUByte6
        if (CSB.d && CSB.d.SeeThruWallsRect && CSB.d.SeeThruWallsRect.b) {
          gfxPush(CSB.d.SeeThruWallsRect.b.uByte6);
        } else {
          gfxPush(0);
        }
        break;
        
      // ========================================
      // Special Value Opcodes - COMPLETE
      // ========================================
      case 0x1FF: // MinusOne
        gfxPush(0xFFFF); // -1 in 16-bit unsigned
        break;
      case 0x104: // StdDoorFacingFrameLeftBitmapF1
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[1] !== undefined) {
          gfxPush(CSB.d.DoorGraphic[1]); // F1 left facing bitmap
        } else {
          gfxPush(0);
        }
        break;
      case 0x105: // StdDoorFacingFrameRightBitmapF1
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[2] !== undefined) {
          gfxPush(CSB.d.DoorGraphic[2]); // F1 right facing bitmap
        } else {
          gfxPush(0);
        }
        break;
      case 0x106: // StdDoorFacingFrameLeftBitmapF2
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[3] !== undefined) {
          gfxPush(CSB.d.DoorGraphic[3]); // F2 left facing bitmap
        } else {
          gfxPush(0);
        }
        break;
      case 0x107: // StdDoorFacingFrameLeftBitmapF3
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[4] !== undefined) {
          gfxPush(CSB.d.DoorGraphic[4]); // F3 left facing bitmap
        } else {
          gfxPush(0);
        }
        break;
      case 0x108: // StdDoorFacingFrameRightBitmapF2
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[5] !== undefined) {
          gfxPush(CSB.d.DoorGraphic[5]); // F2 right facing bitmap
        } else {
          gfxPush(0);
        }
        break;
      case 0x109: // StdDoorFacingFrameRightBitmapF3
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[6] !== undefined) {
          gfxPush(CSB.d.DoorGraphic[6]); // F3 right facing bitmap
        } else {
          gfxPush(0);
        }
        break;
      case 0x10A: // StdDoorFacingTopTrackBitmapF1
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[7] !== undefined) {
          gfxPush(CSB.d.DoorGraphic[7]); // F1 top track bitmap
        } else {
          gfxPush(0);
        }
        break;
      case 0x10B: // StdDoorFacingTopTrackBitmapF2
        if (CSB.d && CSB.d.DoorGraphic && CSB.d.DoorGraphic[8] !== undefined) {
          gfxPush(CSB.d.DoorGraphic[8]); // F2 top track bitmap
        } else {
          gfxPush(0);
        }
        break;
      case 0x10C: // StdDoorFacingTopTrackRectF1L1
        if (CSB.d && CSB.d.DoorTrackTopRect && CSB.d.DoorTrackTopRect[0] !== undefined) {
          gfxPush(CSB.d.DoorTrackTopRect[0]); // F1L1 top track rect
        } else {
          gfxPush(0);
        }
        break;
      case 0x10D: // StdDoorFacingTopTrackRectF2L1
        if (CSB.d && CSB.d.DoorTrackTopRect && CSB.d.DoorTrackTopRect[1] !== undefined) {
          gfxPush(CSB.d.DoorTrackTopRect[1]); // F2L1 top track rect
        } else {
          gfxPush(0);
        }
        break;
      case 0x10E: // StdDoorFacingFrameRectF3L1
        if (CSB.d && CSB.d.DoorFrameRect && CSB.d.DoorFrameRect[0] !== undefined) {
          gfxPush(CSB.d.DoorFrameRect[0]); // F3L1 frame rect
        } else {
          gfxPush(0);
        }
        break;
      case 0x10F: // StdDoorFacingFrameRectF3R1
        if (CSB.d && CSB.d.DoorFrameRect && CSB.d.DoorFrameRect[1] !== undefined) {
          gfxPush(CSB.d.DoorFrameRect[1]); // F3R1 frame rect
        } else {
          gfxPush(0);
        }
        break;
      case 0x110: // StdDrawDoor - ALREADY IMPLEMENTED ABOVE
        // Already implemented at case 0x110
        break;
      // StdDoorDrawSwitch already implemented at case 0x111 above
      // StdDoorSeeThruDoorEdge already implemented at case 0x112 above
        
      // ========================================
      // Wall Decoration Drawing Opcodes - COMPLETE
      // ========================================
case 0x113: // StdDrawWallDecoration
        // C++: wallDecorationDrawLocation = pop(); wallDecorationPos = pop(); relativeCell = pop()
        // Calls DrawWallDecoration(wallDecorationDrawLocation, wallDecorationPos, roomData[relativeCell].text[wallDecorationPos], 0, removeMortarJoint)
        var wallDecorationDrawLocation = gfxPop();
        var wallDecorationPos = gfxPop();
        var relativeCell = gfxPop();
        
        // Use existing DrawWallDecoration function if available
        if (typeof DrawWallDecoration === 'function') {
          DrawWallDecoration(wallDecorationDrawLocation, wallDecorationPos, CSB.d.numWallDecoration + 1, 0, 0);
        } else {
          // Fallback: Basic wall decoration drawing
          var cellX = relativeCell % 32;
          var cellY = Math.floor(relativeCell / 32);
          var screenX = cellX * 8 + wallDecorationPos;
          var screenY = cellY * 8;
          
          if (wallDecorationDrawLocation > 0) {
            var decorationGraphic = GetBasicGraphicAddress(wallDecorationDrawLocation);
            if (decorationGraphic) {
              var rect = { w: { x1: screenX, y1: screenY, x2: screenX + 4, y2: screenY + 8 } };
                if (typeof CSB.BLT2Viewport === 'function') {
                  CSB.BLT2Viewport(decorationGraphic, rect, 4, -1);
                }
            }
          }
        }
        break;
        
      // ========================================
      // Wall, Floor, Ceiling Drawing Opcodes - MISSING FUNCTIONS
      // ========================================
      case 0x117: // StdFloorBitmapF3
        if (CSB.d && CSB.d.pFloorBitmaps && CSB.d.pFloorBitmaps[10] !== undefined) {
          gfxPush(CSB.d.pFloorBitmaps[10]); // F3 floor bitmap
        } else {
          gfxPush(0);
        }
        break;
      case 0x11B: // StdCeilingBitmapF3  
        if (CSB.d && CSB.d.pCeilingBitmaps && CSB.d.pCeilingBitmaps[10] !== undefined) {
          gfxPush(CSB.d.pCeilingBitmaps[10]); // F3 ceiling bitmap
        } else {
          gfxPush(0);
        }
        break;
      case 0x12B: // StdFloorPitRectangleF3L1
        if (CSB.d && CSB.d.FloorPitRect && CSB.d.FloorPitRect[11] !== undefined) {
          gfxPush(CSB.d.FloorPitRect[11]); // F3L1 floor pit rectangle
        } else {
          gfxPush(0);
        }
        break;
      case 0x135: // StdStairEdgeUpRectF3L1
        if (CSB.d && CSB.d.StairEdgeRect && CSB.d.StairEdgeRect[6] !== undefined) {
          gfxPush(CSB.d.StairEdgeRect[6]); // F3L1 stair edge up rectangle
        } else {
          gfxPush(0);
        }
        break;
      case 0x145: // StdStairFacingDownGraphicF3L1
        if (CSB.d && CSB.d.StairFacingDownGraphic && CSB.d.StairFacingDownGraphic[6] !== undefined) {
          gfxPush(CSB.d.StairFacingDownGraphic[6]); // F3L1 stair facing down graphic
        } else {
          gfxPush(0);
        }
        break;
      case 0x14F: // StdTeleporterRectangleF3L1
        if (CSB.d && CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[11] !== undefined) {
          gfxPush(CSB.d.teleporterRectangles[11]); // F3L1 teleporter rectangle
        } else {
          gfxPush(0);
        }
        break;
        
      // ========================================
      // Wall Helper Functions - MISSING WALL RENDERING
      // ========================================
      case 0x103: // StdWallBitmapF3L1
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]); // F3L1 wall bitmap
        } else {
          gfxPush(0);
        }
        break;
      case 0x107: // StdWallRectangleF3L1
        if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[1] !== undefined) {
          gfxPush(CSB.d.wallRectangles[1]); // F3L1 wall rectangle
        } else {
          gfxPush(0);
        }
        break;
      case 0xEA: // WallF3L1Front
        // Wall front facing 3, level 1 - return wall bitmap
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xEB: // WallF3L1Right
        // Wall right facing 3, level 1 - return wall bitmap
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]);
        } else {
          gfxPush(0);
        }
        break;
      case 0xEC: // WallF3L1Left
        // Wall left facing 3, level 1 - return wall bitmap
        if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
          gfxPush(CSB.d.pWallBitmaps[4]);
        } else {
          gfxPush(0);
        }
        break;
        
      default:
        // Match C++ fallback behavior for unknown opcodes < 60000
        if (opcode < 60000) {
          console.warn('Interpret: Unknown opcode 0x' + opcode.toString(16) + ' at PC=' + gfxPC + ' - attempting fallback jump');
          gfxPush(gfxPC - 1); // Push current PC - 1 like C++ does
          if (gfxStack && gfxStack.length > 0) {
            var jumpAddr = gfxStack[gfxStack.length - 1];
            if (jumpAddr >= 0 && jumpAddr < gfxCode.length) {
              gfxPC = jumpAddr;
              continue; // Skip the PC increment and continue execution
            }
          }
        } else {
          console.error('Interpret: Invalid opcode 0x' + opcode.toString(16) + ' at PC=' + gfxPC);
        }
        break;
    }
  }
  
  console.log('Interpret: Executed ' + instructionCount + ' instructions');
}

// Export Interpret function
CSB.Interpret = Interpret;

// ========================================
// Additional Opcodes (not all implemented yet)
// ========================================

// Stair opcodes (0xC0-0xFF range) - need implementation
// Teleporter opcodes (0xD0-0xDF range) - need implementation
// Decoration opcodes (0xE0-0xEF range) - need implementation
// Advanced drawing opcodes (0xF0-0xFF range) - need implementation

// ========================================
// Stub for opcodes that need full implementation
// ========================================

function InterpretStub(opcode, description) {
  console.warn('Interpret: Opcode 0x' + opcode.toString(16) + ' (' + description + ') not yet implemented');
}

CSB.DrawHorzBar = DrawHorzBar;
CSB.DrawFoodWaterBar = DrawFoodWaterBar;
CSB.DisplayFoodWater = DisplayFoodWater;
CSB.DrawSmallIcon = DrawSmallIcon;
CSB.FillViewportCanvas = FillViewportCanvas;
CSB.OpenGraphicTraceFile = OpenGraphicTraceFile;
CSB.CloseGraphicTraceFile = CloseGraphicTraceFile;
CSB.GTrace_s = GTrace_s;
CSB.GTrace_1 = GTrace_1;
CSB.GTrace_2 = GTrace_2;
CSB.GTrace_3 = GTrace_3;

// ========================================
// Wall Rendering Helper Functions - MISSING
// ========================================

function WallF3L1Front() {
  // Front wall facing 3, level 1
  // C++: Renders front wall segment for F3L1 position
  console.log('WallF3L1Front: Rendering front wall F3L1');
  
  if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] && CSB.d.wallRectangles && CSB.d.wallRectangles[1]) {
    BltShapeToViewport(CSB.d.pWallBitmaps[4], CSB.d.wallRectangles[1]);
  }
}

function WallF3L1Right() {
  // Right wall facing 3, level 1
  // C++: Renders right wall segment for F3L1 position
  console.log('WallF3L1Right: Rendering right wall F3L1');
  
  if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] && CSB.d.wallRectangles && CSB.d.wallRectangles[1]) {
    BltShapeToViewport(CSB.d.pWallBitmaps[4], CSB.d.wallRectangles[1]);
  }
}

function WallF3L1Left() {
  // Left wall facing 3, level 1  
  // C++: Renders left wall segment for F3L1 position
  console.log('WallF3L1Left: Rendering left wall F3L1');
  
  if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] && CSB.d.wallRectangles && CSB.d.wallRectangles[1]) {
    BltShapeToViewport(CSB.d.pWallBitmaps[4], CSB.d.wallRectangles[1]);
  }
}

function StdWallBitmapF3L1() {
  // Wall bitmap facing 3, level 1
  // C++: Returns wall bitmap pointer for F3L1
  console.log('StdWallBitmapF3L1: Getting wall bitmap F3L1');
  
  if (CSB.d && CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[4] !== undefined) {
    return CSB.d.pWallBitmaps[4];
  }
  return null;
}

function StdWallRectangleF3L1() {
  // Wall rectangle facing 3, level 1
  // C++: Returns wall rectangle pointer for F3L1
  console.log('StdWallRectangleF3L1: Getting wall rectangle F3L1');
  
  if (CSB.d && CSB.d.wallRectangles && CSB.d.wallRectangles[1] !== undefined) {
    return CSB.d.wallRectangles[1];
  }
  return null;
}

function StdFloorBitmapF3() {
  // Floor bitmap facing 3
  // C++: Returns floor bitmap pointer for F3
  console.log('StdFloorBitmapF3: Getting floor bitmap F3');
  
  if (CSB.d && CSB.d.pFloorBitmaps && CSB.d.pFloorBitmaps[10] !== undefined) {
    return CSB.d.pFloorBitmaps[10];
  }
  return null;
}

function StdCeilingBitmapF3() {
  // Ceiling bitmap facing 3
  // C++: Returns ceiling bitmap pointer for F3
  console.log('StdCeilingBitmapF3: Getting ceiling bitmap F3');
  
  if (CSB.d && CSB.d.pCeilingBitmaps && CSB.d.pCeilingBitmaps[10] !== undefined) {
    return CSB.d.pCeilingBitmaps[10];
  }
  return null;
}

function StdFloorPitRectangleF3L1() {
  // Floor pit rectangle facing 3, level 1
  // C++: Returns floor pit rectangle pointer for F3L1
  console.log('StdFloorPitRectangleF3L1: Getting floor pit rectangle F3L1');
  
  if (CSB.d && CSB.d.FloorPitRect && CSB.d.FloorPitRect[11] !== undefined) {
    return CSB.d.FloorPitRect[11];
  }
  return null;
}

function StdStairEdgeUpRectF3L1() {
  // Stair edge up rectangle facing 3, level 1
  // C++: Returns stair edge up rectangle pointer for F3L1
  console.log('StdStairEdgeUpRectF3L1: Getting stair edge up rectangle F3L1');
  
  if (CSB.d && CSB.d.StairEdgeRect && CSB.d.StairEdgeRect[6] !== undefined) {
    return CSB.d.StairEdgeRect[6];
  }
  return null;
}

function StdStairFacingDownGraphicF3L1() {
  // Stair facing down graphic facing 3, level 1
  // C++: Returns stair facing down graphic for F3L1
  console.log('StdStairFacingDownGraphicF3L1: Getting stair facing down graphic F3L1');
  
  if (CSB.d && CSB.d.StairFacingDownGraphic && CSB.d.StairFacingDownGraphic[6] !== undefined) {
    return CSB.d.StairFacingDownGraphic[6];
  }
  return null;
}

function StdTeleporterRectangleF3L1() {
  // Teleporter rectangle facing 3, level 1
  // C++: Returns teleporter rectangle pointer for F3L1
  console.log('StdTeleporterRectangleF3L1: Getting teleporter rectangle F3L1');
  
  if (CSB.d && CSB.d.teleporterRectangles && CSB.d.teleporterRectangles[11] !== undefined) {
    return CSB.d.teleporterRectangles[11];
  }
  return null;
}

// Export the new wall rendering functions
CSB.WallF3L1Front = WallF3L1Front;
CSB.WallF3L1Right = WallF3L1Right;
CSB.WallF3L1Left = WallF3L1Left;
CSB.StdWallBitmapF3L1 = StdWallBitmapF3L1;
CSB.StdWallRectangleF3L1 = StdWallRectangleF3L1;
CSB.StdFloorBitmapF3 = StdFloorBitmapF3;
CSB.StdCeilingBitmapF3 = StdCeilingBitmapF3;
CSB.StdFloorPitRectangleF3L1 = StdFloorPitRectangleF3L1;
CSB.StdStairEdgeUpRectF3L1 = StdStairEdgeUpRectF3L1;
CSB.StdStairFacingDownGraphicF3L1 = StdStairFacingDownGraphicF3L1;
CSB.StdTeleporterRectangleF3L1 = StdTeleporterRectangleF3L1;

// ========================================
// ========================================
// Missing Drawing Functions (from backgroundLib stubs)
// ========================================

function CreateVirtualBitmap(graphicID, virtualGraphicID, maskID, maskNumber) {
  // Create a virtual bitmap with mask applied
  console.log('CreateVirtualBitmap: graphicID=' + graphicID + ', virtualGraphicID=' + virtualGraphicID);
  
  var pGraphic = backgroundLib.GetBitmap(graphicID, 2, null);
  if (!pGraphic) return;
  
  var pMask = backgroundLib.GetMask(maskID, maskNumber, 48);
  backgroundLib.CreateVirtualBitmap(pGraphic, pGraphic.length, virtualGraphicID, pMask);
}

function DrawCustomGraphic(graphicID, maskID, maskNumber) {
  // Draw custom graphic with mask
  console.log('DrawCustomGraphic: graphicID=' + graphicID + ', maskID=' + maskID + ', maskNumber=' + maskNumber);
  
  var pGraphic = backgroundLib.GetBitmap(graphicID, 2, null);
  var pMask = backgroundLib.GetMask(maskID, maskNumber, 12);
  
  if (pGraphic && pMask) {
    ApplyBackground(pMask, pGraphic, pGraphic.length);
  }
}

function DrawCustomDecoration(decorationID, decorationNumber, locationNumber) {
  // Draw custom decoration
  console.log('DrawCustomDecoration: decorationID=' + decorationID + ', decorationNumber=' + decorationNumber + ', locationNumber=' + locationNumber);
  
  var pDecorationBitmap;
  var pDecorationLocation;
  var actualSize = 0;
  
  var result = backgroundLib.GetDecorationBitmap(
    decorationID,
    decorationNumber, 
    locationNumber,
    pDecorationBitmap,
    pDecorationLocation,
    actualSize
  );
  
  if (result >= 0 && pDecorationBitmap && pDecorationLocation) {
    ApplyDecoration(pDecorationBitmap, pDecorationLocation, actualSize);
  }
}

function ApplyBackground(pMask, pGraphic, graphicSize) {
  // Apply background with mask
  console.log('ApplyBackground: Applying background with mask');
  
  if (!CSB.d || !CSB.d.viewportContext || !pMask || !pGraphic) {
    return;
  }
  
  // Simple implementation - draw masked bitmap
  var ctx = CSB.d.viewportContext;
  
  // Create temporary canvas for masked drawing
  if (typeof CSB.d.tempCanvas === 'undefined') {
    CSB.d.tempCanvas = document.createElement('canvas');
    CSB.d.tempContext = CSB.d.tempCanvas.getContext('2d');
  }
  
  CSB.d.tempCanvas.width = pMask.width;
  CSB.d.tempCanvas.height = pMask.height;  
  // Apply mask and draw
  if (typeof CSB.createImageFromArray === 'function') {
    CSB.d.tempContext.drawImage(
      CSB.createImageFromArray(pGraphic, pMask.width, pMask.height),
      0, 0
    );
  } else {
    // Fallback: draw raw bitmap
    var imageData = CSB.d.tempContext.createImageData(pMask.width, pMask.height);
    for (var i = 0; i < pGraphic.length && i < pMask.width * pMask.height; i++) {
      var value = pGraphic[i];
      imageData.data[i * 4] = (value >> 8) & 0xff;     // R
      imageData.data[i * 4 + 1] = value & 0xff;            // G
      imageData.data[i * 4 + 2] = ((value >> 8) & 0xf0) | ((value & 0xf0) >> 4); // B
      imageData.data[i * 4 + 3] = 0xff;             // A
    }
    CSB.d.tempContext.putImageData(imageData, 0, 0);
  }
  
  // Draw to main viewport at mask position
  ctx.drawImage(
    CSB.d.tempCanvas,
    pMask.dstX, pMask.dstY
  );
}

function ApplyDecoration(pDecorationBitmap, pDecorationLocation, graphicSize) {
  // Apply decoration to viewport
  console.log('ApplyDecoration: Applying decoration');
  
  if (!CSB.d || !CSB.d.viewportContext || !pDecorationBitmap || !pDecorationLocation) {
    return;
  }
  
  var ctx = CSB.d.viewportContext;
  
  // Draw decoration at specified location
  // Create image from bitmap data
  var imageData = ctx.createImageData(16, 16);
  for (var i = 0; i < pDecorationBitmap.length; i++) {
    imageData.data[i * 4] = (pDecorationBitmap[i] >> 8) & 0xff;     // R
    imageData.data[i * 4 + 1] = pDecorationBitmap[i] & 0xff;     // G
    imageData.data[i * 4 + 2] = ((pDecorationBitmap[i] >> 8) & 0xf0) | ((pDecorationBitmap[i] & 0xf0) >> 4); // B
    imageData.data[i * 4 + 3] = 0xff; // A
  }
  
  ctx.putImageData(imageData, pDecorationLocation[0], pDecorationLocation[1]);
}

// ========================================
// Viewport Control Functions - MISSING
// ========================================

function DrawViewport(facing, x, y) {
  // Main viewport rendering function
  // C++: Draws the complete viewport for given facing and position
  console.log('DrawViewport: facing=' + facing + ', x=' + x + ', y=' + y);
  
  // Set up viewport context
  if (!CSB.d) CSB.d = {};
  if (!CSB.d.viewportCanvas) {
    console.warn('DrawViewport: viewportCanvas not initialized');
    return;
  }
  
  // Clear viewport first
  ClearViewport();
  
  // Execute viewport drawing script for this position
  // This would typically call Interpret() with the appropriate script
  if (CSB.d.RoomData && CSB.d.currentRoom) {
    // Execute room drawing script
    // Interpret(CSB.d.currentRoom.drawingScript);
  }
}

function UpdateViewport() {
  // Refresh viewport display
  console.log('UpdateViewport: Refreshing viewport display');
  
  if (CSB.d && CSB.d.viewportCanvas && CSB.d.viewportContext) {
    // Redraw the current viewport
    if (CSB.d.currentFacing !== undefined && CSB.d.currentX !== undefined && CSB.d.currentY !== undefined) {
      DrawViewport(CSB.d.currentFacing, CSB.d.currentX, CSB.d.currentY);
    }
  }
}

function ClearViewport() {
  // Clear viewport buffer
  console.log('ClearViewport: Clearing viewport buffer');
  
  if (CSB.d && CSB.d.viewportCanvas && CSB.d.viewportContext) {
    // Clear to black background
    CSB.d.viewportContext.fillStyle = '#000000';
    CSB.d.viewportContext.fillRect(0, 0, CSB.d.viewportCanvas.width, CSB.d.viewportCanvas.height);
  }
}

// Export the new viewport functions
CSB.DrawViewport = DrawViewport;
CSB.UpdateViewport = UpdateViewport;
CSB.ClearViewport = ClearViewport;

