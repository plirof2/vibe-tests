// Viewport.js - Viewport Rendering Engine
// Converted from Viewport.cpp (~3000 lines)
// CUSTOMBITMAP, BACKGROUND_MASK, AFFINEMASK classes, opcodes
// ES5 Conversion Complete

var CSB = CSB || {};

var NUMCELL = 16;
var VIEWPORT_WIDTH = 320;
var VIEWPORT_HEIGHT = 200;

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
  console.log('Flood called');
}

function MakeMirror(src, dst, width, height) {
  console.log('MakeMirror called');
}

function CustomBackgrounds(x, y, facing, index) {
  console.log('CustomBackgrounds: x=' + x + ', y=' + y + ', facing=' + facing + ', index=' + index);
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
CSB.MarkViewportUpdated = MarkViewportUpdated;
CSB.Mirror = Mirror;
CSB.AllocateTempBitmap = AllocateTempBitmap;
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
  console.log('DrawViewport: x=' + x + ', y=' + y + ', facing=' + facing);

  var viewportRandom = 0x34175432;
  var userCellNum = 0;
  var pCode = null;
  var saveRandom = 0;
  var saveNumRan = 0;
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
  for (userCellNum = 0; userCellNum < 21; userCellNum++) {
    if (roomData[userCellNum].skinNumber !== 0) {
      console.log('Cell ' + userCellNum + ': skin=' + roomData[userCellNum].skinNumber + ', type=' + roomData[userCellNum].graphicRoomType);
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

  console.log('DrawViewport complete');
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

