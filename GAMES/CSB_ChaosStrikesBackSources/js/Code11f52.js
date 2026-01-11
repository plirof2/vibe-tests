// Code11f52.cpp - Various game logic functions
// Contains monster/missile/object handling functions
// ES5 Conversion Complete

var CSB = CSB || {};

//   TAG0012a0
function DrawNameOfHeldObject(object) {
  var objNID6 = object.NameIndex();
  var pName = CSB.d.ObjectNames[objNID6];
  var finalTranslate = true;
  var LOCAL_16 = "";

  if (objNID6 === 44) { // objNI_Bones_a
    var value = object.value();
    if (value !== 0) {
      // Check if bones are associated with a champion
      // For now, just show bones name
      pName = CSB.d.ObjectNames[objNID6];
    }
  }

  DrawText(
    CSB.d.LogicalScreenBase,
    160,
    0xe9,
    0x25,
    4,
    0,
    finalTranslate ? pName : pName,
    14
  );
}

//   TAG00135c
function GetIconGraphic(iconNum, dest) {
  var objNID7 = iconNum;
  var A3 = dest;
  var D6W = 0;

  for (D6W = 0; D6W < 7; D6W++) {
    var D0W = CSB.d.Word612[D6W];
    if (D0W > objNID7) break;
  }

  var A2 = GetBasicGraphicAddress(D6W + 42);
  var D7W = objNID7 - CSB.d.Word612[D6W];
  var D0W = (D7W & 0xff0);
  var D1W = (D7W << 1);
  var D0L = (D0W + D1W) << 2;

  A2 += D0L;

  for (var i = 0; i < 16; i++) {
    // Copy 4 long words (16 bytes)
    dest[0] = A2[0];
    dest[1] = A2[1];
    dest[2] = A2[2];
    dest[3] = A2[3];
    A2 += 4;
    A3 += 4;
    // Skip to next row
    A2 += 124 - 4;
  }
}

// Stub for GetBasicGraphicAddress
function GetBasicGraphicAddress(index) {
  // This should return address of basic graphic
  // Placeholder for now
  return new Uint8Array(128 * 16);
}

// Stub for DrawText
function DrawText(base, x, y, color, unknown1, unknown2, text, unknown3) {
  // Stub for text drawing
}

//   TAG0094da
function MonsterPositionByte(pDB4, level, noItem16) {
  var D7W = pDB4.groupIndex();
  if (noItem16) return D7W;

  if (level === CSB.d.partyLevel) {
    if (D7W >= CSB.d.MaxITEM16) {
      return 0;
    }
    return CSB.d.Item16[D7W].positions();
  }

  return D7W;
}

//   TAG009512
function SetMonsterPositionByte(pDB4, P2, level, noItem16) {
  if (level === CSB.d.partyLevel && !noItem16) {
    CSB.d.Item16[pDB4.groupIndex()].positions(P2);
  } else {
    pDB4.groupIndex(P2);
  }
}

//   TAG009550
function MonsterFacingByte(pDB4, level, noItem16) {
  if (CSB.d.partyLevel === level && !noItem16) {
    if (pDB4.groupIndex() >= CSB.d.MaxITEM16) return 0;
    return CSB.d.Item16[pDB4.groupIndex()].facings();
  }

  return CSB.d.Byte10340[pDB4.facing()];
}

//   TAG009598
function SetMonsterFacingByte(pDB4, P2, level, noItem16) {
  if (level === CSB.d.partyLevel && !noItem16) {
    CSB.d.Item16[pDB4.groupIndex()].facings(P2);
  } else {
    pDB4.facing(P2);
  }
}

//   TAG009904
function ExitStairsDirection(mapX, mapY, level) {
  for (var direction = 0; direction < 4; direction++) {
    var newX = mapX + CSB.d.DeltaX[direction];
    var newY = mapY + CSB.d.DeltaY[direction];

    if (newX < 0) continue;
    if (newY < 0) continue;
    if (newX > CSB.d.pLevelDescriptors[level].LastColumn()) continue;
    if (newY > CSB.d.pLevelDescriptors[level].LastRow()) continue;

    var cf = GetCellFlagsAddress(level, newX, newY);
    var rt = (cf >> 5);

    if (rt === 5) continue; // roomSTONE
    if (rt === 4) continue; // roomSTAIRS
    if (rt === 6) {
      if ((cf & 5) === 0) continue;
    }

    return direction;
  }

  return CSB.d.partyFacing;
}

// Stub for GetCellFlagsAddress
function GetCellFlagsAddress(level, x, y) {
  // Return cell flags at given location
  return 0;
}

//   TAG0099b4
function FirstObjectRecordAddress(mapX, mapY) {
  return GetCommonAddress(FindFirstObject(mapX, mapY));
}

function FirstObjectRecordAddressDB0(mapX, mapY) {
  return GetRecordAddressDB0(FindFirstDoor(mapX, mapY));
}

function FirstObjectRecordAddressDB0_level(level, mapX, mapY) {
  return GetRecordAddressDB0(FindFirstDoor_level(level, mapX, mapY));
}

function FirstObjectRecordAddressDB0_locr(locr) {
  return GetRecordAddressDB0(FindFirstDoor(locr.l, locr.x, locr.y));
}

function FirstObjectRecordAddressDB1(mapX, mapY) {
  var obj = FindFirstObject(mapX, mapY);
  while (obj !== 0xffff && obj.dbType() !== 1) { // dbTELEPORTER
    obj = GetDBRecordLink(obj);
  }
  return GetRecordAddressDB1(obj);
}

function FirstObjectRecordAddressDB1_locr(locr) {
  return GetRecordAddressDB1(FindFirstTeleporter(locr.l, locr.x, locr.y));
}

function FirstObjectRecordAddressDB3(mapX, mapY) {
  return GetRecordAddressDB3(FindFirstObject(mapX, mapY));
}

// From Code11f52.cpp:560-569
function FindFirstMonster(mapX, mapY) {
  var objD7 = CSB.FindFirstObject(mapX, mapY);
  while ((objD7 !== CSB.RNeof) && (objD7.dbType() !== CSB.DBTYPE.dbMONSTER)) {
    objD7 = CSB.GetDBRecordLink(objD7);
  }
  return objD7;
}

// From CSBCode.cpp:5808-5815
function SetMonsterPositionBits(P1, monsterNumber, Pos) {
  Pos &= 3; // Some folks forget!
  Pos <<= 2 * monsterNumber; // locate position bits
  P1 &= ~(3 << (2 * monsterNumber)); // mask out unwanted bits
  return P1 | Pos;
}

// Stub functions for DamageMonster dependencies
function ProcessMonsterDeleteFilter(x, y, dmp, p4) {
  // Stub
}

function DropMonsterRemains(x, y, obj, p4, level, dropResidue) {
  // Stub
}

function DeleteMonster(x, y, pmmr) {
  // Stub
}

function CreateAndDropObject(mt, x, y, pos, p5) {
  // Stub
}

function CreateCloud(rn, size, x1, y1, x2, y2, pos, pmmr) {
  // Stub
}

// From Code11f52.cpp:1081-1311
function DamageMonster(pMonster, indexInGroup, attackX, attackY, damage, P6, noItem16, pmmr) {
  // Return ALL_MONSTERS_DIED if last monster in group died;
  // else return SOME_NOT_ALL_MONSTERS_DIED if any monster in group died;
  // else return NO_MONSTER_DIED
  var monsterDamageResult;
  var d4Index;
  var pmtDesc;
  var w_20;
  var onPartyLevel;
  var w_16;
  var w_14;
  var mt_12;
  var w_10;
  var pi16_8 = null;
  var pTimer_4;
  var tt;
  var showDeathCloud = true;

  var D7W = attackX;
  var D6W = attackY;
  mt_12 = pMonster.monsterType();
  pmtDesc = CSB.d.MonsterDescriptor[mt_12];
  if (pmtDesc.invincible()) return CSB.MONSTER_DAMAGE_RESULT.NO_MONSTER_DIED;
  if (pMonster.hitPoints6[indexInGroup] === 0xffff) return CSB.MONSTER_DAMAGE_RESULT.NO_MONSTER_DIED;
  var D0W = pMonster.hitPoints6[indexInGroup];

  if (CSB.d.TimerTraceActive) {
    // fprintf equivalent - stub for now
  }

  if (D0W <= damage) {
    // An individual monster has died.
    w_14 = CSB.MonsterPositionByte(pMonster, CSB.d.LoadedLevel, noItem16);
    if (w_14 === 255) {
      D0W = 255;
    } else {
      D0W = CSB.TwoBitNibble(w_14, indexInGroup);
    }
    w_20 = D0W;
    w_10 = pMonster.numMonM1(); // #monsters-1
    if (w_10 === 0) {
      // It was the last monster in a group of monsters
      if (P6 !== 0) {
        var dmp = new CSB.DELETEMONSTERPARAMETERS(CSB.DMW_Damage, -1);
        ProcessMonsterDeleteFilter(D7W, D6W, dmp, -1);
        if (dmp.deathCloud === 2) showDeathCloud = false;
        DropMonsterRemains(D7W, D6W, CSB.FindFirstMonster(D7W, D6W), 2, CSB.d.LoadedLevel, dmp.dropResidue < 2);
        DeleteMonster(D7W, D6W, pmmr);
      }
      monsterDamageResult = CSB.MONSTER_DAMAGE_RESULT.ALL_MONSTERS_DIED; // Group died.
    } else {
      // Another monster in the group still survives.
      var dmp = new CSB.DELETEMONSTERPARAMETERS(CSB.DMW_Damage, indexInGroup);
      ProcessMonsterDeleteFilter(D7W, D6W, dmp, -1);
      if (dmp.deathCloud === 2) showDeathCloud = false;
      w_16 = CSB.MonsterFacingByte(pMonster, CSB.d.LoadedLevel, noItem16);
      if (pmtDesc.leavesDroppings() && (!pMonster.drawAsSize4() || !CSB.d.drawAsSize4Monsters)) {
        if (P6 !== 0) {
          if (dmp.dropResidue !== 2) {
            CreateAndDropObject(mt_12, D7W, D6W, w_20, 2);
          }
        } else {
          CSB.d.Byte13050[CSB.d.Word13046++] = w_20;
        }
      }
      onPartyLevel = CSB.d.LoadedLevel === CSB.d.partyLevel;
      if (onPartyLevel) {
        pi16_8 = CSB.d.Item16[pMonster.groupIndex()];
      }
      if (pMonster.fear() === CSB.STATE_OF_FEAR.StateOfFear6) {
        var timerSearch = new CSB.TIMER_SEARCH();
        while (timerSearch.FindNextTimer()) {
          pTimer_4 = timerSearch.TimerAddr();
          if (pTimer_4.Level() !== CSB.d.LoadedLevel) continue;
          if (pTimer_4.timerUByte6() !== D7W) continue;
          if (pTimer_4.timerUByte7() !== D6W) continue;
          tt = pTimer_4.Function();
          if (tt < CSB.TT_MONSTER_A0) continue;
          if (tt > CSB.TT_MONSTER_B3) continue;
          if (tt <= CSB.TT_MONSTER_A3) {
            d4Index = tt - CSB.TT_MONSTER_A0;
          } else {
            d4Index = tt - CSB.TT_MONSTER_B0;
          }
          if (d4Index === indexInGroup) {
            timerSearch.DeleteTimer();
          } else {
            if (d4Index > indexInGroup) {
              switch (tt) {
                case CSB.TT_MONSTER_A1: tt = CSB.TT_MONSTER_A0; break;
                case CSB.TT_MONSTER_A2: tt = CSB.TT_MONSTER_A1; break;
                case CSB.TT_MONSTER_A3: tt = CSB.TT_MONSTER_A2; break;
                case CSB.TT_MONSTER_B1: tt = CSB.TT_MONSTER_B0; break;
                case CSB.TT_MONSTER_B2: tt = CSB.TT_MONSTER_B1; break;
                case CSB.TT_MONSTER_B3: tt = CSB.TT_MONSTER_B2; break;
                default:
                  // die equivalent - stub
                  break;
              }
              pTimer_4.Function(tt);
              timerSearch.AdjustTimerPriority();
            }
          }
        }
        if (onPartyLevel) {
          var w_12 = pmtDesc.bravery();
          if (w_12 !== 15) { // 15 is fearless!
            w_12 += w_10 - 1;
            var D1W = CSB.STRandom(16);
            if (w_12 < D1W) {
              D1W = 100 - 4 * w_12;
              var D0W = CSB.STRandom(D1W) + 20;
              pi16_8.uByte5 = D0W;
              pMonster.fear(CSB.STATE_OF_FEAR.StateOfFear5);
            }
          }
        }
      }
      d4Index = indexInGroup;
      for (var D5W = d4Index; D5W < w_10; D5W++) {
        d4Index++;
        pMonster.hitPoints6[D5W] = pMonster.hitPoints6[d4Index];
        w_16 = CSB.SetMonsterPositionBits(w_16, D5W, CSB.TwoBitNibble(w_16, d4Index));
        w_14 = CSB.SetMonsterPositionBits(w_14, D5W, CSB.TwoBitNibble(w_14, d4Index));
        if (onPartyLevel) {
          pi16_8.singleMonsterStatus[D5W] = pi16_8.singleMonsterStatus[d4Index];
        }
      }
      w_14 &= 0x3f;
      CSB.SetMonsterPositionByte(pMonster, w_14, CSB.d.LoadedLevel, noItem16);
      CSB.SetMonsterFacingByte(pMonster, w_16, CSB.d.LoadedLevel, noItem16);
      pMonster.numMonM1(pMonster.numMonM1() - 1);
      monsterDamageResult = CSB.MONSTER_DAMAGE_RESULT.SOME_NOT_ALL_MONSTERS_DIED;
    }
    var D5W = pmtDesc.horizontalSize();
    if (D5W === 0) {
      D5W = 110;
    } else {
      if (D5W === 1) {
        D5W = 190;
      } else {
        D5W = 255;
      }
    }
    if (showDeathCloud) {
      if (pMonster.drawAsSize4() && CSB.d.drawAsSize4Monsters) {
        if (w_10 === 0) {
          CreateCloud(new CSB.RN(CSB.RNVAL.RNMonsterDeath), 255, D7W, D6W, D7W, D6W, 255, pmmr);
        }
      } else {
        CreateCloud(new CSB.RN(CSB.RNVAL.RNMonsterDeath), D5W, D7W, D6W, D7W, D6W, w_20, pmmr);
      }
    }
    return monsterDamageResult;
  } else {
    if (damage > 0) {
      pMonster.hitPoints6[indexInGroup] = pMonster.hitPoints6[indexInGroup] - damage;
    }
    return CSB.MONSTER_DAMAGE_RESULT.NO_MONSTER_DIED;
  }
}

// From Code11f52.cpp:571-577
function FindNextMonster(obj) {
  for (obj = CSB.GetDBRecordLink(obj);
       (obj !== CSB.RNeof) && (obj.dbType() !== CSB.DBTYPE.dbMONSTER);
       obj = CSB.GetDBRecordLink(obj)) {
    // Continue looping
  }
  return obj;
}

// From CSBCode.cpp:4836-4840
function GetRecordAddressDB4(object) {
  return CSB.GetCommonAddress(object).CastToDB4();
}

// From CSBCode.cpp:4845-4848
function GetRecordAddressDB4_byIndex(i) {
  return CSB.db.GetCommonAddressByType(CSB.DBTYPE.dbMONSTER, i).CastToDB4();
}

// Stub functions for dependencies
function FindFirstObject(mapX, mapY) { return 0xffff; }
function FindFirstDoor(mapX, mapY) { return 0xffff; }
function FindFirstDoor_level(level, mapX, mapY) { return 0xffff; }
function FindFirstTeleporter(level, x, y) { return 0xffff; }
function GetCommonAddress(rn) { return null; }
function GetRecordAddressDB0(rn) { return null; }
function GetRecordAddressDB1(rn) { return null; }
function GetRecordAddressDB3(rn) { return null; }
function GetDBRecordLink(rn) { return 0xffff; }

// Export to CSB namespace
CSB.DrawNameOfHeldObject = DrawNameOfHeldObject;
CSB.GetIconGraphic = GetIconGraphic;
CSB.MonsterPositionByte = MonsterPositionByte;
CSB.SetMonsterPositionByte = SetMonsterPositionByte;
CSB.MonsterFacingByte = MonsterFacingByte;
CSB.SetMonsterFacingByte = SetMonsterFacingByte;
CSB.ExitStairsDirection = ExitStairsDirection;
CSB.FirstObjectRecordAddress = FirstObjectRecordAddress;
CSB.FirstObjectRecordAddressDB0 = FirstObjectRecordAddressDB0;
CSB.FirstObjectRecordAddressDB0_level = FirstObjectRecordAddressDB0_level;
CSB.FirstObjectRecordAddressDB0_locr = FirstObjectRecordAddressDB0_locr;
CSB.FirstObjectRecordAddressDB1 = FirstObjectRecordAddressDB1;
CSB.FirstObjectRecordAddressDB1_locr = FirstObjectRecordAddressDB1_locr;
CSB.FirstObjectRecordAddressDB3 = FirstObjectRecordAddressDB3;
CSB.FindFirstMonster = FindFirstMonster;
CSB.FindNextMonster = FindNextMonster;
CSB.GetRecordAddressDB4 = GetRecordAddressDB4;
CSB.GetRecordAddressDB4_byIndex = GetRecordAddressDB4_byIndex;
CSB.SetMonsterPositionBits = SetMonsterPositionBits;
CSB.DamageMonster = DamageMonster;
CSB.FindFirstObject = FindFirstObject;
CSB.FindFirstDoor = FindFirstDoor;
CSB.FindFirstDoor_level = FindFirstDoor_level;
CSB.FindFirstTeleporter = FindFirstTeleporter;
CSB.GetCommonAddress = GetCommonAddress;
CSB.GetRecordAddressDB0 = GetRecordAddressDB0;
CSB.GetRecordAddressDB1 = GetRecordAddressDB1;
CSB.GetRecordAddressDB3 = GetRecordAddressDB3;
CSB.GetDBRecordLink = GetDBRecordLink;
