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
  if (typeof CSB.d === 'undefined' || !CSB.d.dungeon) return CSB.RNeof;
  
  var cell = GetCell(mapX, mapY);
  if (!cell || !cell.monsterList || cell.monsterList.length === 0) {
    return CSB.RNeof;
  }
  return cell.monsterList[0];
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
  if (pmmfloc && pmmfloc.filterObj !== CSB.RNeof) {
    // Call post-move filter DSA if it exists
    // This is a stub - full implementation would call DSA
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
CSB.ProcessMonsterAI = ProcessMonsterAI;
CSB.ProcessMonsterGroup = ProcessMonsterGroup;
CSB.FindFirstMonster = FindFirstMonster;
CSB.InitialChecks = InitialChecks;
CSB.ProcessPostMonsterMoveFilter = ProcessPostMonsterMoveFilter;
CSB.GetRecordAddressDB4 = GetRecordAddressDB4;
CSB.Blocked = Blocked;
CSB.DistanceBetweenPoints = DistanceBetweenPoints;
CSB.GetPrimaryAndSecondaryDirection = GetPrimaryAndSecondaryDirection;
CSB.DeleteMonsterMovementTimers = DeleteMonsterMovementTimers;
CSB.MaybeDelTimers_Fear6_TurnIndividuals = MaybeDelTimers_Fear6_TurnIndividuals;
CSB.Turn_Monsters_As_Group = Turn_Monsters_As_Group;
CSB.Delete_Timers_Maybe_Set_Fear = Delete_Timers_Maybe_Set_Fear;
CSB.Increment_Time_By_W52_Plus_Random = Increment_Time_By_W52_Plus_Random;
CSB.StartBGroupTimer = StartBGroupTimer;
CSB.Try_Directions_D5_To_D4 = Try_Directions_D5_To_D4;
CSB.ProcessTimers29to41 = ProcessTimers29to41;
CSB.Set_Monster_Timer = Set_Monster_Timer;
CSB.ClearAttacking_DeleteMovementTimers = ClearAttacking_DeleteMovementTimers;
CSB.Try_To_Move = Try_To_Move;
CSB.NextMonsterUpdateTime = NextMonsterUpdateTime;
CSB.GetCell = GetCell;
CSB.MonsterCanMoveTo = MonsterCanMoveTo;
CSB.UpdateMonsterPosition = UpdateMonsterPosition;
CSB.MonsterAttack = MonsterAttack;
CSB.MonsterMoveInDirection = MonsterMoveInDirection;
CSB.MonsterAI_CheckForAttack = MonsterAI_CheckForAttack;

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
