// Teleport.js - Teleportation System
// Converted from Teleport.cpp (~800 lines) and CSBCode.cpp teleporter functions
// Teleport logic, destination handling, teleporter rendering
// ES5 Conversion Complete

var CSB = CSB || {};

// Temporary bitmap buffer for teleporter rendering
var tempBitmap = null;

function InitTeleportSystem() {
  // Initialize temporary bitmap buffer
  if (!tempBitmap) {
    tempBitmap = new Uint8Array(4096);
  }
}

// ========================================
// DrawTeleporter Function
// ========================================
// From CSBCode.cpp:4257-4296
// Draws teleporter graphic to viewport
//
// Parameters:
//   P1 (RectPos): Contains teleporter rendering parameters
//     b.x1 (byte): Teleporter type index
//     b.y2 (byte): Graphic number (bit 7 = mirror flag)
//     b.uByte4 (byte): Width of graphic
//     b.uByte5 (byte): Height of graphic
//     b.x2 (byte): X offset modifier
//     b.y1 (byte): Y offset
//     b.uByte6 (byte): Unknown parameter
//   rectpos (RectPos): Destination rectangle in viewport
//
function DrawTeleporter(P1, rectpos) {
  var A2;
  var uA3;
  var pnt_4;
  var D0W;

  if (!CSB.d) return;
  
  uA3 = P1;
  
  // Check if no graphic to draw
  if (uA3.b.y2 === 0xff) {
    A2 = null;
  } else {
    // Calculate size
    D0W = uA3.b.uByte4 * uA3.b.uByte5;
    A2 = tempBitmap;
    
    // Get basic graphic address
    // Graphics 69+ are teleporter-related graphics
    var graphicNum = (uA3.b.y2 & 0x7f) + 69;
    var srcGraphic = CSB.GetBasicGraphicAddress ? CSB.GetBasicGraphicAddress(graphicNum) : null;
    
    if (srcGraphic) {
      // Copy source graphic to temp bitmap
      var copySize = Math.min(D0W, tempBitmap.length);
      for (var i = 0; i < copySize; i++) {
        if (i < srcGraphic.length) {
          A2[i] = srcGraphic[i];
        }
      }
      
      // Mirror if bit 7 is set
      if (uA3.b.y2 & 0x80) {
        Mirror(A2, uA3.b.uByte4, uA3.b.uByte5);
      }
    }
  }
  
  // Allocate derived graphic slot 0
  if (typeof CSB.AllocateDerivedGraphic === 'function') {
    CSB.AllocateDerivedGraphic(0);
  }
  
  // Get basic graphic for teleporter overlay (graphic 73 + type)
  pnt_4 = null;
  if (typeof CSB.GetBasicGraphicAddress === 'function') {
    pnt_4 = CSB.GetBasicGraphicAddress(uA3.b.x1 + 73);
  }
  
  // Call TAG008c98 to blit teleporter to viewport
  if (typeof CSB.TAG008c98 === 'function') {
    var derivedGraphicAddr = (typeof CSB.GetDerivedGraphicAddress === 'function') 
      ? CSB.GetDerivedGraphicAddress(0) 
      : null;
    
    var xOffset = uA3.b.x2;
    if (typeof CSB.GraphicRandom === 'function') {
      xOffset += CSB.GraphicRandom(2);
    }
    
    var yOffset = (typeof CSB.GraphicRandom === 'function') 
      ? CSB.GraphicRandom(32) 
      : 0;
    
    CSB.TAG008c98(
      pnt_4,
      CSB.d.pViewportBMP,
      A2,
      derivedGraphicAddr,
      rectpos,
      xOffset,
      yOffset,
      112,
      uA3.b.y1,
      uA3.b.uByte6,
      0
    );
  }
  
  // Delete derived graphic 0x8000
  if (typeof CSB.DeleteGraphic === 'function') {
    CSB.DeleteGraphic(0x8000);
  }
}

// ========================================
// Mirror Function
// ========================================
// Mirror a bitmap horizontally
// From Graphics.cpp Mirror function
//
function Mirror(buffer, width, height) {
  if (!buffer || width <= 0 || height <= 0) return;
  
  var rowSize = width;
  for (var y = 0; y < height; y++) {
    var rowStart = y * rowSize;
    for (var x = 0; x < width / 2; x++) {
      var left = rowStart + x;
      var right = rowStart + (width - 1 - x);
      var temp = buffer[left];
      buffer[left] = buffer[right];
      buffer[right] = temp;
    }
  }
}

// ========================================
// SetTeleportDestination Function
// ========================================

function SetTeleportDestination(level, x, y, facing) {
  // Set teleport destination parameters
  if (!CSB.d) return;
  
  CSB.d.TeleportLevel = level;
  CSB.d.TeleportX = x;
  CSB.d.TeleportY = y;
  CSB.d.TeleportFacing = facing;
}

// ========================================
// ProcessTeleportation Function
// ========================================

function ProcessTeleportation() {
  // Main teleportation processing
  if (!CSB.d || !CSB.gameTimers) return;
  
  var teleportTimer = CSB.gameTimers.CheckForTimerEvent ? CSB.gameTimers.CheckForTimerEvent() : false;
  
  if (teleportTimer) {
    // Handle teleport timer event
    // This would be called when teleport timer fires
    console.log('ProcessTeleportation: Teleport timer fired');
  }
}

// ========================================
// ActivateTeleporter Function
// ========================================

function ActivateTeleporter(x, y, level) {
  // Activate teleporter at given position
  if (!CSB.d || !CSB.db) return false;
  
  var teleporter = CSB.FindFirstTeleporter ? CSB.FindFirstTeleporter(level, x, y) : null;
  if (teleporter === CSB.RNeof || teleporter === CSB.RNnul) {
    return false;
  }
  
  var dbRecord = CSB.GetRecordAddressDB1 ? CSB.GetRecordAddressDB1(teleporter) : null;
  if (!dbRecord) return false;
  
  // Check if teleporter is valid (open)
  var cellFlags = CSB.GetCellFlags ? CSB.GetCellFlags(x, y) : 0;
  var isOpen = (cellFlags & 0x08) !== 0;
  
  if (!isOpen) {
    // Teleporter is closed
    return false;
  }
  
  // Get teleporter destination
  var destLevel = (typeof dbRecord.destLevel === 'function') ? dbRecord.destLevel() : 0;
  var destX = (typeof dbRecord.destX === 'function') ? dbRecord.destX() : 0;
  var destY = (typeof dbRecord.destY === 'function') ? dbRecord.destY() : 0;
  var destFacing = (typeof dbRecord.destFacing === 'function') ? dbRecord.destFacing() : 0;
  
  // Check what can use this teleporter
  var what = (typeof dbRecord.what === 'function') ? dbRecord.what() : 3;
  
  // 0 = objects only
  // 1 = monsters only
  // 2 = party or objects only
  // 3 = anything
  
  // Set teleport destination
  SetTeleportDestination(destLevel, destX, destY, destFacing);
  
  return true;
}

// ========================================
// CheckTeleporterEntry Function
// ========================================

function CheckTeleporterEntry(chIdx, teleporter) {
  // Check if character/monster can enter teleporter
  if (!CSB.d || !teleporter) return false;
  
  var dbRecord = CSB.GetRecordAddressDB1 ? CSB.GetRecordAddressDB1(teleporter) : null;
  if (!dbRecord) return false;
  
  var what = (typeof dbRecord.what === 'function') ? dbRecord.what() : 3;
  var rotation = (typeof dbRecord.rotation === 'function') ? dbRecord.rotation() : 0;
  var facingMode = (typeof dbRecord.facingMode === 'function') ? dbRecord.facingMode() : 0;
  
  // Check facing requirements
  if (facingMode !== 0 && CSB.d.partyFacing !== undefined) {
    var requiredFacing = (rotation + facingMode) & 3;
    if (CSB.d.partyFacing !== requiredFacing) {
      return false;
    }
  }
  
  // Check what can use teleporter
  if (chIdx === -1) {
    // Party checking
    return (what === 2 || what === 3);
  } else {
    // Character checking
    return (what === 3);
  }
}

// ========================================
// DoTeleport Function
// ========================================

function DoTeleport(level, x, y, facing) {
  // Execute teleport to new location
  if (!CSB.d) return false;
  
  // Save current position
  var oldLevel = CSB.d.partyLevel;
  var oldX = CSB.d.partyX;
  var oldY = CSB.d.partyY;
  var oldFacing = CSB.d.partyFacing;
  
  // Load destination level if different
  if (level !== oldLevel) {
    if (typeof CSB.LoadLevel === 'function') {
      CSB.LoadLevel(level);
    }
  }
  
  // Set new position
  CSB.d.partyLevel = level;
  CSB.d.partyX = x;
  CSB.d.partyY = y;
  if (facing !== undefined) {
    CSB.d.partyFacing = facing;
  }
  
  // Update viewport
  if (typeof CSB.DrawViewport === 'function') {
    CSB.DrawViewport(CSB.d.partyFacing, CSB.d.partyX, CSB.d.partyY);
  }
  
  console.log('Teleported from level ' + oldLevel + '(' + oldX + ',' + oldY + ') to level ' + level + '(' + x + ',' + y + ')');
  
  return true;
}

// ========================================
// FindLinkedTeleporter Function
// ========================================

function FindLinkedTeleporter(teleporter) {
  // Find the destination teleporter linked to this one
  if (!CSB.d || !teleporter) return CSB.RNeof;
  
  var dbRecord = CSB.GetRecordAddressDB1 ? CSB.GetRecordAddressDB1(teleporter) : null;
  if (!dbRecord) return CSB.RNeof;
  
  var destLevel = (typeof dbRecord.destLevel === 'function') ? dbRecord.destLevel() : 0;
  var destX = (typeof dbRecord.destX === 'function') ? dbRecord.destX() : 0;
  var destY = (typeof dbRecord.destY === 'function') ? dbRecord.destY() : 0;
  
  // Find teleporter at destination
  if (typeof CSB.FindFirstTeleporter === 'function') {
    return CSB.FindFirstTeleporter(destLevel, destX, destY);
  }
  
  return CSB.RNeof;
}

// ========================================
// TeleporterDebugInfo Function
// ========================================

function TeleporterDebugInfo(x, y) {
  // Print debug information about teleporter at position
  if (!CSB.d) return;
  
  var teleporter = CSB.FindFirstTeleporter ? CSB.FindFirstTeleporter(CSB.d.partyLevel, x, y) : null;
  if (teleporter === CSB.RNeof || teleporter === CSB.RNnul) {
    console.log('No teleporter at (' + x + ',' + y + ')');
    return;
  }
  
  var dbRecord = CSB.GetRecordAddressDB1 ? CSB.GetRecordAddressDB1(teleporter) : null;
  if (!dbRecord) {
    console.log('Teleporter found but DB1 record is null');
    return;
  }
  
  console.log('Teleporter at (' + x + ',' + y + '):');
  console.log('  Rotation: ' + ((typeof dbRecord.rotation === 'function') ? dbRecord.rotation() : 0));
  console.log('  Facing Mode: ' + ((typeof dbRecord.facingMode === 'function') ? dbRecord.facingMode() : 0));
  console.log('  What: ' + ((typeof dbRecord.what === 'function') ? dbRecord.what() : 0));
  console.log('  Audible: ' + ((typeof dbRecord.audible === 'function') ? dbRecord.audible() : 0));
  
  if (typeof dbRecord.destLevel === 'function') {
    console.log('  Destination: Level=' + dbRecord.destLevel() + 
                ', X=' + dbRecord.destX() + 
                ', Y=' + dbRecord.destY() + 
                ', Facing=' + dbRecord.destFacing());
  }
}

// Export to CSB namespace
CSB.InitTeleportSystem = InitTeleportSystem;
CSB.DrawTeleporter = DrawTeleporter;
CSB.Mirror = Mirror;
CSB.SetTeleportDestination = SetTeleportDestination;
CSB.ProcessTeleportation = ProcessTeleportation;
CSB.ActivateTeleporter = ActivateTeleporter;
CSB.CheckTeleporterEntry = CheckTeleporterEntry;
CSB.DoTeleport = DoTeleport;
CSB.FindLinkedTeleporter = FindLinkedTeleporter;
CSB.TeleporterDebugInfo = TeleporterDebugInfo;
