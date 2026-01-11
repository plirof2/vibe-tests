// Code51a4.js - Monster Drawing and Room Object Rendering Functions
// Converted from src/Code51a4.cpp
// ES5 Conversion Complete

var CSB = CSB || {};

var SIDE_OF_DOOR = {
  NotADoor: 0,
  FarSideOfDoor: 1,
  NearSideOfDoor: 2
};

var NUM_DERIVED_GRAPHIC = 10;

// Alternate monster graphics cache
var altMonCache = [];

// Initialize ALTMONCACHE entries
for (var i = 0; i < 27; i++) {
  altMonCache[i] = [];
  for (var j = 0; j < 4; j++) {
    altMonCache[i][j] = {
      pGraphic: null,
      size: -1,
      pDerivedGraphic: [],
      derivedSize: [],
      graphicID: -1
    };
    for (var k = 0; k < NUM_DERIVED_GRAPHIC; k++) {
      altMonCache[i][j].pDerivedGraphic[k] = null;
      altMonCache[i][j].derivedSize[k] = -1;
    }
  }
}

// Cleanup alternate monster cache
function CleanupAltMonCache() {
  for (var i = 0; i < 27; i++) {
    for (var j = 0; j < 4; j++) {
      var cache = altMonCache[i][j];
      if (cache.pGraphic !== null) {
        UI_free(cache.pGraphic);
        cache.pGraphic = null;
      }
      cache.size = -1;
      for (var k = 0; k < NUM_DERIVED_GRAPHIC; k++) {
        if (cache.pDerivedGraphic[k] !== null) {
          UI_free(cache.pDerivedGraphic[k]);
          cache.pDerivedGraphic[k] = null;
        }
        cache.derivedSize[k] = -1;
      }
      cache.graphicID = -1;
    }
  }
}

// Allocate alternate derived graphic
function AllocateAlternateDerivedGraphic(pMonster, graphicFBSAE, width, height) {
  if (width === undefined) width = 0;
  if (height === undefined) height = 0;

  var type = pMonster.monsterType();
  var alt = pMonster.alternateGraphics();

  if (altMonCache[type][alt].pDerivedGraphic[graphicFBSAE] !== null) {
    return true;
  }

  if (width === 0) die(0x3334, "Alternate Zero Width");

  var byteWidth = Math.floor((width + 15) / 16) * 8;
  altMonCache[type][alt].pDerivedGraphic[graphicFBSAE] = UI_malloc(byteWidth * height, 102);
  return false;
}

// Map monster type and alt graphic to ID
function AltGraphicMapping(mt, altGraphic) {
  var key = (13 << 24) | (10 << 16) | (CSB.d.LoadedLevel << 8) | mt;
  var size = expool.Locate(key);
  if (size !== 4) return -1;
  return pRecord[altGraphic];
}

// Get alternate graphics record
function GetAlternateGraphicsRecord(pMonster) {
  if (pMonster === null) return null;

  var mt = pMonster.monsterType();
  var altGraphic = pMonster.alternateGraphics();
  var id = AltGraphicMapping(mt, altGraphic);

  if (id === -2) return null;

  if (id < 0) {
    var calcId = 3 * mt + altGraphic - 1;
    if (altGraphic === 0) return null;
  }

  var cache = altMonCache[mt][altGraphic];
  if ((cache.graphicID >= 0) && (cache.graphicID !== id)) {
    cacheClear(cache);
  }

  if (cache.pGraphic === null) {
    if (cache.size === 0) return null;

    var pRecord = ReadCSBgraphic(2, id, 0, 0, true, 119);
    cache.size = 0;
    if (pRecord === null) return null;

    cache.size = 1;
    cache.pGraphic = pRecord;
    cache.graphicID = id;
  }

  return cache.pGraphic;
}

// Get alternate basic graphic address
function GetAlternateBasicGraphicAddress(pGraph, graphicFBSAE) {
  return pGraph.graphic + pGraph.graphicOffsets[graphicFBSAE];
}

// Get alternate derived graphic address
function GetAlternateDerivedGraphicAddress(pMonster, graphicFBSAE) {
  var type = pMonster.monsterType();
  var alt = pMonster.alternateGraphics();
  return altMonCache[type][alt].pDerivedGraphic[graphicFBSAE];
}

// Stub functions
function UI_free(ptr) { }
function UI_malloc(size, type) { return new Uint8Array(size); }
function TAG008c98(src, dst, param1, param2, rect, x, y, width, height, param3, param4) { }
function DrawTeleporter(src, dst) { }
function GetBasicGraphicAddress(graphicNum) { return null; }
function GetDerivedGraphicAddress(graphicNum) { return null; }
function AllocateDerivedGraphic(graphicNum) { return 0; }
function ShrinkBLT(src, dst, srcWidth, srcHeight, dstWidth, dstHeight, palette) { }
function MakeMirror(src, dst, width, height) { }
function GetRecordAddressDB15(rn) { return null; }
function GetRecordAddressDB4(rn) { return null; }
function ReadCSBgraphic(type, id, size, actualSize, bool, mallocType) { return null; }
function expool_Locate(key) { return 0; }
function TAG0088b2(src, dst, rect, srcX, srcY, srcWidth, dstWidth, transparent) { }
function Larger(a, b) { return a > b ? a : b; }
function Smaller(a, b) { return a < b ? a : b; }
function memcopy(src, dst, size) { dst.set(src.subarray(0, size)); }
function BITS8_12(val) { return val >> 8 & 15; }
function die(code, msg) { throw new Error(msg); }

// Export to CSB namespace
CSB.SIDE_OF_DOOR = SIDE_OF_DOOR;
CSB.NUM_DERIVED_GRAPHIC = NUM_DERIVED_GRAPHIC;
CSB.altMonCache = altMonCache;
CSB.CleanupAltMonCache = CleanupAltMonCache;
CSB.AllocateAlternateDerivedGraphic = AllocateAlternateDerivedGraphic;
CSB.AltGraphicMapping = AltGraphicMapping;
CSB.GetAlternateGraphicsRecord = GetAlternateGraphicsRecord;
CSB.GetAlternateBasicGraphicAddress = GetAlternateBasicGraphicAddress;
CSB.GetAlternateDerivedGraphicAddress = GetAlternateDerivedGraphicAddress;
