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

// Stub functions (to be implemented)
function GetCellFlags(x, y) { return 0; }
function FindFirstObject(x, y) { return RNeof; }
function TAG00a4a2(rslt, right, rear, left, facing, x, y, param) { }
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
function RandomWallDecoration(flag, num, x, y, val) { return 0; }
function SearchFootprints(x, y) { return 0; }
function GetExtendedCellFlag(level, x, y, flag) { return false; }
function IsPlayFileOpen() { return false; }
function UI_MessageBox(msg, title, type) { }

// Export to CSB namespace
CSB.graphicRoomTypes = graphicRoomTypes;
CSB.SummarizeStoneRoom = SummarizeStoneRoom;
CSB.SummarizeRoomInfo = SummarizeRoomInfo;
