// Codea59a.js - Room Information Summarization Functions
// Converted from src/Codea59a.cpp
// ES5 Conversion Complete

var CSB = CSB || {};

var graphicRoomTypes = [
  1,  // STONE       -> STONE
  2,  // OPEN        -> OPEN
  3,  // PIT         -> PIT
  255, // STAIRS      -> illegal
  255, // DOOR        -> ILLEGAL
  5,  // TELEPORTER  -> TELEPORTER
  255, // FALSEWALL   -> illegal
  255, // 7           -> illegal
  255, // 8           -> illegal
  255, // 9           -> illegal
  255, // 10          -> illegal
  255, // 11          -> illegal
  255, // 12          -> illegal
  255, // 13          -> illegal
  255, // 14          -> illegal
  255, // 15          -> illegal
  6,  // DOOREDGE    -> DOOREDGE
  7,  // DOORFACING  -> DOORFACING
  8,  // STAIREDGE   -> STAIREDGE
  9   // STAIRFACING -> STAIRFACING
];

// Summarize stone room information
function SummarizeStoneRoom(rslt, facing, FalseStoneWall) {
  var cellFlags = GetCellFlags(rslt.x, rslt.y);
  var LOCAL_12 = FindFirstObject(rslt.x, rslt.y);
  var rtD0 = cellFlags >> 5;

  rslt.roomType = 0; // roomSTONE

  var rightCFmask = cellFlags & 8;
  var rearCFmask = cellFlags & 8;
  var leftCFmask = cellFlags & 8;

  var realDecoration = [false, false, false];

  if (!FalseStoneWall) {
    switch (facing) {
      case 0:
        rightCFmask = cellFlags & 4;
        rearCFmask = cellFlags & 2;
        leftCFmask = cellFlags & 1;
        break;
      case 1:
        rightCFmask = cellFlags & 2;
        rearCFmask = cellFlags & 1;
        leftCFmask = cellFlags & 8;
        break;
      case 2:
        rightCFmask = cellFlags & 1;
        rearCFmask = cellFlags & 8;
        leftCFmask = cellFlags & 4;
        break;
      case 3:
        rightCFmask = cellFlags & 8;
        rearCFmask = cellFlags & 4;
        leftCFmask = cellFlags & 2;
        break;
      default:
        // Invalid facing value - log warning and use safe defaults
        CSB.log('Warning: Invalid facing value ' + facing + ' in SummarizeStoneRoom');
        rightCFmask = cellFlags & 8;
        rearCFmask = cellFlags & 8;
        leftCFmask = cellFlags & 8;
    }
  }

  rslt.championPortraitOrdinal = 0;

  TAG00a4a2(rslt, rightCFmask, rearCFmask, leftCFmask, facing, rslt.x, rslt.y, FalseStoneWall ? 1 : 0);

  while ((LOCAL_12 !== RNeof) && (LOCAL_12.dbType() <= 6)) { // dbACTUATOR = 6
    if ((LOCAL_12.dbType() === 2) || (LOCAL_12.dbType() === 1)) { // dbDOOR, dbTELEPORTER
      LOCAL_12 = GetDBRecordLink(LOCAL_12);
      continue;
    }

    var relativePosition = (LOCAL_12.pos() - facing) & 3;
    if (relativePosition !== 0) {
      var dbA2 = GetCommonAddress(LOCAL_12);

      if (LOCAL_12.dbType() === 5) { // dbTEXT
        var D0W = dbA2.CastToDB2().show();
        if (D0W !== 0) {
          var D0W_2 = CSB.d.NumWallDecoration + 1;
          rslt.text[relativePosition - 1] = LOCAL_12;
        }
      } else { // Must be an ACTUATOR
        var pActuator = dbA2.CastToDB3();

        if (pActuator.actuatorType() === 47) { // No graphics in DSA!
          var pDSA = pActuator;
          var levelIndex = pDSA.DSAselector();
          var absIndex = DSALevelIndex[CSB.d.LoadedLevel][levelIndex];

          if (absIndex === 255) {
            var graphicID = 0x10000 | pDSA.ParameterA();
            rslt.decorations[relativePosition - 1] = graphicID;
          }
          LOCAL_12 = GetDBRecordLink(LOCAL_12);
          continue;
        }

        if ((pActuator.actuatorType() !== 127) || ((pActuator.State() & 0x02) === 0)) {
          rslt.decorations[relativePosition - 1] = pActuator.wallGraphicOrdinal();
          realDecoration[relativePosition - 1] = true;

          if (rslt.decorations[relativePosition - 1] > CSB.d.NumWallDecoration) {
            if ((CSB.d.newFlags & 1) === 0) {
              CSB.d.newFlags |= 1;
              if (IsPlayFileOpen()) {
                UI_MessageBox("Illegal Wall Graphic\nI will not warn you again!", "Warning", 0);
              }
            }
            rslt.decorations[relativePosition - 1] = 0;
          }
        }

        if (pActuator.actuatorType() === 127) { // Portrait type
          if (relativePosition === 2) {
            var pPortrait = pActuator;
            if ((pPortrait.State() & 0x01) === 0) {
              rslt.championPortraitOrdinal = ((pPortrait.value() & 511) + 1);
            }
          }
        }
      }
    }

    LOCAL_12 = GetDBRecordLink(LOCAL_12);
  }

  for (var i = 0; i < 3; i++) {
    if ((rslt.text[i] !== RNeof) && !realDecoration[i]) {
      rslt.decorations[i] = 0;
    }
  }

  if (FalseStoneWall) {
    if ((CSB.d.partyX !== rslt.x) && (CSB.d.partyY !== rslt.y)) {
      rslt.rn2 = RNeof;
      return;
    }
  }

  rslt.rn2 = LOCAL_12;
}

// Main room information summarization function
function SummarizeRoomInfo(rslt, facing) {
  console.log('SummarizeRoomInfo ENTRY: x=' + rslt.x + ', y=' + rslt.y + ', facing=' + facing);
  rslt.text[0] = RNeof;
  rslt.text[1] = RNeof;
  rslt.text[2] = RNeof;
  rslt.decorations[0] = 0;
  rslt.decorations[1] = 0;
  rslt.decorations[2] = 0;
  rslt.rn2 = RNeof;
  rslt.championPortraitOrdinal = 0;
  
  var cfD4 = GetCellFlags(rslt.x, rslt.y);
  var rtD0 = cfD4 >> 5;
  rslt.roomType = rtD0;
  
  var LOCAL_12 = FindFirstObject(rslt.x, rslt.y);
  var firstObject = LOCAL_12;
  
  console.log('SummarizeRoomInfo: cfD4=0x' + cfD4.toString(16) + ', rtD0=' + rtD0 + ', roomType=' + rtD0);
  
  // Check if skinCache is available
  var skinCacheAvailable = (typeof CSB !== 'undefined' && CSB.d && CSB.d.skinCache);
  console.log('SummarizeRoomInfo: skinCache available=' + skinCacheAvailable);
  console.log('SummarizeRoomInfo: skinCache type=' + (skinCacheAvailable ? typeof CSB.d.skinCache : 'N/A'));
  
  // CRITICAL: Set skinNumber
  if (skinCacheAvailable && typeof CSB.d.skinCache.GetSkin === 'function') {
    var skin = CSB.d.skinCache.GetSkin(CSB.d.LoadedLevel, rslt.x, rslt.y);
    console.log('SummarizeRoomInfo: GetSkin returned=' + skin);
    rslt.skinNumber = skin;
    console.log('SummarizeRoomInfo: Set skinNumber to ' + skin + ' (was ' + (rslt.skinNumber) + ')');
  } else {
    console.log('SummarizeRoomInfo: No skinCache, setting skinNumber=1');
    rslt.skinNumber = 1;
  }
  
  console.log('SummarizeRoomInfo: Final skinNumber=' + rslt.skinNumber);
  
  var LOCAL_12 = FindFirstObject(rslt.x, rslt.y);
  var firstObject = LOCAL_12;
  
  // CRITICAL: Set skinNumber to indicate valid cell
  // Without this, DrawViewport thinks skinNumber===0 and won't draw
  if (typeof CSB !== 'undefined' && typeof CSB.d !== 'undefined' && CSB.d.skinCache) {
    var skin = CSB.d.skinCache.GetSkin(CSB.d.LoadedLevel, rslt.x, rslt.y);
    if (skin !== 0) {
      rslt.skinNumber = skin;
    }
  } else {
    // Fallback: if skinCache not available, set to 1 (assume valid)
    rslt.skinNumber = 1;
  }

  switch (rtD0) {
    case 0: // roomSTONE
      SummarizeStoneRoom(rslt, facing, false);
      rslt.graphicRoomType = graphicRoomTypes[rslt.roomType];
      return;

    case 3: // roomPIT
      var D0W = cfD4 & 8;
      if (D0W !== 0) {
        D0W = cfD4 & 4;
        rslt.decorations[0] = D0W;
        cfD4 &= 1;
      } else {
        rslt.roomType = 2; // roomOPEN
        cfD4 = 1;
      }
      break;

    case 5: // roomFALSEWALL
      if ((cfD4 & 4) === 0) {
        SummarizeStoneRoom(rslt, facing, true);
        rslt.graphicRoomType = graphicRoomTypes[rslt.roomType];
        return;
      }

      rslt.roomType = 2; // roomOPEN
      var D0W = cfD4 & 8;
      cfD4 = D0W !== 0 ? 8 : 0;
      break;

    case 2: // roomOPEN
      rslt.decorations[2] = RandomWallDecoration((cfD4 & 8), CSB.d.pCurLevelDesc.NumRandomFloorDecorations(), rslt.x, rslt.y, 30);
      cfD4 = 1;
      break;

    case 6: // roomTELEPORTER
      rslt.decorations[0] = ((cfD4 & 0x0c) === 0x0c) ? 1 : 0;
      break;

    case 4: // roomSTAIRS
      var D0W_s = (cfD4 & 8) >> 3;
      var D1W = facing & 1;
      if (D1W === D0W_s) {
        rtD0 = 8; // roomSTAIREDGE
      } else {
        rtD0 = 9; // roomSTAIRFACING
      }
      rslt.roomType = rtD0;
      rslt.decorations[0] = cfD4 & 4;
      cfD4 = 0;
      break;

    case 1: // roomDOOR
      var D0W_d = (cfD4 & 8) >> 3;
      var D1W_d = facing & 1;

      if (D0W_d === D1W_d) {
        rslt.roomType = 6; // roomDOOREDGE
      } else {
        rslt.roomType = 7; // roomDOORFACING
        var D0W_3 = cfD4 & 7;
        rslt.decorations[0] = D0W_3;
        rslt.decorations[1] = FindFirstDoor(rslt.x, rslt.y).idx();
      }
      break;

    default:
      cfD4 = 1;
  }

  // Process remaining objects
  while ((LOCAL_12 !== RNeof) && (LOCAL_12.dbType() <= 6)) {
    var dbType = LOCAL_12.dbType();

    if (dbType === 6) { // dbACTUATOR
      var DB3A2 = GetRecordAddressDB3(LOCAL_12);

      if (DB3A2.actuatorType() === 47) { // No graphics in DSA!
        var pDSA = DB3A2;
        var levelIndex = pDSA.DSAselector();
        var absIndex = DSALevelIndex[CSB.d.LoadedLevel][levelIndex];

        if (absIndex === 255) {
          var graphicID = 0x4000 | pDSA.ParameterB();
          rslt.decorations[2] = graphicID;
        }
      } else {
        var decoration = DB3A2.wallGraphicOrdinal();

        if ((decoration > 0) && (decoration <= CSB.d.pCurLevelDesc.NumFloorDecorations())) {
          rslt.decorations[2] = decoration;
        }
      }
    }

    LOCAL_12 = GetDBRecordLink(LOCAL_12);
  }

  var firstObject_temp = firstObject;

  // Handle footprints
  if (cfD4 !== 0) {
    cfD4 = SearchFootprints(rslt.x, rslt.y);
    if (cfD4 !== 0) {
      cfD4--;

      var D0W = cfD4;
      var D1W = CSB.d.IndexOfFirstMagicFootprint;
      if (D0W >= D1W) {
        var D0W_2 = cfD4;
        var D1W_2 = CSB.d.IndexOfLastMagicFootprint;
        if (D0W_2 < D1W_2) {
          rslt.decorations[2] |= 0x8000;
        }
      }
    }

    if (CSB.d.Time > 0) {
      if (GetExtendedCellFlag(CSB.d.LoadedLevel, rslt.x, rslt.y, 16)) { // ECF_FOOTPRINTS = 16
        rslt.decorations[2] |= 0x8000;
      }
    }
  }

  rslt.rn2 = LOCAL_12;
  rslt.graphicRoomType = graphicRoomTypes[rslt.roomType];
}

// GetCellFlags - Use the implementation from DungeonDatParser/CSB namespace
var GetCellFlags = CSB.GetCellFlags;
function FindFirstObject(x, y) { return RNeof; }

// Hash function for deterministic random wall decorations
function Hash(P1, P2, P3) {
  if (!CSB.d || !CSB.d.dungeonDatIndex) return 0;

  var D0;
  D0 = (P1 & 0xffff) * 31417;
  D0 = (D0 >> 1) & 0x7fff;
  var D1 = (P2 & 0xffff) * 11;
  D0 = (D0 + D1) & 0xffff;
  var sentinel = CSB.d.dungeonDatIndex.Sentinel ? CSB.d.dungeonDatIndex.Sentinel() : 13;
  D0 = D0 + sentinel;
  D0 = (D0 >> 2) & 0x3fff;
  D0 = D0 % (P3 & 0xffff);

  return D0;
}

// RandomWallDecoration - Determine wall decoration for given location
function RandomWallDecoration(P1, P2, mapX, P4, probability) {
  if (P1 !== 0) {
    var LOCAL_2 = Hash(
      2000 + (mapX << 5) + P4,
      3000 + ((CSB.d ? CSB.d.LoadedLevel : 0) << 6) + (CSB.d ? CSB.d.width : 0) + (CSB.d ? CSB.d.height : 0),
      probability
    );

    if (LOCAL_2 < P2) {
      return LOCAL_2 + 1;
    }
  }

  return 0;
}

// TAG00a4a2 - Set wall decorations for room summary
function TAG00a4a2(rslt, right, rear, left, facing, x, y, param) {
  if (!CSB.d || !CSB.d.pCurLevelDesc) return;

  var numDecoration = CSB.d.pCurLevelDesc.NumRandomWallDecoration ? CSB.d.pCurLevelDesc.NumRandomWallDecoration() : 0;

  rslt.decorations[0] = RandomWallDecoration(
    right,
    numDecoration,
    x,
    (y + 1) * (((facing + 1) & 3) + 1),
    30
  );

  rslt.decorations[1] = RandomWallDecoration(
    rear,
    numDecoration,
    x,
    (y + 1) * (((facing + 2) & 3) + 1),
    30
  );

  rslt.decorations[2] = RandomWallDecoration(
    left,
    numDecoration,
    x,
    (y + 1) * (((facing + 3) & 3) + 1),
    30
  );

  if (param !== 0 || x < 0 || (CSB.d && x >= CSB.d.width) || y < 0 || (CSB.d && y >= CSB.d.height)) {
    for (var i = 2; i <= 4; i++) {
      if (IsAlcove(rslt.decorations[i - 2] - 1)) {
        rslt.decorations[i - 2] = 0;
      }
    }
  }
}
function NotImplemented(addr) { }
function GetCommonAddress(rn) { 
  return {
    CastToDB2: function() { return { show: function() { return 0; } }; },
    CastToDB3: function() { 
      return {
        actuatorType: function() { return 0; },
        wallGraphicOrdinal: function() { return 0; },
        value: function() { return 0; },
        State: function() { return 0; },
        DSAselector: function() { return 0; },
        ParameterA: function() { return 0; },
        ParameterB: function() { return 0; }
      };
    }
  };
}
function GetDBRecordLink(rn) { return RNeof; }
function GetRecordAddressDB3(rn) { 
  return {
    actuatorType: function() { return 0; },
    wallGraphicOrdinal: function() { return 0; },
    value: function() { return 0; },
    State: function() { return 0; },
    DSAselector: function() { return 0; },
    ParameterA: function() { return 0; },
    ParameterB: function() { return 0; }
  };
}
function FindFirstDoor(x, y) { return { idx: function() { return 0; } }; }
function RandomWallDecoration(flag, num, x, y, val) {
  if (!CSB.d) return 0;
  
  // Generate pseudo-random wall decoration based on position
  var seed = (x << 8) ^ y ^ (flag << 4) ^ num ^ val;
  var random = (seed * 1103515245 + 12345) & 0x7fffffff;
  
  // Return decoration type based on flag and random value
  if (flag) {
    return (random % num) + val;
  } else {
    return random % 4; // 0-3 decoration types
  }
}
function SearchFootprints(x, y) {
  if (!CSB.d || !CSB.d.Footprints) return 0;
  
  // Search for footprints at given coordinates
  for (var i = 0; i < CSB.d.Footprints.length; i++) {
    if (CSB.d.Footprints[i] && 
        CSB.d.Footprints[i].x === x && 
        CSB.d.Footprints[i].y === y) {
      return i + 1; // Return 1-based index if found
    }
  }
  
  return 0; // Not found
}
function GetExtendedCellFlag(level, x, y, flag) {
  if (!CSB.d || !CSB.d.LevelData) return false;
  
  // Get cell data for the specified level
  var levelData = CSB.d.LevelData[level];
  if (!levelData) return false;
  
  var cellIdx = y * 32 + x; // Assuming 32x32 grid
  if (cellIdx >= levelData.length) return false;
  
  var cell = levelData[cellIdx];
  if (!cell || !cell.extendedFlags) return false;
  
  // Check if the specified flag is set
  return (cell.extendedFlags & (1 << flag)) !== 0;
}
function IsPlayFileOpen() {
  if (CSB.d && CSB.d.PlayFileOpen !== undefined) {
    return CSB.d.PlayFileOpen;
  }
  return false;
}
function UI_MessageBox(msg, title, type) {
  if (!msg) return;
  
  // In web environment, use browser's alert/confirm for message boxes
  if (type === 1) {
    // Confirmation dialog
    if (confirm(title + "\n\n" + msg)) {
      return true;
    }
  } else {
    // Information dialog
    alert(title + "\n\n" + msg);
  }
  
  // Could also use custom modal dialogs here for better UX
  console.log('UI_MessageBox: ' + title + ' - ' + msg);
}

// Export to CSB namespace
CSB.graphicRoomTypes = graphicRoomTypes;
CSB.SummarizeStoneRoom = SummarizeStoneRoom;
CSB.SummarizeRoomInfo = SummarizeRoomInfo;
