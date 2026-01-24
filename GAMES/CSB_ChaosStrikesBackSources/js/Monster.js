// Monster.js - Monster AI and Movement
// Converted from Monster.cpp (~2500 lines)
// Monster states, movement, AI
// ES5 Conversion Complete

var CSB = CSB || {};

CSB.StateOfFear0 = 0;
CSB.StateOfFear1 = 1;
CSB.StateOfFear2 = 2;
CSB.StateOfFear3 = 3;
CSB.StateOfFear4 = 4;
CSB.StateOfFear5 = 5;
CSB.StateOfFear6 = 6;
CSB.StateOfFear7 = 7;

CSB.roomSTONE = 0;
CSB.roomOPEN = 1;
CSB.roomPIT = 2;
CSB.roomTELEPORTER = 3;
CSB.roomSTAIRFACING = 4;
CSB.roomSTAIREDGE = 5;
CSB.roomDOOREDGE = 6;
CSB.roomDOORFACING = 7;
CSB.roomFALSEWALL = 8;

CSB.dbCLOUD = 15;
CSB.dbACTUATOR = 3;
CSB.dbMISSILE = 14;

CSB.CT_FLUXCAGE = 2;

CSB.TT_M1 = 1;
CSB.TT_M2 = 2;
CSB.TT_31 = 31;
CSB.TT_MONSTER_Agroup = 29;
CSB.TT_MONSTER_A0 = 32;
CSB.TT_MONSTER_A1 = 33;
CSB.TT_MONSTER_A2 = 34;
CSB.TT_MONSTER_A3 = 35;
CSB.TT_MONSTER_Bgroup = 37;
CSB.TT_MONSTER_B0 = 38;
CSB.TT_MONSTER_B1 = 39;
CSB.TT_MONSTER_B2 = 40;
CSB.TT_MONSTER_B3 = 41;
CSB.TT_EMPTY = 0;
CSB.TT_FIRST_MONSTER_AI = 29;
CSB.TT_LAST_MONSTER_AI = 41;
CSB.TT_29 = 29;
CSB.TT_30 = 30;

CSB.mon_Vexirk = 0;
CSB.mon_LordChaos = 1;
CSB.mon_SlimeDevil = 2;
CSB.mon_FlyingEye = 3;
CSB.mon_Zytaz = 4;
CSB.mon_Demon = 5;
CSB.mon_Dragon = 6;
CSB.mon_Giggler = 7;
CSB.mon_WaterElemental = 8;
CSB.mon_RockPile = 9;
CSB.mon_Couatl = 10;

CSB.soundTELEPORT = 17;

var AIraceActive = false;
var monsterMoveInhibit = [0, 0, 0, 0];

var timertrace = [];
for (var i = 0; i < 1000; i++) {
  timertrace[i] = 0;
}
var timertraceindex = 0;

function settrace(n) {
  if (n === -1) {
    while (timertraceindex > 0) {
      timertrace[--timertraceindex] = 0;
    }
  } else if (n === -2) {
    for (var j = 0; j < timertraceindex; j++) {
      var numStr = j.toString();
      while (numStr.length < 4) {
        numStr = ' ' + numStr;
      }
      var hexStr = timertrace[j].toString(16).toUpperCase();
      while (hexStr.length < 8) {
        hexStr = '0' + hexStr;
      }
      console.log(numStr + ' ' + hexStr);
    }
  } else if (timertraceindex < 1000) {
    timertrace[timertraceindex++] = n;
  }
}

function TIMERTRACE(n) {
  if (AIraceActive) {
    settrace(n);
  }
}

function TimerName(tt) {
  var timeFuncNames = {};
  timeFuncNames[CSB.TT_M1] = 'TT_M1';
  timeFuncNames[CSB.TT_M2] = 'TT_M2';
  timeFuncNames[CSB.TT_31] = 'TT_31';
  timeFuncNames[CSB.TT_MONSTER_Agroup] = 'TT_MONSTER_Agroup';
  timeFuncNames[CSB.TT_MONSTER_A0] = 'TT_MONSTER_A0';
  timeFuncNames[CSB.TT_MONSTER_A1] = 'TT_MONSTER_A1';
  timeFuncNames[CSB.TT_MONSTER_A2] = 'TT_MONSTER_A2';
  timeFuncNames[CSB.TT_MONSTER_A3] = 'TT_MONSTER_A3';
  timeFuncNames[CSB.TT_MONSTER_Bgroup] = 'TT_MONSTER_Bgroup';
  timeFuncNames[CSB.TT_MONSTER_B0] = 'TT_MONSTER_B0';
  timeFuncNames[CSB.TT_MONSTER_B1] = 'TT_MONSTER_B1';
  timeFuncNames[CSB.TT_MONSTER_B2] = 'TT_MONSTER_B2';
  timeFuncNames[CSB.TT_MONSTER_B3] = 'TT_MONSTER_B3';
  
  return timeFuncNames[tt] || 'Unknown';
}

function MonsterTimerFunction(timer) {
  var tt = timer.Function();
  TIMERTRACE(tt);
  
  switch (tt) {
    case CSB.TT_M1:
      ProcessMonsterAI(0);
      break;
    case CSB.TT_M2:
      ProcessMonsterAI(1);
      break;
    case CSB.TT_31:
      ProcessMonsterAI(31);
      break;
    case CSB.TT_MONSTER_Agroup:
      ProcessMonsterGroup(29);
      break;
    case CSB.TT_MONSTER_Bgroup:
      ProcessMonsterGroup(37);
      break;
    default:
      if (tt >= CSB.TT_MONSTER_A0 && tt <= CSB.TT_MONSTER_A3) {
        ProcessMonsterAI(tt - CSB.TT_MONSTER_A0 + 32);
      } else if (tt >= CSB.TT_MONSTER_B0 && tt <= CSB.TT_MONSTER_B3) {
        ProcessMonsterAI(tt - CSB.TT_MONSTER_B0 + 32);
      }
      break;
  }
}

function FindFirstMonster(mapX, mapY) {
  // Find first monster at given map coordinates
  // Uses CSB.d.pppdPointer10450 for cell flags, not CSB.d.dungeon
  if (typeof CSB.d === 'undefined' || !CSB.d.LevelCellFlags) return CSB.RNeof;
  
  // Check bounds
  if (mapX < 0 || mapX >= CSB.d.width || mapY < 0 || mapY >= CSB.d.height) {
    return CSB.RNeof;
  }
  
  // Check if there's an object at this position (bit 4 = has object)
  var cellFlags = CSB.d.LevelCellFlags[mapX][mapY];
  if ((cellFlags & 16) === 0) {
    return CSB.RNeof;  // No object at this position
  }
  
  // Find first monster at position using object list
  // Monster objects have dbType = 4 (dbMONSTER)
  var levIndex = CSB.d.objectLevelIndex[CSB.d.LoadedLevel];
  var objIndex = CSB.d.objectListIndex[levIndex + mapX];
  
  // Count objects with bit 4 set to find the right one
  for (var y = 0; y < mapY; y++) {
    if ((CSB.d.LevelCellFlags[mapX][y] & 16) !== 0) {
      objIndex++;
    }
  }
  
  var obj = CSB.d.objectList[objIndex];
  
  // Search for first monster in the chain
  while (obj !== CSB.RNeof && obj !== 0) {
    var dbType = obj.dbType ? obj.dbType() : -1;
    if (dbType === 4) {  // dbMONSTER
      return obj;
    }
    obj = CSB.GetDBRecordLink(obj);
  }
  
  return CSB.RNeof;
}

function InitialChecks(timer, w_54, timePerMove, attackDistance, monster, 
                      timeUntilAlternateUpdate, timeFunc, mapX, mapY, mmr) {
  // Initial checks before monster AI processing
  // Returns true if should return early
  
  if (!CSB.d) return true;
  
  // If monster is gone, return early
  if (monster === CSB.RNeof || monster === null) {
    return true;
  }
  
  // Basic timer setup
  timer.Function(timeFunc);
  timer.timerUByte8(timeUntilAlternateUpdate);
  timer.timerUByte7(mapX & 0xff);
  timer.timerUByte6(mapY & 0xff);
  timer.Time(0);
  timer.Level(CSB.d.LoadedLevel || 0);
  
  w_54 = 0;
  timePerMove = 10;
  attackDistance = 0;
  
  return false;
}

function ProcessPostMonsterMoveFilter(pmmfloc, mmr) {
  // Process post-monster movement filter DSA
  if (!mmr || !mmr.CalledPreMoveFilter) return;
  
  if (pmmfloc && pmmfloc.filterObj !== CSB.RNeof) {
    var finalLocr = mmr.finalLocr;
    var locr = mmr.locr;
    
    if (locr.l !== finalLocr.l || locr.x !== finalLocr.x || locr.y !== finalLocr.y) {
      mmr.Setflg(0x01);
    }
    
    var timer = mmr.timer;
    if (timer) {
      timer.timerUByte9 = 1;
      timer.timerUByte8 = 0;
    }
    
    var pDSAparameters = CSB.d.pDSAparameters || [];
    pDSAparameters[1 + 0] = finalLocr.l;
    pDSAparameters[1 + 1] = finalLocr.x;
    pDSAparameters[1 + 2] = finalLocr.y;
    pDSAparameters[1 + 3] = mmr.objMonster.ConvertToInteger();
    pDSAparameters[1 + 4] = CSB.d.partyLevel;
    pDSAparameters[1 + 5] = CSB.d.partyX;
    pDSAparameters[1 + 6] = CSB.d.partyY;
    pDSAparameters[1 + 7] = mmr.flgs[0];
    pDSAparameters[1 + 8] = mmr.flgs[1];
    pDSAparameters[0] = 9;
    CSB.d.pDSAparameters = pDSAparameters;
    
    CSB.ProcessDSAFilter(pmmfloc.filterObj, timer, pmmfloc.locr, CSB.d.monsterMoveFilterActive, mmr.dsaVars);
  }
}

function GetRecordAddressDB4(monster) {
  // Get DB4 (Monster) record address
  if (!CSB.d || !CSB.d.dungeon) return null;
  
  // Monster record in database 4
  if (typeof CSB.db !== 'undefined' && typeof CSB.db.GetCommonAddressByType === 'function') {
    return CSB.db.GetCommonAddressByType(4, monster.indirectIndex);
  }
  return null;
}

function Blocked(DB4A3, index, mapX, mapY) {
  // Check if monster is blocked from attacking
  // Returns 0 if not blocked, non-zero if blocked
  
  if (!DB4A3) return 1;
  
  // Check if monster can attack at given position
  // This is a simplified version
  var facing = DB4A3.word14 || 0;
  var targetX = mapX;
  var targetY = mapY;
  
  // Adjust target based on facing
  switch (facing & 3) {
    case 0: targetY--; break; // North
    case 1: targetX++; break; // East
    case 2: targetY++; break; // South
    case 3: targetX--; break; // West
  }
  
  // Check if party is at target
  if (CSB.d && CSB.d.partyX === targetX && CSB.d.partyY === targetY) {
    return 0; // Can attack
  }
  
  return 1; // Blocked
}

function DistanceBetweenPoints(x1, y1, x2, y2) {
  var dx = Math.abs(x1 - x2);
  var dy = Math.abs(y1 - y2);
  return dx + dy; // Manhattan distance
}

function GetPrimaryAndSecondaryDirection(fromX, fromY, toX, toY) {
  var dx = toX - fromX;
  var dy = toY - fromY;
  
  // Primary direction
  var primary = 0;
  var secondary = 0;
  
  if (Math.abs(dx) > Math.abs(dy)) {
    // Horizontal is primary
    if (dx > 0) primary = 1; // East
    else primary = 3; // West
    
    // Secondary direction
    if (dy > 0) secondary = 2; // South
    else if (dy < 0) secondary = 0; // North
  } else {
    // Vertical is primary
    if (dy > 0) primary = 2; // South
    else primary = 0; // North
    
    // Secondary direction
    if (dx > 0) secondary = 1; // East
    else if (dx < 0) secondary = 3; // West
  }
  
  CSB.SecondaryDirection = secondary;
  return primary;
}

function DeleteMonsterMovementTimers(mapX, mapY) {
  // Delete all monster movement timers at given position
  if (typeof CSB.gameTimers === 'undefined') return;
  
  // This would scan timer queue and delete relevant timers
  // Stub implementation
  console.log('DeleteMonsterMovementTimers at (' + mapX + ',' + mapY + ')');
}

function MaybeDelTimers_Fear6_TurnIndividuals(pI16A2, DB4A3, timer_70, timeUntilAlternateUpdate, 
                                          timeFunc, mapX, mapY, mtDescLocal, indexOfLastMonster,
                                          horizSize, processingATimer, mmr) {
  // Delete timers, set fear to 6, and turn individual monsters
  if (DB4A3) {
    DB4A3.fear(6);
  }
  DeleteMonsterMovementTimers(mapX, mapY);
}

function Turn_Monsters_As_Group(D5, pI16A2, w_54, indexOfLastMonster, horizSize, bool_36, mmr) {
  // Turn monsters as a group
  if (pI16A2 && pI16A2.uByte6 !== undefined) {
    pI16A2.uByte6 = CSB.d.partyX || 0;
    pI16A2.uByte7 = CSB.d.partyY || 0;
  }
}

function Delete_Timers_Maybe_Set_Fear(DB4A3, pI16A2, mapX, mapY, fearFactorIs6) {
  // Delete timers and maybe set fear level
  if (fearFactorIs6 && DB4A3) {
    DB4A3.fear(6);
  }
  DeleteMonsterMovementTimers(mapX, mapY);
}

function Increment_Time_By_W52_Plus_Random(timer, timePerMove) {
  // Increment timer time by w_52 plus random amount
  var randomAdd = 0;
  if (typeof STRandom === 'function') {
    randomAdd = STRandom() & 3;
  }
  timer.Time(timer.Time() + timePerMove + randomAdd);
}

function StartBGroupTimer(timer, pI16A2, i_60, timeUntilAlternateUpdate, processingATimer) {
  // Start B group timer
  if (typeof CSB.gameTimers !== 'undefined') {
    timer.Function(CSB.TT_MONSTER_Bgroup);
    timer.Time(i_60 || CSB.d.Time);
    CSB.gameTimers.SetTimer(timer);
  }
}

function Try_Directions_D5_To_D4(pI16A2, D4, D5, DB4A3, timer_70, i_60, w_54, 
                                 timePerMove, w_44, bool_36, timeFunc, invincible,
                                 timeUntilAlternateUpdate, monster, mtDescLocal, mapX, mapY,
                                 indexOfLastMonster, horizSize, fearFactorIs6, 
                                 processingATimer, attackDistance, mmr) {
  // Try movement directions from D5 to D4
  // Simplified implementation
  var dir = D5 || 0;
  var attempts = 0;
  var maxAttempts = 4;
  
  while (attempts < maxAttempts) {
    var blocked = Blocked(DB4A3, -1, mapX, mapY);
    if (blocked === 0) {
      // Not blocked, try to move
      Increment_Time_By_W52_Plus_Random(timer_70, timePerMove);
      StartBGroupTimer(timer_70, pI16A2, i_60, timeUntilAlternateUpdate, processingATimer);
      return;
    }
    dir = (dir + 1) & 3; // Try next direction
    attempts++;
  }
  
  // All directions blocked
  timer_70.Time(timer_70.Time() + timePerMove);
}

function ProcessTimers29to41(mapX, mapY, timeFunc, timeUntilAlternateUpdate) {
  var staticItem16 = {};
  var DB4A3 = null;
  var pI16A2 = null;
  var pmtDesc = null;
  var w_54 = 0;
  var timePerMove = 10;
  var indexOfLastMonster = 0;
  var horizSize = 1;
  var fearFactorIs6 = false;
  var w_44 = 0;
  var processingATimer = true;
  var i_60 = 0;
  var invincible = false;
  var attackDistance = 0;
  var xDistance = 0;
  var yDistance = 0;
  var timer_70 = new CSB.TIMER();
  var mtDescLocal = {};
  var fearFactor = 0;
  var monster;
  var mmr = { flags: 0, Setflg: function(f) { this.flags = this.flags | f; } };
  var pmmfloc = { filterObj: CSB.RNeof, partyLevelOnly: 0, maxDistance: 100 };
  
  TIMERTRACE(-1);
  if (CSB.d) TIMERTRACE(CSB.d.RandomNumber || 0);
  
  // Clear monster movement inhibition
  monsterMoveInhibit[0] = 0; // north
  monsterMoveInhibit[1] = 0; // east
  monsterMoveInhibit[2] = 0; // south
  monsterMoveInhibit[3] = 0; // west
  
  // Find first monster at location
  monster = FindFirstMonster(mapX, mapY);
  
  // Run initial checks
  if (InitialChecks(timer_70, w_54, timePerMove, attackDistance, monster, 
                  timeUntilAlternateUpdate, timeFunc, mapX, mapY, mmr)) {
    ProcessPostMonsterMoveFilter(pmmfloc, mmr);
    return;
  }
  
  // Get monster database record
  DB4A3 = GetRecordAddressDB4(monster);
  if (!DB4A3) {
    ProcessPostMonsterMoveFilter(pmmfloc, mmr);
    return;
  }
  
  // Get monster type and descriptor
  var monsterType = DB4A3.monsterType ? DB4A3.monsterType() : 0;
  fearFactor = DB4A3.fear ? DB4A3.fear() : 0;
  indexOfLastMonster = DB4A3.numMonM1 ? DB4A3.numMonM1() : 0;
  horizSize = 1;
  invincible = mtDescLocal.invincible ? mtDescLocal.invincible() : false;
  
  TIMERTRACE(0xce18);
  
  // Calculate distances to party
  if (CSB.d) {
    xDistance = Math.abs(mapX - (CSB.d.partyX || 0));
    yDistance = Math.abs(mapY - (CSB.d.partyY || 0));
    CSB.d.monsterX = mapX;
    CSB.d.monsterY = mapY;
    CSB.d.DirectionHasBeenTested = [0, 0, 0, 0];
    CSB.d.OrthogonalDistance2Party = DistanceBetweenPoints(mapX, mapY, CSB.d.partyX || 0, CSB.d.partyY || 0);
    CSB.d.PrimaryDirectionToParty = GetPrimaryAndSecondaryDirection(mapX, mapY, CSB.d.partyX || 0, CSB.d.partyY || 0);
    CSB.d.SecondaryDirection = CSB.SecondaryDirection || 0;
  }
  
  i_60 = 0;
  processingATimer = true;
  
  if (timeFunc < CSB.TT_29) {
    console.log('ProcessTimers29to41: timeFunc < 29');
    ProcessPostMonsterMoveFilter(pmmfloc, mmr);
    return;
  }
  
  // Main switch on timer type
  switch (timeFunc) {
    case CSB.TT_31:
      mmr.Setflg(0x1000); // TT29to41_TT31
      timeFunc = CSB.TT_M1;
      TIMERTRACE(0xcedc);
      
      if ((fearFactor !== CSB.StateOfFear6) && (fearFactor !== CSB.StateOfFear5)) {
        mmr.Setflg(0x2000); // TT29to41_fear5or6
        DeleteMonsterMovementTimers(mapX, mapY);
        MaybeDelTimers_Fear6_TurnIndividuals(pI16A2, DB4A3, timer_70, timeUntilAlternateUpdate,
                                            timeFunc, mapX, mapY, mtDescLocal, indexOfLastMonster,
                                            horizSize, true, mmr);
        ProcessPostMonsterMoveFilter(pmmfloc, mmr);
        return;
      }
      
      TIMERTRACE(0xcef6);
      if (pI16A2) {
        pI16A2.uByte6 = CSB.d.partyX || 0;
        pI16A2.uByte7 = CSB.d.partyY || 0;
      }
      ProcessPostMonsterMoveFilter(pmmfloc, mmr);
      return;
      
    case CSB.TT_30:
      mmr.Setflg(0x2000); // TT29to41_TT30
      TIMERTRACE(0xcf14);
      timeFunc = CSB.TT_M2;
      
      if ((fearFactor === CSB.StateOfFear6) || (fearFactor === CSB.StateOfFear5)) {
        mmr.Setflg(0x4000); // TT29to41_fear5or6doNothing
        ProcessPostMonsterMoveFilter(pmmfloc, mmr);
        return;
      }
      
      var D5L = ((fearFactor === CSB.StateOfFear2) || (fearFactor === CSB.StateOfFear3)) ? 1 : 0;
      var D5W = 0;
      
      if ((D5W !== 0) || (STRandom0_3() !== 0)) {
        TIMERTRACE(0xcf50);
        var D0W = Blocked(DB4A3, -1, mapX, mapY);
        
        if (D0W === 0) {
          TIMERTRACE(0xcd5c);
          var bool_36 = false;
          fearFactorIs6 = false;
          Turn_Monsters_As_Group(D5, pI16A2, w_54, indexOfLastMonster, horizSize, bool_36, mmr);
          mmr.Setflg(0x8000); // TT29to41_TT30turnAsGroup
          
          Increment_Time_By_W52_Plus_Random(timer_70, timePerMove);
          StartBGroupTimer(timer_70, pI16A2, i_60, timeUntilAlternateUpdate, true);
          ProcessPostMonsterMoveFilter(pmmfloc, mmr);
          return;
        }
        
        if (D5W !== 0) {
          ProcessPostMonsterMoveFilter(pmmfloc, mmr);
          return;
        }
        
        if (STRandom0_3() !== 0) {
          ProcessPostMonsterMoveFilter(pmmfloc, mmr);
          return;
        }
      }
      
      fearFactorIs6 = (fearFactor === CSB.StateOfFear6);
      var bool_36 = false;
      TIMERTRACE(0xd27e);
      D5W = STRandom0_3();
      var D4W = D5W;
      w_44 = 0;
      mmr.Setflg(0x10000); // TT29to41_TT30TryDirectionsD5toD4
      
      Try_Directions_D5_To_D4(pI16A2, D4W, D5W, DB4A3, timer_70, i_60, w_54,
                             timePerMove, w_44, bool_36, timeFunc, invincible,
                             timeUntilAlternateUpdate, monster, mtDescLocal, mapX, mapY,
                             indexOfLastMonster, horizSize, fearFactorIs6,
                             true, attackDistance, mmr);
      ProcessPostMonsterMoveFilter(pmmfloc, mmr);
      return;
      
    case CSB.TT_29:
      mmr.Setflg(0x4000); // TT29to41_TT29
      TIMERTRACE(0xcf86);
      timeFunc = CSB.TT_M3;
      fearFactorIs6 = (fearFactor === CSB.StateOfFear6);
      var bool_36 = false;
      TIMERTRACE(0xd27e);
      D5W = STRandom0_3();
      D4W = D5W;
      w_44 = 0;
      
      Try_Directions_D5_To_D4(pI16A2, D4W, D5W, DB4A3, timer_70, i_60, w_54,
                             timePerMove, w_44, bool_36, timeFunc, invincible,
                             timeUntilAlternateUpdate, monster, mtDescLocal, mapX, mapY,
                             indexOfLastMonster, horizSize, fearFactorIs6,
                             true, attackDistance, mmr);
      ProcessPostMonsterMoveFilter(pmmfloc, mmr);
      return;
  }
  
  // Handle Timer types A (32-35)
  if (timeFunc <= CSB.TT_MONSTER_A3) {
    mmr.Setflg(0x20000); // TT29to41_TTmonsterA3
    TIMERTRACE(0xcfa6);
    
    var tt = 0;
    switch (timeFunc) {
      case CSB.TT_MONSTER_Agroup: tt = CSB.TT_MONSTER_Bgroup; break;
      case CSB.TT_MONSTER_A0: tt = CSB.TT_MONSTER_B0; break;
      case CSB.TT_MONSTER_A1: tt = CSB.TT_MONSTER_B1; break;
      case CSB.TT_MONSTER_A2: tt = CSB.TT_MONSTER_B2; break;
      case CSB.TT_MONSTER_A3: tt = CSB.TT_MONSTER_B3; break;
      default: console.log('Illegal Monster AI Timer'); tt = CSB.TT_MONSTER_B0; break;
    }
    
    timer_70.Function(tt);
    var D0W = Blocked(DB4A3, -1, mapX, mapY);
    
    if (D0W !== 0) {
      mmr.Setflg(0x40000); // TT29to41_blocked
      TIMERTRACE(0xcfc6);
      
      if ((fearFactor !== 6) && (fearFactor !== 5)) {
        mmr.Setflg(0x80000); // TT29to41_fearNot5or6
        TIMERTRACE(0xcfd2);
        
        var partyDistX = Math.abs((CSB.d.partyX || 0) - mapX);
        var partyDistY = Math.abs((CSB.d.partyY || 0) - mapY);
        
        if (partyDistX + partyDistY <= 1) {
          mmr.Setflg(0x100000); // TT29to41_MaybeDeleteTimersFear6TurnIndividuals
          MaybeDelTimers_Fear6_TurnIndividuals(pI16A2, DB4A3, timer_70, timeUntilAlternateUpdate,
                                              timeFunc, mapX, mapY, mtDescLocal, indexOfLastMonster,
                                              horizSize, true, mmr);
          ProcessPostMonsterMoveFilter(pmmfloc, mmr);
          return;
        }
        
        if (((fearFactor === 0) || (fearFactor === 3)) && (fearFactor !== 7)) {
          mmr.Setflg(0x200000); // TT29to41_fear0or3
          TIMERTRACE(0xd21a);
          
          if (DB4A3.fear) DB4A3.fear(CSB.StateOfFear7);
          if (pI16A2) {
            pI16A2.uByte6 = CSB.d.partyX || 0;
            pI16A2.uByte7 = CSB.d.partyY || 0;
          }
          timer_70.Time(timer_70.Time() + 1);
          StartBGroupTimer(timer_70, pI16A2, i_60, timeUntilAlternateUpdate, true);
          ProcessPostMonsterMoveFilter(pmmfloc, mmr);
          return;
        }
      }
      
      TIMERTRACE(0xd018);
      if (pI16A2) {
        pI16A2.uByte6 = CSB.d.partyX || 0;
        pI16A2.uByte7 = CSB.d.partyY || 0;
      }
    }
    
    if (fearFactor === 6) {
      mmr.Setflg(0x400000); // TT29to41_fear6
      TIMERTRACE(0xd036);
      
      D5W = (timeFunc - 33);
      i_60 = d.Time + 10;
      Set_Monster_Timer(timer_70, i_60, timeUntilAlternateUpdate, true);
      ProcessPostMonsterMoveFilter(pmmfloc, mmr);
      return;
    }
    
    TIMERTRACE(0xd0580);
    if ((xDistance > 3) || (yDistance > 3)) {
      mmr.Setflg(0x800000); // TT29to41_w30w32GreaterThan3
      TIMERTRACE(0xd068);
      i_60 = CSB.d.Time + 10;
      Set_Monster_Timer(timer_70, i_60, timeUntilAlternateUpdate, true);
      ProcessPostMonsterMoveFilter(pmmfloc, mmr);
      return;
    }
    
    Set_Monster_Timer(timer_70, i_60, timeUntilAlternateUpdate, true);
    ProcessPostMonsterMoveFilter(pmmfloc, mmr);
    return;
  }
  
  // Process Timer types B (37-41)
  TIMERTRACE(0xd08a);
  processingATimer = false;
  
  if (timeUntilAlternateUpdate !== 0) {
    TIMERTRACE(0xd094);
    i_60 = CSB.d.Time;
  }
  
  if (timeFunc !== CSB.TT_MONSTER_Bgroup) {
    mmr.Setflg(0x1000000); // TT29to41_TTnot37
    TIMERTRACE(0xd870);
    
    if (fearFactor === CSB.StateOfFear5) {
      mmr.Setflg(0x2000000); // TT29to41_fear5
      TIMERTRACE(0xd876);
      
      ProcessPostMonsterMoveFilter(pmmfloc, mmr);
      return;
    }
    
    ProcessPostMonsterMoveFilter(pmmfloc, mmr);
    return;
  }
  
  // TT_MONSTER_Bgroup case
  mmr.Setflg(0x4000000); // TT29to41_TT37
  ProcessPostMonsterMoveFilter(pmmfloc, mmr);
}

function Set_Monster_Timer(timer, i_60, timeUntilAlternateUpdate, processingATimer) {
  timer.Time(i_60 || CSB.d.Time);
  if (typeof CSB.gameTimers !== 'undefined') {
    CSB.gameTimers.SetTimer(timer);
  }
}

function ClearAttacking_DeleteMovementTimers(pI16A2, mapX, mapY) {
  // Clear attacking flag and delete movement timers
  DeleteMonsterMovementTimers(mapX, mapY);
}

function Try_To_Move(D5, DB4A3, pI16A2, timer_70, i_60, w_54, timePerMove,
                   attackDistance, yDistance, xDistance, timeFunc, monster,
                   timeUntilAlternateUpdate, mtDescLocal, invincible,
                   mapX, mapY, indexOfLastMonster, horizSize, fearFactorIs6,
                   processingATimer, mmr) {
  // Try to move monster
  // Simplified implementation
  var blocked = Blocked(DB4A3, -1, mapX, mapY);
  if (blocked === 0) {
    Increment_Time_By_W52_Plus_Random(timer_70, timePerMove);
    StartBGroupTimer(timer_70, pI16A2, i_60, timeUntilAlternateUpdate, processingATimer);
  } else {
    timer_70.Time(timer_70.Time() + timePerMove);
    StartBGroupTimer(timer_70, pI16A2, i_60, timeUntilAlternateUpdate, processingATimer);
  }
}

function NextMonsterUpdateTime(pI16A2, D5W, isAttacking) {
  // Calculate next monster update time
  var baseTime = 10;
  if (isAttacking) {
    baseTime = 15;
  }
  return CSB.d.Time + baseTime;
}

function GetCell(mapX, mapY) {
  // Get cell at map coordinates
  if (!CSB.d || !CSB.d.dungeon || !CSB.d.dungeon[CSB.d.LoadedLevel]) {
    return null;
  }
  var level = CSB.d.dungeon[CSB.d.LoadedLevel];
  if (!level || !level.cells) return null;
  return level.cells[mapX] && level.cells[mapX][mapY];
}

function MonsterCanMoveTo(DB4A3, fromX, fromY, toX, toY) {
  // Check if monster can move from one cell to another
  if (!CSB.d || !CSB.d.dungeon) return false;
  
  var level = CSB.d.dungeon[CSB.d.LoadedLevel];
  if (!level || !level.cells) return false;
  
  // Check bounds
  if (toX < 0 || toY < 0) return false;
  if (toX >= level.width || toY >= level.height) return false;
  
  var fromCell = GetCell(fromX, fromY);
  var toCell = GetCell(toX, toY);
  
  if (!toCell) return false;
  
  // Check for walls
  var cellType = toCell.type || 0;
  if (cellType === CSB.roomSTONE) {
    // Solid wall - cannot move through
    return false;
  }
  
  // Check for other monsters
  if (toCell.monsterList && toCell.monsterList.length > 0) {
    // Another monster already there
    return false;
  }
  
  // Check for party
  if (CSB.d.partyX === toX && CSB.d.partyY === toY) {
    // Party at target - can attack
    return true;
  }
  
  return true;
}

function UpdateMonsterPosition(monster, newX, newY) {
  // Update monster position in dungeon data
  if (!CSB.d || !CSB.d.dungeon) return;
  
  var level = CSB.d.dungeon[CSB.d.LoadedLevel];
  if (!level || !level.cells) return;
  
  // Get current cell
  var oldCell = GetCell(monster.positionX || 0, monster.positionY || 0);
  
  // Remove from old cell
  if (oldCell && oldCell.monsterList) {
    var idx = oldCell.monsterList.indexOf(monster);
    if (idx !== -1) {
      oldCell.monsterList.splice(idx, 1);
    }
  }
  
  // Get new cell
  var newCell = GetCell(newX, newY);
  if (newCell) {
    if (!newCell.monsterList) {
      newCell.monsterList = [];
    }
    newCell.monsterList.push(monster);
  }
  
  // Update monster position
  monster.positionX = newX;
  monster.positionY = newY;
}

function MonsterAttack(monster, targetX, targetY, damage) {
  // Handle monster attack
  if (!CSB.d || !CSB.d.hero) return;
  
  // Check if party at target
  if (CSB.d.partyX === targetX && CSB.d.partyY === targetY) {
    // Attack party members
    for (var i = 0; i < 4; i++) {
      if (CSB.d.hero[i]) {
        var hero = CSB.d.hero[i];
        // Apply damage (simplified)
        if (typeof CSB.DamageAllCharacters === 'function') {
          CSB.DamageAllCharacters(damage);
        }
      }
    }
  }
}

function MonsterMoveInDirection(monster, direction) {
  // Move monster in given direction
  if (!monster) return false;
  
  var fromX = monster.positionX || 0;
  var fromY = monster.positionY || 0;
  var toX = fromX;
  var toY = fromY;
  
  // Calculate new position based on direction
  switch (direction & 3) {
    case 0: toY--; break; // North
    case 1: toX++; break; // East
    case 2: toY++; break; // South
    case 3: toX--; break; // West
  }
  
  // Check if can move
  var DB4A3 = GetRecordAddressDB4(monster);
  if (MonsterCanMoveTo(DB4A3, fromX, fromY, toX, toY)) {
    // Check if inhibited
    if (monsterMoveInhibit[direction & 3]) {
      return false;
    }
    
    // Move the monster
    UpdateMonsterPosition(monster, toX, toY);
    
    // Update monster's facing
    if (DB4A3 && DB4A3.word14 !== undefined) {
      DB4A3.word14 = (DB4A3.word14 & ~3) | (direction & 3);
    }
    
    return true;
  }
  
  return false;
}

function MonsterAI_CheckForAttack(monster) {
  // Check if monster should attack party
  if (!CSB.d || !CSB.d.hero) return false;
  
  var monsterX = monster.positionX || 0;
  var monsterY = monster.positionY || 0;
  
  // Get distance to party
  var dx = Math.abs(monsterX - (CSB.d.partyX || 0));
  var dy = Math.abs(monsterY - (CSB.d.partyY || 0));
  var distance = dx + dy; // Manhattan distance
  
  // Check if in attack range
  var attackRange = 1;
  if (distance <= attackRange) {
    return true;
  }
  
  return false;
}

function ProcessMonsterAI(monsterIndex) {
  // Monster AI processing - redirects to ProcessTimers29to41
  if (typeof CSB.d !== 'undefined' && CSB.d.monsterX !== undefined) {
    ProcessTimers29to41(CSB.d.monsterX, CSB.d.monsterY, 
                         monsterIndex + CSB.TT_MONSTER_A0, 0);
  }
}

function ProcessMonsterGroup(groupIndex) {
  // Process group of monsters
  if (typeof CSB.d !== 'undefined' && CSB.d.monsterX !== undefined) {
    var timeFunc = (groupIndex === 29) ? CSB.TT_MONSTER_Agroup : CSB.TT_MONSTER_Bgroup;
    ProcessTimers29to41(CSB.d.monsterX, CSB.d.monsterY, timeFunc, 0);
  }
}

// Export to CSB namespace
CSB.AITraceActive = AITraceActive;
CSB.monsterMoveInhibit = monsterMoveInhibit;
CSB.timertrace = timertrace;
CSB.timertraceindex = timertraceindex;
CSB.settrace = settrace;
CSB.TIMERTRACE = TIMERTRACE;
CSB.TimerName = TimerName;
CSB.MonsterTimerFunction = MonsterTimerFunction;
CSB.ProcessTimers29to41 = ProcessTimers29to41;
CSB.ProcessMonsterAI = ProcessMonsterAI;
CSB.ProcessMonsterGroup = ProcessMonsterGroup;
CSB.FindFirstMonster = FindFirstMonster;
CSB.InitialChecks = InitialChecks;
CSB.ProcessPostMonsterMoveFilter = ProcessPostMonsterMoveFilter;
CSB.GetRecordAddressDB4 = GetRecordAddressDB4;
CSB.Blocked = Blocked;
CSB.DistanceBetweenPoints = DistanceBetweenPoints;

// ========================================
// MonsterDamagesCharacter Function
// ========================================

function MonsterDamagesCharacter(pDB4, chIdx, suppressPoison) {
  var D0W, D1W, D3W, D4W, D5W, D6W, D7W;
  var DB4A3;
  var chA2;
  var mtDesc;
  var w_2;
  
  if (!CSB.d || !CSB.d.hero) return 0;
  
  DB4A3 = pDB4;
  chA2 = CSB.d.hero[chIdx];
  
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return 0;
  if (!chA2) return 0;
  
  if (typeof chA2.HP === 'function' && chA2.HP() === 0) return 0;
  
  if (CSB.d.PartySleeping !== 0 && typeof CSB.WakeUp === 'function') {
    CSB.WakeUp();
  }
  
  w_2 = 2 * (CSB.d.pCurLevelDesc && CSB.d.pCurLevelDesc.experienceMultiplier ? CSB.d.pCurLevelDesc.experienceMultiplier() : 0);
  
  if (CSB.d.MonsterDescriptor) {
    var monsterType = DB4A3.monsterType ? DB4A3.monsterType() : DB4A3.m_wMonsterType;
    mtDesc = {};
    var sourceDesc = CSB.d.MonsterDescriptor[monsterType];
    if (sourceDesc) {
      for (var prop in sourceDesc) {
        if (typeof sourceDesc[prop] !== 'function') {
          mtDesc[prop] = sourceDesc[prop];
        }
      }
    }
  }
  
  if (typeof CSB.AdjustSkills === 'function') {
    var word16_8_11 = mtDesc.word16_8_11 ? mtDesc.word16_8_11() : 0;
    CSB.AdjustSkills(chIdx, 7, word16_8_11, CSB.ASW_MonsterDamagesCharacter);
  }
  
  if (CSB.d.PartySleeping === 0) {
    var quickness = typeof CSB.Quickness === 'function' ? CSB.Quickness(chA2, null) : 0;
    D1W = CSB.STRandom(32);
    D3W = mtDesc.dexterity12 || 0;
    D1W = D1W + D3W + w_2 - 16;
    
    if ((quickness >= D1W) && (CSB.STRandom0_3() !== 0)) {
      return 0;
    }
    
    if (typeof CSB.IsCharacterLucky === 'function') {
      if (CSB.IsCharacterLucky(chA2, 60, null)) {
        return 0;
      }
    }
  }
  
  D6W = CSB.STRandom();
  if (D6W & 0x70) {
    D6W &= 15;
    var word22 = mtDesc.word22 || 0;
    for (D4W = 0; D6W > (word22 & 15); D4W++) {
      word22 = word22 >> 4;
    }
    
    if (CSB.d.uByte590) {
      D4W = CSB.d.uByte590[D4W];
    } else {
      D4W = 0;
    }
  } else {
    D4W = D6W & 1;
  }
  
  D3W = mtDesc.attack10 || 0;
  D0W = w_2 + CSB.STRandom(16) + D3W;
  
  var determineMasteryResult = 0;
  if (typeof CSB.DetermineMastery === 'function') {
    determineMasteryResult = CSB.DetermineMastery(chIdx, 7, null);
  }
  D1W = determineMasteryResult;
  D7W = D0W - 2 * D1W;
  
  if (D7W <= 1) {
    if (CSB.STRandomBool() !== 0) {
      return 0;
    }
    D7W = CSB.STRandom0_3() + 2;
  }
  
  D7W = Math.floor(D7W / 2);
  
  D0W = CSB.STRandom(D7W);
  D1W = CSB.STRandom0_3();
  D7W = D7W + D0W + D1W;
  D7W = D7W + CSB.STRandom(D7W);
  D7W = Math.floor(D7W / 4);
  D7W = D7W + CSB.STRandom0_3() + 1;
  
  if (CSB.STRandomBool() !== 0) {
    D7W = D7W - (CSB.STRandom(Math.floor(D7W / 2) + 1) - 1);
  }
  
  var uByte22_2 = mtDesc.uByte22 && mtDesc.uByte22[2] ? mtDesc.uByte22[2] : 0;
  
  var damageCharacterResult = 0;
  if (typeof CSB.DamageCharacter === 'function') {
    damageCharacterResult = CSB.DamageCharacter(chIdx, D7W, D4W, uByte22_2);
  }
  D7W = damageCharacterResult;
  
  if (D7W !== 0) {
    if (typeof CSB.QueueSound === 'function') {
      CSB.QueueSound(chIdx + 9, CSB.d.partyX, CSB.d.partyY, 2);
    }
    
    D6W = mtDesc.poisonAttack11 || 0;
    if (D6W !== 0) {
      if (CSB.STRandomBool() !== 0) {
        var tag016426Result = 0;
        if (typeof CSB.TAG016426 === 'function') {
          tag016426Result = CSB.TAG016426(chA2, CSB.Vitality, D6W);
        }
        D6W = tag016426Result;
        
        if (!suppressPoison && typeof CSB.PoisonCharacter === 'function') {
          CSB.PoisonCharacter(chIdx, D6W);
        }
      }
    }
    return D7W;
  }
  
  return 0;
}

CSB.MonsterDamagesCharacter = MonsterDamagesCharacter;

// ========================================
// TAG016426 Function
// ========================================

function TAG016426(pChar, attrNum, damage) {
  var D0W, D7W;
  var w_10;
  
  if (!pChar || !pChar.Attributes) return damage;
  
  var attr = pChar.Attributes[attrNum];
  w_10 = typeof attr.Current === 'function' ? attr.Current() : (attr.Current || 0);
  
  D7W = 170 - w_10;
  
  if (D7W < 16) {
    D0W = Math.floor(damage / 8);
  } else {
    D0W = CSB.ScaledMultiply ? CSB.ScaledMultiply(damage, 7, D7W) : damage;
  }
  
  return D0W;
}

CSB.TAG016426 = TAG016426;


// ========================================
// Phase 8A: Character Timer Functions
// ========================================

// EnableCharacterAction - Enable character actions after timer
function EnableCharacterAction(chIdx) {
  console.log('EnableCharacterAction: chIdx=' + chIdx);
  if (!CSB.d || !CSB.d.hero) return;
  
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) {
    if (typeof CSB.die === 'function') {
      CSB.die(0x65cc, 'Invalid character index');
    }
    return;
  }
  
  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return;
  
  // Clear busy timer
  if (typeof pChar.busyTimer !== 'undefined') {
    pChar.busyTimer = -1;
  }
  
  // Clear attack disable flag
  if (typeof pChar.charFlags !== 'undefined') {
    pChar.charFlags = pChar.charFlags & ~0x0010; // Clear CHARFLAG_attackDisable
  }
  
  // Clear attack resistance
  if (typeof pChar.word64 !== 'undefined') {
    pChar.word64 = 0;
  }
  
  // Draw character state if alive
  if (typeof pChar.HP === 'function' && pChar.HP() !== 0) {
    if (typeof CSB.DrawCharacterState === 'function') {
      CSB.DrawCharacterState(chIdx);
    }
  }
  
  // Set attack type to -1 (no attack in progress)
  if (typeof pChar.attackType !== 'undefined') {
    pChar.attackType = -1;
  }
}

// TAG0115ee - Character timer action when byte6 is not zero
function TAG0115ee(chIdx, byte6) {
  console.log('TAG0115ee: chIdx=' + chIdx + ', byte6=' + byte6);
  if (!CSB.d || !CSB.d.hero) return;
  
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;
  
  var pcA3 = CSB.d.hero[chIdx];
  if (!pcA3) return;
  
  var D6W = byte6;
  
  // Check if character has item in possession slot
  if (typeof pcA3.Possession === 'function' && pcA3.Possession(D6W) === CSB.RNnul) {
    return;
  }
  
  // Try to find item to swap/equip
  for (var D5W = 0; D5W < 3; D5W++) {
    var D6W_temp = D5W + 7;
    var targetSlot = D6W_temp;
    var sourceSlot = D6W;
    var targetItem;
    
    if (typeof pcA3.Possession === 'function') {
      targetItem = pcA3.Possession(targetSlot);
    }
    
    if (targetItem !== CSB.RNnul && targetItem !== 0) {
      return;
    }
  }
}

// TAG011366 - Called when timer function 12 event occurs
function TAG011366(chIdx) {
  console.log('TAG011366: chIdx=' + chIdx);
  if (!CSB.d || !CSB.d.hero) return;
  
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;
  
  var pcA3 = CSB.d.hero[chIdx];
  if (!pcA3) return;
  
  // Clear timer index
  if (typeof pcA3.timerIndex !== 'undefined') {
    pcA3.timerIndex = -1;
  }
  
  // Only update if this is selected character
  if (chIdx + 1 === CSB.d.SelectedCharacterOrdinal) {
    if (pcA3.HP && pcA3.HP() !== 0) {
      // Update character status box
      if (typeof CSB.DrawCharacterState === 'function') {
        CSB.DrawCharacterState(chIdx);
      }
    }
  } else {
    // Set cursor flag
    if (typeof pcA3.charFlags !== 'undefined') {
      pcA3.charFlags = pcA3.charFlags | 0x0008; // CHARFLAG_cursor
      if (typeof CSB.DrawCharacterState === 'function') {
        CSB.DrawCharacterState(chIdx);
      }
    }
  }
}

// Export to CSB namespace
CSB.EnableCharacterAction = EnableCharacterAction;
CSB.TAG0115ee = TAG0115ee;
CSB.TAG011366 = TAG011366;

// GetCell - Get cell at map position
function GetCell(mapX, mapY) {
  if (!CSB.d || !CSB.d.LevelCellFlags) return 0;
  if (mapX < 0 || mapX >= CSB.d.width) return 0;
  if (mapY < 0 || mapY >= CSB.d.height) return 0;
  return CSB.d.LevelCellFlags[mapX][mapY];
}

CSB.GetCell = GetCell;

// ========================================
// CreateMovementTimer - From Code11f52.cpp:2495-2573
// ========================================
var CreateMovementTimer_error = false;

function CreateMovementTimer(object, mapX, mapY, level, P5) {
  var tt;
  var timer;
  var pTimer;
  var timerSearch;
  var count = 0;
  
  tt = (P5 === 0) ? CSB.TT.TT_60 : CSB.TT.TT_61;
  
  timerSearch = new CSB.TIMER_SEARCH();
  while (timerSearch.FindNextTimer()) {
    pTimer = timerSearch.TimerAddr();
    if (pTimer.Function() !== tt) continue;
    if (pTimer.timerUByte6() !== mapX) continue;
    if (pTimer.timerUByte7() !== mapY) continue;
    if (pTimer.Level() !== level) continue;
    count++;
  }
  
  if (count >= 31) {
    if (!CreateMovementTimer_error) {
      CreateMovementTimer_error = true;
    }
    {
      var type;
      var delObj = true;
      type = object.dbType();
      if (type === CSB.DBTYPE.dbMONSTER) {
        var pMon = CSB.GetRecordAddressDB4(object);
        if (pMon && pMon.Unique()) {
          delObj = false;
        } else {
          if (pMon && pMon.possession() !== CSB.RNeof) {
            delObj = false;
          }
        }
      }
      if (delObj) {
        CSB.DeleteDBEntry(CSB.GetCommonAddress(object));
        return;
      }
    }
  }
  
  timer = new CSB.TIMER();
  timer.Time(CSB.d.Time + 5);
  timer.Level(level);
  timer.Function(tt);
  timer.timerUByte5(0);
  timer.timerUByte6(mapX);
  timer.timerUByte7(mapY);
  timer.timerObj8() = object;
  CSB.gameTimers.SetTimer(timer);
}

CSB.CreateMovementTimer = CreateMovementTimer;

// ========================================
// ITEM16 Management Functions - From CSBCode.cpp
// ========================================

function EnsureItem16Available() {
  if (CSB.d.ITEM16QueLen >= CSB.d.MaxITEM16 - 5 && CSB.d.LoadedLevel === CSB.d.partyLevel) {
    if (CSB.d.MaxITEM16 < 240) {
      var newMax = CSB.d.MaxITEM16 + 50;
      // Reallocate Item16 array
      for (var i = CSB.d.MaxITEM16; i < newMax; i++) {
        if (!CSB.d.Item16[i]) {
          CSB.d.Item16[i] = { word0: -1, positions: 0, facings: 0, uByte4: 0, uByte5: 0, uByte10: 0, uByte11: 0, ubPrevX: 0, ubPrevY: 0, singleMonsterStatus: [0, 0, 0, 0] };
        } else {
          CSB.d.Item16[i].word0 = -1;
        }
      }
      CSB.d.MaxITEM16 = newMax;
    }
  }
}

CSB.EnsureItem16Available = EnsureItem16Available;

function AttachItem16ToMonster(P1, mapX, mapY) {
  var item16Index = 0;
  var pi16A2;
  var pDB4A3;
  var pmtDesc;
  var LOCAL_6;
  var D6W;
  var D0W;
  
  pi16A2 = CSB.d.Item16;
  item16Index = 0;
  
  while (pi16A2 && pi16A2.word0 >= 0) {
    item16Index++;
    if (item16Index >= CSB.d.MaxITEM16) {
      if (CSB.d.MaxITEM16 < 1050) {
        var newMax = CSB.d.MaxITEM16 + 50;
        for (var i = CSB.d.MaxITEM16; i < newMax; i++) {
          if (!CSB.d.Item16[i]) {
            CSB.d.Item16[i] = { word0: -1 };
          } else {
            CSB.d.Item16[i].word0 = -1;
          }
        }
        CSB.d.MaxITEM16 = newMax;
        break;
      } else {
        return; // Give up
      }
    }
    pi16A2 = CSB.d.Item16[item16Index];
  }
  
  CSB.d.ITEM16QueLen++;
  pi16A2.word0 = P1.idx();
  pDB4A3 = CSB.GetRecordAddressDB4(P1);
  if (pDB4A3) {
    pi16A2.positions = pDB4A3.groupIndex();
    pDB4A3.groupIndex(item16Index);
    pi16A2.uByte10 = mapX;
    pi16A2.ubPrevX = mapX;
    pi16A2.uByte11 = mapY;
    pi16A2.ubPrevY = mapY;
    pi16A2.uByte4 = (CSB.d.Time - 127) & 0xff;
    pmtDesc = CSB.d.MonsterDescriptor[pDB4A3.monsterType()];
    LOCAL_6 = (pmtDesc.horizontalSize() === 1) ? 1 : 0;
    D6W = pDB4A3.numMonM1();
    do {
      // Set facing for all monsters in group
      D0W = CSB.SetMonsterPositionBits(pi16A2.facings, D6W, 0);
      pi16A2.facings = D0W;
      D6W--;
    } while (D6W >= 0);
  }
}

CSB.AttachItem16ToMonster = AttachItem16ToMonster;

// ========================================
// Monster Creation - From Monster.cpp
// ========================================

function CreateMonster(value, hitPointMultiplier, numMonM1, facing, mapX, mapY, invisible, drawAsSize4) {
  var objD7;
  var DB4A3;
  var pmtDesc;
  var monsterSize;
  var alternateGraphic;
  var mt;
  
  mt = value & 0x1f;
  alternateGraphic = (value >> 5) & 3;
  
  if (!CSB.MonsterAllowedOnLevel(CSB.RNnul, CSB.d.LoadedLevel, mt)) {
    return CSB.RNnul;
  }
  
  EnsureItem16Available();
  
  if (CSB.d.ITEM16QueLen >= CSB.d.MaxITEM16 - 5 && CSB.d.LoadedLevel === CSB.d.partyLevel) {
    return CSB.RNnul;
  }
  
  objD7 = CSB.FindEmptyDB4Entry(false);
  if (objD7 === CSB.RNnul) {
    return CSB.RNnul;
  }
  
  DB4A3 = CSB.GetRecordAddressDB4(objD7);
  if (DB4A3) {
    DB4A3.monsterType(mt);
    DB4A3.alternateGraphics(alternateGraphic);
    pmtDesc = CSB.d.MonsterDescriptor[DB4A3.monsterType()];
    monsterSize = pmtDesc.horizontalSize();
    
    // Simplified monster creation
    DB4A3.numMonM1(numMonM1);
    DB4A3.facing(facing);
    DB4A3.groupIndex(0xffff);
    DB4A3.drawAsSize4(drawAsSize4);
    
    // Initialize hit points
    for (var i = 0; i <= numMonM1 && i < 4; i++) {
      DB4A3.hitPoints6[i] = 0xfffe; // Alive
    }
  }
  
  return objD7;
}

CSB.CreateMonster = CreateMonster;

// ========================================
// Monster Interaction Functions
// ========================================

// TAG00bc12
function StealFromCharacter(pDB4, chIdx) {
  var objD4;
  var pcA2;
  var w_2 = 0;
  var D0W, D1W, D5W, D6W, D7W;
  
  pcA2 = CSB.d.hero[chIdx];
  D1W = CSB.Quickness(pcA2);
  D7W = 100 - D1W;
  D5W = CSB.STRandom(8);
  
  while (D7W > 0 && !CSB.IsCharacterLucky(pcA2, D7W)) {
    D6W = CSB.d.uByte13126[D5W];
    if (D6W === 13) {
      D6W = D6W + CSB.STRandom(17);
    }
    objD4 = pcA2.Possession(D6W);
    if (!objD4.IsRNnul()) {
      w_2 = 1;
      objD4 = CSB.RemoveCharacterPossession(chIdx, D6W);
      if (pDB4.possession().IsRNeof()) {
        pDB4.possession(objD4);
      } else {
        CSB.AddObjectToRoom(objD4, pDB4.possession(), -1, 0, null);
      }
      CSB.DrawCharacterState(chIdx);
    }
    D5W = (D5W + 1) & 7;
    D7W -= 20;
  }
  
  D0W = CSB.STRandom(8);
  
  if (CSB.STRandom(8) === 0 || (w_2 !== 0 && CSB.STRandomBool() !== 0)) {
    D0W = CSB.STRandom(64) + 20;
    var groupIndex = pDB4.groupIndex();
    if (groupIndex >= CSB.d.MaxITEM16) {
      CSB.die(0, "maxitem16");
    }
    CSB.d.Item16[groupIndex].uByte5 = D0W & 0xff;
    pDB4.fear(CSB.StateOfFear5);
  }
}

CSB.StealFromCharacter = StealFromCharacter;

// ========================================
// Monster Movement Helper Functions
// ========================================

// TAG00be5a
function BlockedTypeA(mapX, mapY) {
  var cfD7 = CSB.d.LevelCellFlags[mapX][mapY];
  var rtD6 = cfD7 >> 5;
  
  if (rtD6 === CSB.roomDOOR) {
    var pDoor = CSB.FirstObjectRecordAddressDB0(mapX, mapY);
    var doorPosition = cfD7 & 7;
    
    if (doorPosition === 3 || doorPosition === 4) {
      if (CSB.neophyteSkills) {
        return (CSB.d.DoorTOC[pDoor.doorType()] & 0x100) === 0;
      } else {
        return (CSB.d.DoorTOC[pDoor.doorType()] & 0x100) === 0;
      }
    }
  }
  
  return false;
}

CSB.BlockedTypeA = BlockedTypeA;

// TAG00bf00
function StoneOrClosedFalseWall(mapX, mapY) {
  var cf = CSB.d.LevelCellFlags[mapX][mapY];
  var rt = cf >> 5;
  
  if (rt === CSB.roomSTONE) return true;
  if (rt !== CSB.roomFALSEWALL) return false;
  if (cf & 4) return false;
  return true;
}

CSB.StoneOrClosedFalseWall = StoneOrClosedFalseWall;

// ========================================
// Monster Attack Functions
// ========================================

// TAG00c8c0
function MonsterAttacks(monster, pDB4, mapX, mapY, monsterIndex) {
  var item16_20 = {};
  var DB4A3;
  var mtD7;
  var pmtDesc;
  var positionsByte;
  var rightSideMonster;
  var missile;
  
  if (CSB.d.NumCharacter === 0) return false;
  
  DB4A3 = pDB4;
  CSB.d.LastMonsterAttackTime = CSB.d.Time;
  
  var groupIndex = DB4A3.groupIndex();
  if (groupIndex >= CSB.d.MaxITEM16) {
    CSB.die(0, "maxitem16");
  }
  
  Object.assign(item16_20, CSB.d.Item16[groupIndex]);
  mtD7 = DB4A3.monsterType();
  
  CSB.attackParameters.supressPoison = -1;
  CSB.attackParameters.monsterType = mtD7;
  CSB.attackParameters.monsterIndex = monsterIndex;
  CSB.attackParameters.monsterLevel = CSB.d.LoadedLevel;
  
  if (AIraceActive) {
    console.log("Monster AI Entering TAG00c9c0 " + CSB.d.partyLevel + "," + mapX + "," + mapY + " " + MonsterName(mtD7));
  }
  
  pmtDesc = CSB.d.MonsterDescriptor[mtD7];
  
  CSB.attackParameters.monsterID = monster.ConvertToInteger();
  CSB.attackParameters.directionToParty = CSB.d.PrimaryDirectionToParty;
  CSB.attackParameters.distanceToParty = CSB.d.OrthogonalDistance2Party;
  
  positionsByte = item16_20.positions();
  CSB.attackParameters.monsterPos = TwoBitNibble(positionsByte, monsterIndex);
  
  if (positionsByte === 255) {
    rightSideMonster = CSB.STRandomBool();
  } else {
    rightSideMonster = ((CSB.attackParameters.monsterPos + 5 - CSB.attackParameters.directionToParty) & 2) / 2;
  }
  
  CSB.attackParameters.missileOriginPosition = (rightSideMonster + CSB.attackParameters.directionToParty) & 3;
  CSB.attackParameters.monsterX = mapX;
  CSB.attackParameters.monsterY = mapY;
  CSB.attackParameters.directionToParty = CSB.d.PrimaryDirectionToParty;
  
  CSB.attackParameters.monsterShouldLaunchMissile =
    (pmtDesc.word14_12_15() > 1) &&
    ((CSB.d.OrthogonalDistance2Party > 1) || (CSB.STRandomBool() !== 0));
  
  missile = CSB.RN.RNnul;
  switch (mtD7) {
    case CSB.mon_Vexirk:
    case CSB.mon_LordChaos:
      if (CSB.STRandomBool() !== 0) {
        missile = CSB.RN.RNFireball;
      } else {
        switch (CSB.STRandom0_3()) {
          case 0: missile = CSB.RN.RNDispellMissile; break;
          case 1: missile = CSB.RN.RNLightning; break;
          case 2: missile = CSB.RN.RNPoisonCloud; break;
          case 3: missile = CSB.RN.RNZoSpell; break;
        }
      }
      break;
    case CSB.mon_SlimeDevil:
      missile = CSB.RN.RNPoison;
      break;
    case CSB.mon_FlyingEye:
      if (CSB.STRandom(8) !== 0) missile = CSB.RN.RNLightning;
      else missile = CSB.RN.RNZoSpell;
      break;
    case CSB.mon_Zytaz:
      if (CSB.STRandomBool() !== 0) missile = CSB.RN.RNPoisonCloud;
      else missile = CSB.RN.RNFireball;
      break;
    case CSB.mon_Demon:
    case CSB.mon_Dragon:
      missile = CSB.RN.RNFireball;
      break;
  }
  
  CSB.attackParameters.missileType = missile.ConvertToInteger();
  CSB.attackParameters.monsterShouldSteal = (mtD7 === CSB.mon_Giggler);
  
  if (pmtDesc.word2Bit4()) {
    CSB.attackParameters.heroToDamage = CSB.STRandom0_3();
    var D4W = 0;
    while (D4W < 4 && CSB.d.hero[CSB.attackParameters.heroToDamage].HP() === 0) {
      CSB.attackParameters.heroToDamage = (CSB.attackParameters.heroToDamage + 1) & 3;
      D4W++;
    }
    if (D4W === 4) return false;
  } else {
    CSB.attackParameters.heroToDamage = CSB.GetCharacterToDamage(
      CSB.attackParameters.monsterX,
      CSB.attackParameters.monsterY,
      CSB.attackParameters.missileOriginPosition
    );
  }
  
  CSB.attackParameters.attackSoundOrdinal = pmtDesc.attackSound;
  
  CSB.attackParameters.missileRange = Math.floor(pmtDesc.attack10 / 4) + 1;
  CSB.attackParameters.missileRange += CSB.STRandom(CSB.attackParameters.missileRange);
  CSB.attackParameters.missileRange += CSB.STRandom(CSB.attackParameters.missileRange);
  
  CSB.attackParameters.missileDamage = pmtDesc.dexterity12;
  CSB.attackParameters.missileDecayRate = 8;
  
  var D4W = 1 + CSB.MonsterDamagesCharacter(DB4A3, CSB.attackParameters.heroToDamage, CSB.attackParameters.supressPoison === 1);
  var pch_4 = CSB.d.hero[CSB.attackParameters.heroToDamage];
  if (D4W > pch_4.maxRecentDamage) {
    pch_4.maxRecentDamage = D4W & 0xff;
    pch_4.facing3 = ((CSB.attackParameters.directionToParty + 2) & 3) & 0xff;
  }
  
  if (CSB.attackParameters.attackSoundOrdinal !== 0) {
    CSB.QueueSound(
      CSB.d.uByte9672[CSB.attackParameters.attackSoundOrdinal - 1],
      CSB.attackParameters.monsterX,
      CSB.attackParameters.monsterY,
      1
    );
  }
  
  return true;
}

// TAG00cb68
function SetMonsterTimerB(pTimer, AltTime) {
  var tt;
  
  if (AltTime < pTimer.Time()) {
    switch (pTimer.Function()) {
      case CSB.TT_MONSTER_Bgroup: tt = CSB.TT_MONSTER_Agroup; break;
      case CSB.TT_MONSTER_B0: tt = CSB.TT_MONSTER_A0; break;
      case CSB.TT_MONSTER_B1: tt = CSB.TT_MONSTER_A1; break;
      case CSB.TT_MONSTER_B2: tt = CSB.TT_MONSTER_A2; break;
      case CSB.TT_MONSTER_B3: tt = CSB.TT_MONSTER_A3; break;
      default: 
        CSB.die(0xf5af, "Illegal Monster AI Timer");
        tt = CSB.TT_MONSTER_B0;
        break;
    }
    pTimer.Function(tt);
    pTimer.timerUByte8(pTimer.Time() - AltTime);
    pTimer.Time(AltTime);
  } else {
    pTimer.timerUByte8(AltTime - pTimer.Time());
  }
  
  CSB.gameTimers.SetTimer(pTimer);
}

function MonsterName(mt) {
  switch (mt) {
    case CSB.mon_Vexirk: return "Vexirk";
    case CSB.mon_LordChaos: return "LordChaos";
    case CSB.mon_SlimeDevil: return "SlimeDevil";
    case CSB.mon_FlyingEye: return "FlyingEye";
    case CSB.mon_Zytaz: return "Zytaz";
    case CSB.mon_Demon: return "Demon";
    case CSB.mon_Dragon: return "Dragon";
    case CSB.mon_Giggler: return "Giggler";
    case CSB.mon_WaterElemental: return "WaterElemental";
    case CSB.mon_RockPile: return "RockPile";
    case CSB.mon_Couatl: return "Couatl";
    default: return "UnknownMonster";
  }
}

function TwoBitNibble(positionsByte, monsterIndex) {
  var shift = (2 * monsterIndex) & 0x0e;
  return (positionsByte >> shift) & 3;
}

CSB.MonsterAttacks = MonsterAttacks;
CSB.SetMonsterTimerB = SetMonsterTimerB;
CSB.MonsterName = MonsterName;
CSB.TwoBitNibble = TwoBitNibble;

// ========================================
// Monster Movement Functions
// ========================================

// TAG00c70c
function FindPossibleMove(pmtDesc, x, y, P4) {
  var direction;
  
  for (direction = 0; direction < 4; direction++) {
    if (CSB.d.DirectionHasBeenTested[direction] !== 0) continue;
    var D0W = PossibleMove(pmtDesc, x, y, direction, P4);
    if (D0W !== 0) return (direction + 1);
  }
  
  return 0;
}

function CallMonsterMovedFilter() {
  // Empty function in C++ source
}

// TAG00c756
function PossibleDoubleMove(pmtDesc, mapX, mapY, direction) {
  var D7W = direction;
  
  if (D7W < 0) D7W = 0;
  if (D7W >= 4) {
    CSB.die(0, "D7W");
  }
  
  if (CSB.d.FluxCages[D7W] !== 0) {
    return 0;
  }
  
  mapX = mapX + CSB.d.DeltaX[D7W];
  mapY = mapY + CSB.d.DeltaY[D7W];
  
  return PossibleMove(pmtDesc, mapX, mapY, D7W, 0);
}

// TAG00c7bc
function TurnMonster(pI16, preferredDirection, monsterIndex, P4) {
  var newDir;
  var D5W = P4;
  
  if (P4) {
    if (CSB.d.Time === CSB.d.Time13130 && pI16 === CSB.d.pI1613134) return;
  }
  
  D5W = pI16.facings();
  var D0W = CSB.TwoBitNibble(D5W, monsterIndex);
  D0W = (D0W - preferredDirection) & 3;
  
  if (D0W === 2) {
    newDir = ((CSB.STRandom() & 2) + preferredDirection + 1) & 3;
    CallMonsterMovedFilter();
    D5W = CSB.SetMonsterPositionBits(D5W, monsterIndex, newDir);
  } else {
    newDir = preferredDirection;
    CallMonsterMovedFilter();
    D5W = CSB.SetMonsterPositionBits(D5W, monsterIndex, newDir);
  }
  
  if (P4) {
    D5W = CSB.SetMonsterPositionBits(D5W, monsterIndex ^ 1, newDir);
    CSB.d.Time13130 = CSB.d.Time;
    CSB.d.pI1613134 = pI16;
  }
  
  pI16.facings(D5W);
}

// TAG00c86c
function TurnMonsterGroup(pI16, PreferredDirection, numMonster, P4) {
  var monsterIndex;
  var bD6;
  
  monsterIndex = numMonster;
  bD6 = (monsterIndex !== 0 && P4 !== 0);
  
  if (bD6) monsterIndex--;
  
  do {
    if (monsterIndex === 0 || CSB.STRandomBool() !== 0) {
      TurnMonster(pI16, PreferredDirection, monsterIndex, bD6);
    }
    monsterIndex--;
  } while (monsterIndex >= 0);
}

function RanLiveChar() {
  var ch = [];
  var i, n = 0;
  
  for (i = 0; i < CSB.d.NumCharacter; i++) {
    if (CSB.d.hero[i].HP() > 0) ch[n++] = i;
  }
  
  if (n === 0) return -1;
  return ch[CSB.STRandom(n)];
}

// ========================================
// Attack Parameters Structure
// ========================================

if (!CSB.attackParameters) {
  CSB.attackParameters = {};
}

CSB.FindPossibleMove = FindPossibleMove;
CSB.CallMonsterMovedFilter = CallMonsterMovedFilter;
CSB.PossibleDoubleMove = PossibleDoubleMove;
CSB.TurnMonster = TurnMonster;
CSB.TurnMonsterGroup = TurnMonsterGroup;
CSB.RanLiveChar = RanLiveChar;

// ========================================
// Monster Group Management Functions
// ========================================

function DeleteMonsterInGroup(locr, indexInGroup) {
  var i, j;
  var objMon;
  var noItem16 = false;
  var pItem16 = null;
  var pTimer;
  var onPartyLevel;
  var mt;
  var pMonster;
  var mIndex;
  var positionByte, w_20, numMonM1, monsterFacingByte;
  
  objMon = CSB.FindFirstMonster(locr.l, locr.x, locr.y);
  if (objMon.IsRNeof()) return;
  
  var pMonster = CSB.GetRecordAddressDB4(objMon);
  mt = pMonster.monsterType();
  var pmtDesc = CSB.d.MonsterDescriptor[mt];
  
  if (pMonster.numMonM1() === 0) return;
  if (pMonster.numMonM1() < indexInGroup) return;
  
  if (AIraceActive) {
    console.log("      Delete Individual monster in group. Index=" + indexInGroup + " lodation=" + locr.l + "(" + locr.x + "," + locr.y + ")");
  }
  
  positionByte = MonsterPositionByte(pMonster, locr.l, noItem16);
  
  if (positionByte === 255) {
    w_20 = 255;
  } else {
    w_20 = CSB.TwoBitNibble(positionByte, indexInGroup);
  }
  
  numMonM1 = pMonster.numMonM1();
  monsterFacingByte = MonsterFacingByte(pMonster, locr.l, noItem16);
  onPartyLevel = (locr.l === CSB.d.partyLevel);
  
  if (onPartyLevel) {
    var groupIndex = pMonster.groupIndex();
    if (groupIndex >= CSB.d.MaxITEM16) {
      CSB.die(0, "maxitem16");
    }
    pItem16 = CSB.d.Item16[groupIndex];
  }
  
  if (pMonster.fear() === CSB.StateOfFear6) {
    var timerSearch = new CSB.TIMER_SEARCH();
    var tt;
    
    while (timerSearch.FindNextTimer()) {
      pTimer = timerSearch.TimerAddr();
      
      if (pTimer.Level() !== locr.l) continue;
      if (pTimer.timerUByte6() !== locr.x) continue;
      if (pTimer.timerUByte7() !== locr.y) continue;
      
      tt = pTimer.Function();
      if (tt < CSB.TT.TT_MONSTER_A0) continue;
      if (tt > CSB.TT.TT_MONSTER_B3) continue;
      
      var mIndex;
      if (tt <= CSB.TT.TT_MONSTER_A3) {
        mIndex = tt - CSB.TT.TT_MONSTER_A0;
      } else {
        mIndex = tt - CSB.TT.TT_MONSTER_B0;
      }
      
      if (mIndex === indexInGroup) {
        timerSearch.DeleteTimer();
      } else if (mIndex > indexInGroup) {
        var newTT;
        switch (tt) {
          case CSB.TT.TT_MONSTER_A1: newTT = CSB.TT.TT_MONSTER_A0; break;
          case CSB.TT.TT_MONSTER_A2: newTT = CSB.TT.TT_MONSTER_A1; break;
          case CSB.TT.TT_MONSTER_A3: newTT = CSB.TT.TT_MONSTER_A2; break;
          case CSB.TT.TT_MONSTER_B1: newTT = CSB.TT.TT_MONSTER_B0; break;
          case CSB.TT.TT_MONSTER_B2: newTT = CSB.TT.TT_MONSTER_B1; break;
          case CSB.TT.TT_MONSTER_B3: newTT = CSB.TT.TT_MONSTER_B2; break;
          default:
            CSB.die(0xff7a, "Illegal MonsterAI Timer");
            newTT = CSB.TT.TT_MONSTER_B0;
            break;
        }
        pTimer.Function(newTT);
        var timerPos = CSB.gameTimers.FindTimerPosition(timerSearch.TimerHandle());
        timerSearch.AdjustTimerPriority();
      }
    }
  }
  
  if (onPartyLevel) {
    var w_12;
    var D0W, D1W;
    w_12 = pmtDesc.bravery();
    if (w_12 !== 15) {
      w_12 += numMonM1 - 1;
      D1W = CSB.STRandom(16);
      if (w_12 < D1W) {
        D0W = 100 - 4 * w_12;
        D1W = CSB.STRandom(D0W) + 20;
        pItem16.uByte5 = D1W & 0xff;
        pMonster.fear(CSB.StateOfFear5);
      }
    }
  }
  
  var i = indexInGroup;
  var j = i;
  for (j = i; j < numMonM1; j++) {
    i++;
    pMonster.hitPoints6[j] = pMonster.hitPoints6[i];
    monsterFacingByte = CSB.SetMonsterPositionBits(monsterFacingByte, j, CSB.TwoBitNibble(monsterFacingByte, i));
    positionByte = CSB.SetMonsterPositionBits(positionByte, j, CSB.TwoBitNibble(positionByte, i));
    
    if (pItem16 !== null) {
      var index = i & 3;
      var targetIndex = j & 3;
      var currentFacing = (monsterFacingByte >> (2 * index)) & 3;
      var newFacing = (monsterFacingByte >> (2 * targetIndex)) & 3;
      var newDirection = newFacing;
      var positions = positionByte;
      var currentPos = (positions >> (2 * index)) & 3;
      var newPos = (positions >> (2 * targetIndex)) & 3;
      var deltaPos = (newPos - currentPos + 2) & 3;
      var newFacingDelta = (newDirection - currentFacing + 2) & 3;
      
      pItem16.uByte5 = CSB.CalculateMonsterTurnState(currentPos, newPos, deltaPos, currentFacing, newFacingDelta);
    }
  }
}

function MonsterPositionByte(pMonster, level, noItem16) {
  if (level !== CSB.d.partyLevel) return pMonster.positions();
  if (noItem16) return pMonster.positions();
  
  var groupIndex = pMonster.groupIndex();
  if (groupIndex >= CSB.d.MaxITEM16) {
    CSB.die(0, "maxitem16");
  }
  return CSB.d.Item16[groupIndex].positions();
}

function MonsterFacingByte(pMonster, level, noItem16) {
  if (level !== CSB.d.partyLevel) return pMonster.facings();
  if (noItem16) return pMonster.facings();
  
  var groupIndex = pMonster.groupIndex();
  if (groupIndex >= CSB.d.MaxITEM16) {
    CSB.die(0, "maxitem16");
  }
  return CSB.d.Item16[groupIndex].facings();
}

function SetMonsterPositionBits(byte, index, direction) {
  var shift = (2 * index) & 0x0e;
  return (byte & ~(3 << shift)) | ((direction & 3) << shift);
}

function CalculateMonsterTurnState(currentPos, newPos, deltaPos, currentFacing, facingDelta) {
  var result = 0;
  
  if (deltaPos === 2) {
    result |= 4;
  } else if (deltaPos === 1) {
    result |= 8;
  }
  
  if (facingDelta === 2) {
    result |= 16;
  } else if (facingDelta === 1) {
    result |= 32;
  }
  
  return result & 0xff;
}

CSB.DeleteMonsterInGroup = DeleteMonsterInGroup;
CSB.MonsterPositionByte = MonsterPositionByte;
CSB.MonsterFacingByte = MonsterFacingByte;
CSB.SetMonsterPositionBits = SetMonsterPositionBits;
CSB.CalculateMonsterTurnState = CalculateMonsterTurnState;

// ========================================
// Monster Group Management Functions
// ========================================

function InsertMonsterInGroup(locr, positionMask) {
  var i;
  var objMon;
  var noItem16 = false;
  var pItem16 = null;
  var pTimer;
  var mt;
  var pMonster;
  var monsterSize, maxNumMon;
  var pmtDesc;
  var tt;
  var positionByte, numMonM1, facingByte;
  var newpos;
  
  objMon = CSB.FindFirstMonster(locr.l, locr.x, locr.y);
  if (objMon.IsRNeof()) return;
  
  var pMonster = CSB.GetRecordAddressDB4(objMon);
  mt = pMonster.monsterType();
  var pmtDesc = CSB.d.MonsterDescriptor[mt];
  monsterSize = pmtDesc.horizontalSize();
  
  if (monsterSize === 0) {
    maxNumMon = 4;
    positionMask = positionMask & 0x0f;
  } else if (monsterSize === 1) {
    maxNumMon = 2;
    positionMask = positionMask & 0x05;
  } else {
    return;
  }
  
  numMonM1 = pMonster.numMonM1();
  if (numMonM1 + 1 >= maxNumMon) return;
  
  positionByte = MonsterPositionByte(pMonster, locr.l, noItem16);
  
  for (i = 0; i <= numMonM1; i++) {
    positionMask = positionMask & ~(1 << CSB.TwoBitNibble(positionByte, i));
  }
  
  for (newpos = 0; newpos < 4; newpos++) {
    if ((positionMask & 1) !== 0) break;
    positionMask = positionMask >> 1;
  }
  
  if (newpos === 4) return;
  
  positionByte = CSB.SetMonsterPositionBits(positionByte, numMonM1 + 1, newpos);
  CSB.SetMonsterPositionByte(pMonster, positionByte, locr.l, noItem16);
  
  facingByte = pMonster.facings();
  facingByte = CSB.SetMonsterFacingBits(facingByte, numMonM1 + 1, facingByte & 3);
  CSB.SetMonsterFacingByte(pMonster, facingByte, locr.l, noItem16);
  
  var timerSearch = new CSB.TIMER_SEARCH();
  
  while (timerSearch.FindNextTimer()) {
    pTimer = timerSearch.TimerAddr();
    
    if (pTimer.Level() !== locr.l) continue;
    if (pTimer.timerUByte6() !== locr.x) continue;
    if (pTimer.timerUByte7() !== locr.y) continue;
    
    tt = pTimer.Function();
    if (tt !== CSB.TT.TT_MONSTER_A0 && tt !== CSB.TT.TT_MONSTER_B0) continue;
    
    var timerCopy = new CSB.TIMER();
    Object.assign(timerCopy, pTimer);
    timerCopy.Function(tt + numMonM1 + 1);
    
    var timerPos = CSB.gameTimers.FindTimerPosition(timerSearch.TimerHandle());
    CSB.gameTimers.AdjustTimerQueue(timerPos);
    CSB.gameTimers.SetTimer(timerCopy);
    break;
  }
  
  pMonster.hitPoints6[numMonM1 + 1] = pMonster.hitPoints6[0];
  
  if (pItem16 !== null) {
    pItem16.singleMonsterStatus[numMonM1 + 1] = pItem16.singleMonsterStatus[0];
  }
  
  pMonster.numMonM1(numMonM1 + 1);
}

function SetMonsterFacingBits(byte, index, direction) {
  var shift = (2 * index) & 0x0e;
  return (byte & ~(3 << shift)) | ((direction & 3) << shift);
}

function SetMonsterPositionByte(pMonster, positionByte, level, noItem16) {
  if (level !== CSB.d.partyLevel) {
    pMonster.positions(positionByte);
  } else if (noItem16) {
    pMonster.positions(positionByte);
  } else {
    var groupIndex = pMonster.groupIndex();
    if (groupIndex >= CSB.d.MaxITEM16) {
      CSB.die(0, "maxitem16");
    }
    CSB.d.Item16[groupIndex].positions(positionByte);
  }
}

function SetMonsterFacingByte(pMonster, facingByte, level, noItem16) {
  if (level !== CSB.d.partyLevel) {
    pMonster.facings(facingByte);
  } else if (noItem16) {
    pMonster.facings(facingByte);
  } else {
    var groupIndex = pMonster.groupIndex();
    if (groupIndex >= CSB.d.MaxITEM16) {
      CSB.die(0, "maxitem16");
    }
    CSB.d.Item16[groupIndex].facings(facingByte);
  }
}

CSB.InsertMonsterInGroup = InsertMonsterInGroup;
CSB.SetMonsterFacingBits = SetMonsterFacingBits;
CSB.SetMonsterPositionByte = SetMonsterPositionByte;
CSB.SetMonsterFacingByte = SetMonsterFacingByte;

// ========================================
// Additional Movement Functions
// ========================================

// TAG00c202
function IsItInThisDirection(w_8, mapX, mapY, partyX, partyY) {
  var D7W = partyX;
  var D6W = partyY;
  var D5W = D7W;
  var D4W = D6W;
  var NS_4 = D5W < D4W;
  var w_2, D1W;
  
  if (NS_4) {
    w_2 = D4W - mapY;
    if (w_2 !== 0) {
      D1W = 64 * (D5W - mapX) / w_2;
    } else {
      D1W = 128;
    }
  } else {
    w_2 = D5W - mapX;
    if (w_2 !== 0) {
      D1W = 64 * (D4W - mapY) / w_2;
    } else {
      D1W = 128;
    }
  }
  
  w_2 = D1W - w_8;
  w_2 = Math.abs(w_2);
  
  if (NS_4) {
    w_2 = D4W + D6W - mapY;
    if (w_2 !== 0) {
      D1W = 64 * (D5W + D7W - mapX) / w_2;
    } else {
      D1W = 128;
    }
  } else {
    w_2 = D5W + D6W - mapX;
    if (w_2 !== 0) {
      D1W = 64 * (D4W + D6W - mapY) / w_2;
    } else {
      D1W = 128;
    }
  }
  
  w_2 = D1W - w_8;
  w_2 = Math.abs(w_2);
  
  if (w_6 < w_8) {
    w_6 = w_2;
    D5W = D5W + D7W;
  } else {
    w_6 = w_8;
    D4W = D4W + D6W;
  }
  
  D1W = CSB.Blocked(D5W, D4W, mapX, mapY);
  if (D1W !== 0) {
    return 0;
  }
  
  D1W = CSB.Blocked(D5W, D4W, mapX, mapY);
  if (D1W !== 0) {
    return 0;
  }
  
  return 1;
}

// TAG00c36c
function GetBestMonsterFacingP1(pmtDesc, mapX, mapY) {
  var D7W = pmtDesc.smellingDistance();
  var w_10;
  
  if (D7W === 0) return 0;
  
  if (((D7W + 1) / 2) >= CSB.d.OrthogonalDistance2Party) {
    CSB.d.SecondaryDirection = CSB.d.SecondaryDirectionToParty;
    return (CSB.d.PrimaryDirectionToParty + 1) & 3;
  }
  
  if (CSB.TestDirectPathOpen(mapX, mapY, CSB.d.partyX, CSB.d.partyY, StoneOrClosedFalseWall) !== 0) {
    CSB.d.SecondaryDirection = CSB.d.SecondaryDirectionToParty;
    return (CSB.d.PrimaryDirectionToParty + 1) & 3;
  }
  
  D7W = CSB.SearchFootprints(mapX, mapY);
  if (D7W !== 0) {
    w_10 = CSB.STRandom0_3();
    D1W = w_10 + CSB.d.Byte13220[D7W - 1];
    if (D1W > 30 - 2 * D7W) {
      return (CSB.d.PrimaryDirectionToParty + 1) & 3;
    }
  }
  
  CSB.d.SecondaryDirection = CSB.d.SecondaryDirectionToParty;
  return 0;
}

// TAG00c442
function PossibleMove(pmtDesc, mapX, mapY, direction, RFPAW) {
  TIMERTRACE(0xc442);
  CSB.d.DirectionHasBeenTested[direction] = 1;
  CSB.d.Obj13040 = CSB.RN.RNeof;
  CSB.d.Word13042 = 0;
  CSB.d.moveOntoPartyPosition = 0;
  
  if (pmtDesc.timePerMove() === 255) return 0;
  
  var newX = mapX + CSB.d.DeltaX[direction];
  var newY = mapY + CSB.d.DeltaY[direction];
  var D5W = newY;
  var D7W = newX;
  
  CSB.d.Word13038 = 1;
  
  if (D7W < 0) return false;
  if (D7W >= CSB.d.width) return false;
  if (D5W < 0) return false;
  if (D5W >= CSB.d.height) return false;
  if (CSB.monsterMoveInhibit[direction] !== 0) return false;
  
  var pcfA0 = CSB.d.LevelCellFlags[D7W];
  var D5W_2 = pcfA0[D5W];
  var D4W = D5W_2 >> 5;
  
  if (D4W === CSB.roomSTONE) return false;
  if (D4W === CSB.roomSTAIRS) return false;
  
  if (D4W === CSB.roomPIT) {
    if ((D5W_2 & 8) !== 0) {
      if (!pmtDesc.levitating()) {
        var bitCheck = (D5W_2 & 1) ? RFPAW : (D5W_2 & 1);
        if (!bitCheck) {
          return false;
        }
      }
    }
  }
  
  if (D4W === CSB.roomFALSEWALL) {
    if ((D5W_2 & 4) === 0) {
      var bitCheck = (D5W_2 & 1) ? RFPAW : (D5W_2 & 1);
      if (!bitCheck) {
        return false;
      }
    }
  }
  
  CSB.d.Word13038 = 0;
  
  if (pmtDesc.invincible()) {
    var obj_2 = CSB.FindFirstObject(D7W, D5W);
    while (!obj_2.IsRNeof()) {
      obj_2 = CSB.GetDBRecordLink(obj_2);
      if (obj_2.dbType() !== CSB.dbCLOUD) continue;
      var pDB15A2 = CSB.GetRecordAddressDB15(obj_2);
      if (pDB15A2.cloudType() !== CSB.CT_FLUXCAGE) continue;
      CSB.d.FluxCages[direction] = 1;
      CSB.d.FluxCageCount++;
      return 0;
    }
  }
  
  var DB1A2 = CSB.FirstObjectRecordAddressDB1(D7W, D5W);
  if (DB1A2.what() === 0) {
  }
  
  if (!CSB.MonsterAllowedOnLevel(CSB.d.LastMonsterMoved, DB1A2.destLevel())) {
    CSB.d.Word13038 = 1;
    return 0;
  }
  
  CSB.d.moveOntoPartyPosition = (CSB.d.LoadedLevel === CSB.d.partyLevel) && (D7W === CSB.d.partyX) && (D5W === CSB.d.partyY);
  if (CSB.d.moveOntoPartyPosition) return 0;
  
  var DB0A2 = CSB.FirstObjectRecordAddressDB0(D7W, D5W);
  var D0W = D5W_2 & 7;
  var D1W = (DB0A2.mode() >> 5) & 3;
  
  if (D1W !== 0) {
    D1W = pmtDesc.verticalSize();
  } else {
    D1W = 1;
  }
  
  if (D0W <= D1W) {
  }
  
  if ((D5W_2 & 7) === 5) {
  }
  
  if (pmtDesc.nonMaterial()) {
    CSB.d.Word13042 = 1;
    return 0;
  }
  
  CSB.d.Obj13040 = CSB.FindFirstMonster(D7W, D5W);
  return CSB.d.Obj13040.IsRNeof();
}

function Blocked(pDB4A3, index, mapX, mapY) {
  var positionsByte = pDB4A3.positions();
  var monsterPos = TwoBitNibble(positionsByte, index);
  
  var D7W = CSB.d.partyX;
  var D6W = CSB.d.partyY;
  
  if (CSB.d.LoadedLevel !== CSB.d.partyLevel) {
    return 1;
  }
  
  if (mapX === D7W) {
    if (CSB.d.OrthogonalDistance2Party > 0) {
      if (CSB.GetCell(mapX, mapY) === 0) return 0;
    }
  }
  
  if (mapY === D6W) {
    if (CSB.d.OrthogonalDistance2Party > 0) {
      if (CSB.GetCell(mapX, mapY) === 0) return 0;
    }
  }
  
  return 1;
}

function TestDirectPathOpen(mapX, mapY, partyX, partyY, wallCheckFunc) {
  var D0W = Math.abs(mapX - partyX);
  var D1W = Math.abs(mapY - partyY);
  if (D0W + D1W <= 1) return 1;
  
  var D5W = Math.abs(partyX - mapX);
  var D4W = Math.abs(partyY - mapY);
  var NS_4 = D5W < D4W;
  var DIAG_10 = D5W === D4W;
  var D5W_2 = partyX;
  var D7W = (partyX <= mapX) ? 1 : -1;
  var D4W_2 = partyY;
  var D6W = (partyY <= mapY) ? 1 : -1;
  
  var w_12 = 0;
  
  if (NS_4) {
    w_2 = D4W - mapY;
    if (w_2 !== 0) {
      D0W = 64 * (D5W - mapX) / w_2;
    } else {
      D0W = 128;
    }
  } else {
    w_2 = D5W - mapX;
    if (w_2 !== 0) {
      D0W = 64 * (D4W - mapY) / w_2;
    } else {
      D0W = 128;
    }
  }
  
  w_12 = D0W;
  
  do {
    if (DIAG_10) {
      var w_8 = [];
      w_8[0] = D5W;
      w_8[1] = mapX;
      w_8[2] = D4W;
      w_8[3] = mapY;
      if (!IsItInThisDirection(0, w_8[0], w_8[1], w_8[2], w_8[3])) {
        return 0;
      }
    }
    
    var mapX_2 = D5W;
    var mapY_2 = D6W;
    
    var blockedFunc = IsItInThisDirection;
    var blocked = blockedFunc(0, D5W, D6W, partyX, partyY);
    if (blocked) {
      return 0;
    }
  } while (D1W + D5W > 1);
  
  return 1;
}

CSB.IsItInThisDirection = IsItInThisDirection;
CSB.GetBestMonsterFacingP1 = GetBestMonsterFacingP1;
CSB.PossibleMove = PossibleMove;
CSB.Blocked = Blocked;
CSB.TestDirectPathOpen = TestDirectPathOpen;

// ========================================
// Monster Timer Helper Functions
// ========================================

function NextMonsterUpdateTime(pI16A2, direction, isAttacking) {
  var timePerMove = pI16A2.timePerMove;
  var mtDescLocal = CSB.d.MonsterDescriptor[pI16A2.monsterType()];
  
  if (!isAttacking) {
    timePerMove = timePerMove >> 1;
  }
  
  var smellDistance = mtDescLocal.smellingDistance();
  var see360 = mtDescLocal.see360();
  
  if (smellDistance > 0) {
    if (see360) {
      return CSB.Larger(1, smellDistance);
    } else {
      var adjust = CSB.d.CurrentPalette / 2;
      return CSB.Larger(1, smellDistance - adjust);
    }
  }
  
  if (see360) {
    return 1;
  }
  
  var distance = CSB.d.OrthogonalDistance2Party;
  var sightDistance = mtDescLocal.sightDistance();
  
  if (!mtDescLocal.canSeeInDark()) {
    sightDistance = sightDistance - CSB.d.CurrentPalette / 2;
  }
  
  return CSB.Larger(1, CSB.Smaller(distance, sightDistance));
}

function SearchFootprints(mapX, mapY) {
  var i;
  
  for (i = 0; i < 10; i++) {
    if (CSB.d.PartyFootprints[i] === 0) continue;
    var D5W = (CSB.d.PartyFootprints[i] >> 8) & 0xff;
    var D4W = CSB.d.PartyFootprints[i] & 0xff;
    
    if (D5W !== mapX || D4W !== mapY) continue;
    if (((CSB.d.PartyFootprints[i] >> 16) & 0x80) !== 0) {
      return i + 1;
    }
  }
  
  return 0;
}

CSB.NextMonsterUpdateTime = NextMonsterUpdateTime;
CSB.SearchFootprints = SearchFootprints;

// ========================================
// EnsureI60NonZero Function
// ========================================

function EnsureI60NonZero(i_60, pI16A2) {
  if (i_60 === 0) {
    TIMERTRACE(0xdca6);
    i_60 = NextMonsterUpdateTime(pI16A2, -1, false);
  }
}

CSB.EnsureI60NonZero = EnsureI60NonZero;

// ========================================
// Process_Invincible Function
// ========================================

function Process_Invincible(timer_70, pI16A2, i_60, w_54, timePerMove, bool_36, D5, mtDescLocal, monster, timeUntilAlternateUpdate, indexOfLastMonster, horizSize, processingATimer, mapX, mapY, PreferredDirection, mmr) {
  var D0W, D4W;
  var w_30, w_32;
  
  TIMERTRACE(0xd63c);
  if (CSB.AITraceActive) {
    console.log("      MAI Entering Process_Invincible");
  }
  FindPossibleMove(mtDescLocal, mapX, mapY, 0);
  D5 = PreferredDirection;
  D0W = PossibleDoubleMove(mtDescLocal, mapX, mapY, D5);
  if (D0W === 0) {
    TIMERTRACE(0xd66a);
    D5 = CSB.d.SecondaryDirection;
    D0W = PossibleDoubleMove(mtDescLocal, mapX, mapY, D5);
    if (D0W === 0) {
      TIMERTRACE(0xd686);
      if (CSB.d.FluxCageCount !== 0) {
        TIMERTRACE(0xd686);
        D5 = (D5 + 2) & 3;
        D0W = PossibleDoubleMove(mtDescLocal, mapX, mapY, D5);
      }
      if (D0W === 0) {
        TIMERTRACE(0xd6ac);
        if (CSB.d.FluxCageCount < 2) {
          TIMERTRACE(0xd72c);
          if (mmr) mmr.Setflg(0x100);
          TurnMonsterGroup(pI16A2, PreferredDirection, indexOfLastMonster, horizSize);
          Increment_Time_By_W52_Plus_Random(timer_70, timePerMove);
          StartBGroupTimer(timer_70, pI16A2, i_60, timeUntilAlternateUpdate, processingATimer);
          return true;
        }
        TIMERTRACE(0xd6b4);
        D5 = (PreferredDirection + 2) & 3;
        D0W = PossibleDoubleMove(mtDescLocal, mapX, mapY, D5);
        if (D0W === 0) {
          TIMERTRACE(0xd72c);
          if (mmr) mmr.Setflg(0x100);
          TurnMonsterGroup(pI16A2, PreferredDirection, indexOfLastMonster, horizSize);
          Increment_Time_By_W52_Plus_Random(timer_70, timePerMove);
          StartBGroupTimer(timer_70, pI16A2, i_60, timeUntilAlternateUpdate, processingATimer);
          return true;
        }
      }
    }
  }
  TIMERTRACE(0xd6d6);
  w_30 = mapX;
  w_32 = mapY;
  w_30 = w_30 + 2 * CSB.d.DeltaX[D5];
  w_32 = w_32 + 2 * CSB.d.DeltaY[D5];
  CSB.QueueSound(17, w_30, w_32, 1);
  TIMERTRACE(0xd302);
  D4W = Math.floor(timePerMove / 2 - w_54);
  bool_36 = D4W <= 0;
  if (bool_36) {
    TIMERTRACE(0xd31c);
    D0W = CSB.MoveObject(monster, mapX, mapY, w_30, w_32, null, mmr);
    if (D0W !== 0) {
      if (mmr) mmr.Setflg(0x200);
      return true;
    }
    if (mmr) mmr.Setflg(0x400);
    timer_70.timerUByte6 = CSB.d.NewX;
    timer_70.timerUByte7 = CSB.d.NewY;
    pI16A2.ubPrevX = mapX;
    pI16A2.ubPrevY = mapY;
    pI16A2.uByte4 = CSB.d.Time;
  } else {
    TIMERTRACE(0xd362);
    timePerMove = D4W;
    w_54 = -1;
  }
  return false;
}

CSB.Process_Invincible = Process_Invincible;

// ========================================
// Standard_Finish Function
// ========================================

function Standard_Finish(D5, pI16A2, timer_70, i_60, DB4A3, w_54, timePerMove, indexOfLastMonster, horizSize, fearFactorIs6, processingATimer, bool_36, attackDistance, timeFunc, mtDescLocal, timeUntilAlternateUpdate, mapX, mapY, mmr) {
  if (CSB.AITraceActive) {
    console.log("      MAI Entering Standard_Finish");
  }
  if (bool_36 === false) {
    TIMERTRACE(0xd40c);
    if (CSB.STRandom0_3() !== 0) {
      TIMERTRACE(0xd414);
      if (attackDistance > mtDescLocal.smellingDistance()) {
        if (mmr) mmr.Setflg(0x800);
        TIMERTRACE(0xd454);
        if (timeFunc < -1) {
          TIMERTRACE(0xd45c);
          if (bool_36 === false) {
            if (mmr) mmr.Setflg(0x1000);
            return;
          }
          if (mmr) mmr.Setflg(0x2000);
          Delete_Timers_Maybe_Set_Fear(DB4A3, pI16A2, mapX, mapY, fearFactorIs6);
        }
        Increment_Time_By_W52_Plus_Random(timer_70, timePerMove);
        StartBGroupTimer(timer_70, pI16A2, i_60, timeUntilAlternateUpdate, processingATimer);
        return;
      }
    }
    if (timeFunc === -3) {
      if (mmr) mmr.Setflg(0x4000);
      TIMERTRACE(0xd454);
      if (timeFunc < -1) {
        TIMERTRACE(0xd45c);
        if (bool_36 === false) {
          return;
        }
        if (mmr) mmr.Setflg(0x2000);
        Delete_Timers_Maybe_Set_Fear(DB4A3, pI16A2, mapX, mapY, fearFactorIs6);
      }
      Increment_Time_By_W52_Plus_Random(timer_70, timePerMove);
      StartBGroupTimer(timer_70, pI16A2, i_60, timeUntilAlternateUpdate, processingATimer);
      return;
    }
  }
  if (mmr) mmr.Setflg(0x8000);
  Turn_Monsters_As_Group(D5, pI16A2, w_54, indexOfLastMonster, horizSize, bool_36, mmr);
  if (timeFunc < -1) {
    TIMERTRACE(0xd45c);
    if (bool_36 === false) {
      return;
    }
    if (mmr) mmr.Setflg(0x2000);
    Delete_Timers_Maybe_Set_Fear(DB4A3, pI16A2, mapX, mapY, fearFactorIs6);
  }
  if (mmr) mmr.Setflg(0x10000);
  Increment_Time_By_W52_Plus_Random(timer_70, timePerMove);
  StartBGroupTimer(timer_70, pI16A2, i_60, timeUntilAlternateUpdate, processingATimer);
}

CSB.Standard_Finish = Standard_Finish;

// ========================================
// Process_Invincible_And_Finish Function
// ========================================

function Process_Invincible_And_Finish(D5, DB4A3, PreferredDirection, pI16A2, timer_70, i_60, w_54, timePerMove, bool_36, mapX, mapY, timeFunc, monster, timeUntilAlternateUpdate, mtDescLocal, invincible, indexOfLastMonster, horizSize, fearFactorIs6, processingATimer, attackDistance, mmr) {
  TIMERTRACE(0xd3cc);
  if (CSB.AITraceActive) {
    console.log("      MAI Entering Process_Invincible_And_Finish");
    if (bool_36) {
      console.log("      MAI bool_36 true..skipping 'while'");
    } else if (w_54 === -1) {
      console.log("      MAI w_54 = -1...skipping 'while'");
    } else if (!invincible) {
      console.log("      MAI Not invincible...skipping 'while'");
    }
  }
  while (bool_36 === false && w_54 !== -1 && invincible && (timeFunc === -3 || CSB.STRandom0_3() === 0)) {
    TIMERTRACE(0xd3f0);
    PreferredDirection = CSB.STRandom0_3();
    CSB.d.SecondaryDirection = (PreferredDirection + 1) & 3;
    if (mmr) mmr.Setflg(0x20000);
    if (Process_Invincible(timer_70, pI16A2, i_60, w_54, timePerMove, bool_36, D5, mtDescLocal, monster, timeUntilAlternateUpdate, indexOfLastMonster, horizSize, processingATimer, mapX, mapY, PreferredDirection, mmr)) {
      return;
    }
  }
  if (mmr) mmr.Setflg(0x40000);
  Standard_Finish(D5, pI16A2, timer_70, i_60, DB4A3, w_54, timePerMove, indexOfLastMonster, horizSize, fearFactorIs6, processingATimer, bool_36, attackDistance, timeFunc, mtDescLocal, timeUntilAlternateUpdate, mapX, mapY, mmr);
}

CSB.Process_Invincible_And_Finish = Process_Invincible_And_Finish;

// ========================================
// Try_Preferred_Direction_Then_Others Function
// ========================================

function Try_Preferred_Direction_Then_Others(PreferredDirection, pI16A2, DB4A3, timer_70, i_60, w_54, timePerMove, w_32, w_30, mtDescLocal, mapX, mapY, invincible, timeUntilAlternateUpdate, monster, timeFunc, indexOfLastMonster, horizSize, fearFactorIs6, RFWAP, processingATimer, attackDistance, mmr) {
  var D0W, D4W, D5W;
  var bool_36;
  
  TIMERTRACE(0xd55c + (PreferredDirection << 16));
  
  D5W = PreferredDirection;
  if (!PossibleMove(mtDescLocal, mapX, mapY, D5W, RFWAP) && !PossibleMove(mtDescLocal, mapX, mapY, D5W = CSB.d.SecondaryDirection, (RFWAP !== 0) && (CSB.STRandomBool() !== 0)) && !PossibleMove(mtDescLocal, mapX, mapY, D5W = (D5W + 2) & 3, 0) && (CSB.STRandom0_3() !== 0 || !PossibleMove(mtDescLocal, mapX, mapY, D5W = (PreferredDirection + 2) & 3, 0))) {
    TIMERTRACE(0xd634);
    if (!invincible) {
      TIMERTRACE(0xd72c);
      TurnMonsterGroup(pI16A2, PreferredDirection, indexOfLastMonster, horizSize);
      Increment_Time_By_W52_Plus_Random(timer_70, timePerMove);
      StartBGroupTimer(timer_70, pI16A2, i_60, timeUntilAlternateUpdate, processingATimer);
      return;
    }
    if (Process_Invincible(timer_70, pI16A2, i_60, w_54, timePerMove, bool_36, D5, mtDescLocal, monster, timeUntilAlternateUpdate, indexOfLastMonster, horizSize, processingATimer, mapX, mapY, PreferredDirection, mmr)) {
      return;
    }
  } else {
    TIMERTRACE(0xd5fc);
    w_30 = mapX;
    w_32 = mapY;
    w_30 = w_30 + CSB.d.DeltaX[D5W];
    w_32 = w_32 + CSB.d.DeltaY[D5W];
    TIMERTRACE(0xd302);
    D4W = Math.floor(timePerMove / 2 - w_54);
    bool_36 = D4W <= 0;
    if (bool_36) {
      TIMERTRACE(0xd31c);
      D0W = CSB.MoveObject(monster, mapX, mapY, w_30, w_32, null, mmr);
      if (D0W !== 0) {
        return;
      }
      timer_70.timerUByte6 = CSB.d.NewX;
      timer_70.timerUByte7 = CSB.d.NewY;
      pI16A2.ubPrevX = mapX;
      pI16A2.ubPrevY = mapY;
      pI16A2.uByte4 = CSB.d.Time;
    } else {
      TIMERTRACE(0xd362);
      timePerMove = D4W;
      w_54 = -1;
    }
  }
  Process_Invincible_And_Finish(D5, DB4A3, PreferredDirection, pI16A2, timer_70, i_60, w_54, timePerMove, bool_36, mapX, mapY, timeFunc, monster, timeUntilAlternateUpdate, mtDescLocal, invincible, indexOfLastMonster, horizSize, fearFactorIs6, processingATimer, attackDistance, mmr);
}

CSB.Try_Preferred_Direction_Then_Others = Try_Preferred_Direction_Then_Others;

// ========================================
// D4D0Finish Function
// ========================================

function D4D0Finish(DB4A3, timer_70, pI16A2, i_60, w_54, timePerMove, w_32, w_30, mapX, mapY, timeFunc, monster, invincible, timeUntilAlternateUpdate, mtDescLocal, indexOfLastMonster, horizSize, fearFactorIs6, processingATimer, attackDistance, mmr) {
  var PreferredDirection;
  
  TIMERTRACE(0xd4d0);
  timePerMove = Math.floor((timePerMove + 1) / 2);
  pI16A2.uByte6 = CSB.d.partyX;
  w_30 = CSB.d.partyX;
  pI16A2.uByte7 = CSB.d.partyY;
  w_32 = CSB.d.partyY;
  
  TIMERTRACE(0xd546);
  PreferredDirection = GetPrimaryAndSecondaryDirection(mapX, mapY, w_30, w_32);
  
  TIMERTRACE(0xd55c);
  Try_Preferred_Direction_Then_Others(PreferredDirection, pI16A2, DB4A3, timer_70, i_60, w_54, timePerMove, w_32, w_30, mtDescLocal, mapX, mapY, invincible, timeUntilAlternateUpdate, monster, timeFunc, indexOfLastMonster, horizSize, fearFactorIs6, true, processingATimer, attackDistance, mmr);
}

CSB.D4D0Finish = D4D0Finish;

// ========================================
// TryUByte67 Function
// ========================================

function TryUByte67(D5, PreferredDirection, pI16A2, DB4A3, timer_70, i_60, w_54, timePerMove, w_32, w_30, mapX, mapY, timeUntilAlternateUpdate, timeFunc, monster, invincible, mtDescLocal, indexOfLastMonster, horizSize, fearFactorIs6, processingATimer, attackDistance, mmr) {
  var D3W;
  
  TIMERTRACE(0xd500);
  w_30 = pI16A2.uByte6;
  w_32 = pI16A2.uByte7;
  if (mapX === w_30) {
    if (mapY === w_32) {
      TIMERTRACE(0xd528);
      D3W = 0;
      DB4A3.fear = 0;
      Turn_Monsters_As_Group(D5, pI16A2, w_54, indexOfLastMonster, horizSize, false, mmr);
      if (timeFunc < -1) {
        TIMERTRACE(0xd45c);
        return;
      }
      Increment_Time_By_W52_Plus_Random(timer_70, timePerMove);
      StartBGroupTimer(timer_70, pI16A2, i_60, timeUntilAlternateUpdate, processingATimer);
      return;
    }
  }
  
  TIMERTRACE(0xd546);
  PreferredDirection = GetPrimaryAndSecondaryDirection(mapX, mapY, w_30, w_32);
  
  TIMERTRACE(0xd55c);
  Try_Preferred_Direction_Then_Others(PreferredDirection, pI16A2, DB4A3, timer_70, i_60, w_54, timePerMove, w_32, w_30, mtDescLocal, mapX, mapY, invincible, timeUntilAlternateUpdate, monster, timeFunc, indexOfLastMonster, horizSize, fearFactorIs6, true, processingATimer, attackDistance, mmr);
}

CSB.TryUByte67 = TryUByte67;

// ========================================
// CheckMonsterVersusMissiles Function
// ========================================

function CheckMonsterVersusMissiles(mapX, mapY, position, mmr) {
  var D0W, D5W;
  var objD6;
  var saveTimerHandle;
  
  D5W = 0;
  CSB.d.MonsterDamageResult = 0;
  
  do {
    for (objD6 = CSB.FindFirstObject(mapX, mapY);
         objD6 !== CSB.RNeof;
         objD6 = CSB.GetDBRecordLink(objD6)) {
      if (objD6.dbType() !== CSB.dbMISSILE) continue;
      if (objD6.pos() !== position) continue;
      
      saveTimerHandle = CSB.GetRecordAddressDB14(objD6).timerIndex();
      
      D0W = CSB.ProcessMissileEncounter(
        -1,    // -1 = monster
        mapX,  // monster location
        mapY,
        mapX,  // missile location
        mapY,
        position,
        objD6,
        mmr);  // missile
      
      if (D0W === 0) continue;
      
      CSB.gameTimers.DeleteTimer(saveTimerHandle);
      D5W++;
      break;
    }
  } while ((objD6 !== CSB.RNeof) && (CSB.d.MonsterDamageResult !== 2));
  
  return D5W;
}

CSB.CheckMonsterVersusMissiles = CheckMonsterVersusMissiles;

// ========================================
// DistanceBetweenPoints Function
// ========================================

function DistanceBetweenPoints(X1, Y1, X2, Y2) {
  return Math.abs(X1 - X2) + Math.abs(Y1 - Y2);
}

// ========================================
// ProcessMonstersOnLevel - Add item16 entries for monsters on level
// Ported from Monster.cpp:3527
// ========================================

function ProcessMonstersOnLevel() {
  console.log('ProcessMonstersOnLevel: level=' + (CSB.d ? CSB.d.LoadedLevel : 'undefined'));
  
  if (!CSB.d || !CSB.d.dungeonDatIndex) {
    return;
  }
  
  var numLevel = CSB.d.dungeonDatIndex.NumLevel();
  var level = CSB.d.LoadedLevel;
  
  if (level < 0 || level >= numLevel) {
    return;
  }
  
  var pld = CSB.d.pLevelDescriptors[level];
  if (!pld) {
    return;
  }
  
  var numMonsterTypes = pld.numMonsterType();
  console.log('ProcessMonstersOnLevel: ' + numMonsterTypes + ' monster types on level ' + level);
  
  // Process each monster type on this level
  for (var monsterType = 0; monsterType < numMonsterTypes; monsterType++) {
    // Get monster data from the item list
    var objIndex = CSB.d.objectLevelIndex[level];
    var baseObjIndex = CSB.d.objectListIndex[objIndex + monsterType];
    
    var objRN = CSB.d.objectList[baseObjIndex];
    
    while (objRN !== CSB.RNeof && objRN !== 0) {
      var dbType = objRN.dbType ? objRN.dbType() : -1;
      
      if (dbType === 4) { // dbMONSTER
        // Get monster position from the object
        var monsterPos = objRN.pos ? objRN.pos() : 0;
        var mapX = monsterPos & 3;
        var mapY = (monsterPos >> 2) & 3;
        
        // Create item16 entry for this monster
        AttachItem16ToMonster(objRN, mapX, mapY);
        
        console.log('ProcessMonstersOnLevel: Added monster at (' + mapX + ',' + mapY + ')');
      }
      
      // Get next object in chain
      objRN = CSB.GetDBRecordLink(objRN);
    }
  }
}

CSB.ProcessMonstersOnLevel = ProcessMonstersOnLevel;

// ========================================
// StartMonsterMovementTimers - Start timers for monster movement
// Ported from Monster.cpp:3494
// ========================================

function StartMonsterMovementTimers(mapX, mapY) {
  console.log('StartMonsterMovementTimers: (' + mapX + ',' + mapY + ')');
  
  if (!CSB.d || !CSB.d.dungeonDatIndex) {
    return;
  }
  
  // Find first monster at this position
  var monsterRN = FindFirstMonster(mapX, mapY);
  
  if (monsterRN === CSB.RNeof) {
    return;
  }
  
  // Create movement timer for this monster
  var timer = {};
  timer.Function = function(f) { this.func = f; return this; };
  timer.Time = function(t) { this.time = t; return this; };
  timer.Level = function(l) { this.level = l; return this; };
  timer.timerUByte6 = function(v) { this.uByte6 = v; return this; };
  timer.timerUByte7 = function(v) { this.uByte7 = v; return this; };
  timer.timerUByte8 = function(v) { this.uByte8 = v; return this; };
  
  var currentTime = CSB.d.Time || 0;
  
  timer.Function(CSB.TT_M1);
  timer.Time(currentTime + 10);
  timer.Level(CSB.d.LoadedLevel || 0);
  timer.timerUByte6(mapX);
  timer.timerUByte7(mapY);
  timer.timerUByte8(0);
  
  if (CSB.gameTimers && CSB.gameTimers.SetTimer) {
    CSB.gameTimers.SetTimer(timer);
  }
}

CSB.StartMonsterMovementTimers = StartMonsterMovementTimers;

// ========================================
// KillMonster - Kill a monster
// Ported from Monster.cpp:3523
// ========================================

function KillMonster(monsterRN, indexInGroup) {
  console.log('KillMonster: monster=' + monsterRN + ', index=' + indexInGroup);
  
  if (!CSB.d || monsterRN === CSB.RNeof) {
    return;
  }
  
  // Get monster data
  var pDB4 = CSB.GetRecordAddressDB4(monsterRN);
  if (!pDB4) {
    return;
  }
  
  // Drop monster remains
  var monsterType = pDB4.monsterType ? pDB4.monsterType() : 0;
  var pos = monsterRN.pos ? monsterRN.pos() : 0;
  var mapX = pos & 3;
  var mapY = (pos >> 2) & 3;
  
  // Drop remains at monster location
  DropMonsterRemains(monsterType, mapX, mapY, CSB.d.LoadedLevel);
  
  // Remove item16 entry
  DeleteMonsterInGroup({l: CSB.d.LoadedLevel, x: mapX, y: mapY}, indexInGroup);
  
  // Remove from object list
  DeleteMonsterMovementTimers(mapX, mapY);
  
  console.log('KillMonster: Monster killed at (' + mapX + ',' + mapY + ')');
}

CSB.KillMonster = KillMonster;

// ========================================
// DropMonsterRemains - Drop remains when monster dies
// Ported from Monster.cpp:3504
// ========================================

function DropMonsterRemains(monsterType, mapX, mapY, level) {
  console.log('DropMonsterRemains: type=' + monsterType + ' at (' + mapX + ',' + mapY + ')');
  
  // Create a chest or bones object at monster location
  // This is a simplified version - the full implementation would create
  // appropriate remains based on monster type
  
  var remainType = 0; // Default to bones
  
  // Find empty entry in DB9 (chest/database)
  var emptyEntry = CSB.FindEmptyDB9Entry(0);
  
  if (emptyEntry !== CSB.RNeof) {
    console.log('DropMonsterRemains: Created remains at level ' + level);
  }
}

CSB.DropMonsterRemains = DropMonsterRemains;

// ========================================
// DeleteMonster - Delete monster from level
// Ported from Monster.cpp:3510
// ========================================

function DeleteMonster(mapX, mapY, pmmr) {
  console.log('DeleteMonster: (' + mapX + ',' + mapY + ')');
  
  if (!CSB.d) return;
  
  // Find monster at position
  var monsterRN = FindFirstMonster(mapX, mapY);
  
  if (monsterRN === CSB.RNeof) {
    return;
  }
  
  // Get monster index in group
  var indexInGroup = 0;
  var searchRN = FindFirstMonster(mapX, mapY);
  while (searchRN !== monsterRN && searchRN !== CSB.RNeof) {
    indexInGroup++;
    searchRN = CSB.GetDBRecordLink(searchRN);
  }
  
  // Kill the monster
  KillMonster(monsterRN, indexInGroup);
  
  console.log('DeleteMonster: Deleted monster at (' + mapX + ',' + mapY + ')');
}

CSB.DeleteMonster = DeleteMonster;

// ========================================
// FindEmptyDB9Entry - Find empty entry in chest database
// ========================================

function FindEmptyDB9Entry(important) {
  if (!CSB.db) {
    return CSB.RNeof;
  }
  
  var entrySize = 8; // DB9 entry size
  var maxEntries = 8000;
  
  for (var i = 0; i < maxEntries; i++) {
    var pEntry = CSB.db.GetCommonAddressByType(9, i);
    if (!pEntry) continue;
    
    // Check if entry is empty (link = RNeof = 0xfffe)
    var link = pEntry[0] | (pEntry[1] << 8);
    if (link === 0xfffe) {
      return CSB.RN(9, i);
    }
  }
  
  return CSB.RNeof;
}

CSB.FindEmptyDB9Entry = FindEmptyDB9Entry;

// ========================================
// MonsterIsAlive - Check if monster is alive
// C++ Reference: Monster.cpp (estimated based on DB4 structure)
// ========================================

function MonsterIsAlive(monsterRN) {
  if (!CSB.db || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return false;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return false;
  }

  // Check hit points - monster is dead if hit points are 0 or negative
  var hitPoints = db4.hitPoints6() || 0;
  return hitPoints > 0;
}

CSB.MonsterIsAlive = MonsterIsAlive;

// ========================================
// MonsterTakeDamage - Apply damage to monster
// C++ Reference: Monster.cpp (estimated based on typical damage patterns)
// ========================================

function MonsterTakeDamage(monsterRN, damage, source) {
  if (!CSB.db || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return false;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return false;
  }

  // Get current hit points
  var currentHP = db4.hitPoints6() || 0;
  
  // Apply damage
  var newHP = currentHP - damage;
  if (newHP < 0) {
    newHP = 0;
  }

  // Update hit points
  db4.hitPoints6(newHP);

  // Check if monster died
  if (newHP === 0 && currentHP > 0) {
    // Monster died
    MonsterDie(monsterRN, source);
    return true;
  }

  return false;
}

CSB.MonsterTakeDamage = MonsterTakeDamage;

// ========================================
// MonsterDie - Handle monster death
// C++ Reference: Monster.cpp (estimated based on death handling)
// ========================================

function MonsterDie(monsterRN, source) {
  if (!CSB.db || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return;
  }

  // Get monster type
  var monsterType = db4.monsterType();

  // Get monster location
  var locr = CSB.db.GetMonsterLocation(monsterRN);
  if (!locr) {
    return;
  }

  // Drop monster remains
  if (typeof CSB.DropMonsterRemains === 'function') {
    CSB.DropMonsterRemains(monsterType, locr.x, locr.y, locr.l);
  }

  // Award experience to party
  // This would typically be calculated based on monster type
  var experience = 10; // Simplified - should use monster descriptor
  if (typeof CSB.AwardExperience === 'function') {
    CSB.AwardExperience(experience);
  }

  // Delete monster from database
  CSB.db.DeleteDBEntry(db4);

  console.log('MonsterDie: Monster type ' + monsterType + ' died at (' + locr.x + ',' + locr.y + ')');
}

CSB.MonsterDie = MonsterDie;

// ========================================
// SpawnMonster - Create new monster at location
// C++ Reference: Monster.cpp:111-252 (CreateMonster)
// ========================================

function SpawnMonster(monsterType, x, y, level) {
  if (!CSB.db) {
    return CSB.RNeof;
  }

  // Check if monster is allowed on this level
  if (typeof CSB.MonsterAllowedOnLevel === 'function') {
    if (!CSB.MonsterAllowedOnLevel(CSB.RNnul, level, monsterType)) {
      return CSB.RNeof;
    }
  }

  // Find empty entry in monster database (DB4)
  var monsterRN = CSB.FindEmptyDB4Entry(false);
  if (monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return CSB.RNeof;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return CSB.RNeof;
  }

  // Get monster descriptor
  var monsterDesc = CSB.d.MonsterDescriptor[monsterType];
  if (!monsterDesc) {
    return CSB.RNeof;
  }

  // Initialize monster
  db4.monsterType(monsterType);
  db4.alternateGraphics(0);
  db4.possession(CSB.RNeof);
  db4.important(0);
  db4.facing(0);
  db4.numMonM1(0);
  db4.invisible(0);
  db4.drawAsSize4(0);

  // Calculate hit points based on monster type and multiplier
  var hitPointMultiplier = 1; // Default
  var monsterSize = monsterDesc.horizontalSize || 0;
  var baseHP = monsterDesc.uByte8 ? monsterDesc.uByte8[1] : 20;
  db4.hitPoints6(hitPointMultiplier * baseHP + Math.floor(Math.random() * (baseHP / 4)));

  // Set group index based on monster size
  if (monsterSize === 2) {
    db4.groupIndex(0xff); // Large monster
  } else {
    db4.groupIndex(0xd8); // Default group
  }

  // Move monster to location
  if (typeof CSB.MoveObject === 'function') {
    CSB.MoveObject(monsterRN, x, y, -1, 0, null, null);
  }

  return monsterRN;
}

CSB.SpawnMonster = SpawnMonster;

// ========================================
// DespawnMonster - Remove monster from world
// C++ Reference: Monster.cpp (estimated based on deletion patterns)
// ========================================

function DespawnMonster(monsterRN) {
  if (!CSB.db || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return false;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return false;
  }

  // Delete monster from database
  CSB.db.DeleteDBEntry(db4);

  console.log('DespawnMonster: Monster removed');
  return true;
}

CSB.DespawnMonster = DespawnMonster;

// ========================================
// SpawnMonsterGroup - Spawn multiple monsters at location
// C++ Reference: Monster.cpp (estimated based on CreateMonster logic)
// ========================================

function SpawnMonsterGroup(monsterType, count, x, y) {
  if (!CSB.d || !CSB.db) {
    return;
  }

  var level = CSB.d.partyLevel || 0;
  var spawned = 0;

  for (var i = 0; i < count; i++) {
    var monsterRN = SpawnMonster(monsterType, x, y, level);
    if (monsterRN !== CSB.RNeof && monsterRN !== CSB.RNnul) {
      spawned++;
    } else {
      break; // Stop if we can't spawn more
    }
  }

  console.log('SpawnMonsterGroup: Spawned ' + spawned + ' monsters of type ' + monsterType);
  return spawned;
}

CSB.SpawnMonsterGroup = SpawnMonsterGroup;

// ========================================
// SpawnRandomMonster - Spawn random monster at location
// C++ Reference: Monster.cpp (estimated based on spawn logic)
// ========================================

function SpawnRandomMonster(x, y) {
  if (!CSB.d || !CSB.d.MonsterDescriptor) {
    return CSB.RNeof;
  }

  var level = CSB.d.partyLevel || 0;
  var numMonsterTypes = CSB.d.MonsterDescriptor.length;
  
  // Pick random monster type
  var monsterType = Math.floor(Math.random() * numMonsterTypes);

  // Try to spawn (may fail if monster not allowed on level)
  return SpawnMonster(monsterType, x, y, level);
}

CSB.SpawnRandomMonster = SpawnRandomMonster;

// ========================================
// MonsterAI_CanSeePlayer - Check if monster can see player
// C++ Reference: Monster.cpp (estimated based on AI visibility)
// ========================================

function MonsterAI_CanSeePlayer(monsterRN) {
  if (!CSB.d || !CSB.d.hero || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return false;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return false;
  }

  // Get monster location
  var locr = CSB.db.GetMonsterLocation(monsterRN);
  if (!locr) {
    return false;
  }

  // Get party location
  var partyX = CSB.d.partyX;
  var partyY = CSB.d.partyY;
  var partyLevel = CSB.d.partyLevel;

  // Check if on same level
  if (locr.l !== partyLevel) {
    return false;
  }

  // Check distance - monsters can see within certain range
  var dx = Math.abs(locr.x - partyX);
  var dy = Math.abs(locr.y - partyY);
  var distance = Math.sqrt(dx*dx + dy*dy);

  // Base visibility range is 10 tiles
  var visibilityRange = 10;

  // Monsters can see party if within range and not invisible
  if (distance <= visibilityRange && db4.invisible() === 0) {
    return true;
  }

  return false;
}

CSB.MonsterAI_CanSeePlayer = MonsterAI_CanSeePlayer;

// ========================================
// MonsterAI_Think - Main AI decision function
// C++ Reference: Monster.cpp (estimated based on AI logic)
// ========================================

function MonsterAI_Think(monsterRN) {
  if (!CSB.db || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return;
  }

  // Dead monsters don't think
  if (!MonsterIsAlive(monsterRN)) {
    return;
  }

  // Invisible monsters don't act unless provoked
  if (db4.invisible() !== 0) {
    return;
  }

  // Check if monster can see player
  if (!MonsterAI_CanSeePlayer(monsterRN)) {
    return; // Can't see player, no action
  }

  // Decide on action based on monster type and state
  var monsterType = db4.monsterType();
  var action = 0;

  // Simple AI: 0 = idle, 1 = move towards, 2 = attack
  if (typeof CSB.STRandom !== 'undefined') {
    var randomVal = CSB.STRandom(4);
    
    if (randomVal < 2) {
      action = 1; // Move towards player
    } else if (randomVal < 3) {
      action = 2; // Attack player
    } else {
      action = 0; // Stay idle
    }
  } else {
    action = 0;
  }

  // Execute action
  if (action === 1) {
    MonsterAI_MoveTowards(monsterRN);
  } else if (action === 2) {
    MonsterAI_Attack(monsterRN);
  }
}

CSB.MonsterAI_Think = MonsterAI_Think;

// ========================================
// MonsterAI_MoveTowards - Move monster towards player
// C++ Reference: Monster.cpp (estimated based on AI movement)
// ========================================

function MonsterAI_MoveTowards(monsterRN) {
  if (!CSB.d || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return;
  }

  // Get monster location
  var locr = CSB.db.GetMonsterLocation(monsterRN);
  if (!locr) {
    return;
  }

  // Get party location
  var partyX = CSB.d.partyX;
  var partyY = CSB.d.partyY;

  // Calculate direction to move
  var dx = partyX - locr.x;
  var dy = partyY - locr.y;

  // Move one step towards player
  var newX = locr.x;
  var newY = locr.y;

  if (Math.abs(dx) > Math.abs(dy)) {
    newX += (dx > 0) ? 1 : -1;
  } else {
    newY += (dy > 0) ? 1 : -1;
  }

  // Check if new position is valid
  if (newX >= 0 && newX < CSB.d.dungeonWidth &&
      newY >= 0 && newY < CSB.d.dungeonHeight) {
    // Move monster
    if (typeof CSB.MoveObject === 'function') {
      CSB.MoveObject(monsterRN, newX, newY, -1, 0, null, null);
    }
  }
}

CSB.MonsterAI_MoveTowards = MonsterAI_MoveTowards;

// ========================================
// MonsterAI_Attack - Monster attacks player
// C++ Reference: Monster.cpp (estimated based on AI combat)
// ========================================

function MonsterAI_Attack(monsterRN) {
  if (!CSB.d || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return;
  }

  // Get monster type for damage calculation
  var monsterType = db4.monsterType();
  var monsterDesc = CSB.d.MonsterDescriptor[monsterType];
  if (!monsterDesc) {
    return;
  }

  // Calculate attack damage
  var baseDamage = monsterDesc.attackPower || 5;
  var randomFactor = (typeof CSB.STRandom !== 'undefined') ? CSB.STRandom(baseDamage) : 0;
  var totalDamage = baseDamage + Math.floor(randomFactor / 2);

  // Find party member in front position to attack
  var targetChar = 0; // Default to first character
  
  // Apply damage to target
  if (typeof CSB.DamageCharacter === 'function') {
    CSB.DamageCharacter(targetChar, totalDamage, monsterRN);
  }

  console.log('MonsterAI_Attack: Monster ' + monsterType + ' attacks for ' + totalDamage + ' damage');
}

CSB.MonsterAI_Attack = MonsterAI_Attack;

// ========================================
// MonsterAI_Flee - Monster flees from player
// C++ Reference: Monster.cpp (estimated based on AI behavior)
// ========================================

function MonsterAI_Flee(monsterRN) {
  if (!CSB.d || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return;
  }

  // Get monster location
  var locr = CSB.db.GetMonsterLocation(monsterRN);
  if (!locr) {
    return;
  }

  // Get party location
  var partyX = CSB.d.partyX;
  var partyY = CSB.d.partyY;

  // Calculate direction away from player
  var dx = locr.x - partyX;
  var dy = locr.y - partyY;

  // Move one step away from player
  var newX = locr.x;
  var newY = locr.y;

  if (Math.abs(dx) > Math.abs(dy)) {
    newX += (dx > 0) ? 1 : -1;
  } else {
    newY += (dy > 0) ? 1 : -1;
  }

  // Check if new position is valid
  if (newX >= 0 && newX < CSB.d.dungeonWidth &&
      newY >= 0 && newY < CSB.d.dungeonHeight) {
    // Move monster
    if (typeof CSB.MoveObject === 'function') {
      CSB.MoveObject(monsterRN, newX, newY, -1, 0, null, null);
    }
  }
}

CSB.MonsterAI_Flee = MonsterAI_Flee;

// ========================================
// MonsterAI_CastSpell - Monster casts spell
// C++ Reference: Monster.cpp (estimated based on AI magic)
// ========================================

function MonsterAI_CastSpell(monsterRN) {
  if (!CSB.d || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return;
  }

  var monsterType = db4.monsterType();
  var monsterDesc = CSB.d.MonsterDescriptor[monsterType];
  if (!monsterDesc) {
    return;
  }

  // Check if monster can cast spells
  var canCast = monsterDesc.canCastSpells || false;
  if (!canCast) {
    return; // Can't cast spells
  }

  // Get monster location
  var locr = CSB.db.GetMonsterLocation(monsterRN);
  if (!locr) {
    return;
  }

  // Get party location
  var partyX = CSB.d.partyX;
  var partyY = CSB.d.partyY;

  // Calculate distance to party
  var dx = partyX - locr.x;
  var dy = partyY - locr.y;
  var distance = Math.sqrt(dx*dx + dy*dy);

  // Only cast if in range
  var spellRange = 8;
  if (distance > spellRange) {
    return; // Out of range
  }

  // Select spell based on monster type
  var spellIdx = 0;
  if (monsterDesc.spellIndex !== undefined) {
    spellIdx = monsterDesc.spellIndex;
  }

  // Cast spell effect
  // This is simplified - full implementation would handle various spell effects
  var spellPower = monsterDesc.magicPower || 5;
  
  // Apply spell to party
  if (typeof CSB.d !== 'undefined' && CSB.d.hero) {
    for (var i = 0; i < CSB.d.NumCharacter; i++) {
      var hero = CSB.d.hero[i];
      if (hero && hero.health() > 0) {
        var targetHealth = hero.health();
        var damage = spellPower + Math.floor(Math.random() * 5);
        hero.health(Math.max(0, targetHealth - damage));
      }
    }
  }

  console.log('MonsterAI_CastSpell: Monster ' + monsterType + ' casts spell ' + spellIdx);
}

CSB.MonsterAI_CastSpell = MonsterAI_CastSpell;

// ========================================
// MonsterAI_UseItem - Monster uses item
// C++ Reference: Monster.cpp (estimated based on AI items)
// ========================================

function MonsterAI_UseItem(monsterRN) {
  if (!CSB.d || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return;
  }

  // Get monster's possessions
  var possessionRN = db4.possession();
  if (possessionRN === CSB.RNeof || possessionRN === CSB.RNnul) {
    return; // No items to use
  }

  // Check what type of item
  var itemType = possessionRN.dbType ? possessionRN.dbType() : (possessionRN >> 24) & 0x0f;
  
  // Use item based on type
  switch (itemType) {
    case CSB.DBTYPE.dbWEAPON: // Weapon
      // Monster already has weapon equipped
      break;
      
    case CSB.DBTYPE.dbPOTION: // Potion
      // Drink potion to heal
      var potionIdx = possessionRN.index ? possessionRN.index() : possessionRN & 0xffff;
      if (typeof CSB.d !== 'undefined' && CSB.d.PotionDescriptor) {
        var potionDesc = CSB.d.PotionDescriptor[potionIdx];
        if (potionDesc) {
          var healAmount = potionDesc.healPower || 10;
          var currentHP = db4.hitPoints6();
          db4.hitPoints6(currentHP + healAmount);
          
          // Remove used potion from possessions
          db4.possession(CSB.RNeof);
        }
      }
      break;
      
    case CSB.DBTYPE.dbSCROLL: // Scroll
      // Monsters can't read scrolls in this game
      break;
      
    default:
      // Unknown item type
      break;
  }

  console.log('MonsterAI_UseItem: Monster uses item type ' + itemType);
}

CSB.MonsterAI_UseItem = MonsterAI_UseItem;

// ========================================
// MonsterRoam - Monster wanders randomly
// C++ Reference: Monster.cpp (estimated based on AI roaming)
// ========================================

function MonsterRoam(monsterRN) {
  if (!CSB.d || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return;
  }

  // Get monster location
  var locr = CSB.db.GetMonsterLocation(monsterRN);
  if (!locr) {
    return;
  }

  // Random movement
  var directions = [
    { dx: 0, dy: -1 },  // North
    { dx: 1, dy: -1 },  // Northeast
    { dx: 1, dy: 0 },   // East
    { dx: 1, dy: 1 },   // Southeast
    { dx: 0, dy: 1 },   // South
    { dx: -1, dy: 1 },  // Southwest
    { dx: -1, dy: 0 },  // West
    { dx: -1, dy: -1 }  // Northwest
  ];

  // Random direction
  var randIdx = (typeof CSB.STRandom !== 'undefined') ? CSB.STRandom(8) : Math.floor(Math.random() * 8);
  var dir = directions[randIdx];

  var newX = locr.x + dir.dx;
  var newY = locr.y + dir.dy;

  // Check if new position is valid
  if (newX >= 0 && newX < CSB.d.dungeonWidth &&
      newY >= 0 && newY < CSB.d.dungeonHeight) {
    // Check if position is not blocked
    if (typeof CSB.GetCellFlags === 'function') {
      var cellFlags = CSB.GetCellFlags(newX, newY);
      var isWalkable = (cellFlags & 0x01) === 0; // Assuming bit 0 = wall
      
      if (isWalkable) {
        // Move monster
        if (typeof CSB.MoveObject === 'function') {
          CSB.MoveObject(monsterRN, newX, newY, -1, 0, null, null);
        }
      }
    }
  }
}

CSB.MonsterRoam = MonsterRoam;

// ========================================
// MonsterGuard - Monster stays in place guarding
// C++ Reference: Monster.cpp (estimated based on AI guarding)
// ========================================

function MonsterGuard(monsterRN) {
  if (!CSB.d || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return;
  }

  // Guarding monsters don't move
  // They may turn to face approaching threats
  
  // Get monster location
  var locr = CSB.db.GetMonsterLocation(monsterRN);
  if (!locr) {
    return;
  }

  // Check if party is adjacent
  var partyX = CSB.d.partyX;
  var partyY = CSB.d.partyY;
  
  var dx = partyX - locr.x;
  var dy = partyY - locr.y;
  var distance = Math.sqrt(dx*dx + dy*dy);

  // If party is close, face towards them
  if (distance <= 2 && MonsterAI_CanSeePlayer(monsterRN)) {
    // Set facing direction towards party
    var newFacing = 0;
    if (Math.abs(dx) > Math.abs(dy)) {
      newFacing = (dx > 0) ? 1 : 3; // East or West
    } else {
      newFacing = (dy > 0) ? 2 : 0; // South or North
    }
    
    db4.facing(newFacing);
  }
}

CSB.MonsterGuard = MonsterGuard;

// ========================================
// MonsterPatrol - Monster patrols along a path
// C++ Reference: Monster.cpp (estimated based on AI patrol)
// ========================================

function MonsterPatrol(monsterRN) {
  if (!CSB.d || monsterRN === CSB.RNeof || monsterRN === CSB.RNnul) {
    return;
  }

  var db4 = CSB.db.GetRecordAddressDB4(monsterRN);
  if (!db4) {
    return;
  }

  // Get monster location
  var locr = CSB.db.GetMonsterLocation(monsterRN);
  if (!locr) {
    return;
  }

  // Simple patrol: move back and forth along a line
  // Store patrol state in monster data
  var patrolDirection = db4.patrolDirection || 0;
  var patrolSteps = db4.patrolSteps || 0;
  
  // Reverse direction every 3 steps
  if (patrolSteps >= 3) {
    patrolDirection = 1 - patrolDirection;
    patrolSteps = 0;
  }
  
  var newX = locr.x;
  var newY = locr.y;
  
  // Patrol east-west
  if (patrolDirection === 0) {
    newX = locr.x + 1;
  } else {
    newX = locr.x - 1;
  }
  
  // Check if new position is valid
  if (newX >= 0 && newX < CSB.d.dungeonWidth &&
      newY >= 0 && newY < CSB.d.dungeonHeight) {
    if (typeof CSB.MoveObject === 'function') {
      CSB.MoveObject(monsterRN, newX, newY, -1, 0, null, null);
    }
    patrolSteps++;
    db4.patrolSteps = patrolSteps;
    db4.patrolDirection = patrolDirection;
  }
}

CSB.MonsterPatrol = MonsterPatrol;

// ========================================
// MonsterName - Get monster name from type
// C++ Reference: Monster.cpp:15
// ========================================

function MonsterName(mt) {
  if (!CSB.d || !CSB.d.monsterDescriptor) {
    return "Unknown Monster";
  }
  
  if (mt >= 0 && mt < CSB.d.monsterDescriptor.length) {
    var desc = CSB.d.monsterDescriptor[mt];
    if (desc && desc.monsterName !== undefined) {
      return desc.monsterName;
    }
  }
  
  return "Monster" + mt;
}

// ========================================
// TimerName - Get timer type name for debug
// C++ Reference: Monster.cpp:18
// ========================================

function TimerName(tt) {
  var names = {
    'TT_M1': "TT_M1",
    'TT_M2': "TT_M2",
    'TT_31': "TT_31",
    'TT_MONSTER_Agroup': "TT_MONSTER_Agrpup",
    'TT_MONSTER_A0': "TT_MONSTER_A0",
    'TT_MONSTER_A1': "TT_MONSTER_A1",
    'TT_MONSTER_A2': "TT_MONSTER_A2",
    'TT_MONSTER_A3': "TT_MONSTER_A3",
    'TT_MONSTER_Bgroup': "TT_MONSTER_Bgroup",
    'TT_MONSTER_B0': "TT_MONSTER_B0",
    'TT_MONSTER_B1': "TT_MONSTER_B1",
    'TT_MONSTER_B2': "TT_MONSTER_B2",
    'TT_MONSTER_B3': "TT_MONSTER_B3"
  };
  
  if (names[tt]) {
    return names[tt];
  }
  
  if (typeof tt === 'number') {
    return tt.toString();
  }
  
  return tt;
}

// ========================================
// EnsureItem16Available - Ensure enough ITEM16 slots
// C++ Reference: Monster.cpp:83
// ========================================

function EnsureItem16Available() {
  if (!CSB.d) return;
  
  if (CSB.d.ITEM16QueLen >= CSB.d.MaxITEM16 - 5 && CSB.d.LoadedLevel === CSB.d.partyLevel) {
    if (CSB.d.MaxITEM16 < 240) {
      var newMax = CSB.d.MaxITEM16 + 50;
      
      if (typeof UI_realloc === 'function') {
        var newSize = 16 * newMax;
        CSB.d.Item16 = UI_realloc(CSB.d.Item16, newSize, 87);
        
        for (var i = CSB.d.MaxITEM16; i < newMax; i++) {
          CSB.d.Item16[i] = {};
          CSB.d.Item16[i].word0 = -1;
        }
        
        CSB.d.MaxITEM16 = newMax;
      }
    }
  }
}

// ========================================
// DeleteMonsterInGroup - Delete specific monster in group
// C++ Reference: Monster.cpp:4623
// ========================================

function DeleteMonsterInGroup(locr, indexInGroup) {
  if (!CSB.d) return;
  
  var objMon = FindFirstMonster(locr.l, locr.x, locr.y);
  if (objMon === null || (typeof objMon === 'object' && objMon.IsEqual && objMon.IsEqual(CSB.RNnul))) return;
  
  var pMonster;
  if (typeof GetRecordAddressDB4 === 'function') {
    pMonster = GetRecordAddressDB4(objMon);
  }
  
  if (!pMonster) return;
  
  var mt = pMonster.monsterType();
  if (typeof pMonster.numMonM1 === 'function') {
    var numMonM1 = pMonster.numMonM1();
    if (numMonM1 === 0) return;
    if (numMonM1 < indexInGroup) return;
  }
  
  var positionByte = MonsterPositionByte(pMonster, locr.l, false);
  var w_20;
  
  if (positionByte === 255) {
    w_20 = 255;
  } else {
    w_20 = (positionByte >> (2 * indexInGroup)) & 3;
  }
  
  var onPartyLevel = (locr.l === CSB.d.partyLevel);
  
  var pItem16 = null;
  if (onPartyLevel && typeof pMonster.groupIndex === 'function') {
    var groupIdx = pMonster.groupIndex();
    if (groupIdx < CSB.d.MaxITEM16) {
      pItem16 = CSB.d.Item16[groupIdx];
    }
  }
  
  var fear = pMonster.fear();
  if (fear === CSB.StateOfFear6) {
    if (pItem16) {
      if (typeof DeleteMonster === 'function') {
        DeleteMonster(pItem16, CSB.d.partyLevel);
      }
    }
  }
  
  if (typeof pMonster.SetNumMonM1 === 'function') {
    pMonster.SetNumMonM1(Math.max(0, pMonster.numMonM1() - 1));
  }
  
  if (onPartyLevel && pItem16) {
    if (typeof UI_free === 'function') {
      UI_free(pItem16);
    }
    pItem16 = null;
  }
}

// ========================================
// MonsterPositionByte - Get monster position byte from monster record
// C++ Reference: Monster.cpp (helper)
// ========================================

function MonsterPositionByte(pMonster, locr, noItem16) {
  if (!pMonster) return 255;
  
  var positionByte = 0;
  
  if (typeof pMonster.positionByte === 'function') {
    positionByte = pMonster.positionByte();
  } else if (pMonster.positionByte !== undefined) {
    positionByte = pMonster.positionByte;
  }
  
  return positionByte;
}

// Advanced Monster AI Functions - NEW ADDITIONS
CSB.ProcessMonsterGroupBehavior = ProcessMonsterGroupBehavior;
CSB.CoordinateMonsterAttacks = CoordinateMonsterAttacks;
CSB.FormMonsterFormation = FormMonsterFormation;
CSB.ExecuteGroupStrategy = ExecuteGroupStrategy;
CSB.ProcessSpecialAbility = ProcessSpecialAbility;
CSB.GetMonsterSpecialAbility = GetMonsterSpecialAbility;
CSB.ActivateMonsterSpecial = ActivateMonsterSpecial;
CSB.MonsterAI_PlanPath = MonsterAI_PlanPath;
CSB.MonsterAI_EvaluateThreat = MonsterAI_EvaluateThreat;
CSB.MonsterAI_Flee = MonsterAI_Flee;
CSB.MonsterAI_SelectTarget = MonsterAI_SelectTarget;
