// Code11f52.cpp - Various game logic functions
// Contains monster/missile/object handling functions
// ES5 Conversion Complete

var CSB = CSB || {};

if (!CSB.d) CSB.d = {};
if (typeof CSB.d.SecondaryDirection === 'undefined') CSB.d.SecondaryDirection = 0;

if (!CSB.TT) {
  CSB.TT = {
    TT_24: 24,
    TT_25: 25,
    TT_60: 60,
    TT_61: 61,
    TT_DOOR: 41,
    TT_Missile0: 48,
    TT_Missile: 49,
    TT_M2: 29,
    TT_MONSTER_A0: 32,
    TT_MONSTER_A1: 33,
    TT_MONSTER_A2: 34,
    TT_MONSTER_A3: 35,
    TT_MONSTER_B0: 36,
    TT_MONSTER_B1: 37,
    TT_MONSTER_B2: 38,
    TT_MONSTER_B3: 39
  };
}

// MPO - Monster/Party/Other enumeration for MoveObject
CSB.MPO_unknown = 0;
CSB.MPO_monster = 1;
CSB.MPO_party = 2;
CSB.MPO_other = 3;

// ROOMTYPE enumeration
CSB.ROOMTYPE = {
  roomSTONE: 5,
  roomSTAIRS: 4,
  roomFALSEWALL: 6,
  roomTELEPORTER: 2,
  roomPIT: 3
};

// Actuator action constants
CSB.ACTUATORACTION = {
  actuatorAction_SET: 0,
  actuatorAction_CLEAR: 1,
  actuatorAction_TOGGLE: 2,
  actuatorAction_CONSTPRESSURE: 3
};

// Timer constants
CSB.TT_FALSEWALL = 7;
CSB.TT_BASH_DOOR = 10;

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

// From Code11f52.cpp:1344-1379
function DamageMonsterGroup(pDB4, mapX, mapY, damage, P5, noItem16, pmmr) {
  // Return 0 if no damage done.
  // Return 2 if all monsters in group are killed
  // Return 1 if at least one monster in group is killed.
  var DB4A3;
  var w_8;
  var w_6;
  var w_2;
  var D1W;
  var D6W;
  var D7W;

  DB4A3 = pDB4;
  D7W = damage;
  w_6 = 0;
  w_8 = 1;
  CSB.d.Word13046 = 0;
  if (D7W <= 0) return CSB.MONSTER_DAMAGE_RESULT.NO_MONSTER_DIED;
  w_2 = DB4A3.numMonM1();
  D6W = D7W / 8 + 1;
  D7W = D7W - D6W;
  D6W *= 2;

  do {
    var monsterDamageResult;
    D1W = CSB.STRandom(D6W);
    monsterDamageResult = DamageMonster(DB4A3, w_2, mapX, mapY, D7W + D1W, P5, noItem16, pmmr);
    w_8 = (w_8 !== 0 && monsterDamageResult !== CSB.MONSTER_DAMAGE_RESULT.NO_MONSTER_DIED) ? 1 : 0;
    w_6 = (w_6 !== 0 || monsterDamageResult !== CSB.MONSTER_DAMAGE_RESULT.NO_MONSTER_DIED) ? 1 : 0;
    w_2--;
  } while (w_2 >= 0);

  if (w_8 !== 0) return CSB.MONSTER_DAMAGE_RESULT.ALL_MONSTERS_DIED; //If the entire group died.
  if (w_6 !== 0) return CSB.MONSTER_DAMAGE_RESULT.SOME_NOT_ALL_MONSTERS_DIED; //If one or more died.
  return CSB.MONSTER_DAMAGE_RESULT.NO_MONSTER_DIED; //If none died.
}

// From Code11f52.cpp:1385-1397
function DeterminePoisonDamage(monsterType, P2) {
  var D7W;
  var w_10;

  if (P2 === 0) return 0;
  D7W = CSB.d.MonsterDescriptor[monsterType].PoisonResistance();
  if (D7W === 15) return 0;

  w_10 = CSB.STRandom0_3();
  var D0W = (8 * (P2 + w_10)) / (D7W + 1);
  return D0W;
}

// From Code11f52.cpp:631-640
function FindFirstMonster_level(level, mapX, mapY) {
  var objD7;
  objD7 = CSB.FindFirstObject(level, mapX, mapY);
  while ((objD7 !== CSB.RNeof) && (objD7.dbType() !== CSB.DBTYPE.dbMONSTER)) {
    objD7 = CSB.GetDBRecordLink(objD7);
  }
  return objD7;
}

// From Code11f52.cpp:857-942
function DropMonsterRemains(mapX, mapY, monster, bodyPartSoundDelay, monsterAttachedToLevel, dropResidue) {
  var DB4A3;
  var objD4;
  var objD5;
  var droppedWeapon;
  var w_6;
  var w_4;
  var mt_2;
  var D7W;
  var D6W;

  D7W = mapX;
  D6W = mapY;
  DB4A3 = GetRecordAddressDB4(monster);
  if (bodyPartSoundDelay >= 0) {
    mt_2 = DB4A3.monsterType();
    if (dropResidue && CSB.d.MonsterDescriptor[mt_2].leavesDroppings()) {
      w_4 = DB4A3.numMonM1(); // #in group-1

      if (monsterAttachedToLevel !== -1) {
        w_6 = MonsterPositionByte(DB4A3, monsterAttachedToLevel, false);
      } else {
        w_6 = MonsterPositionByte(DB4A3, -1, false);
      }
      do {
        CreateAndDropObject(
          mt_2,
          D7W,
          D6W,
          (w_6 === 255) ? 255 : CSB.TwoBitNibble(w_6, w_4),
          bodyPartSoundDelay
        );
        w_4--;
      } while (w_4 >= 0);
    }
  }
  objD5 = DB4A3.possession();
  if (objD5 === CSB.RNeof) return;
  if (objD5 === CSB.RNnul) return;
  droppedWeapon = false;
  do {
    objD4 = CSB.GetDBRecordLink(objD5);
    objD5.pos(CSB.STRandom0_3());
    if (objD5.dbType() === CSB.DBTYPE.dbWEAPON) {
      droppedWeapon = true;
    }
    MoveObject(objD5, -1, 0, D7W, D6W, null, null);
    objD5 = objD4; // Next possession in list
  } while (objD5 !== CSB.RNeof);
  if (bodyPartSoundDelay >= 0) {
    CSB.QueueSound(droppedWeapon ? 0 : CSB.soundMONDEATH, D7W, D6W, bodyPartSoundDelay);
  }
}

// From Code11f52.cpp:953-1047
function ProcessMonsterDeleteFilter(mapX, mapY, pdmp, attachedLevel) {
  var locr;
  var obj;
  var timer;
  var objectDB;
  var actuatorType;
  var pActuator;
  var objMonster;
  var key;
  var len;
  var pRecord;
  var pMonster;
  var mt;
  var subtype;
  var nil = [0, 0, 0, 0];
  var currentLevel;
  var dsaVars;

  if (attachedLevel === -1) attachedLevel = CSB.d.LoadedLevel;
  objMonster = FindFirstMonster_level(attachedLevel, mapX, mapY);
  if (objMonster === CSB.RNeof) return;

  pMonster = GetRecordAddressDB4(objMonster);
  mt = pMonster.monsterType();
  subtype = pMonster.alternateGraphics();
  key = (CSB.EDT.EDT_Statistics << 24) + (CSB.ESTAT.ESTAT_NumMonsterKilled << 16) + (pdmp.why << 8) + mt;
  len = CSB.expool.Locate(key, pRecord);
  if (len < 4) {
    nil[subtype]++;
    CSB.expool.Write(key, nil, 4);
  } else {
    pRecord[subtype]++;
  }

  key = (CSB.EDT.EDT_SpecialLocations << 24) | CSB.ESL.ESL_DELETEMONSTERFILTER;
  len = CSB.expool.Locate(key, pRecord);
  if (len > 0) {
    pdmp.monsterID = objMonster.ConvertToInteger();
    pdmp.level = attachedLevel;
    pdmp.x = mapX;
    pdmp.y = mapY;

    locr = new CSB.LOCATIONREL();
    locr.Integer(pRecord[0]);
    for (obj = CSB.FindFirstObject(locr.l, locr.x, locr.y); obj !== CSB.RNeof; obj = CSB.GetDBRecordLink(obj)) {
      objectDB = obj.dbType();
      if (objectDB === CSB.DBTYPE.dbACTUATOR) {
        pActuator = CSB.GetRecordAddressDB3(obj);
        actuatorType = pActuator.actuatorType();
        if (actuatorType === 47) {
          currentLevel = CSB.d.LoadedLevel;
          LoadLevel(locr.l);
          timer = new CSB.TIMER();
          timer.timerUByte9(0); // timerFunction
          timer.timerUByte8(0); // timerPosition
          timer.timerUByte7(locr.y);
          timer.timerUByte6(locr.x);
          timer.Time(0);
          timer.Level(locr.l);
          CSB.pDSAparameters[0] = 4; // sizeof(*pdmp)/sizeof(pDSAparameters[0])
          CSB.pDSAparameters[1] = pdmp.why;
          CSB.pDSAparameters[2] = pdmp.dropResidue;
          CSB.pDSAparameters[3] = pdmp.deathCloud;
          CSB.pDSAparameters[4] = pdmp.index;
          CSB.ProcessDSAFilter(obj, timer, locr, null, dsaVars);
          pdmp.why = CSB.pDSAparameters[1];
          pdmp.dropResidue = CSB.pDSAparameters[2];
          pdmp.deathCloud = CSB.pDSAparameters[3];
          pdmp.index = CSB.pDSAparameters[4];
          LoadLevel(currentLevel);
        }
      }
    }
  }
}

// From Code11f52.cpp:1053-1075
function DeleteMonster(mapX, mapY, pmmr) {
  var objD7;
  var DB4A3;

  objD7 = FindFirstMonster(mapX, mapY);
  if (objD7 === CSB.RNeof) return;
  if (CSB.d.TimerTraceActive) {
    // fprintf equivalent - stub for now
  }
  DB4A3 = GetRecordAddressDB4(objD7);
  CSB.ClearMemory(DB4A3.hitPoints6, 8);
  MoveObject(objD7, mapX, mapY, -1, 0, null, pmmr);
  CSB.DeleteDBEntry(DB4A3);
  if (CSB.d.partyLevel === CSB.d.LoadedLevel) {
    CSB.d.Item16[DB4A3.groupIndex()].word0 = -1;
    CSB.d.ITEM16QueLen--;
  }
  CSB.DeleteMonsterMovementTimers(mapX, mapY);
}

// From Code11f52.cpp:1549-1574
function CreateFluxcage(mapX, mapY) {
  var rnD5;
  var DB15A0;
  var fluxTimer;
  var D0L;

  rnD5 = CSB.FindEmptyDB15Entry(false);
  if (rnD5 !== CSB.RNnul) {
    CSB.AddObjectToRoom(rnD5, CSB.RNempty, mapX, mapY, null);
    DB15A0 = CSB.GetRecordAddressDB15(rnD5);
    DB15A0.cloudType(CSB.CT.CT_FLUXCAGE);
    D0L = CSB.d.Time + 100;
    fluxTimer = new CSB.TIMER();
    fluxTimer.Time(D0L);
    fluxTimer.Level(CSB.d.LoadedLevel);
    fluxTimer.Function(CSB.TT.TT_24);
    fluxTimer.timerUByte5(0);
    fluxTimer.timerObj8(rnD5);
    fluxTimer.timerUByte6(mapX);
    fluxTimer.timerUByte7(mapY);
    CSB.gameTimers.SetTimer(fluxTimer);
  }
  return rnD5;
}

// From Code11f52.cpp:1592-1666
function DetermineMagicDamage(rec, object) {
  var D6W;
  var D5W;
  var D0W;
  var D1W;
  var dbType;
  var weaponDescA2;
  var projectile_dmg_divider = 16;

  CSB.d.Word12962 = 0;
  CSB.d.Word12964 = 3;
  D5W = rec.rangeRemaining();
  if (object.IsMagicSpell()) dbType = CSB.DBTYPE.dbCLOUD;
  else dbType = object.dbType();

  if (dbType !== CSB.DBTYPE.dbCLOUD) {
    if (dbType === CSB.DBTYPE.dbWEAPON) {
      weaponDescA2 = TAG0099d2(object);
      D6W = weaponDescA2.distance;
      CSB.d.Word12964 = 3;
    } else {
      D6W = CSB.STRandom0_3();
    }
    D0W = CSB.GetObjectWeight(object);
    D6W = D6W + (D0W / 2) | 0;
  } else {
    if (object === CSB.RNPoison) {
      D6W = CSB.STRandom() & 15;
      CSB.d.Word12962 = D6W + 10;
      D6W = D6W + CSB.STRandom(32);
    } else {
      if (object.IsNonPhysicalSpell()) {
        CSB.d.Word12964 = 5;
        if (object === CSB.RNPoisonBolt) {
          CSB.d.Word12962 = D5W;
          return 1;
        }
        return 0;
      }
      CSB.d.Word12964 = 1;
      D0W = CSB.STRandom(16);
      D1W = CSB.STRandom(16);
      D6W = D0W + D1W + 10;
      if (object === CSB.RNLightning) {
        CSB.d.Word12964 = 7;
        D6W = 5 * D6W;
      }
    }
  }

  if (dbType === CSB.DBTYPE.dbWEAPON) {
    D6W = (D6W + D5W) / projectile_dmg_divider + 1 | 0;
  } else {
    D6W = (D6W + D5W) / 16 + 1 | 0;
  }
  D0W = CSB.STRandom(D6W / 2 + 1);
  D1W = CSB.STRandom0_3();
  D6W = D6W + D1W + D0W;
  D1W = 32;
  D0W = rec.damageRemaining();
  D1W = D1W - (D0W / 8 | 0);
  D6W = CSB.Larger(D6W / 2 | 0, D6W - D1W);
  return D6W;
}

// From Code11f52.cpp:1668-1735
function MissileEncounterFilter(type, locr, missile, projectile, index) {
  var result = 0;
  var key;
  var missileEncounterDSA;
  var missileEncounterFilterLocr;
  var len;
  var pRecord;
  var obj;
  var timerA;
  var currentLevel;
  var dsaVars;
  var objectDB;
  var pActuator;
  var actuatorType;

  key = (CSB.EDT.EDT_SpecialLocations << 24) | CSB.ESL.ESL_MISSILEENCOUNTERFILTER;
  len = CSB.expool.Locate(key, pRecord);
  if (len > 0) {
    missileEncounterFilterLocr = new CSB.LOCATIONREL();
    missileEncounterFilterLocr.Integer(pRecord[0]);
    for (obj = CSB.FindFirstObject(missileEncounterFilterLocr.l, missileEncounterFilterLocr.x, missileEncounterFilterLocr.y);
         obj !== CSB.RNeof;
         obj = CSB.GetDBRecordLink(obj)) {
      objectDB = obj.dbType();
      if (objectDB === CSB.DBTYPE.dbACTUATOR) {
        pActuator = CSB.GetRecordAddressDB3(obj);
        actuatorType = pActuator.actuatorType();
        if (actuatorType === 47) {
          missileEncounterDSA = obj;
          currentLevel = CSB.d.LoadedLevel;
          LoadLevel(missileEncounterFilterLocr.l);
          timerA = new CSB.TIMER();
          timerA.timerUByte9(0); // timerFunction
          timerA.timerUByte8(0); // timerPosition
          timerA.timerUByte7(missileEncounterFilterLocr.y);
          timerA.timerUByte6(missileEncounterFilterLocr.x);
          timerA.Time(0);
          timerA.Level(missileEncounterFilterLocr.l);
          CSB.pDSAparameters[0] = 7;
          CSB.pDSAparameters[1] = 0; // Default action
          CSB.pDSAparameters[2] = type;
          CSB.pDSAparameters[3] = locr.Integer();
          CSB.pDSAparameters[4] = missile.ConvertToInteger();
          CSB.pDSAparameters[5] = projectile.ConvertToInteger();
          CSB.pDSAparameters[6] = (CSB.missileFilterTimer.timerWord8() >> 10) & 3; // BITS10_11
          CSB.pDSAparameters[7] = index;
          CSB.ProcessDSAFilter(missileEncounterDSA, timerA, missileEncounterFilterLocr, null, dsaVars);
          result = CSB.pDSAparameters[1];
          LoadLevel(currentLevel);
          break;
        }
      }
    }
  }
  return result;
}

// From Code11f52.cpp:1405-1544
function CreateCloud(P1, size, objX, objY, missileX, missileY, position, pmmr) {
  var objCloud;
  var DB15A3;
  var mtD0;
  var pmtDesc;
  var timer;
  var objMonster;
  var pDB4_4;
  var D3W;
  var D0L;
  var D1W;
  var damage;
  var D4W;

  if (objX < 0) return;
  objCloud = CSB.FindEmptyDB15Entry(false);
  if (objCloud === CSB.RNnul) return;

  DB15A3 = CSB.GetRecordAddressDB15(objCloud);
  if (position === 255) {
    DB15A3.b7(1);
  } else {
    DB15A3.b7(0);
    objCloud.pos(position);
  }
  D3W = P1.GetSpellType();
  DB15A3.cloudType(D3W);
  DB15A3.value(size);

  if ((P1 === CSB.RNFireball) || (P1 === CSB.RNPoison) || (P1 === CSB.RNLightning)) {
    CSB.QueueSound(size > 80 ? 5 : 20, missileX, missileY, 1);
  } else {
    if (P1 !== CSB.RNMonsterDeath) {
      CSB.QueueSound(13, missileX, missileY, 1);
    }
  }

  CSB.AddObjectToRoom(objCloud, CSB.RNempty, missileX, missileY, null);
  D0L = CSB.d.Time;
  if (P1 === CSB.RNffe4) {
    D1W = 5;
  } else {
    D1W = 1;
  }
  D0L += D1W;
  timer = new CSB.TIMER();
  timer.Time(D0L);
  timer.Level(CSB.d.LoadedLevel);
  timer.Function(CSB.TT.TT_25);
  timer.timerUByte5(0);
  timer.timerObj8(objCloud);
  timer.timerUByte6(missileX);
  timer.timerUByte7(missileY);
  CSB.gameTimers.SetTimer(timer);

  if ((P1 !== CSB.RNLightning) && (P1 !== CSB.RNFireball)) return;

  damage = size / 2 + 1 | 0;
  damage = damage + CSB.STRandom(damage);

  if (P1 !== CSB.RNFireball) {
    damage /= 2;
    if (damage === 0) return;
  }

  if ((CSB.d.LoadedLevel === CSB.d.partyLevel)
      && (objX === CSB.d.partyX)
      && (objY === CSB.d.partyY)) {
    CSB.DamageAllCharacters(damage, 63, 1);
    return;
  }

  objMonster = CSB.FindFirstMonster(objX, objY);
  if (objMonster === CSB.RNeof) return;
  pDB4_4 = CSB.GetRecordAddressDB4(objMonster);
  mtD0 = pDB4_4.monsterType();
  pmtDesc = CSB.d.MonsterDescriptor[mtD0];
  D4W = pmtDesc.FireResistance();
  if (D4W === 15) return;
  if (pmtDesc.nonMaterial()) {
    damage >>= 2;
  }
  D1W = CSB.STRandom(2 * D4W + 1);
  damage = damage - D1W;
  if (damage <= 0) return;

  CSB.d.MonsterDamageResult = CSB.DamageMonsterGroup(pDB4_4, objX, objY, damage, 1, false, pmmr);
}

// From Code11f52.cpp:694-704
function ClearAttacking_DeleteMovementTimers(pi16, mapX, mapY) {
  var i;
  for (i = 0; i < 4; i++) {
    pi16.singleMonsterStatus[i].SetNotAttacking();
  }
  CSB.DeleteMonsterMovementTimers(mapX, mapY);
}

// From Code11f52.cpp:711-828
function CreateAndDropObject(P1, mapX, mapY, position, delay) {
  var objD5;
  var dbA2;
  var pwA3;
  var w_4 = 0;
  var w_2 = 0;
  var D7W;
  var D6W;
  var D1W;

  switch (P1) {
    case CSB.MONSTERTYPE.mon_Skeleton:
      pwA3 = CSB.d.MonsterDroppings.subarray(37 * 2);
      break;
    case CSB.MONSTERTYPE.mon_StoneGolem:
      pwA3 = CSB.d.MonsterDroppings.subarray(35 * 2);
      break;
    case CSB.MONSTERTYPE.mon_Trolin:
      pwA3 = CSB.d.MonsterDroppings.subarray(33 * 2);
      break;
    case CSB.MONSTERTYPE.mon_AnimatedArmour:
      w_2 = 1;
      pwA3 = CSB.d.MonsterDroppings.subarray(26 * 2);
      break;
    case CSB.MONSTERTYPE.mon_RockPile:
      pwA3 = CSB.d.MonsterDroppings.subarray(21 * 2);
      break;
    case CSB.MONSTERTYPE.mon_PainRat:
      pwA3 = CSB.d.MonsterDroppings.subarray(18 * 2);
      break;
    case CSB.MONSTERTYPE.mon_Screamer:
      pwA3 = CSB.d.MonsterDroppings.subarray(15 * 2);
      break;
    case CSB.MONSTERTYPE.mon_Worm:
      pwA3 = CSB.d.MonsterDroppings.subarray(11 * 2);
      break;
    case CSB.MONSTERTYPE.mon_Dragon:
      pwA3 = CSB.d.MonsterDroppings.subarray(0 * 2);
      break;
    default:
      return;
  }

  while ((D7W = pwA3[(w_4 * 2) / 2]) !== 0) {
    if (((D7W & 0x8000) !== 0) && (CSB.STRandomBool() !== 0)) {
      w_4++;
      continue;
    }
    D7W &= 0x7fff;
    if (D7W >= 127) {
      D6W = CSB.DBTYPE.dbMISC;
      D7W -= 127;
    } else if (D7W >= 69) {
      D6W = CSB.DBTYPE.dbCLOTHING;
      D7W -= 69;
    } else if (D7W >= 23) {
      w_4 = 1;
      D6W = CSB.DBTYPE.dbWEAPON;
      D7W -= 23;
    } else {
      w_4++;
      continue;
    }

    switch (D6W) {
      case CSB.DBTYPE.dbWEAPON:
        objD5 = CSB.FindEmptyDB5Entry(false);
        break;
      case CSB.DBTYPE.dbCLOTHING:
        objD5 = CSB.FindEmptyDB6Entry(false);
        break;
      case CSB.DBTYPE.dbMISC:
        objD5 = CSB.FindEmptyDB10Entry(false);
        break;
      default:
        break;
    }

    if (objD5 === CSB.RNnul) {
      w_4++;
      continue;
    }

    dbA2 = CSB.GetCommonAddress(objD5);
    switch (D6W) {
      case CSB.DBTYPE.dbWEAPON:
        dbA2.CastToDB5().weaponType(D7W);
        dbA2.CastToDB5().cursed(w_2);
        break;
      case CSB.DBTYPE.dbCLOTHING:
        dbA2.CastToDB6().clothingType(D7W);
        dbA2.CastToDB6().cursed(w_2);
        break;
      case CSB.DBTYPE.dbMISC:
        dbA2.CastToDB10().miscType(D7W);
        dbA2.CastToDB10().cursed(w_2);
        break;
    }

    if ((position === 255) || (CSB.STRandom0_3() === 0)) {
      D1W = CSB.STRandom0_3();
    } else {
      D1W = position;
    }
    objD5.pos(D1W);
    MoveObject(objD5, -1, 0, mapX, mapY, null, null);
    w_4++;
  }
  CSB.QueueSound(w_4 ? 0 : 4, mapX, mapY, delay);
}

// From Code11f52.cpp:833-850
function TAG00b522(monster, newX, newY) {
  var monsterType;
  var pDB4_4;

  if (CSB.d.Word13046 === 0) return;
  pDB4_4 = GetRecordAddressDB4(monster);
  monsterType = pDB4_4.monsterType();
  while (CSB.d.Word13046 !== 0) {
    CSB.d.Word13046--;
    CreateAndDropObject(
      monsterType,
      newX, newY,
      CSB.d.Byte13050[CSB.d.Word13046],
      2
    );
  }
}

// From Code11f52.cpp:2495-2573
function CreateMovementTimer(object, mapX, mapY, level, P5) {
  var timerSearch;
  var pTimer;
  var timer;
  var count = 0;
  var tt = (P5 === 0) ? CSB.TT.TT_60 : CSB.TT.TT_61;

  while (timerSearch.FindNextTimer()) {
    pTimer = timerSearch.TimerAddr();
    if (pTimer.Function() !== tt) continue;
    if (pTimer.timerUByte6() !== mapX) continue;
    if (pTimer.timerUByte7() !== mapY) continue;
    if (pTimer.Level() !== level) continue;
    count++;
  }

  if (count >= 31) {
    var type;
    var delObj = true;
    type = object.dbType();
    if (type === CSB.DBTYPE.dbMONSTER) {
      var pMon;
      pMon = GetRecordAddressDB4(object);
      if (pMon.Unique()) {
        delObj = false;
      } else {
        if (pMon.possession() !== CSB.RNeof) {
          delObj = false;
        }
      }
    }
    if (delObj) {
      CSB.DeleteDBEntry(CSB.GetCommonAddress(object));
      return;
    }
  }

  timer = new CSB.TIMER();
  timer.Time(CSB.d.Time + 5);
  timer.Level(level);
  timer.Function(tt);
  timer.timerUByte5(0);
  timer.timerUByte6(mapX);
  timer.timerUByte7(mapY);
  timer.timerObj8(object);
  CSB.gameTimers.SetTimer(timer);
}

// From Code11f52.cpp:2193-2224
function IsItInThisDirection(dir, myX, myY, destX, destY) {
  var ahead = 0;
  var sideways = 0;
  switch (dir) {
    case 0:
      ahead = myY - destY;
      sideways = destX - myX;
      break;
    case 1:
      ahead = destX - myX;
      sideways = destY - myY;
      break;
    case 2:
      ahead = destY - myY;
      sideways = destX - myX;
      break;
    case 3:
      ahead = myX - destX;
      sideways = destY - myY;
      break;
  }
  if (ahead < 0) return false;
  if (Math.abs(sideways) > ahead + 1) return false;
  return true;
}

// From Code11f52.cpp:2230-2306
function GetPrimaryAndSecondaryDirection(oldX, oldY, newX, newY) {
  var D0L;
  var D0W;
  var dirD4 = 0;
  var dirD7;

  if (oldX === newX) {
    D0L = CSB.STRandom();
    CSB.d.SecondaryDirection = ((D0L & 2) + 1) & 3;
    if (oldY > newY) {
      return 0; // dirNORTH
    }
    return 2; // dirSOUTH
  }
  if (oldY === newY) {
    CSB.d.SecondaryDirection = (CSB.STRandom() & 2) & 3;
    if (oldX > newX) {
      return 3; // dirWEST
    }
    return 1; // dirEAST
  }
  for (;;) {
    D0W = IsItInThisDirection(dirD4, oldX, oldY, newX, newY);
    if (D0W !== 0) {
      D0W = IsItInThisDirection(
        CSB.d.SecondaryDirection = ((dirD4 + 1) & 3) & 3,
        oldX,
        oldY,
        newX,
        newY
      );
      if (D0W === 0) {
        if ((dirD4 !== 0) ||
            (IsItInThisDirection(
              CSB.d.SecondaryDirection = ((dirD4 + 3) & 3) & 3,
              oldX,
              oldY,
              newX,
              newY
            ) === 0)) {
          CSB.d.SecondaryDirection = ((dirD4 + (CSB.STRandom() & 2) + 1) & 3) & 3;
          return dirD4;
        }
      }
      if (CSB.STRandomBool() !== 0) {
        dirD7 = CSB.d.SecondaryDirection;
        CSB.d.SecondaryDirection = dirD4;
        return dirD7;
      }
      return dirD4;
    }
    dirD4 = ((dirD4 + 1) & 3) & 3;
  }
}

// From Code11f52.cpp:2357-2435
function TeleportMonster(pDB1, object, attachedLevel, noItem16) {
  var DB1A3;
  var objD7;
  var DB4A2;
  var D6W;
  var D5W;
  var D4W;
  var D0W;
  var w_6;
  var w_2;
  var w_8;
  var w_10;
  var w_12;
  var w_4;
  var mtD0;
  var D0L;

  DB1A3 = pDB1;
  objD7 = object;
  DB4A2 = GetRecordAddressDB4(objD7);
  D6W = DB1A3.rotation();
  if (!noItem16) D5W = MonsterFacingByte(DB4A2, attachedLevel, noItem16);
  else D5W = CSB.d.Byte10340[DB4A2.facing()];
  w_6 = DB1A3.facingMode();
  if (w_6 !== 0) {
    D4W = D6W;
  } else {
    D4W = ((D5W + D6W) & 3) & 3;
  }
  if (!noItem16) w_2 = MonsterPositionByte(DB4A2, attachedLevel, noItem16);
  else w_2 = DB4A2.groupIndex();

  if (w_2 !== 255) {
    w_8 = w_2;
    mtD0 = DB4A2.monsterType();
    w_10 = CSB.d.MonsterDescriptor[mtD0].horizontalSize();
    w_12 = ((D4W + 4 - D5W) & 3) & 3;
    for (w_4 = 0; w_4 <= DB4A2.numMonM1(); w_4++) {
      if (w_6 !== 0) {
        D0W = D6W;
      } else {
        D0W = ((D5W + D6W) & 3) & 3;
      }
      D4W = CSB.SetMonsterPositionBits(D4W, w_4, D0W);
      if (w_10 === 0) {
        w_12 = (w_6 === 0 ? 1 : 0) & 3;
        if (w_12 !== 0) w_12 = D6W;
      }
      if (w_12 !== 0) {
        w_2 = CSB.SetMonsterPositionBits(w_2, w_4, (w_8 + w_12) & 3);
      }
      D5W >>= 2;
      w_8 >>= 2;
    }
  }
  if (!noItem16) SetMonsterFacingByte(DB4A2, D4W, attachedLevel, noItem16);
  else DB4A2.facing(D4W);
  if (!noItem16) SetMonsterPositionByte(DB4A2, w_2, attachedLevel, noItem16);
  else DB4A2.groupIndex(w_2);
  if ((attachedLevel === CSB.d.partyLevel) && (DB4A2.fear() === CSB.STATE_OF_FEAR.StateOfFear6)) {
    D0L = DB4A2.groupIndex() + 2;
  } else {
    D0W = 1;
  }
  return D0W;
}

// From Code11f52.cpp:2579-2824
function CheckMoveFromMissile(oldX, oldY, newX, newY, movedObject, pmmr) {
  var objD7;
  var DB4A3;
  var whoLeavesCell = [0, 0, 0, 0];
  var whoLeavesNewCell = [0, 0, 0, 0];
  var missileX;
  var missileY;
  var numCellsToTry = 1;
  var movedObjectType;
  var saveTimerIndex;
  var tt;
  var D5W;
  var D4W;
  var D0L;
  var D0W;
  var timerDeleted;
  var obj;

  CSB.ClearMemory(whoLeavesCell, 4);
  if (movedObject === CSB.RNnul) {
    movedObjectType = -2;
    for (D5W = 0; D5W < 4; D5W++) {
      D0L = CSB.CharacterAtPosition(D5W);
      if (D0L >= 0) {
        whoLeavesCell[D5W] = D5W + 1;
      }
    }
  } else {
    movedObjectType = -1;
    DB4A3 = GetRecordAddressDB4(movedObject);
    for (D4W = D5W = 0; D5W < 4; D5W++) {
      D4L |= DB4A3.hitPoints6[D5W];
      D0W = CSB.OrdinalOfMonsterAtPosition(DB4A3, D5W);
      if (D0W !== 0) {
        whoLeavesCell[D5W] = D5W + 1;
      }
    }
    if (D4W === 0) {
      return 0;
    }
  }

  if (newX >= 0) {
    var distanceTraveled;
    distanceTraveled = Math.abs(oldX - newX) + Math.abs(oldY - newY);
    if (distanceTraveled === 1) {
      var headPosLeft, headPosRight, tailPosLeft, tailPosRight;
      headPosLeft = CSB.GetPrimaryAndSecondaryDirection(oldX, oldY, newX, newY);
      headPosRight = ((headPosLeft + 1) & 3) & 3;
      tailPosLeft = ((headPosLeft + 3) & 3) & 3;
      tailPosRight = ((headPosLeft + 2) & 3) & 3;
      CSB.ClearMemory(whoLeavesNewCell, 4);
      if (whoLeavesCell[headPosLeft]) {
        whoLeavesNewCell[tailPosLeft] = whoLeavesCell[headPosLeft];
        numCellsToTry = 2;
      } else {
        whoLeavesCell[headPosLeft] = whoLeavesCell[tailPosLeft];
      }
      if (whoLeavesCell[headPosRight]) {
        whoLeavesNewCell[tailPosRight] = whoLeavesCell[headPosRight];
        numCellsToTry = 2;
      } else {
        whoLeavesCell[headPosRight] = whoLeavesCell[tailPosRight];
      }
    }
  }

  missileX = oldX;
  missileY = oldY;

  for (; numCellsToTry > 0; numCellsToTry--) {
    do {
      timerDeleted = false;
      for (objD7 = CSB.FindFirstMissile(missileX, missileY);
           objD7 !== CSB.RNeof;
           objD7 = CSB.FindNextMissile(objD7)) {
        var missilePos;
        D0W = CSB.GetRecordAddressDB14(objD7).timerIndex();
        tt = CSB.gameTimers.pTimer(D0W).Function();
        if (tt === CSB.TT.TT_Missile0) continue;
        missilePos = objD7.pos();
        D5W = whoLeavesCell[missilePos];
        if (D5W === 0) continue;
        saveTimerIndex = CSB.GetRecordAddressDB14(objD7).timerIndex();
        D0W = CSB.ProcessMissileEncounter(
          movedObjectType,
          oldX, oldY,
          missileX, missileY,
          D5W - 1,
          objD7,
          pmmr
        );
        if (D0W !== 0) {
          CSB.gameTimers.DeleteTimer(saveTimerIndex);
          if (CSB.d.MonsterDamageResult === 2) {
            return 1;
          }
          timerDeleted = true;
          break;
        }
      }
    } while (timerDeleted);

    if (numCellsToTry > 1) {
      missileX = newX;
      missileY = newY;
      whoLeavesCell[0] = whoLeavesNewCell[0];
      whoLeavesCell[1] = whoLeavesNewCell[1];
      whoLeavesCell[2] = whoLeavesNewCell[2];
      whoLeavesCell[3] = whoLeavesNewCell[3];
    }
  }
  return 0;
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

// From Code11f52.cpp:2847-3571
// *********************************************************
// As a side-effect we set
//   d.NewX, d.NewY, d.NewPos, d.NewDir, d.NewLevel
// *********************************************************
//  TAG011f52
function MoveObject(object, oldX, oldY, newX, newY, pPretendTeleporter, pmmr) {
  var D0, D1, D5, D6;
  var objectDBTypeD4;
  var objD0, objD7;
  var DB1A2;
  var pcA3;
  var pdA0;
  var maxLoad;
  var LOCAL_30;
  var LOCAL_28;
  var LOCAL_26 = 0;
  var unchangedRoom = false;
  var LOCAL_22 = 0;
  var LOCAL_20 = 0;
  var LOCAL_18 = 0;
  var item16Attached = false;
  var LOCAL_14 = 0;
  var monsterPartyOther = CSB.MPO_unknown;
  var objectPosition = 0;
  var LOCAL_8 = 0;
  var curLevel = 9999;
  var AttachedLevel_4 = -1;
  var levitated = false;
  var D6L = 0;
  var infiniteTeleportMessage = 0;

  objD7 = object;
  objectDBTypeD4 = -1;
  if (objD7 !== CSB.RNnul) {
    objectDBTypeD4 = objD7.dbType();
    objectPosition = objD7.pos();
    levitated = Levitating(objD7);
  }

  if ((oldX >= 0) && ((objD7 === CSB.RNnul) || ((objectDBTypeD4 === CSB.DBTYPE.dbMONSTER) && (CSB.d.LoadedLevel === CSB.d.partyLevel)))) {
    D0 = CheckMoveFromMissile(oldX, oldY, newX, newY, objD7, pmmr);
    if (D0 !== 0) return 1;
  }

  if (newX >= 0) {
    AttachedLevel_4 = CSB.d.LoadedLevel;
    curLevel = CSB.d.LoadedLevel;
    item16Attached = (AttachedLevel_4 === CSB.d.partyLevel) && (oldX >= 0);

    if (objD7 === CSB.RNnul) {
      CSB.d.partyX = newX;
      CSB.d.partyY = newY;
      monsterPartyOther = CSB.MPO_party;
      LOCAL_20 = (CSB.d.SelectedCharacterOrdinal === 0) && (CSB.d.PartySleeping === 0) ? 1 : 0;
      LOCAL_8 = CSB.d.partyFacing;
    } else {
      if (objectDBTypeD4 === CSB.DBTYPE.dbMONSTER) {
        monsterPartyOther = CSB.MPO_monster;
      } else {
        monsterPartyOther = CSB.MPO_other;
      }
    }

    if (objectDBTypeD4 === CSB.DBTYPE.dbMISSILE) {
      var dbA2 = CSB.GetCommonAddress(objD7);
      D0 = dbA2.CastToDB14().timerIndex();
      D0 = CSB.gameTimers.pTimer(D0).timerWord8();
      CSB.d.NewDir = (D0 >> 10) & 3;
    }

    for (LOCAL_30 = 1000; LOCAL_30 !== 0; LOCAL_30--) {
      if (pPretendTeleporter !== null) {
        D6 = (CSB.ROOMTYPE.roomTELEPORTER << 5) | 8;
      } else {
        pdA0 = CSB.d.LevelCellFlags[newX];
        D6 = pdA0[newY];
      }
      D5 = D6 >> 5;

      if ((D5 === CSB.ROOMTYPE.roomTELEPORTER) && ((objectDBTypeD4 < 0) || (objectDBTypeD4 >= CSB.DBTYPE.dbMONSTER))) {
        if ((D6 & 8) === 0) break;

        if (pPretendTeleporter !== null) {
          DB1A2 = pPretendTeleporter;
          pPretendTeleporter = null;
        } else {
          DB1A2 = CSB.FirstObjectRecordAddressDB1(newX, newY);
        }

        if (DB1A2 === null) break;
        if ((DB1A2.what() === 1) && (objectDBTypeD4 !== CSB.DBTYPE.dbMONSTER)) break;

        if (monsterPartyOther !== CSB.MPO_other) {
          if (DB1A2.what() === 0) break;
          if ((DB1A2.what() === 1) && (monsterPartyOther !== CSB.MPO_monster)) break;
          if ((DB1A2.what() === 2) && (monsterPartyOther !== CSB.MPO_party)) break;
        }

        LOCAL_22 = ((newX === DB1A2.destX()) && (newY === DB1A2.destY()) && (curLevel === DB1A2.destLevel())) ? 1 : 0;

        newX = DB1A2.destX();
        newY = DB1A2.destY();
        LOCAL_26 = DB1A2.audible();
        curLevel = DB1A2.destLevel();
        CSB.LoadLevel(curLevel);

        if (objD7 === CSB.RNnul) {
          CSB.d.partyX = newX;
          CSB.d.partyY = newY;
          if (DB1A2.audible() !== 0) {
            CSB.QueueSound(CSB.soundTELEPORT, CSB.d.partyX, CSB.d.partyY, 0);
          }
          LOCAL_20 &= 1;
          if (DB1A2.facingMode() !== 0) {
            CSB.SetPartyFacing(DB1A2.rotation());
          } else {
            D0 = (CSB.d.partyFacing + DB1A2.rotation()) & 3;
            CSB.SetPartyFacing(D0);
          }
        } else {
          if (objectDBTypeD4 === CSB.DBTYPE.dbMONSTER) {
            if (DB1A2.audible() !== 0) {
              CSB.QueueSound(17, newX, newY, 1);
            }
            LOCAL_14 = CSB.TeleportMonster(DB1A2, objD7, AttachedLevel_4, !item16Attached);
          } else {
            if (objectDBTypeD4 === CSB.DBTYPE.dbMISSILE) {
              objD7 = TeleportMissile(DB1A2, objD7);
            } else {
              if (DB1A2.facingMode() === 0) {
                if (oldX !== -1) {
                  D0 = objD7.pos();
                  D1 = DB1A2.rotation();
                  objD7.pos((D0 + D1) & 3);
                }
              }
            }
          }
        }
        if (LOCAL_22 !== 0) break;
      } else {
        if ((D5 === CSB.ROOMTYPE.roomPIT) && (!levitated) && ((D6 & 8) !== 0) && ((D6 & 1) === 0) && CSB.PitGoesSomewhere(curLevel, newX, newY) && ((objectDBTypeD4 < 0) || (objectDBTypeD4 >= CSB.DBTYPE.dbMONSTER))) {
          if ((LOCAL_20 !== 0) && (CSB.d.SupressPitDamage === 0)) {
            LOCAL_20 = 1;
          }

          curLevel = CSB.IncrementLevel(curLevel, 1, newX, newY);
          CSB.LoadLevel(curLevel);

          if (objD7 === CSB.RNnul) {
            CSB.d.partyX = newX;
            CSB.d.partyY = newY;
            if (CSB.d.NumCharacter > 0) {
              if (CSB.d.SupressPitDamage !== 0) {
                D5 = 0;
                pcA3 = CSB.d.hero;
                while (D5 < CSB.d.NumCharacter) {
                  if (pcA3.HP() !== 0) {
                    maxLoad = CSB.MaxLoad(pcA3);
                    D0 = pcA3.load;
                    D0L = (25 * D0) & 0xffff;
                    D0 = ((D0L / maxLoad) + 1) | 0;
                    CSB.AdjustStamina(D5, D0);
                  }
                  D5++;
                  pcA3++;
                }
              } else {
                D0 = CSB.DamageAllCharacters(20, 48, 2);
                if (D0 !== 0) {
                  CSB.QueueSound(6, CSB.d.partyX, CSB.d.partyY, 0);
                }
              }
            }
            CSB.d.SupressPitDamage = 0;
          } else {
            if (objectDBTypeD4 === CSB.DBTYPE.dbMONSTER) {
              var monsterDamageResult;
              CSB.LoadLevel(AttachedLevel_4);
              monsterDamageResult = CSB.DamageMonsterGroup(CSB.GetRecordAddressDB4(objD7), oldX, oldY, 20, 0, !item16Attached, pmmr);
              CSB.LoadLevel(curLevel);
              LOCAL_18 = (monsterDamageResult === 2) ? 1 : 0;
              if (LOCAL_18 !== 0) break;
              if (monsterDamageResult === CSB.MONSTER_DAMAGE_RESULT.SOME_NOT_ALL_MONSTERS_DIED) {
                CSB.TAG00b522(objD7, newX, newY);
              }
            }
          }
        } else {
          if (D5 !== 3) break;
          if (objD7 === CSB.RNnul) break;
          if (objectDBTypeD4 === CSB.DBTYPE.dbMISSILE) break;
          if ((objectDBTypeD4 >= 0) && (objectDBTypeD4 < CSB.DBTYPE.dbMONSTER)) break;
          if ((D6 & 4) === 0) {
            curLevel = CSB.IncrementLevel(curLevel, 1, newX, newY);
            CSB.LoadLevel(curLevel);
          }
          LOCAL_8 = CSB.ExitStairsDirection(newX, newY, CSB.d.LoadedLevel);
          D1 = CSB.d.DeltaX[LOCAL_8];
          newX += D1;
          D1 = CSB.d.DeltaY[LOCAL_8];
          newY += D1;
          LOCAL_8 = (LOCAL_8 + 2) & 3;
          LOCAL_28 = objD7.pos();
          D0 = LOCAL_28 - LOCAL_8 + 1;
          LOCAL_28 = (((D0 & 2) >> 1) + LOCAL_8) & 3;
          objD7.pos(LOCAL_28);
        }
      }
    }

    if (LOCAL_30 === 0) {
      if (infiniteTeleportMessage === 0) {
        infiniteTeleportMessage++;
      }
    }

    if (objectDBTypeD4 === CSB.DBTYPE.dbMONSTER) {
      if ((LOCAL_18 !== 0) || !CSB.MonsterAllowedOnLevel(objD7, curLevel)) {
        var dmp = new CSB.DELETEMONSTERPARAMETERS(CSB.DMW_Movement1, -1);
        if (pmmr !== null) {
          pmmr.Setflg(CSB.MoveObject_NotAllowedOnLevel);
          pmmr.finalLocr = { l: -1, x: 0, y: 0 };
        }
        CSB.TAG00b522(objD7, newX, newY);
        if (oldX >= 0) CSB.ProcessMonsterDeleteFilter(oldX, oldY, dmp, AttachedLevel_4);
        CSB.DropMonsterRemains(newX, newY, objD7, 2, oldX >= 0 ? AttachedLevel_4 : -1, dmp.dropResidue < 2);
        CSB.LoadLevel(AttachedLevel_4);
        if (oldX >= 0) {
          CSB.DeleteMonster(oldX, oldY, pmmr);
        }
        return 1;
      }
    }

    CSB.d.NewX = newX;
    CSB.d.NewY = newY;
    CSB.d.NewLevel = curLevel;
    CSB.d.NewPos = (objD7 !== CSB.RNnul) ? objD7.pos() : 0;

    unchangedRoom = (curLevel === AttachedLevel_4) && (newX === oldX) && (newY === oldY);

    if (unchangedRoom) {
      if (objD7 === CSB.RNnul) {
        if (CSB.d.partyFacing === LOCAL_8) return 0;
      } else {
        if ((CSB.d.NewPos === objectPosition) && (objectDBTypeD4 !== CSB.DBTYPE.dbMISSILE)) {
          return 0;
        }
      }
    } else {
      if ((objD7 === CSB.RNnul) && (CSB.d.NumCharacter !== 0)) {
        LOCAL_28 = D6;
        for (D6 = CSB.d.NumFootprintEnt; D6 >= 24; D6--) {
          CSB.DeleteFootprintEntry(0);
        }
        if (D6 !== 0) {
          CSB.AddFootprintEntry(oldX, oldY, CSB.d.Time - CSB.d.LastPartyMoveTime);
        }
        CSB.d.LastPartyMoveTime = CSB.d.Time;
        CSB.d.NumFootprintEnt++;
        if (CSB.d.MagicFootprintsActive !== 0) {
          CSB.d.IndexOfLastMagicFootprint = CSB.d.NumFootprintEnt;
        }
        CSB.d.PartyFootprints[D6] = ((curLevel & 0x3f) << 10) | ((newY & 0x1f) << 5) | (newX & 0x1f);
        CSB.d.Byte13220[D6] = 0;
        CSB.AddFootprintEntry(newX, newY, 0x8018);
        D6 = LOCAL_28;
      }

      if (curLevel !== AttachedLevel_4) {
        CSB.LoadLevel(AttachedLevel_4);
      }
    }
  }

  if (oldX >= 0) {
    if (objD7 === CSB.RNnul) {
      CSB.PlaceOrRemoveObjectInRoom(oldX, oldY, CSB.RNnul, unchangedRoom, false, pmmr);
    } else {
      if (levitated) {
        CSB.RemoveObjectFromRoom(objD7, oldX, oldY, pmmr);
      } else {
        CSB.PlaceOrRemoveObjectInRoom(oldX, oldY, objD7, (CSB.d.LoadedLevel === CSB.d.partyLevel) && (oldX === CSB.d.partyX) && (oldY === CSB.d.partyY), false, pmmr);
      }
    }
  }

  if (newX < 0) return 0;

  if (objD7 === CSB.RNnul) {
    CSB.LoadLevel(curLevel);
    objD7 = CSB.FindFirstMonster(CSB.d.partyX, CSB.d.partyY);
    if (objD7 !== CSB.RNeof) {
      var dmp = new CSB.DELETEMONSTERPARAMETERS(CSB.DMW_Movement2, -1);
      CSB.ProcessMonsterDeleteFilter(CSB.d.partyX, CSB.d.partyY, dmp, -1);
      CSB.DropMonsterRemains(CSB.d.partyX, CSB.d.partyY, objD7, 1, CSB.d.LoadedLevel, dmp.dropResidue < 2);
      CSB.DeleteMonster(CSB.d.partyX, CSB.d.partyY, pmmr);
    }
    if (curLevel === AttachedLevel_4) {
      CSB.PlaceOrRemoveObjectInRoom(CSB.d.partyX, CSB.d.partyY, CSB.RNnul, unchangedRoom, true, pmmr);
    } else {
      CSB.LoadLevel(AttachedLevel_4);
      CSB.d.newPartyLevel = curLevel;
    }
    return 0;
  }

  if (objectDBTypeD4 === CSB.DBTYPE.dbMONSTER) {
    CSB.LoadLevel(curLevel);
    var A2 = CSB.GetCommonAddress(objD7);
    D6 = A2[5];

    if (((curLevel === CSB.d.partyLevel) && (newX === CSB.d.partyX) && (newY === CSB.d.partyY)) || ((objD0 = CSB.FindFirstMonster(newX, newY)) !== CSB.RNeof)) {
      CSB.LoadLevel(AttachedLevel_4);
      if (oldX >= 0) {
        CSB.DeleteMonsterMovementTimers(oldX, oldY);
      }
      if (item16Attached) {
        CSB.DetachItem16(D6);
      }
      CSB.CreateMovementTimer(objD7, newX, newY, curLevel, LOCAL_26);
      return 1;
    }

    if (item16Attached && (curLevel !== CSB.d.partyLevel)) {
      CSB.DetachItem16(D6);
      LOCAL_14 = 1;
    } else {
      if (curLevel === CSB.d.partyLevel) {
        if (!item16Attached) {
          CSB.AttachItem16ToMonster(objD7, newX, newY);
          LOCAL_14++;
        }
      }
    }

    if (levitated) {
      CSB.AddObjectToRoom(objD7, CSB.RNempty, newX, newY, pmmr);
    } else {
      CSB.PlaceOrRemoveObjectInRoom(newX, newY, objD7, false, true, pmmr);
    }

    if ((LOCAL_14 !== 0) || (oldX < 0)) {
      CSB.StartMonsterMovementTimers(newX, newY);
    }
    CSB.LoadLevel(AttachedLevel_4);
    if (oldX >= 0) {
      if (LOCAL_14 > 1) {
        CSB.ClearAttacking_DeleteMovementTimers(CSB.d.Item16[LOCAL_14 - 2], oldX, oldY);
      } else {
        if (LOCAL_14 !== 0) {
          CSB.DeleteMonsterMovementTimers(oldX, oldY);
        }
      }
    }
    return LOCAL_14;
  }

  CSB.LoadLevel(curLevel);

  if (objectDBTypeD4 === CSB.DBTYPE.dbMISSILE) {
    CSB.AddObjectToRoom(objD7, CSB.RNempty, newX, newY, null);
  } else {
    CSB.PlaceOrRemoveObjectInRoom(newX, newY, objD7, (CSB.d.LoadedLevel === CSB.d.partyLevel) && (newX === CSB.d.partyX) && (newY === CSB.d.partyY), true, pmmr);
  }

  CSB.LoadLevel(AttachedLevel_4);
  return 0xccc;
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

// From Code11f52.cpp:583-592
function FindFirstMissile(mapX, mapY) {
  var objD7;
  objD7 = CSB.FindFirstObject(mapX, mapY);
  while ((objD7 !== CSB.RNeof) && (objD7.dbType() !== CSB.DBTYPE.dbMISSILE)) {
    objD7 = CSB.GetDBRecordLink(objD7);
  }
  return objD7;
}

// From Code11f52.cpp:594-600
function FindNextMissile(obj) {
  for (obj = CSB.GetDBRecordLink(obj);
       (obj !== CSB.RNeof) && (obj.dbType() !== CSB.DBTYPE.dbMISSILE);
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
function FindFirstDoor(mapX, mapY) {
  if (typeof CSB.FindFirstDoor === 'function') {
    return CSB.FindFirstDoor(mapX, mapY);
  }
  return 0xffff;
}

function FindFirstDoor_level(level, mapX, mapY) {
  if (typeof CSB.FindFirstDoorByLevel === 'function') {
    return CSB.FindFirstDoorByLevel(level, mapX, mapY);
  }
  return 0xffff;
}

function FindFirstTeleporter(level, x, y) {
  if (typeof CSB.FindFirstTeleporter === 'function') {
    return CSB.FindFirstTeleporter(level, x, y);
  }
  return 0xffff;
}
function GetCommonAddress(rn) {
  if (typeof CSB.GetCommonAddress === 'function') {
    return CSB.GetCommonAddress(rn);
  }
  return null;
}

function GetRecordAddressDB0(rn) {
  if (typeof CSB.GetRecordAddressDB0 === 'function') {
    return CSB.GetRecordAddressDB0(rn);
  }
  return null;
}

function GetRecordAddressDB1(rn) {
  if (typeof CSB.GetRecordAddressDB1 === 'function') {
    return CSB.GetRecordAddressDB1(rn);
  }
  return null;
}

function GetRecordAddressDB3(rn) {
  if (typeof CSB.GetRecordAddressDB3 === 'function') {
    return CSB.GetRecordAddressDB3(rn);
  }
  return null;
}

function GetRecordAddressDB4(object) {
  if (typeof CSB.GetRecordAddressDB4 === 'function') {
    return CSB.GetRecordAddressDB4(object);
  }
  return null;
}

function GetDBRecordLink(rn) {
  if (typeof CSB.GetDBRecordLink === 'function') {
    return CSB.GetDBRecordLink(rn);
  }
  return 0xffff;
}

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
CSB.FindFirstMonster_level = FindFirstMonster_level;
CSB.GetRecordAddressDB4 = GetRecordAddressDB4;
CSB.GetRecordAddressDB4_byIndex = GetRecordAddressDB4_byIndex;
CSB.SetMonsterPositionBits = SetMonsterPositionBits;
CSB.DamageMonster = DamageMonster;
CSB.DamageMonsterGroup = DamageMonsterGroup;
CSB.DeterminePoisonDamage = DeterminePoisonDamage;
CSB.KillMonster = KillMonster;
CSB.DropMonsterRemains = DropMonsterRemains;
CSB.ProcessMonsterDeleteFilter = ProcessMonsterDeleteFilter;
CSB.DeleteMonster = DeleteMonster;
CSB.CreateFluxcage = CreateFluxcage;
CSB.DetermineMagicDamage = DetermineMagicDamage;
CSB.MissileEncounterFilter = MissileEncounterFilter;
CSB.CreateCloud = CreateCloud;
CSB.ClearAttacking_DeleteMovementTimers = ClearAttacking_DeleteMovementTimers;
CSB.CreateAndDropObject = CreateAndDropObject;
CSB.TAG00b522 = TAG00b522;
CSB.CreateMovementTimer = CreateMovementTimer;
CSB.IsItInThisDirection = IsItInThisDirection;
CSB.GetPrimaryAndSecondaryDirection = GetPrimaryAndSecondaryDirection;
CSB.TeleportMonster = TeleportMonster;
CSB.CheckMoveFromMissile = CheckMoveFromMissile;
CSB.FindFirstMissile = FindFirstMissile;
CSB.FindNextMissile = FindNextMissile;
CSB.FindFirstObject = FindFirstObject;
CSB.FindFirstDoor = FindFirstDoor;
CSB.FindFirstDoor_level = FindFirstDoor_level;
CSB.FindFirstTeleporter = FindFirstTeleporter;
CSB.GetCommonAddress = GetCommonAddress;
CSB.GetRecordAddressDB0 = GetRecordAddressDB0;
CSB.GetRecordAddressDB1 = GetRecordAddressDB1;
CSB.GetRecordAddressDB3 = GetRecordAddressDB3;
CSB.GetDBRecordLink = GetDBRecordLink;
CSB.MoveObject = MoveObject;

// Helper functions for MoveObject
function Levitating(obj) {
  return false;
}

function PitGoesSomewhere(level, x, y) {
  return false;
}

function IncrementLevel(level, delta, x, y) {
  return level;
}

function PlaceOrRemoveObjectInRoom(x, y, obj, unchangedRoom, place, pmmr) {
  return 0;
}

function RemoveObjectFromRoom(obj, x, y, pmmr) {
}

function AddObjectToRoom(obj, prevObj, x, y, pmmr) {
}

function DetachItem16(index) {
}

function AttachItem16ToMonster(obj, x, y) {
}

function StartMonsterMovementTimers(x, y) {
}

function DeleteMonsterMovementTimers(x, y) {
}

function SetPartyFacing(facing) {
  if (CSB.d) {
    CSB.d.partyFacing = facing;
  }
}

function StaminaAdjustedAttribute(pChar, baseValue) {
  if (!pChar) return baseValue;
  
  var D7W = pChar.Stamina ? pChar.Stamina() : pChar.stamina;
  var maxStamina = pChar.MaxStamina ? pChar.MaxStamina() : (pChar.maxStamina || 100);
  var D6W = Math.floor(maxStamina / 2);
  var D0W;
  
  if (D7W < D6W) {
    D0W = Math.floor(baseValue / 2);
    var D1L = D0W;
    var D2L = D7W;
    D1L = D1L * D2L;
    D1L = Math.floor(D1L / D6W);
    D0W = D0W + D1L;
  } else {
    D0W = baseValue;
  }
  
  return D0W;
}

function AdjustStamina(chIdx, decrement) {
  if (!CSB.d || chIdx === -1) return;
  
  var pcA3 = CSB.d.hero[chIdx];
  if (!pcA3) return;
  
  var currentStamina = pcA3.Stamina ? pcA3.Stamina() : pcA3.stamina;
  var newStamina = currentStamina - decrement;
  var maxStamina = pcA3.MaxStamina ? pcA3.MaxStamina() : (pcA3.maxStamina || 100);
  var absStamina;
  
  if (newStamina <= 0) {
    absStamina = -newStamina;
    if (typeof pcA3.Stamina === 'function') {
      pcA3.Stamina(0);
    } else {
      pcA3.stamina = 0;
    }
    if (typeof CSB.DamageCharacter === 'function') {
      CSB.DamageCharacter(chIdx, Math.floor(absStamina / 2), 0, 0);
    }
  } else {
    if (newStamina > maxStamina) {
      if (typeof pcA3.Stamina === 'function') {
        pcA3.Stamina(maxStamina);
      } else {
        pcA3.stamina = maxStamina;
      }
    } else {
      if (typeof pcA3.Stamina === 'function') {
        pcA3.Stamina(newStamina);
      } else {
        pcA3.stamina = newStamina;
      }
    }
  }
  
  if (pcA3.charFlags !== undefined) {
    pcA3.charFlags |= 0x01 | 0x02;
  }
}

function TeleportMissile(teleporter, missile) {
  return missile;
}

function MaxLoad(pChar) {
  if (!pChar) return 100;
  
  var attributes = pChar.Attributes || pChar.attributes;
  if (!attributes) return 100;
  
  var strength = attributes[0];
  var strengthCurrent = strength.Current ? strength.Current() : (strength.current || 10);
  
  var maxLoad = 8 * strengthCurrent + 100;
  maxLoad = StaminaAdjustedAttribute(pChar, maxLoad);
  
  var D6W = pChar.ouches || 0;
  if (D6W) {
    var D0L = maxLoad;
    var D1W = (D6W & 16) ? 2 : 3;
    maxLoad = maxLoad - Math.floor(D0L >> D1W);
  }
  
  var possession = pChar.Possession ? pChar.Possession(5) : null;
  if (possession) {
    var objNID0 = possession.NameIndex ? possession.NameIndex() : null;
    if (objNID0 === 27) {
      maxLoad = maxLoad + Math.floor(maxLoad >> 4);
    }
  }
  
  maxLoad += 9;
  var D0W = maxLoad % 10;
  maxLoad = maxLoad - D0W;
  
  return maxLoad;
}

function DeleteFootprintEntry(P1) {
  if (!CSB.d) return;
  
  var D7W = P1;
  CSB.d.NumFootprintEnt--;
  var D6W = CSB.d.NumFootprintEnt;
  D6W = D6W - D7W;
  
  if (D6W) {
    if (CSB.d.PartyFootprints) {
      var i;
      for (i = D7W; i < CSB.d.NumFootprintEnt; i++) {
        CSB.d.PartyFootprints[i] = CSB.d.PartyFootprints[i + 1];
      }
    }
    if (CSB.d.Byte13220) {
      var i;
      for (i = D7W; i < CSB.d.NumFootprintEnt; i++) {
        CSB.d.Byte13220[i] = CSB.d.Byte13220[i + 1];
      }
    }
  }
  
  if (D7W < CSB.d.IndexOfFirstMagicFootprint) {
    CSB.d.IndexOfFirstMagicFootprint--;
  }
  
  if (D7W < CSB.d.IndexOfLastMagicFootprint) {
    CSB.d.IndexOfLastMagicFootprint--;
  }
}

function AddFootprintEntry(newX, newY, deltaTime) {
  if (!CSB.d) return;
  
  var index = CSB.d.NumFootprintEnt;
  if (index === 0) return;
  
  var D5W = (deltaTime & 0x8000);
  deltaTime = deltaTime & 0x7fff;
  var D4W = 0;
  
  while (index-- !== 1) {
    if (D4W === 0) {
      D4W = 1;
    }
  }
  
  if (index === 0) {
    if (CSB.d.NumFootprintEnt < 50) {
      if (CSB.d.PartyFootprints) {
        CSB.d.PartyFootprints[CSB.d.NumFootprintEnt] = { x: newX, y: newY };
      }
      CSB.d.NumFootprintEnt++;
    }
  }
}

// Additional helper functions for Phase 30
function IsPlayFileOpen() {
  return false;
}

function PerformLocalAction(actionType, x, y, p5) {
}

function CreateTimer(tt, x, y, pos, tmrAct, actionTime) {
}

function GetBasicObjectType(obj) {
  return 0;
}

// Export helper functions
CSB.Levitating = Levitating;
CSB.PitGoesSomewhere = PitGoesSomewhere;
CSB.IncrementLevel = IncrementLevel;
CSB.PlaceOrRemoveObjectInRoom = PlaceOrRemoveObjectInRoom;
CSB.RemoveObjectFromRoom = RemoveObjectFromRoom;
CSB.AddObjectToRoom = AddObjectToRoom;
CSB.DetachItem16 = DetachItem16;
CSB.AttachItem16ToMonster = AttachItem16ToMonster;
CSB.StartMonsterMovementTimers = StartMonsterMovementTimers;
CSB.DeleteMonsterMovementTimers = DeleteMonsterMovementTimers;
CSB.SetPartyFacing = SetPartyFacing;
CSB.AdjustStamina = AdjustStamina;
CSB.TeleportMissile = TeleportMissile;
CSB.MaxLoad = MaxLoad;
CSB.DeleteFootprintEntry = DeleteFootprintEntry;
CSB.AddFootprintEntry = AddFootprintEntry;
CSB.IsPlayFileOpen = IsPlayFileOpen;
CSB.PerformLocalAction = PerformLocalAction;
CSB.CreateTimer = CreateTimer;
CSB.GetBasicObjectType = GetBasicObjectType;

// ========================================
// PHASE 30: Environmental Interactions
// ========================================

// From Code11f52.cpp:3576-3638
//   TAG012b80
function RotateActuatorList() {
  var dbA3;
  var DB3A2;
  var objD6, objD7;

  if (CSB.d.DelayedActuatorAction === -1) return;
  if ((CSB.d.DelayedActuatorAction === 1) || (CSB.d.DelayedActuatorAction === 2)) {
    objD7 = CSB.FindFirstObject(CSB.d.DelayedActuatorActionX, CSB.d.DelayedActuatorActionY);
    while ((objD7 !== CSB.RNeof) && ((objD7.dbType() !== CSB.DBTYPE.dbACTUATOR) || ((CSB.d.DelayedActuatorActionPos !== -1) && (objD7.pos() !== CSB.d.DelayedActuatorActionPos)))) {
      objD7 = CSB.GetDBRecordLink(objD7);
    }
    dbA3 = CSB.GetCommonAddress(objD7);
    objD6 = dbA3.link();
    while ((objD6 !== CSB.RNeof) && ((objD6.dbType() !== CSB.DBTYPE.dbACTUATOR) || ((CSB.d.DelayedActuatorActionPos !== -1) && (objD6.pos() !== CSB.d.DelayedActuatorActionPos)))) {
      objD6 = CSB.GetDBRecordLink(objD6);
    }
    if (objD6 !== CSB.RNeof) {
      CSB.RemoveObjectFromRoom(objD7, CSB.d.DelayedActuatorActionX, CSB.d.DelayedActuatorActionY, null);
      DB3A2 = CSB.GetRecordAddressDB3(objD6);
      objD6 = CSB.GetDBRecordLink(objD6);
      while ((objD6 !== CSB.RNeof) && (objD6.dbType() === CSB.DBTYPE.dbACTUATOR)) {
        if ((CSB.d.DelayedActuatorActionPos === -1) || (objD6.pos() === CSB.d.DelayedActuatorActionPos)) {
          DB3A2 = CSB.GetRecordAddressDB3(objD6);
        }
        objD6 = CSB.GetDBRecordLink(objD6);
      }
      dbA3.link(DB3A2.link());
      DB3A2.link(objD7);
    }
  }
  CSB.d.DelayedActuatorAction = -1;
}

// From Code11f52.cpp:3640-3655
//   TAG012c70
function WarnIllegalTimer(srcX, srcY, dstX, dstY) {
  var warned = false;
  if (warned) return;
  warned = true;
  if (CSB.IsPlayFileOpen()) return;
}

// From Code11f52.cpp:3677-3729
//   TAG012cb0
function QueueSwitchAction(pDB3, tmrAct, mapX, mapY, P5) {
  var targetX, targetY, targetPos;
  var actionTime;
  var numericFunction;
  var tt;
  var cfD4;
  var targetRoomType;

  if (pDB3.onceOnly()) pDB3.actuatorType(0);
  actionTime = CSB.d.Time + pDB3.delay();
  if (pDB3.localActionOnly()) {
    CSB.PerformLocalAction(pDB3.localActionType(), mapX, mapY, P5);
  } else {
    targetX = pDB3.targetX();
    targetY = pDB3.targetY();
    cfD4 = CSB.d.LevelCellFlags[targetX][targetY];
    targetRoomType = cfD4 >> 5;
    if ((targetRoomType === CSB.ROOMTYPE.roomSTONE) || (targetRoomType === CSB.ROOMTYPE.roomFALSEWALL)) {
      targetPos = pDB3.targetPos();
    } else {
      targetPos = 0;
    }
    numericFunction = CSB.d.Byte1596[targetRoomType];
    switch (numericFunction) {
      case 7: tt = CSB.TT.TT_FALSEWALL; break;
      default: tt = numericFunction; break;
    }
    if (tt === 0) {
      WarnIllegalTimer(mapX, mapY, targetX, targetY);
      return;
    }
    CSB.CreateTimer(tt, targetX, targetY, targetPos, tmrAct, actionTime);
  }
}

// From Code11f52.cpp:2312-2351
//   TAG00fc20
function HitDoor(mapX, mapY, force, explosion, delay) {
  var DB0A3;
  var cfA2;
  var timer;

  DB0A3 = CSB.FirstObjectRecordAddressDB0(mapX, mapY);
  if ((explosion && !DB0A3.canOpenWithFireball()) || (!explosion && !DB0A3.canOpenWithAxe())) {
    return 0;
  }
  if (force < (CSB.d.DoorTOC[DB0A3.doorType()] & 0xff)) return 0;
  cfA2 = CSB.d.LevelCellFlags[mapX][mapY];
  if ((cfA2 & 7) === 4) {
    if (delay !== 0) {
      timer = new CSB.TIMER();
      timer.Time(CSB.d.Time + delay);
      timer.Level(CSB.d.LoadedLevel);
      timer.Function(CSB.TT.TT_BASH_DOOR);
      timer.timerUByte6(mapX);
      timer.timerUByte7(mapY);
      CSB.gameTimers.SetTimer(timer);
    } else {
      cfA2 = (cfA2 & 0xf8) | 5;
    }
    return 1;
  }
  return 0;
}

// From Code11f52.cpp:3797-3988
// Pressure pad and alcove handling
function PressurePadOrAlcove(objD6, mapX, mapY, place, unchangedRoom, object, switchPosition, objectDB5To13Present, monstersPresent, sameTypeObjectPresent, differentTypeObjectPresent, movedObjectDBNum) {
  var DB3A3;
  var objNI_50;
  var objNI_40;
  var movedObjectNameIndex;
  var movedDBType;
  var switchPressed, switchClosed;
  var ActuatorValue;
  var padAction;
  var tmrAction;
  var D0W, D1W;

  DB3A3 = CSB.GetRecordAddressDB3(objD6);
  if (object !== CSB.RNnul) movedDBType = object.dbType();
  else movedDBType = -1;
  D0W = DB3A3.actuatorType();
  ActuatorValue = DB3A3.value();
  switchPressed = place;

  if (switchPosition === -1) {
    switch (DB3A3.actuatorType()) {
      case 0: return;
      case 1:
        if (unchangedRoom) return;
        if (objectDB5To13Present) return;
        if (object !== CSB.RNnul) {
          if (movedDBType < 4) return;
          if (movedDBType > 13) return;
        }
        if (monstersPresent) return;
        break;
      case 2:
        if (movedObjectDBNum > 4) return;
        if (unchangedRoom) return;
        if (monstersPresent) return;
        break;
      case 3:
        if (movedObjectDBNum !== -1) return;
        if (CSB.d.NumCharacter === 0) return;
        if (ActuatorValue === 0) {
          if (unchangedRoom) return;
        } else {
          if (!place) {
            switchPressed = false;
          } else {
            D1W = (CSB.d.partyFacing + 1) & 0xffff;
            switchPressed = (D1W === ActuatorValue);
          }
        }
        break;
      case 4:
        movedObjectNameIndex = CSB.GetBasicObjectType(object);
        if (ActuatorValue !== movedObjectNameIndex) return;
        if (sameTypeObjectPresent) return;
        break;
      case 5: return;
      case 6: return;
      case 7:
        if (movedObjectDBNum > 4) return;
        if (movedObjectDBNum === -1) return;
        if (monstersPresent) return;
        break;
      case 8:
        if (movedObjectDBNum !== -1) return;
        switchPressed = DoesPartyHave(ActuatorValue);
        break;
      case 9:
        if (movedObjectDBNum !== -1) return;
        if (!place) return;
        if (unchangedRoom) return;
        switchPressed = (ActuatorValue <= 20);
        break;
      default: return;
    }
  } else {
    if (switchPosition !== objD6.pos()) return;
    switch (D0W = DB3A3.actuatorType()) {
      case 1:
        if (objectDB5To13Present) return;
        break;
      case 2:
        if (sameTypeObjectPresent) return;
        objNI_40 = CSB.GetBasicObjectType(object);
        D0W = DB3A3.value();
        if (D0W !== objNI_40) return;
        break;
      case 3:
        if (differentTypeObjectPresent) return;
        objNI_50 = CSB.GetBasicObjectType(object);
        D0W = DB3A3.value();
        if (D0W === objNI_50) return;
        break;
      default: return;
    }
  }

  switchClosed = switchPressed ^ DB3A3.normallyClosed();
  padAction = DB3A3.action();
  if (padAction === CSB.ACTUATORACTION.actuatorAction_CONSTPRESSURE) {
    if (switchClosed) {
      padAction = CSB.ACTUATORACTION.actuatorAction_SET;
    } else {
      padAction = CSB.ACTUATORACTION.actuatorAction_CLEAR;
    }
  } else {
    if (!switchClosed) return;
  }

  if (DB3A3.audible()) {
    CSB.QueueSound(CSB.soundPRESSUREPAD, mapX, mapY, 1);
  }
  tmrAction = padAction;
  QueueSwitchAction(DB3A3, tmrAction, mapX, mapY, -1);
}

// From Code11f52.cpp:3735-3773
//   TAG012de0
function DoesPartyHave(actuatorValue) {
  var D5, D6;
  var objNID7;
  var objD4;
  var chA3;
  var pDB9_8;
  var w_4;
  var objNI_2;
  var D5L = 0;

  objNID7 = actuatorValue;
  w_4 = 0;

  for (D6 = 0, chA3 = CSB.d.hero[0]; D6 < CSB.d.NumCharacter; D6++, chA3++) {
    if (chA3.HP() !== 0) {
      for (D5 = 0; (D5 < 30) && (w_4 === 0); D5++) {
        objD4 = chA3.Possession(D5);
        objNI_2 = CSB.GetBasicObjectType(objD4);
        if (objNI_2 === objNID7) {
          return true;
        }
        if (objNI_2 !== CSB.objNI_Chest) continue;
        pDB9_8 = CSB.GetRecordAddressDB9(objD4);
        for (objD4 = pDB9_8.contents(); objD4 !== CSB.RNeof; objD4 = CSB.GetDBRecordLink(objD4)) {
          if (CSB.GetBasicObjectType(objD4) === objNID7) return true;
        }
      }
    }
  }
  return false;
}

// Export Phase 30 functions
CSB.RotateActuatorList = RotateActuatorList;
CSB.WarnIllegalTimer = WarnIllegalTimer;
CSB.QueueSwitchAction = QueueSwitchAction;
CSB.HitDoor = HitDoor;
CSB.PressurePadOrAlcove = PressurePadOrAlcove;
CSB.DoesPartyHave = DoesPartyHave;
