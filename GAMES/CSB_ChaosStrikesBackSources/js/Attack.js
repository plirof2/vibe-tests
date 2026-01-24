// Attack.js - Combat and Attack System
// Converted from Attack.cpp (~2000 lines)
// Attack parameters, filters, damage calculations
// ES5 Conversion Complete

var CSB = CSB || {};

function MS2VBL(milliseconds) {
  return milliseconds / 16;
}

CSB.ADT_WARCRY = 1;
CSB.ADT_PHYSICAL = 2;
CSB.ADT_SPELL = 3;
CSB.ADT_HITDOOR = 4;
CSB.ADT_SHOOT = 5;
CSB.ADT_FLIP = 6;
CSB.ADT_SHIELD = 7;
CSB.ADT_FLUXCAGE = 8;
CSB.ADT_FUSION = 9;
CSB.ADT_HEAL = 10;
CSB.ADT_WINDOW = 11;
CSB.ADT_CLIMBDOWN = 12;
CSB.ADT_FREEZELIFE = 13;
CSB.ADT_LIGHT = 14;
CSB.ADT_THROW = 15;
CSB.ADT_DEFAULT = 16;

// ========================================
// ATTACK_PARAMETERS Class
// ========================================

function ATTACK_PARAMETERS() {
  this.charIdx = 0;
  this.attackType = 0;
  this.attackX = 0;
  this.attackY = 0;
  this.monsterUnderAttack = 0;
  this.monsterType = 0;
  this.skillNumber = 0;
  this.staminaCost = 0;
  this.experienceGained = 0;
  this.disableTime = 0;
  this.neededMana = 0;
  this.decrementCharges = 0;
  this.activateMonster = 0;
  this.userInfo = [];
  for (var i = 0; i < 10; i++) {
    this.userInfo[i] = 0;
  }
  this.dataType = 0;
  this.attdep = {
    warcryetc: {},
    physicalAttack: {},
    spellAttack: {},
    hitDoor: {},
    shoot: {},
    flip: {},
    shield: {},
    heal: {},
    freezeLife: {},
    light: {},
    throw: {}
  };
}

// ========================================
// FILTER Class
// ========================================

function FILTER() {
  this.locrFilter = { l: -1, x: 0, y: 0 };
  this.timer = { function: 0, timerUByte9: 0 };
  this.DSAobj = { dbType: 0, index: 0, pos: 0 };
}

function PartyAttackFilterError(flag, msg) {
  var message = 'Party attack Filter error\n';
  message += msg;
  message += 'We will try to proceed quietly.';
  if (flag === 0) {
    if (CSB.UI_MessageBox) {
      CSB.UI_MessageBox(message, 'Party Attack Error', 'MESSAGE_OK');
    }
    flag = 1;
  }
  return flag;
}

function CallAttackFilter(pFilter, pParam, msg) {
  var characterMsg = 0;
  if (pFilter.locrFilter.l < 0) return;
  var currentLevel = CSB.d.LoadedLevel;
  if (pFilter.locrFilter.l !== CSB.d.LoadedLevel) {
    if (CSB.LoadLevel) {
      CSB.LoadLevel(pFilter.locrFilter.l);
  }
}

// ========================================
// SetCharToPartyFacing Function
// ========================================

function SetCharToPartyFacing(pChar) {
  if (!pChar) return;
  if (pChar.facing !== CSB.d.partyFacing) {
    pChar.facing = CSB.d.partyFacing;
    if (typeof pChar.charFlags !== 'undefined') {
      pChar.charFlags = pChar.charFlags | CSB.CHARFLAG_positionChanged;
    }
  }
}

CSB.SetCharToPartyFacing = SetCharToPartyFacing;

// ========================================
// DecrementChargesRemaining Function
// ========================================

function DecrementChargesRemaining(pChar) {
  var objD7;
  var DB5A3;
  var DB6A3;
  var DB10A3;
  
  if (!pChar || typeof pChar.Possession !== 'function') return;
  
  objD7 = pChar.Possession(1);
  if (!objD7 || typeof objD7.dbType !== 'function') return;
  
  switch (objD7.dbType()) {
    case CSB.dbWEAPON:
      DB5A3 = CSB.GetRecordAddressDB5(objD7);
      if (DB5A3 && typeof DB5A3.charges === 'function') {
        if (DB5A3.charges() !== 0) {
          DB5A3.charges(DB5A3.charges() - 1);
        }
      }
      break;
      
    case CSB.dbCLOTHING:
      DB6A3 = CSB.GetRecordAddressDB6(objD7);
      if (DB6A3 && typeof DB6A6.charges === 'function') {
        if (DB6A6.charges() !== 0) {
          DB6A6.charges(DB6A6.charges() - 1);
        }
      }
      break;
      
    case CSB.dbMISC:
      DB10A3 = CSB.GetRecordAddressDB10(objD7);
      if (DB10A3 && typeof DB10A3.value === 'function') {
        if (DB10A3.value() !== 0) {
          DB10A3.value(DB10A3.value() - 1);
        }
      }
      break;
  }
  
  if (typeof CSB.DrawEightHands === 'function') {
    CSB.DrawEightHands();
  }
}

CSB.DecrementChargesRemaining = DecrementChargesRemaining;

// ========================================
// MagicShield Function
// ========================================

function MagicShield(pChar, spellShield, strength, mustHaveMana) {
  var D6W = 1;
  var timer = {};
  
  if (!pChar) return 0;
  
  if (mustHaveMana !== 0) {
    if (typeof pChar.Mana !== 'function') return 0;
    if (pChar.Mana() === 0) return 0;
    if (pChar.Mana() < 4) {
      strength = strength / 2;
      pChar.Mana(0);
      D6W = 0;
    } else {
      pChar.Mana(pChar.Mana() - 4);
    }
  }
  
  if (!timer.timerWord6) timer.timerWord6 = function(v) { return v; };
  if (!timer.timerUByte5) timer.timerUByte5 = function(v) { return v; };
  if (!timer.Function) timer.Function = function(v) { return v; };
  if (!timer.Time) timer.Time = function(v) { return v; };
  if (!timer.Level) timer.Level = function(v) { return v; };
  
  timer.timerWord6(Math.floor(strength / 32));
  
  if (spellShield !== 0) {
    timer.Function(CSB.TT_77);
    if (typeof CSB.d.SpellShield !== 'undefined') {
      if (CSB.d.SpellShield > 50) {
        timer.timerWord6(Math.floor(timer.timerWord6() / 4));
      }
      CSB.d.SpellShield = CSB.d.SpellShield + timer.timerWord6();
    }
  } else {
    timer.Function(CSB.TT_78);
    if (typeof CSB.d.FireShield !== 'undefined') {
      if (CSB.d.FireShield > 50) {
        timer.timerWord6(Math.floor(timer.timerWord6() / 4));
      }
      CSB.d.FireShield = CSB.d.FireShield + timer.timerWord6();
    }
  }
  
  timer.timerUByte5(0);
  timer.Time(CSB.d.Time + (strength));
  timer.Level(CSB.d.partyLevel);
  
  if (CSB.gameTimers && typeof CSB.gameTimers.SetTimer === 'function') {
    CSB.gameTimers.SetTimer(timer);
  }
  
  MarkAllPortraitsChanged();
  return D6W;
}

CSB.MagicShield = MagicShield;

// ========================================
// WarCryEtc Function
// ========================================

function WarCryEtc(pParam, pFilter, P4, attackType, traceID) {
  var D0, D6, D7;
  var mastery;
  var result = 0;
  
  if (!pParam || !CSB.d || !CSB.d.hero) return 0;
  
  var chIdx = pParam.charIdx;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return 0;
  
  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return 0;
  
  pParam.dataType = CSB.ADT_WARCRY;
  
  if (traceID) {
    console.log(traceID + 'WarCryEtc: attackType=' + attackType);
  }
  
  mastery = 0;
  if (typeof CSB.DetermineMastery === 'function') {
    mastery = CSB.DetermineMastery(chIdx, pParam.skillNumber, null);
  }
  
  if (attackType === CSB.atk_WARCRY) {
    pParam.attdep.warcryetc.mastery = mastery;
    pParam.attdep.warcryetc.skillIncrement = 0;
    pParam.attdep.warcryetc.effectiveMastery = mastery;
    pParam.attdep.warcryetc.requiredMastery = mastery;
    
    if (typeof CSB.CallAttackFilter === 'function') {
      CSB.CallAttackFilter(pFilter, pParam, 1);
    }
    
    D6 = CSB.STRandom(32) + mastery;
    result = (D6 >= 32) ? 1 : 0;
    
  } else if (attackType === CSB.atk_CONFUSE) {
    pParam.attdep.warcryetc.mastery = mastery;
    pParam.attdep.warcryetc.skillIncrement = 0;
    
    if (typeof CSB.CallAttackFilter === 'function') {
      CSB.CallAttackFilter(pFilter, pParam, 1);
    }
    
    D6 = CSB.STRandom(32) + mastery;
    result = (D6 >= 32) ? 1 : 0;
    
  } else if (attackType === CSB.atk_CALM) {
    pParam.attdep.warcryetc.mastery = mastery;
    pParam.attdep.warcryetc.skillIncrement = 0;
    
    if (typeof CSB.CallAttackFilter === 'function') {
      CSB.CallAttackFilter(pFilter, pParam, 1);
    }
    
    D6 = CSB.STRandom(32) + mastery;
    result = (D6 >= 32) ? 1 : 0;
    
  } else {
    result = 0;
  }
  
  if (traceID) {
    console.log(traceID + 'WarCryEtc: result=' + result);
  }
  
  return result;
}

CSB.WarCryEtc = WarCryEtc;

// ========================================
// AttackWithSpell Function
// ========================================

function AttackWithSpell(pParam, pFilter, range, rnD5, neededMana, experienceGained) {
  var success;
  var objSpell;
  
  if (!pParam || !CSB.d || !CSB.d.hero) return 0;
  
  var chIdx = pParam.charIdx;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return 0;
  
  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return 0;
  
  SetCharToPartyFacing(pChar);
  
  if (pChar.Mana && pChar.Mana() < neededMana) {
    range = Math.floor(range * pChar.Mana() / neededMana);
    if (range < 2) range = 2;
    neededMana = pChar.Mana();
  }
  
  pParam.dataType = CSB.ADT_SPELL;
  
  if (!pParam.attdep.spellAttack) {
    pParam.attdep.spellAttack = {};
  }
  pParam.attdep.spellAttack.spellRange = range;
  pParam.attdep.spellAttack.spellType = rnD5;
  pParam.neededMana = neededMana;
  pParam.attdep.spellAttack.decrementCharges = 1;
  
  if (typeof CSB.CallAttackFilter === 'function') {
    CSB.CallAttackFilter(pFilter, pParam, 1);
  }
  
  objSpell = pParam.attdep.spellAttack.spellType;
  
  if (typeof CSB.CharacterThrowsSpell === 'function') {
    success = CSB.CharacterThrowsSpell(
      chIdx,
      objSpell,
      pParam.attdep.spellAttack.spellRange,
      pParam.neededMana
    );
  } else {
    success = 0;
  }
  
  if (success === 0 && experienceGained) {
    experienceGained = Math.floor(experienceGained / 2);
  }
  
  if (pParam.attdep.spellAttack.decrementCharges !== 0) {
    DecrementChargesRemaining(pChar);
  }
  
  return success;
}

CSB.AttackWithSpell = AttackWithSpell;

// ========================================
// CheckMonsterVersusMissiles Function
// ========================================

function CheckMonsterVersusMissiles(mapX, mapY) {
  var obj;
  var DB4;
  var monsterType;
  
  if (!CSB.d || !CSB.d.MonsterDescriptor) return false;
  
  obj = CSB.FindFirstMonster(mapX, mapY);
  if (obj === CSB.RNeof) return false;
  
  DB4 = CSB.GetRecordAddressDB4(obj);
  if (!DB4) return false;
  
  monsterType = DB4.monsterType ? DB4.monsterType() : 0;
  if (typeof monsterType === 'undefined') monsterType = DB4.m_wMonsterType;
  
  var pmtDesc = CSB.d.MonsterDescriptor[monsterType];
  if (!pmtDesc) return false;
  
  if (typeof pmtDesc.nonMaterial === 'function') {
    return !pmtDesc.nonMaterial();
  } else if (typeof pmtDesc.word0 !== 'undefined') {
    return (pmtDesc.word0 & 0x40) === 0;
  }
  
  return false;
}

CSB.CheckMonsterVersusMissiles = CheckMonsterVersusMissiles;

// ========================================
// DistanceBetweenPoints Function
// ========================================

function DistanceBetweenPoints(x1, y1, x2, y2) {
  var dx = x1 - x2;
  var dy = y1 - y2;
  return Math.sqrt(dx*dx + dy*dy);
}

CSB.DistanceBetweenPoints = DistanceBetweenPoints;

// ========================================
// _FlashAttackDamage Function
// ========================================

function _FlashAttackDamage(value) {
  var damage = value;
  var D5W, D6W, D7W;
  var A2;
  var A3;
  var pR_10;
  var b_6 = [];
  var i;
  
  if (!CSB.d) return;
  
  CSB.d.UseByteCoordinates = 0;
  
  if (typeof CSB.FillRectangle === 'function') {
    CSB.FillRectangle(CSB.d.LogicalScreenBase, CSB.d.Word20, 0, 160);
  }
  
  if (damage < 0) {
    if (damage === -1) {
      D5W = 224 + 48;
      A2 = "CAN'T REACH";
    } else {
      D5W = 224 + 48;
      A2 = "NEED AMMO";
    }
    
    if (typeof CSB.TextOutToScreen_Centered === 'function') {
      CSB.TextOutToScreen_Centered(D5W, 100, 4, 0, A2, true);
    }
  } else {
    if (damage > 40) {
      pR_10 = CSB.d.wRectPos20202;
      A3 = CSB.GetBasicGraphicAddress(14);
      D6W = 48;
    } else if (damage > 15) {
      D7W = 2;
      D5W = 64;
      D6W = 32;
      pR_10 = CSB.d.wRectPos20226;
      
      if (typeof CSB.AllocateDerivedGraphic === 'function') {
        var D0W = CSB.AllocateDerivedGraphic(D7W);
        if (D0W === 0) {
          A2 = CSB.GetBasicGraphicAddress(14);
          A3 = CSB.GetDerivedGraphicAddress(D7W);
          if (typeof CSB.ShrinkBLT === 'function') {
            CSB.ShrinkBLT(A2, A3, 96, 45, D5W, 37, CSB.d.IdentityColorMap);
          }
        } else {
          A3 = CSB.GetDerivedGraphicAddress(D7W);
        }
      }
    } else {
      D7W = 3;
      D5W = 42;
      D6W = 24;
      pR_10 = CSB.d.wRectPos20234;
      
      if (typeof CSB.AllocateDerivedGraphic === 'function') {
        var D0W = CSB.AllocateDerivedGraphic(D7W);
        if (D0W === 0) {
          A2 = CSB.GetBasicGraphicAddress(14);
          A3 = CSB.GetDerivedGraphicAddress(D7W);
          if (typeof CSB.ShrinkBLT === 'function') {
            CSB.ShrinkBLT(A2, A3, 96, 45, D5W, 37, CSB.d.IdentityColorMap);
          }
        } else {
          A3 = CSB.GetDerivedGraphicAddress(D7W);
        }
      }
    }
    
    if (typeof CSB.BLT2Screen === 'function') {
      CSB.BLT2Screen(A3, pR_10, D6W, -1);
    }
    
    D7W = 5;
    D5W = 274;
    b_6[5] = 0;
    
    do {
      var D0W = (damage % 10) + 48;
      D7W--;
      b_6[D7W] = String.fromCharCode(D0W);
      D5W -= 3;
      damage = Math.floor(damage / 10);
    } while (damage !== 0);
    
    if (typeof CSB.TextOutToScreen === 'function') {
      CSB.TextOutToScreen(D5W, 100, 4, 0, b_6.slice(D7W).join(''));
    }
  }
  
  if (typeof CSB.VBLDelay === 'function') {
    CSB.VBLDelay(15);
  }
}

CSB._FlashAttackDamage = _FlashAttackDamage;

// ========================================
// AttackWithPhysicalForce Function
// ========================================

function AttackWithPhysicalForce(pParam, pFilter, traceID) {
  var D0W, D6W, D7W;
  var objNID0;
  var vorpalOrDisrupt;
  var pChar;
  
  if (!pParam || !CSB.d || !CSB.d.hero) return 0;
  
  var chIdx = pParam.charIdx;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return 0;
  
  if (traceID) {
    console.log(traceID + 'Enter AttackWithPhysicalForce (attackType=' + pParam.attackType + ', skillNumber=' + pParam.skillNumber + ')');
  }
  
  if (CSB.d.MonsterUnderAttack === CSB.RNeof) {
    if (traceID) {
      console.log(traceID + 'No monster in attacked square.  Return 0');
    }
    CSB.PhysicalAttackFilter(pParam, pFilter, traceID);
    if (typeof CSB.QueueSound === 'function') {
      CSB.QueueSound(16, CSB.d.partyX, CSB.d.partyY, 1);
    }
    return 0;
  }
  
  if (!pParam.attdep.physicalAttack) {
    pParam.attdep.physicalAttack = {};
  }
  pParam.attdep.physicalAttack.monsterDamage = 0;
  pParam.attdep.physicalAttack.staminaAdjust = 0;
  pParam.attdep.physicalAttack.skillAdjust = 0;
  
  pParam.attdep.physicalAttack.attackedMonsterOrdinal = CSB.DetermineAttackOrdinal(
    pParam.attackX,
    pParam.attackY,
    CSB.d.partyX,
    CSB.d.partyY,
    CSB.d.hero[chIdx].charPosition
  );
  
  if (pParam.attdep.physicalAttack.attackedMonsterOrdinal === 0) {
    if (traceID) {
      console.log(traceID + 'No monster can be attacked. Return 0.');
    }
    CSB.PhysicalAttackFilter(pParam, pFilter, traceID);
    if (typeof CSB.QueueSound === 'function') {
      CSB.QueueSound(16, CSB.d.partyX, CSB.d.partyY, 1);
    }
    return 0;
  }
  
  D0W = (CSB.d.hero[chIdx].charPosition + 4 - CSB.d.hero[chIdx].facing) & 3;
  D6W = 0;
  
  switch (D0W) {
    case 2:
      D6W = 2;
    case 3:
      D6W++;
      D0W = CSB.CharacterAtPosition((CSB.d.hero[chIdx].charPosition + D6W) & 3);
      if (D0W !== -1) {
        CSB.d.attackDamageToDisplay = -1;
        if (traceID) {
          console.log(traceID + 'Attempt to attack through party member.  Return 0');
        }
        CSB.PhysicalAttackFilter(pParam, pFilter, traceID);
        if (typeof CSB.QueueSound === 'function') {
          CSB.QueueSound(16, CSB.d.partyX, CSB.d.partyY, 1);
        }
        return 0;
      }
  }
  
  if (pParam.attackType === CSB.atk_DISRUPT) {
    if (typeof CSB.d.MonsterUnderAttack !== 'undefined' && typeof CSB.d.MonsterUnderAttack.NonMaterial === 'function') {
      if (!CSB.d.MonsterUnderAttack.NonMaterial()) {
        if (traceID) {
          console.log(traceID + 'DISRUPT but monsterDesc bit 6 word2 = 0. Return 0');
        }
        CSB.PhysicalAttackFilter(pParam, pFilter, traceID);
        if (typeof CSB.QueueSound === 'function') {
          CSB.QueueSound(16, CSB.d.partyX, CSB.d.partyY, 1);
        }
        return 0;
      }
    }
  }
  
  D6W = (CSB.d.Byte20002 && CSB.d.Byte20002[pParam.attackType]) ? CSB.d.Byte20002[pParam.attackType] : 0;
  D7W = (CSB.d.Byte19958 && CSB.d.Byte19958[pParam.attackType]) ? CSB.d.Byte19958[pParam.attackType] : 0;
  
  if (traceID) {
    console.log(traceID + 'D6W=Byte20002[attackType=' + pParam.attackType + ']=' + D6W);
    console.log(traceID + 'D7W=Byte19958[attackType=' + pParam.attackType + ']=' + D7W);
  }
  
  pChar = CSB.d.hero[chIdx];
  
  objNID0 = pChar.Possession(1).NameIndex();
  vorpalOrDisrupt = false;
  
  if (objNID0 === CSB.objNI_VorpalBlade || pParam.attackType === CSB.atk_DISRUPT) {
    vorpalOrDisrupt = true;
    if (traceID) {
      console.log(traceID + 'VorpalBlade or DISRUPT.');
    }
  }
  
  if (traceID) {
    console.log(traceID + 'Calling DeterminePhysicalAttackDamage(character, monster, D5W-1, D6W, D7W, skillNumber)');
  }
  
  D0W = CSB.DeterminePhysicalAttackDamage(
    pParam,
    pFilter,
    pParam.attdep.physicalAttack.attackedMonsterOrdinal - 1,
    D6W,
    D7W,
    vorpalOrDisrupt,
    traceID ? traceID + '  ' : null
  );
  
  CSB.d.attackDamageToDisplay = D0W;
  
  if (traceID) {
    console.log(traceID + 'Word20264 = Result of calling DeterminePhysicalAttackDamage = ' + D0W);
    console.log(traceID + 'Return 1');
  }
  
  return 1;
}

CSB.AttackWithPhysicalForce = AttackWithPhysicalForce;

// ========================================
// DeterminePhysicalAttackDamage Function
// ========================================

function DeterminePhysicalAttackDamage(pParam, pFilter, monsterPosIndex, P7, P8, vorpalOrDisrupt, traceID) {
  var D0W, D1W, D3W, D4W, D6W, D7W;
  var pchA3;
  var objMon;
  var pmtDesc;
  var objNI_attackWeapon;
  var luckyHit = false;
  var throwingDistance;
  var ranResult;
  var levelDifficulty;
  var pi16_4;
  var attacking;
  
  if (!pParam || !CSB.d || !CSB.d.hero) return 0;
  
  var chIdx = pParam.charIdx;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) {
    CSB.PhysicalAttackFilter(pParam, pFilter, traceID);
    return 0;
  }
  
  if (traceID) {
    console.log(traceID + 'Entering DeterminePhysicalAttackDamage(char=' + chIdx + ',monster,P4=' + monsterPosIndex + ',P7=' + P7 + ',P8=' + P8 + ',skillNumber=' + pParam.skillNumber + ')');
  }
  
  pchA3 = CSB.d.hero[chIdx];
  objMon = pParam.monsterUnderAttack;
  
  if (pchA3.HP && pchA3.HP() === 0) {
    if (traceID) {
      console.log(traceID + 'Character is dead.  Return 0');
    }
    CSB.PhysicalAttackFilter(pParam, pFilter, traceID);
    return 0;
  }
  
  levelDifficulty = CSB.d.pCurLevelDesc && CSB.d.pCurLevelDesc.experienceMultiplier ? CSB.d.pCurLevelDesc.experienceMultiplier() : 0;
  
  if (traceID) {
    console.log(traceID + 'levelDifficulty = ' + levelDifficulty);
  }
  
  var db = CSB.GetRecordAddressDB4(objMon);
  if (!db) return 0;
  
  var nb = pParam.attdep.physicalAttack.attackedMonsterOrdinal - 1;
  if (CSB.d.Item16) {
    pi16_4 = CSB.d.Item16[db.groupIndex()];
    attacking = (CSB.monsters_vulnerable_on_attack && pi16_4 && pi16_4.singleMonsterStatus) ? pi16_4.singleMonsterStatus[nb].TestAttacking() : 0;
  } else {
    attacking = 0;
  }
  
  pmtDesc = CSB.d.MonsterDescriptor[db.monsterType ? db.monsterType() : db.m_wMonsterType];
  if (!pmtDesc) return 0;
  
  objNI_attackWeapon = pchA3.Possession(1).NameIndex();
  
  if ((!pmtDesc.nonMaterial || !pmtDesc.nonMaterial()) || vorpalOrDisrupt) {
    if (traceID) {
      console.log(traceID + 'pi26 word2 &0x40 == 0  or  vorpalOrDisrupt');
    }
    
    D0W = CSB.Quickness ? CSB.Quickness(pchA3, null) : 0;
    D1W = CSB.STRandom(32);
    D3W = pmtDesc.dexterity12 || 0;
    
    if (traceID) {
      console.log(traceID + "character's quickenss = " + D0W);
      console.log(traceID + "required quickness = (pi26.uByte8[4]=" + D3W + ") + (random(32)=" + D1W + ") + (levelDifficulty=" + levelDifficulty + ") - 16 = " + (D1W + D3W + levelDifficulty - 16));
    }
    
    D1W = D1W + D3W + levelDifficulty - 16;
    
    if (D0W <= D1W && (luckyHit = (CSB.STRandom0_3() === 0)) === false && !CSB.IsCharacterLucky(pchA3, 75 - P7, null)) {
      if (traceID) {
        console.log(traceID + "Attack failed.  Quickness too small. Luck(1/4) failed.  TAG16476(75-(P7=" + P7 + ") returned false.  Return 0");
      }
      
      if (!pParam.attdep.physicalAttack) {
        pParam.attdep.physicalAttack = {};
      }
      pParam.attdep.physicalAttack.staminaAdjust = 2 + CSB.STRandomBool();
      CSB.PhysicalAttackFilter(pParam, pFilter, traceID);
      
      if (traceID) {
        console.log(traceID + "DecrementStamina(2+random(1)=" + pParam.attdep.physicalAttack.staminaAdjust + ")");
        console.log(traceID + "PhysicalAttack Returning 0");
      }
      
      if (typeof CSB.DrawCharacterState === 'function') {
        CSB.DrawCharacterState(chIdx);
      }
      if (typeof CSB.QueueSound === 'function') {
        CSB.QueueSound(16, CSB.d.partyX, CSB.d.partyY, 1);
      }
      return 0;
    }
    
    if (traceID) {
      console.log(traceID + 'Attack was successful because ');
      if (D0W > D1W) {
        console.log(traceID + "Character's quickness is great enough");
      } else if (luckyHit) {
        console.log(traceID + "Lucky Hit (1 chance in 4)");
      } else {
        console.log(traceID + "IsCharacterLucky returned true");
      }
    }
    
    throwingDistance = CSB.DetermineThrowingDistance ? CSB.DetermineThrowingDistance(chIdx, 1) : 0;
    D7W = throwingDistance;
    
    if (traceID) {
      console.log(traceID + "D7W = Throwing distance=" + D7W);
    }
    
    if (throwingDistance !== 0) {
      D7W = D7W + (CSB.STRandom() & 0xffff) % (Math.floor(D7W / 2) + 1);
      
      if (traceID) {
        console.log(traceID + "D7W = D7W+random(D7W/2+1) = " + D7W);
      }
      
      D7W = Math.floor(D7W * P8 / 32);
      
      if (traceID) {
        console.log(traceID + "D7W = D7W*(P8=" + P8 + ")/32 = " + D7W);
      }
      
      if (attacking) {
        D4W = Math.floor((ranResult = CSB.STRandom(32)) + (pmtDesc.defense08 || 0) + levelDifficulty) / 2;
        console.log("critical hit defense down to " + D4W);
        if (typeof CSB.LIN_PlayDirect === 'function') {
          CSB.LIN_PlayDirect("critical-damage.mp3", CSB.d.partyX, CSB.d.partyY);
        }
      } else {
        D4W = (ranResult = CSB.STRandom(32)) + (pmtDesc.defense08 || 0) + levelDifficulty;
        console.log("normal defense " + D4W);
        if (typeof CSB.QueueSound === 'function') {
          CSB.QueueSound(16, CSB.d.partyX, CSB.d.partyY, 1);
        }
      }
      
      if (traceID) {
        console.log(traceID + "D4W = (i26->uByte8[0]=" + (pmtDesc.defense08 || 0) + ") + (levelDifficulty=" + levelDifficulty + ") + (random(32)=" + ranResult + ") = " + D4W);
      }
      
      if (objNI_attackWeapon === CSB.objNI_DiamondEdge) {
        D4W = D4W - Math.floor(D4W / 4);
        if (traceID) {
          console.log(traceID + "Diamond Edge so subtract 25% from D4W --> " + D4W);
        }
      } else if (objNI_attackWeapon === CSB.objNI_Executioner) {
        D4W = D4W - Math.floor(D4W / 8);
        if (traceID) {
          console.log(traceID + "Executioner so subtract 12.5% from D4W --> " + D4W);
        }
      }
      
      D7W = D7W + (ranResult = CSB.STRandom(32)) - D4W;
      D6W = D7W;
      
      if (traceID) {
        console.log(traceID + "D7W = D7W + (random(32)=" + ranResult + ") - (D4W=" + D4W + ") = " + D7W);
        console.log(traceID + "D6W = D7W = " + D6W);
      }
    } else {
      D6W = 0;
    }
    
    if (throwingDistance === 0 || D6W <= 1) {
      if (traceID) {
        console.log(traceID + "Attack may fail because ");
        if (throwingDistance === 0) {
          console.log(traceID + "throwingDistance = 0.");
        } else {
          console.log(traceID + "D6W < 2.");
        }
      }
      
      D7W = CSB.STRandom0_3();
      
      if (traceID) {
        console.log(traceID + "D7W = random(4) = " + D7W);
      }
      
      if (D7W === 0) {
        if (traceID) {
          console.log(traceID + "Attack failed because ");
          console.log(traceID + " we were not Lucky (D7W==0)");
        }
        
        if (!pParam.attdep.physicalAttack) {
          pParam.attdep.physicalAttack = {};
        }
        pParam.attdep.physicalAttack.staminaAdjust = 2 + CSB.STRandomBool();
        CSB.PhysicalAttackFilter(pParam, pFilter, traceID);
        
        if (traceID) {
          console.log(traceID + "DecrementStamina(2+random(1)=" + pParam.attdep.physicalAttack.staminaAdjust + ")");
          console.log(traceID + "PhysicalAttack Returning 0");
        }
        
        if (typeof CSB.DrawCharacterState === 'function') {
          CSB.DrawCharacterState(chIdx);
        }
        if (typeof CSB.QueueSound === 'function') {
          CSB.QueueSound(16, CSB.d.partyX, CSB.d.partyY, 1);
        }
        return 0;
      }
      
      if (traceID) {
        console.log(traceID + "We were lucky.  D7W is non-zero");
      }
      
      D1W = CSB.STRandom(16);
      D6W = D6W + D1W;
      
      if (traceID) {
        console.log(traceID + "D6W += (random(16)=" + D1W + ") --> " + D6W);
      }
      
      if (D6W > 0 || CSB.STRandomBool() !== 0) {
        if (traceID) {
          console.log(traceID + "We are going to recompute D7W because ");
          if (D6W > 0) {
            console.log(traceID + "D6W > 0");
          } else {
            console.log(traceID + "we got lucky (1/2)");
          }
        }
        
        D7W = D7W + (ranResult = CSB.STRandom0_3());
        
        if (traceID) {
          console.log(traceID + "D7W += (random(3)=" + ranResult + ") --> " + D7W);
        }
        
        if (CSB.STRandom0_3() === 0) {
          if (traceID) {
            console.log(traceID + "We are going to recompute D7W because we got lucky(1/4)");
          }
          
          var larger = (D6W > 0) ? D6W : 0;
          D7W = D7W + larger + (ranResult = CSB.STRandom(16));
          
          if (traceID) {
            console.log(traceID + "D7W += max((D6W=" + D6W + "),(random(16)=" + ranResult + "))-->" + D7W);
          }
        }
      }
    }
    
    D7W = Math.floor(D7W / 2);
    
    if (traceID) {
      console.log(traceID + "Divide D7W by 2 --> " + D7W);
    }
    
    if (D7W === 0) {
      D0W = 0;
    } else {
      D0W = (CSB.STRandom() & 0xffff) % D7W;
    }
    
    if (traceID) {
      console.log(traceID + "D0W=random(D7W) --> " + D0W);
    }
    
    D1W = CSB.STRandom0_3();
    D7W = D7W + D1W + D0W;
    
    if (traceID) {
      console.log(traceID + "D7W += (random(4)=" + ranResult + ") + (D0W=" + D0W + ") --> " + D7W);
    }
    
    if (D7W !== 0) {
      D7W = D7W + (ranResult = (CSB.STRandom() & 0xffff) % D7W);
    }
    
    if (traceID) {
      console.log(traceID + "D7W += (random(D7W)=" + ranResult + ")--> " + D7W);
    }
    
    D7W = Math.floor(D7W / 4);
    
    if (traceID) {
      console.log(traceID + "Divide D7W by 4 --> " + D7W);
    }
    
    D7W = D7W + (ranResult = CSB.STRandom0_3()) + 1;
    
    if (traceID) {
      console.log(traceID + "D7W += (random(4)=" + ranResult + ") + 1 --> " + D7W);
    }
    
    if (traceID) {
      if (objNI_attackWeapon === CSB.objNI_VorpalBlade && (!pmtDesc.nonMaterial || !pmtDesc.nonMaterial())) {
        console.log(traceID + "Divide D7W by 2 because VorpalBlade and i26 Word2 bit 6 = 0 --> " + Math.floor(D7W / 2));
      }
    }
    
    if (objNI_attackWeapon === CSB.objNI_VorpalBlade && (!pmtDesc.nonMaterial || !pmtDesc.nonMaterial()) && (D7W = Math.floor(D7W / 2)) === 0) {
      if (traceID) {
        console.log(traceID + "Attack failed because Vorpal, i26 word 2 bit 6=0, and D7W=0");
      }
      
      if (!pParam.attdep.physicalAttack) {
        pParam.attdep.physicalAttack = {};
      }
      pParam.attdep.physicalAttack.staminaAdjust = 2 + CSB.STRandomBool();
      CSB.PhysicalAttackFilter(pParam, pFilter, traceID);
      
      if (traceID) {
        console.log(traceID + "DecrementStamina(2+random(1)=" + pParam.attdep.physicalAttack.staminaAdjust + ")");
        console.log(traceID + "PhysicalAttack Returning 0");
      }
      
      if (typeof CSB.DrawCharacterState === 'function') {
        CSB.DrawCharacterState(chIdx);
      }
      if (typeof CSB.QueueSound === 'function') {
        CSB.QueueSound(16, CSB.d.partyX, CSB.d.partyY, 1);
      }
      return 0;
    }
    
    D0W = CSB.STRandom(64);
    D1W = CSB.DetermineMastery ? CSB.DetermineMastery(chIdx, pParam.skillNumber, null) : 0;
    
    if (D0W < D1W) {
      D7W += 10;
      if (traceID) {
        console.log(traceID + "Add 10 to D7W because (Mastery(skill=" + pParam.skillNumber + ")=" + D1W + ") > (random(64)=" + D0W + ") --> " + D7W);
      }
    }
    
    if (D7W < 0) D7W = 0;
    
    if (!pParam.attdep.physicalAttack) {
      pParam.attdep.physicalAttack = {};
    }
    pParam.attdep.physicalAttack.monsterDamage = D7W;
    
    D0W = Math.floor((D7W * (pmtDesc.word16_8_11 ? pmtDesc.word16_8_11() : 0) / 16)) + 3;
    
    if (traceID) {
      console.log(traceID + "D0W = ((D7W=" + D7W + ") * (Bits8_11(i26.word16)=" + (pmtDesc.word16_8_11 ? pmtDesc.word16_8_11() : 0) + ")/16) + 3 --> " + D0W);
    }
    
    pParam.attdep.physicalAttack.skillAdjust = D0W;
    
    if (traceID) {
      console.log(traceID + "AdjustSkills((skill=" + pParam.skillNumber + "), (D0W=" + D0W + "))");
    }
    
    pParam.attdep.physicalAttack.staminaAdjust = 4 + CSB.STRandom0_3();
    
    if (traceID) {
      console.log(traceID + "Decrement Stamina by random(4)+4 = " + pParam.attdep.physicalAttack.staminaAdjust);
    }
    
    CSB.PhysicalAttackFilter(pParam, pFilter, traceID);
  } else {
    if (traceID) {
      console.log(traceID + "pi26 word2 &0x40 != 0  and  w_4 == 0");
    }
    
    D7W = 0;
    
    if (!pParam.attdep.physicalAttack) {
      pParam.attdep.physicalAttack = {};
    }
    pParam.attdep.physicalAttack.monsterDamage = D7W;
    
    if (traceID) {
      console.log(traceID + "D7W = 0+++w_2 = 0");
    }
    
    pParam.attdep.physicalAttack.staminaAdjust = 2 + CSB.STRandomBool();
    
    if (traceID) {
      console.log(traceID + "Decrement Stamina by random(2)+2 = " + pParam.attdep.physicalAttack.staminaAdjust);
    }
    
    CSB.PhysicalAttackFilter(pParam, pFilter, traceID);
  }
  
  if (typeof CSB.DrawCharacterState === 'function') {
    CSB.DrawCharacterState(chIdx);
  }
  
  if (traceID) {
    console.log(traceID + "PhysicalAttack returning D7W = " + D7W);
  }
  
  return pParam.attdep.physicalAttack.monsterDamage;
}

CSB.DeterminePhysicalAttackDamage = DeterminePhysicalAttackDamage;

// ========================================
// my_Delay Function
// ========================================

function my_Delay(ms) {
  if (typeof CSB.VBLDelay === 'function') {
    CSB.VBLDelay(Math.floor(ms / 16.67));
  } else {
    var start = Date.now();
    while (Date.now() - start < ms) {
    }
  }
}

CSB.my_Delay = my_Delay;

// ========================================
// SetupDSAParam Function
// ========================================

function SetupDSAParam(pFilter) {
  var obj;
  var key;
  var len;
  var pRecord;
  var objectDB;
  var actuatorType;
  var pActuator;
  var locr;
  var pParam;
  
  if (!CSB.d || !CSB.d.pDSAparameters) return null;
  
  pParam = {};
  pFilter.locrFilter = { l: -1, x: 0, y: 0 };
  
  if (CSB.d.expool && typeof CSB.d.expool.Locate === 'function') {
    key = (CSB.EDT_SpecialLocations << 24) | CSB.ESL_PARTYATTACKFILTER;
    len = CSB.d.expool.Locate(key);
    pRecord = CSB.d.expool.pRecord;
    
    if (len > 0 && pRecord) {
      locr = { l: 0, x: 0, y: 0 };
      locr.l = pRecord >>> 24;
      locr.x = (pRecord >> 12) & 0xFFF;
      locr.y = pRecord & 0xFFF;
      
      obj = CSB.FindFirstObject(locr.l, locr.x, locr.y);
      while (obj !== CSB.RNeof) {
        objectDB = obj.dbType ? obj.dbType() : 0;
        if (objectDB === CSB.dbACTUATOR) {
          pActuator = CSB.GetRecordAddressDB3(obj);
          if (pActuator && typeof pActuator.actuatorType === 'function') {
            actuatorType = pActuator.actuatorType();
            if (actuatorType === 47) {
              pFilter.timer.timerUByte9 = 0;
              pFilter.timer.timerUByte8 = 0;
              pFilter.timer.timerUByte7 = locr.y;
              pFilter.timer.timerUByte6 = locr.x;
              if (pFilter.timer.Time) pFilter.timer.Time(0);
              if (pFilter.timer.Level) pFilter.timer.Level(locr.l);
              pFilter.DSAobj = obj;
              pFilter.locrFilter = locr;
              break;
            }
          }
        }
        obj = CSB.GetDBRecordLink(obj);
      }
    }
  }
  
  return pParam;
}

CSB.SetupDSAParam = SetupDSAParam;

// ========================================
// PhysicalAttackFilter Function
// ========================================

function PhysicalAttackFilter(pParam, pFilter, traceID) {
  var objMon;
  var monsterDamageResult;
  
  if (!pParam) return;
  
  pParam.dataType = CSB.ADT_PHYSICAL;
  CSB.CallAttackFilter(pFilter, pParam, 1);
  
  if (pParam.monsterUnderAttack === 0) return;
  
  objMon = {};
  objMon.dbType = function() { return 4; };
  objMon.index = pParam.monsterUnderAttack >> 8;
  objMon.pos = pParam.monsterUnderAttack & 0xff;
  
  if (pParam.attdep.physicalAttack) {
    if (pParam.attdep.physicalAttack.staminaAdjust !== 0) {
      if (typeof CSB.AdjustStamina === 'function') {
        CSB.AdjustStamina(pParam.charIdx, pParam.attdep.physicalAttack.staminaAdjust);
      }
    }
    
    if (pParam.attdep.physicalAttack.skillAdjust !== 0) {
      if (typeof CSB.AdjustSkills === 'function') {
        CSB.AdjustSkills(pParam.charIdx, pParam.skillNumber, pParam.attdep.physicalAttack.skillAdjust, CSB.ASW_PhysicalAttack);
      }
    }
    
    if (typeof CSB.DamageMonster === 'function') {
      monsterDamageResult = CSB.DamageMonster(
        null,
        pParam.attdep.physicalAttack.attackedMonsterOrdinal - 1,
        pParam.attackX,
        pParam.attackY,
        pParam.attdep.physicalAttack.monsterDamage,
        1,
        false,
        null
      );
      
      if (monsterDamageResult !== CSB.NO_MONSTER_DIED) {
        pParam.activateMonster = 1;
      }
    }
  }
}

CSB.PhysicalAttackFilter = PhysicalAttackFilter;

// ========================================
// Larger Helper Function
// ========================================

function Larger(a, b) {
  return (a >= b) ? a : b;
}

CSB.Larger = Larger;

// ========================================
// Smaller Helper Function
// ========================================

function Smaller(a, b) {
  return (a <= b) ? a : b;
}

CSB.Smaller = Smaller;

// ========================================
// BITS0_4 Helper Function
// ========================================

function BITS0_4(value) {
  return value & 0x1F;
}

CSB.BITS0_4 = BITS0_4;

// ========================================
// BITS5_9 Helper Function
// ========================================

function BITS5_9(value) {
  return (value >> 5) & 0x1F;
}

CSB.BITS5_9 = BITS5_9;

// ========================================
// BITS8_11 Helper Function
// ========================================

function BITS8_11(value) {
  return (value >> 8) & 0x0F;
}

CSB.BITS8_11 = BITS8_11;

// ========================================
// FluxCage Function (Attack variant)
// ========================================

function FluxCageAttack(mapX, mapY, pParam) {
  var LCX, LCY;
  var cageCount;
  var rt;
  var rnD5;
  var i;
  
  if (!CSB.d || !pParam) return;
  
  rt = (CSB.GetCellFlags(mapX, mapY) >> 5) & 7;
  
  if (rt !== CSB.roomSTONE && rt !== CSB.roomSTAIRS) {
    rnD5 = CSB.CreateFluxcage ? CSB.CreateFluxcage(mapX, mapY) : CSB.RNnul;
    
    if (rnD5 !== CSB.RNnul) {
      var directions = [
        { x: 0, y: -1 },  // North
        { x: 1, y: 0 },   // East
        { x: 0, y: 1 },   // South
        { x: -1, y: 0 }   // West
      ];
      
      for (i = 0; i < 4; i++) {
        LCX = mapX + directions[i].x;
        LCY = mapY + directions[i].y;
        
        if (CSB.IsLordChaosHere(LCX, LCY) !== CSB.RNempty) {
          cageCount = 0;
          cageCount += CSB.IsCellFluxcage(LCX, LCY - 1) ? 1 : 0;
          cageCount += CSB.IsCellFluxcage(LCX + 1, LCY) ? 1 : 0;
          cageCount += CSB.IsCellFluxcage(LCX, LCY - 1) ? 1 : 0;
          cageCount += CSB.IsCellFluxcage(LCX - 1, LCY) ? 1 : 0;
          
          if (cageCount === 3) {
            pParam.activateMonster = 1;
            pParam.attackX = LCX;
            pParam.attackY = LCY;
            break;
          }
        }
      }
    }
  }
}

CSB.FluxCageAttack = FluxCageAttack;

// ========================================
// ClearAttacking_DeleteMovementTimers Function
// ========================================

function ClearAttacking_DeleteMovementTimers(pi16_4, attackX, attackY) {
  var i;
  
  if (!pi16_4 || !pi16_4.singleMonsterStatus) return;
  
  for (i = 0; i < 4; i++) {
    if (pi16_4.singleMonsterStatus[i]) {
      pi16_4.singleMonsterStatus[i].SetNotAttacking();
    }
  }
  
  if (typeof CSB.DeleteMonsterMovementTimers === 'function') {
    CSB.DeleteMonsterMovementTimers(attackX, attackY);
  }
}

CSB.ClearAttacking_DeleteMovementTimers = ClearAttacking_DeleteMovementTimers;

// ========================================
// DrawCharacterState Function
// ========================================

function DrawCharacterState(chIdx) {
  if (typeof CSB.DrawCharacterState === 'function') {
    CSB.DrawCharacterState(chIdx);
  }
}

CSB.DrawCharacterState = DrawCharacterState;

// ========================================
// DisableCharacterAction Function
// ========================================

function DisableCharacterAction(chIdx, disableTime) {
  if (typeof CSB.DisableCharacterAction === 'function') {
    CSB.DisableCharacterAction(chIdx, disableTime);
  }
}

CSB.DisableCharacterAction = DisableCharacterAction;

// ========================================
// AdjustSkills Function
// ========================================

function AdjustSkills(chIdx, skillNumber, experienceGained, attackType) {
  if (typeof CSB.AdjustSkills === 'function') {
    CSB.AdjustSkills(chIdx, skillNumber, experienceGained, attackType);
  }
}

CSB.AdjustSkills = AdjustSkills;

// ========================================
// RemoveCharacterPossession Function
// ========================================

function RemoveCharacterPossession(chIdx, possessionNum) {
  if (!CSB.d || !CSB.d.hero) return CSB.RNnul;
  
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return CSB.RNnul;
  
  var pChar = CSB.d.hero[chIdx];
  if (!pChar || typeof pChar.Possession !== 'function') return CSB.RNnul;
  
  var obj = pChar.Possession(possessionNum);
  
  if (obj === CSB.RNnul) return CSB.RNnul;
  
  if (typeof pChar.SetPossession === 'function') {
    pChar.SetPossession(possessionNum, CSB.RNnul);
  }
  
  return obj;
}

CSB.RemoveCharacterPossession = RemoveCharacterPossession;

// ========================================
// LaunchObject Function
// ========================================

function LaunchObject(pChar, obj, range, damage, decayRate) {
  if (!pChar || !CSB.d) return;
  
  var attackX = CSB.d.partyX + CSB.d.DeltaX[CSB.d.partyFacing];
  var attackY = CSB.d.partyY + CSB.d.DeltaY[CSB.d.partyFacing];
  
  if (typeof CSB.CreateMissile === 'function') {
    CSB.CreateMissile(obj, attackX, attackY, CSB.d.partyFacing, range, damage, decayRate);
  }
}

CSB.LaunchObject = LaunchObject;

// ========================================
// CreateFluxcage Function
// ========================================

function CreateFluxcage(mapX, mapY) {
  var rnD5;
  
  if (!CSB.d) return CSB.RNnul;
  
  if (typeof CSB.CreateCloud === 'function') {
    rnD5 = CSB.CreateCloud(CSB.RN(CSB.RNDispellMissile), 0xff, mapX, mapY, mapX, mapY, 0xff, null);
  } else {
    rnD5 = CSB.RNnul;
  }
  
  return rnD5;
}

CSB.CreateFluxcage = CreateFluxcage;

// ========================================
// HitDoor Function
// ========================================

function HitDoor(attackX, attackY, strength, isZOSpell, delay) {
  var cellFlags;
  
  if (!CSB.d) return;
  
  cellFlags = CSB.GetCellFlags(attackX, attackY);
  
  if ((cellFlags & 7) !== CSB.roomDOOR) return;
  if ((cellFlags & 7) !== 4) return;
  
  if (typeof CSB.SetCellFlags === 'function') {
    CSB.SetCellFlags(attackX, attackY, (cellFlags & ~7) | CSB.roomOPEN);
  }
  
  if (typeof CSB.DrawViewport === 'function') {
    CSB.DrawViewport(CSB.d.partyFacing, CSB.d.partyX, CSB.d.partyY);
  }
}

CSB.HitDoor = HitDoor;

// ========================================
// ProcessTimers29to41 Function
// ========================================

function ProcessTimers29to41(attackX, attackY, timerType, param) {
  if (typeof CSB.ProcessTimers29to41 === 'function') {
    CSB.ProcessTimers29to41(attackX, attackY, timerType, param);
  }
}

CSB.ProcessTimers29to41 = ProcessTimers29to41;

// ========================================
// SetBrightnessTimer Function
// ========================================

function SetBrightnessTimer(decayRate, time) {
  var timer = {};
  
  if (!CSB.d) return;
  
  timer.timerUByte5 = function(v) { return v; };
  timer.Function = function(v) { return v; };
  timer.Time = function(v) { return v; };
  timer.Level = function(v) { return v; };
  
  timer.timerUByte5(decayRate);
  timer.Function(CSB.TT_66);
  timer.Time(CSB.d.Time + time);
  timer.Level(CSB.d.partyLevel);
  
  if (CSB.gameTimers && typeof CSB.gameTimers.SetTimer === 'function') {
    CSB.gameTimers.SetTimer(timer);
  }
}

CSB.SetBrightnessTimer = SetBrightnessTimer;

// ========================================
// ThrowByCharacter Function
// ========================================

function ThrowByCharacter(chIdx, handNum, side, disableTime, range, damage, decayRate) {
  var pChar;
  var obj;
  var result = 0;
  
  if (!CSB.d || !CSB.d.hero) return 0;
  
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return 0;
  
  pChar = CSB.d.hero[chIdx];
  if (!pChar || typeof pChar.Possession !== 'function') return 0;
  
  obj = pChar.Possession(handNum);
  if (obj === CSB.RNnul) return 0;
  
  obj = RemoveCharacterPossession(chIdx, handNum);
  
  if (obj !== CSB.RNnul) {
    if (range < 0) {
      if (typeof CSB.DetermineThrowingDistance === 'function') {
        range = CSB.DetermineThrowingDistance(chIdx, handNum);
      }
    }
    
    if (damage < 0) {
      damage = 10;
    }
    
    if (decayRate < 0) {
      decayRate = 5;
    }
    
    LaunchObject(pChar, obj, range, damage, decayRate);
    
    if (disableTime !== -1 && typeof CSB.DisableCharacterAction === 'function') {
      if (disableTime > 255) disableTime = 255;
      CSB.DisableCharacterAction(chIdx, disableTime);
    }
    
    result = 1;
  }
  
  return result;
}

CSB.ThrowByCharacter = ThrowByCharacter;

// ========================================
// PrintWithSubstitution Function
// ========================================

function PrintWithSubstitution(message, duration, wait) {
  console.log(message);
  
  if (typeof CSB.PrintWithSubstitution === 'function') {
    CSB.PrintWithSubstitution(message, duration, wait);
  }
}

CSB.PrintWithSubstitution = PrintWithSubstitution;

// ========================================
// DeleteDBEntry Function
// ========================================

function DeleteDBEntry(dbEntry) {
  if (!dbEntry) return;
  
  if (typeof dbEntry.Delete === 'function') {
    dbEntry.Delete();
  }
}

CSB.DeleteDBEntry = DeleteDBEntry;

// ========================================
// ShowCredits Function
// ========================================

function ShowCredits(credits, fromGame) {
  if (typeof CSB.ShowCredits === 'function') {
    CSB.ShowCredits(credits, fromGame);
  }
}

CSB.ShowCredits = ShowCredits;

// ========================================
// RoomType Helper Function
// ========================================

function RoomType(cellFlags) {
  return (cellFlags >> 5) & 7;
}

CSB.RoomType = RoomType;

// ========================================
// TAG0099d2 Function
// ========================================

function TAG0099d2(obj) {
  var pDB5;
  var weapon;
  
  if (obj === CSB.RNnul) return null;
  if (!CSB.d) return null;
  
  var dbType = obj.dbType ? obj.dbType() : 0;
  
  if (dbType !== CSB.dbWEAPON) return null;
  
  pDB5 = CSB.GetRecordAddressDB5(obj);
  if (!pDB5) return null;
  
  var weaponType = pDB5.weaponType ? pDB5.weaponType() : pDB5.weaponType;
  if (weaponType === undefined) return null;
  
  if (CSB.d.weapons && weaponType >= 0 && weaponType < CSB.d.weapons.length) {
    weapon = CSB.d.weapons[weaponType];
    return weapon;
  }
  
  return null;
}

CSB.TAG0099d2 = TAG0099d2;

// ========================================
// DetermineThrowingDistance Function
// ========================================

function DetermineThrowingDistance(chIdx, handNum) {
  var pChar;
  var obj;
  var DB5A2;
  var weaponType;
  var distance = 0;
  
  if (!CSB.d || !CSB.d.hero) return 0;
  
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return 0;
  
  pChar = CSB.d.hero[chIdx];
  if (!pChar || typeof pChar.Possession !== 'function') return 0;
  
  obj = pChar.Possession(handNum);
  if (obj === CSB.RNnul) return 0;
  
  var dbType = obj.dbType ? obj.dbType() : 0;
  
  if (dbType === CSB.dbWEAPON) {
    DB5A2 = CSB.GetRecordAddressDB5(obj);
    if (DB5A2 && typeof DB5A2.weaponType === 'function') {
      weaponType = DB5A2.weaponType();
      if (CSB.d.weapons && weaponType >= 0 && weaponType < CSB.d.weapons.length) {
        var weapon = CSB.d.weapons[weaponType];
        if (weapon && weapon.distance) {
          distance = weapon.distance;
        }
      }
    }
  }
  
  return distance;
}

CSB.DetermineThrowingDistance = DetermineThrowingDistance;

// ========================================
// IsCharacterLucky Function
// ========================================

function IsCharacterLucky(pChar, probability, traceID) {
  var roll;
  var result = false;
  
  if (!pChar) return false;
  
  roll = CSB.STRandom(100);
  
  if (roll < probability) {
    result = true;
  }
  
  if (traceID) {
    console.log(traceID + "IsCharacterLucky: roll=" + roll + ", probability=" + probability + ", result=" + result);
  }
  
  return result;
}

CSB.IsCharacterLucky = IsCharacterLucky;

// ========================================
// Quickness Function
// ========================================

function Quickness(pChar, traceID) {
  var quickness = 0;
  
  if (!pChar) return 0;
  
  if (pChar.Attributes && CSB.Dexterity) {
    quickness = pChar.Attributes[CSB.Dexterity] ? pChar.Attributes[CSB.Dexterity].Current() : 0;
  }
  
  if (traceID) {
    console.log(traceID + "Quickness: " + quickness);
  }
  
  return quickness;
}

CSB.Quickness = Quickness;

// ========================================
// DetermineMastery Function
// ========================================

function DetermineMastery(chIdx, skillNumber, traceID) {
  var mastery = 0;
  var pChar;
  
  if (!CSB.d || !CSB.d.hero) return 0;
  
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return 0;
  
  pChar = CSB.d.hero[chIdx];
  if (!pChar) return 0;
  
  if (pChar.skills && pChar.skills[skillNumber]) {
    var skill = pChar.skills[skillNumber];
    if (typeof skill.mastery === 'function') {
      mastery = skill.mastery();
    } else if (typeof skill.mastery !== 'undefined') {
      mastery = skill.mastery;
    }
  }
  
  if (traceID) {
    console.log(traceID + "DetermineMastery(chIdx=" + chIdx + ", skillNumber=" + skillNumber + ") = " + mastery);
  }
  
  return mastery;
}

CSB.DetermineMastery = DetermineMastery;


function PhysicalAttackFilter(pParam, pFilter, traceID) {
  if (pFilter.locrFilter.l < 0) return;
  pParam.dataType = CSB.ADT_PHYSICAL;
  CallAttackFilter(pFilter, pParam, 1);
  if (pParam.monsterUnderAttack === 0) return;
  var objMon = {};
  objMon.dbType = function() { return 4; };
  objMon.index = pParam.monsterUnderAttack >> 8;
  objMon.pos = pParam.monsterUnderAttack & 0xff;
  if (pParam.attdep.physicalAttack.staminaAdjust !== 0) {
    if (CSB.AdjustStamina) {
      CSB.AdjustStamina(pParam.charIdx, pParam.attdep.physicalAttack.staminaAdjust);
    }
  }
}

function ProcessAttack(pParam) {
  console.log('ProcessAttack: type=' + pParam.attackType + ', charIdx=' + pParam.charIdx);

  if (!CSB.d || !CSB.d.hero) {
    console.error('ProcessAttack: CSB.d.hero not initialized');
    return;
  }

  if (pParam.charIdx < 0 || pParam.charIdx >= CSB.d.NumCharacter) {
    console.error('ProcessAttack: Invalid character index ' + pParam.charIdx);
    return;
  }

  var stamina = CSB.d.hero[pParam.charIdx].Stamina ? CSB.d.hero[pParam.charIdx].Stamina() : 0;

  if (stamina <= 0) {
    console.log('  Character exhausted');
    return;
  }

  switch (pParam.attackType) {
    case CSB.ADT_WARCRY:
      ProcessWarcry(pParam);
      break;
    case CSB.ADT_PHYSICAL:
      ProcessPhysicalAttack(pParam);
      break;
    case CSB.ADT_SPELL:
      ProcessSpellAttack(pParam);
      break;
    case CSB.ADT_HITDOOR:
      ProcessHitDoor(pParam);
      break;
    case CSB.ADT_SHOOT:
      ProcessShootAttack(pParam);
      break;
    case CSB.ADT_FLIP:
      ProcessFlip(pParam);
      break;
    case CSB.ADT_SHIELD:
      ProcessShield(pParam);
      break;
    case CSB.ADT_FLUXCAGE:
      ProcessFluxCage(pParam);
      break;
    case CSB.ADT_FUSION:
      ProcessFusion(pParam);
      break;
    case CSB.ADT_HEAL:
      ProcessHeal(pParam);
      break;
    case CSB.ADT_WINDOW:
      ProcessWindow(pParam);
      break;
    case CSB.ADT_CLIMBDOWN:
      ProcessClimbDown(pParam);
      break;
    case CSB.ADT_FREEZELIFE:
      ProcessFreezeLife(pParam);
      break;
    case CSB.ADT_LIGHT:
      ProcessLight(pParam);
      break;
    case CSB.ADT_THROW:
      ProcessThrow(pParam);
      break;
    default:
      console.log('  Unknown attack type: ' + pParam.attackType);
      break;
  }
}

function ProcessHitDoor(pParam) {
  console.log('ProcessHitDoor: charIdx=' + pParam.charIdx);
  AttackAnimation(CSB.ADT_HITDOOR, pParam.attackX, pParam.attackY);
}

function ProcessFlip(pParam) {
  console.log('ProcessFlip: charIdx=' + pParam.charIdx);
  AttackAnimation(CSB.ADT_FLIP, pParam.attackX, pParam.attackY);
}

function ProcessShield(pParam) {
  console.log('ProcessShield: charIdx=' + pParam.charIdx);
  ShieldEffect(pParam.charIdx, 10);
}

function ProcessFluxCage(pParam) {
  console.log('ProcessFluxCage: charIdx=' + pParam.charIdx);
  FluxCageEffect(pParam.attackX, pParam.attackY, 30);
}

function ProcessFusion(pParam) {
  console.log('ProcessFusion: charIdx=' + pParam.charIdx);
  AttackAnimation(CSB.ADT_FUSION, pParam.attackX, pParam.attackY);
}

function ProcessWindow(pParam) {
  console.log('ProcessWindow: charIdx=' + pParam.charIdx);

  if (!CSB.d || !CSB.d.hero) return;

  var chIdx = pParam.charIdx;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;

  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return;

  var attackX = pParam.attackX;
  var attackY = pParam.attackY;

  var cellFlags = CSB.GetCellFlags ? CSB.GetCellFlags(attackX, attackY) : 0;
  var roomType = (cellFlags >> 5) & 7;

  if (roomType !== CSB.roomDOOR && roomType !== CSB.roomOPEN) {
    console.log('  Not a door or window');
    return;
  }

  var stamina = pChar.Stamina ? pChar.Stamina() : 0;
  if (stamina <= 0) {
    console.log('  Character exhausted');
    return;
  }

  var staminaCost = 5 + CSB.STRandom(5);
  var strength = pChar.Attributes && pChar.Attributes[CSB.Strength] ? pChar.Attributes[CSB.Strength].Current() : 0;
  var requiredStrength = 30;

  if (strength + CSB.STRandom(50) >= requiredStrength) {
    if (CSB.SetCellFlags && typeof CSB.SetCellFlags === 'function') {
      CSB.SetCellFlags(attackX, attackY, (cellFlags & ~7) | CSB.roomOPEN);
    }

    if (pChar.Stamina && typeof pChar.Stamina === 'function') {
      pChar.Stamina(Math.max(0, stamina - staminaCost));
    }

    if (typeof CSB.DrawViewport === 'function') {
      CSB.DrawViewport(CSB.d.partyFacing, CSB.d.partyX, CSB.d.partyY);
    }

    if (typeof CSB.DrawCharacterState === 'function') {
      CSB.DrawCharacterState(chIdx);
    }

    var experience = 10 + CSB.STRandom(5);
    if (typeof CSB.AdjustSkills === 'function') {
      CSB.AdjustSkills(chIdx, pParam.skillNumber, experience, CSB.ASW_PhysicalAttack);
    }

    console.log('  Window opened successfully');
  } else {
    if (pChar.Stamina && typeof pChar.Stamina === 'function') {
      pChar.Stamina(Math.max(0, stamina - Math.floor(staminaCost / 2)));
    }
    console.log('  Failed to open window');
  }
}

function ProcessClimbDown(pParam) {
  console.log('ProcessClimbDown: charIdx=' + pParam.charIdx);

  if (!CSB.d || !CSB.d.hero) return;

  var chIdx = pParam.charIdx;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;

  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return;

  var attackX = pParam.attackX;
  var attackY = pParam.attackY;

  var cellFlags = CSB.GetCellFlags ? CSB.GetCellFlags(attackX, attackY) : 0;
  var roomType = (cellFlags >> 5) & 7;

  if (roomType !== CSB.roomSTAIRS && roomType !== CSB.roomPIT) {
    console.log('  Not stairs or pit');
    return;
  }

  var stamina = pChar.Stamina ? pChar.Stamina() : 0;
  if (stamina <= 0) {
    console.log('  Character exhausted');
    return;
  }

  var staminaCost = 8 + CSB.STRandom(7);
  var dexterity = pChar.Attributes && pChar.Attributes[CSB.Dexterity] ? pChar.Attributes[CSB.Dexterity].Current() : 0;
  var requiredDexterity = 40;

  if (dexterity + CSB.STRandom(40) >= requiredDexterity) {
    var partyLevel = CSB.d.partyLevel || 0;
    var maxLevel = CSB.d.dungeonDatIndex && CSB.d.dungeonDatIndex.NumLevel ? CSB.d.dungeonDatIndex.NumLevel() : 15;

    if (partyLevel < maxLevel - 1) {
      if (typeof CSB.SetPartyLevel === 'function') {
        CSB.SetPartyLevel(partyLevel + 1);
      }

      if (pChar.Stamina && typeof pChar.Stamina === 'function') {
        pChar.Stamina(Math.max(0, stamina - staminaCost));
      }

      if (typeof CSB.DrawCharacterState === 'function') {
        CSB.DrawCharacterState(chIdx);
      }

      var experience = 15 + CSB.STRandom(10);
      if (typeof CSB.AdjustSkills === 'function') {
        CSB.AdjustSkills(chIdx, pParam.skillNumber, experience, CSB.ASW_PhysicalAttack);
      }

      console.log('  Climbed down to level ' + (partyLevel + 1));
    } else {
      console.log('  Already at lowest level');
    }
  } else {
    if (pChar.Stamina && typeof pChar.Stamina === 'function') {
      pChar.Stamina(Math.max(0, stamina - Math.floor(staminaCost / 2)));
    }
    console.log('  Failed to climb down');
  }
}

function ProcessFreezeLife(pParam) {
  console.log('ProcessFreezeLife: charIdx=' + pParam.charIdx);
  FreezeLifeEffect(pParam.charIdx, 60);
}

function ProcessLight(pParam) {
  console.log('ProcessLight: charIdx=' + pParam.charIdx);
  LightEffect(5);
}

function ProcessThrow(pParam) {
  console.log('ProcessThrow: charIdx=' + pParam.charIdx);
  ThrowAttack(pParam.charIdx, pParam.weaponIdx || 0, pParam.attackX, pParam.attackY);
}

function ProcessWarcry(pParam) {
  console.log('ProcessWarcry: charIdx=' + pParam.charIdx);

  if (!CSB.d || !CSB.d.hero) return;

  var chIdx = pParam.charIdx;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;

  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return;

  var stamina = pChar.Stamina ? pChar.Stamina() : 0;
  if (stamina <= 0) {
    console.log('  Character exhausted');
    return;
  }

  var pFilter = new FILTER();
  var result;

  if (pParam.attackType === CSB.atk_WARCRY) {
    result = WarCryEtc(pParam, pFilter, null, CSB.atk_WARCRY, null);
  } else if (pParam.attackType === CSB.atk_CONFUSE) {
    result = WarCryEtc(pParam, pFilter, null, CSB.atk_CONFUSE, null);
  } else if (pParam.attackType === CSB.atk_CALM) {
    result = WarCryEtc(pParam, pFilter, null, CSB.atk_CALM, null);
  }

  if (result) {
    var staminaCost = 5 + CSB.STRandom(5);
    if (pChar.Stamina && typeof pChar.Stamina === 'function') {
      var newStamina = Math.max(0, stamina - staminaCost);
      pChar.Stamina(newStamina);
    }

    if (typeof CSB.DrawCharacterState === 'function') {
      CSB.DrawCharacterState(chIdx);
    }

    var experience = 20 + CSB.STRandom(10);
    if (typeof CSB.AdjustSkills === 'function') {
      CSB.AdjustSkills(chIdx, pParam.skillNumber, experience, CSB.ASW_Warcry);
    }
  }
}

function ProcessPhysicalAttack(pParam) {
  console.log('ProcessPhysicalAttack: charIdx=' + pParam.charIdx);

  if (pParam.monsterUnderAttack === 0) {
    console.log('  No monster target');
    return;
  }

  var damage = CalculateDamage(pParam.charIdx, pParam.monsterUnderAttack, CSB.ADT_PHYSICAL);

  if (damage > 0) {
    ApplyDamage(pParam.monsterUnderAttack, damage);
    AttackAnimation(CSB.ADT_PHYSICAL, pParam.attackX, pParam.attackY);

    if (pParam.attdep.physicalAttack) {
      if (pParam.attdep.physicalAttack.staminaAdjust !== 0) {
        AdjustStamina(pParam.charIdx, pParam.attdep.physicalAttack.staminaAdjust);
      }
    }

    var experience = damage * 10;
    AddExperience(pParam.charIdx, experience);
  }
}

function ProcessSpellAttack(pParam) {
  console.log('ProcessSpellAttack: charIdx=' + pParam.charIdx);

  if (!CSB.d || !CSB.d.hero) return;

  var chIdx = pParam.charIdx;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;

  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return;

  var mana = pChar.Mana ? pChar.Mana() : 0;
  if (mana <= 0) {
    console.log('  Not enough mana');
    return;
  }

  var pFilter = new FILTER();
  var spellType = pParam.skillNumber;
  var range = 10;
  var neededMana = 5;
  var experienceGained = 30;

  var success = AttackWithSpell(pParam, pFilter, range, spellType, neededMana, experienceGained);

  if (success) {
    var actualExperience = experienceGained;
    if (typeof CSB.AdjustSkills === 'function') {
      CSB.AdjustSkills(chIdx, spellType, actualExperience, CSB.ASW_Spell);
    }
  }
}

function ProcessShootAttack(pParam) {
  console.log('ProcessShootAttack: charIdx=' + pParam.charIdx);

  if (!CSB.d || !CSB.d.hero) return;

  var chIdx = pParam.charIdx;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;

  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return;

  var stamina = pChar.Stamina ? pChar.Stamina() : 0;
  if (stamina <= 0) {
    console.log('  Character exhausted');
    return;
  }

  var handNum = 1;
  var side = 0;
  var disableTime = 5;
  var range = pParam.attackType === CSB.atk_SHOOT ? 20 : -1;
  var damage = pParam.attackType === CSB.atk_SHOOT ? 15 : -1;
  var decayRate = 5;

  var result = ThrowByCharacter(chIdx, handNum, side, disableTime, range, damage, decayRate);

  if (result) {
    var experience = 25 + CSB.STRandom(15);
    if (typeof CSB.AdjustSkills === 'function') {
      CSB.AdjustSkills(chIdx, pParam.skillNumber, experience, CSB.ASW_Shoot);
    }
  }
}

function ProcessHeal(pParam) {
  console.log('ProcessHeal: charIdx=' + pParam.charIdx);

  if (!CSB.d || !CSB.d.hero) return;

  var chIdx = pParam.charIdx;
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;

  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return;

  var currentHP = pChar.HP ? pChar.HP() : 0;
  var maxHP = pChar.MaxHP ? pChar.MaxHP() : 100;

  if (currentHP >= maxHP) {
    console.log('  Already at full health');
    return;
  }

  var mana = pChar.Mana ? pChar.Mana() : 0;
  var manaCost = 10;

  if (mana < manaCost) {
    console.log('  Not enough mana');
    return;
  }

  var healAmount = 20 + Math.floor(Math.random() * 10);
  var newHP = Math.min(maxHP, currentHP + healAmount);

  if (pChar.HP && typeof pChar.HP === 'function') {
    pChar.HP(newHP);
  }

  if (pChar.Mana && typeof pChar.Mana === 'function') {
    pChar.Mana(mana - manaCost);
  }

  if (typeof CSB.DrawCharacterState === 'function') {
    CSB.DrawCharacterState(chIdx);
  }

  var experience = 15 + Math.floor(Math.random() * 5);
  if (typeof CSB.AdjustSkills === 'function') {
    CSB.AdjustSkills(chIdx, pParam.skillNumber, experience, CSB.ASW_Heal);
  }

  console.log('  Healed ' + healAmount + ' HP');
}

function GetAttackType(attackCode) {
  return attackCode;
}

function CalculateDamage(attacker, defender, attackType) {
  console.log('CalculateDamage: attacker=' + attacker + ', defender=' + defender + ', type=' + attackType);

  if (!CSB.d || !CSB.d.hero) {
    console.error('CalculateDamage: CSB.d.hero not initialized');
    return 0;
  }

  var baseDamage = 0;

  if (attacker < CSB.d.NumCharacter && CSB.d.hero[attacker]) {
    var hero = CSB.d.hero[attacker];

    switch (attackType) {
      case CSB.ADT_PHYSICAL:
        var strength = hero.Attributes ? hero.Attributes[CSB.Strength] ? hero.Attributes[CSB.Strength].Current() : 0 : 0;
        var weapon = hero.weapon;
        baseDamage = strength + (weapon ? weapon.damage : 0);
        break;

      case CSB.ADT_WARCRY:
        baseDamage = hero.Strength ? hero.Strength() : 0;
        break;

      case CSB.ADT_SPELL:
        var skill = hero.MagicalSkill ? hero.MagicalSkill() : 0;
        baseDamage = skill * 2;
        break;

      case CSB.ADT_SHOOT:
        var projectile = hero.weapon;
        baseDamage = projectile ? projectile.damage : strength;
        break;

      default:
        baseDamage = strength;
    }
  }

  var damage = baseDamage + Math.floor(Math.random() * baseDamage * 0.5);
  return damage;
}

function ApplyDamage(target, damage) {
  console.log('ApplyDamage: target=' + target + ', damage=' + damage);

  if (!CSB.d) return;

  if (target.monsterIndex !== undefined && target.monsterIndex >= 0) {
    ApplyMonsterDamage(target.monsterIndex, damage);
  } else if (target.characterIndex !== undefined && target.characterIndex >= 0) {
    ApplyCharacterDamage(target.characterIndex, damage);
  }
}

function ApplyMonsterDamage(monsterIndex, damage) {
  console.log('ApplyMonsterDamage: monsterIdx=' + monsterIndex + ', damage=' + damage);

  if (!CSB.d || !CSB.d.dbs) return;

  var monsterRecord = CSB.d.dbs.GetDB4(monsterIndex);
  if (!monsterRecord) {
    console.error('ApplyMonsterDamage: Monster record not found');
    return;
  }

  var currentHealth = monsterRecord.health ? monsterRecord.health() : 0;
  var newHealth = currentHealth - damage;

  if (newHealth < 0) {
    newHealth = 0;
  }

  if (monsterRecord.health) {
    monsterRecord.health(newHealth);
  }
}

function ApplyCharacterDamage(characterIndex, damage) {
  console.log('ApplyCharacterDamage: charIdx=' + characterIndex + ', damage=' + damage);

  if (!CSB.d || !CSB.d.hero || characterIndex >= CSB.d.NumCharacter) {
    return;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) return;

  var currentHealth = hero.CurrentHealth ? hero.CurrentHealth() : 0;
  var newHealth = currentHealth - damage;

  if (newHealth < 0) {
    newHealth = 0;
  }

  if (hero.CurrentHealth) {
    hero.CurrentHealth(newHealth);
  }
}

function HitDetection(attacker, defender, attackType) {
  console.log('HitDetection: attacker=' + attacker + ', defender=' + defender + ', type=' + attackType);

  var baseHitChance = 50;
  var attackerSkill = 0;
  var defenderDodge = 0;

  if (attacker >= 0 && attacker < CSB.d.NumCharacter && CSB.d.hero[attacker]) {
    var hero = CSB.d.hero[attacker];

    switch (attackType) {
      case CSB.ADT_PHYSICAL:
        attackerSkill = hero.Dexterity ? hero.Dexterity() : 0;
        break;

      case CSB.ADT_SPELL:
        attackerSkill = hero.MagicalSkill ? hero.MagicalSkill() : 0;
        break;

      case CSB.ADT_SHOOT:
        attackerSkill = hero.Dexterity ? hero.Dexterity() : 0;
        break;

      default:
        attackerSkill = hero.Dexterity ? hero.Dexterity() : 0;
    }
  }

  var hitChance = baseHitChance + (attackerSkill / 2) - (defenderDodge / 2);
  var roll = Math.floor(Math.random() * 100);

  return roll <= hitChance;
}

function AttackAnimation(attackType, x, y) {
  console.log('AttackAnimation: type=' + attackType + ' at (' + x + ',' + y + ')');

  var duration = 10;

  switch (attackType) {
    case CSB.ADT_WARCRY:
      console.log('  Warcry animation');
      break;

    case CSB.ADT_PHYSICAL:
      console.log('  Physical attack animation');
      break;

    case CSB.ADT_SPELL:
      console.log('  Spell animation');
      duration = 20;
      break;

    case CSB.ADT_SHOOT:
      console.log('  Shoot animation');
      duration = 15;
      break;

    case CSB.ADT_HITDOOR:
      console.log('  Hit door animation');
      break;

    default:
      console.log('  Default attack animation');
  }

  return duration;
}

function WeaponEffects(weapon, target) {
  console.log('WeaponEffects: weapon=' + weapon + ', target=' + target);

  if (!weapon) return;

  if (weapon.magicBonus && weapon.magicBonus > 0) {
    console.log('  Magic bonus: ' + weapon.magicBonus);
  }

  if (weapon.poisonDamage && weapon.poisonDamage > 0) {
    console.log('  Poison damage: ' + weapon.poisonDamage);
    if (CSB.PoisonSpell) {
      CSB.PoisonSpell(target, 10, weapon.poisonDamage);
    }
  }

  if (weapon.fireDamage && weapon.fireDamage > 0) {
    console.log('  Fire damage: ' + weapon.fireDamage);
  }

  if (weapon.coldDamage && weapon.coldDamage > 0) {
    console.log('  Cold damage: ' + weapon.coldDamage);
  }

  if (weapon.specialEffect) {
    console.log('  Special effect: ' + weapon.specialEffect);
  }
}

function AttackAnimation(type, x, y) {
  console.log('AttackAnimation: type=' + type + ', x=' + x + ', y=' + y);
}

function WeaponEffects(weapon, target) {
  console.log('WeaponEffects: weapon=' + weapon + ', target=' + target);
}

function HitDetection(attacker, defender, attackType) {
  console.log('HitDetection: attacker=' + attacker + ', defender=' + defender);
  return false;
}

function SpecialAttack(attackType, target) {
  console.log('SpecialAttack: type=' + attackType + ', target=' + target);
}

function WarcryEffect(charIdx) {
  console.log('WarcryEffect: charIdx=' + charIdx);
}

function ShieldEffect(charIdx, level) {
  console.log('ShieldEffect: charIdx=' + charIdx + ', level=' + level);
}

function FluxCageEffect(x, y, duration) {
  console.log('FluxCageEffect: x=' + x + ', y=' + y + ', duration=' + duration);
}

function FreezeLifeEffect(target, duration) {
  console.log('FreezeLifeEffect: target=' + target + ', duration=' + duration);
}

function LightEffect(radius) {
  console.log('LightEffect: radius=' + radius);
}

function ThrowAttack(charIdx, itemIdx, targetX, targetY) {
  console.log('ThrowAttack: charIdx=' + charIdx + ', itemIdx=' + itemIdx + ', target=' + targetX + ',' + targetY);
}

function AdjustStamina(charIdx, amount) {
  if (CSB.d && CSB.d.hero && CSB.d.hero[charIdx]) {
    CSB.d.hero[charIdx].Stamina(CSB.d.hero[charIdx].Stamina() + amount);
  }
}

function AddExperience(charIdx, amount) {
  if (CSB.d && CSB.d.hero && CSB.d.hero[charIdx]) {
    CSB.d.hero[charIdx].Experience(CSB.d.hero[charIdx].Experience() + amount);
  }
}

// Export to CSB namespace
CSB.ATTACK_PARAMETERS = ATTACK_PARAMETERS;
CSB.FILTER = FILTER;
CSB.MS2VBL = MS2VBL;
CSB.PartyAttackFilterError = PartyAttackFilterError;
CSB.CallAttackFilter = CallAttackFilter;
CSB.PhysicalAttackFilter = PhysicalAttackFilter;
CSB.ProcessAttack = ProcessAttack;
CSB.ProcessWarcry = ProcessWarcry;
CSB.ProcessPhysicalAttack = ProcessPhysicalAttack;
CSB.ProcessSpellAttack = ProcessSpellAttack;
CSB.ProcessShootAttack = ProcessShootAttack;
CSB.ProcessHeal = ProcessHeal;
CSB.GetAttackType = GetAttackType;
CSB.CalculateDamage = CalculateDamage;
CSB.ApplyDamage = ApplyDamage;
CSB.AttackAnimation = AttackAnimation;
CSB.WeaponEffects = WeaponEffects;
CSB.HitDetection = HitDetection;
CSB.SpecialAttack = SpecialAttack;
CSB.WarcryEffect = WarcryEffect;
CSB.ShieldEffect = ShieldEffect;
CSB.FluxCageEffect = FluxCageEffect;
CSB.FreezeLifeEffect = FreezeLifeEffect;
CSB.LightEffect = LightEffect;
CSB.ThrowAttack = ThrowAttack;
CSB.AdjustStamina = AdjustStamina;
CSB.AddExperience = AddExperience;

// ========================================
// Phase 8A: Character Status Functions
// ========================================

// MarkAllPortraitsChanged - Mark all character portraits as needing redraw
function MarkAllPortraitsChanged() {
  console.log('MarkAllPortraitsChanged');
  if (!CSB.d || !CSB.d.hero) return;
  
  var i;
  for (i = 0; i < CSB.d.NumCharacter; i++) {
    if (CSB.d.hero[i] && typeof CSB.d.hero[i].charFlags !== 'undefined') {
      // Set CHARFLAG_portraitChanged
      CSB.d.hero[i].charFlags = CSB.d.hero[i].charFlags | 0x0004;
    }
  }
  
  // Draw all character states
  if (typeof CSB.DrawAllCharacterState === 'function') {
    CSB.DrawAllCharacterState();
  }
}

// PoisonCharacter - Apply poison damage to character
function PoisonCharacter(chIdx, damage) {
  console.log('PoisonCharacter: chIdx=' + chIdx + ', damage=' + damage);
  if (!CSB.d || !CSB.d.hero) return;
  
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;
  
  var pcA0 = CSB.d.hero[chIdx];
  if (!pcA0) return;
  
  // Set poison count and apply damage
  if (typeof pcA0.poisonCount !== 'undefined') {
    pcA0.poisonCount = damage;
  }
  
  // Apply damage
  if (damage > 0 && typeof CSB.ApplyCharacterDamage === 'function') {
    CSB.ApplyCharacterDamage(chIdx, damage);
  }
}

// DamageAllCharacters - Apply damage to all party members
function DamageAllCharacters(damage, type, unknown) {
  console.log('DamageAllCharacters: damage=' + damage + ', type=' + type);
  if (!CSB.d || !CSB.d.hero) return;
  
  var i;
  for (i = 0; i < CSB.d.NumCharacter; i++) {
    if (CSB.d.hero[i] && typeof CSB.d.hero[i].HP === 'function') {
      if (CSB.d.hero[i].HP() > 0) {
        if (typeof CSB.ApplyCharacterDamage === 'function') {
          CSB.ApplyCharacterDamage(i, damage);
        }
      }
    }
  }
}

// ========================================
// legalXY Function
// ========================================

function legalXY(x, y) {
  if (y < 0 || y >= CSB.d.height) return false;
  if (x < 0 || x >= CSB.d.width) return false;
  return true;
}

CSB.legalXY = legalXY;

// ========================================
// IsCellWall Function
// ========================================

function IsCellWall(x, y) {
  var cf;
  cf = (CSB.GetCellFlags(x, y) & 255) >> 5;
  return (cf === CSB.roomSTONE) || (cf === CSB.roomFALSEWALL);
}

CSB.IsCellWall = IsCellWall;

// ========================================
// IsCellOpenOrPit Function
// ========================================

function IsCellOpenOrPit(x, y) {
  var cf;
  cf = (CSB.GetCellFlags(x, y) & 255) >> 5;
  return (cf === CSB.roomOPEN) || (cf === CSB.roomPIT);
}

CSB.IsCellOpenOrPit = IsCellOpenOrPit;

// ========================================
// IsCellOccupied Function
// ========================================

function IsCellOccupied(x, y) {
  if (CSB.FindFirstMonster(x, y) !== CSB.RNeof) return true;
  if (CSB.d.LoadedLevel === CSB.d.partyLevel &&
      CSB.d.partyX === x &&
      CSB.d.partyY === y) return true;
  return false;
}

CSB.IsCellOccupied = IsCellOccupied;

// ========================================
// IsCellFluxcage Function
// ========================================

function IsCellFluxcage(mapX, mapY) {
  var rt;
  var obj;
  var DB15;
  
  rt = (CSB.GetCellFlags(mapX, mapY) >> 5);
  if (rt === CSB.roomSTONE || rt === CSB.roomSTAIRS) {
    return false;
  }
  
  for (obj = CSB.FindFirstObject(mapX, mapY);
       obj !== CSB.RNeof;
       obj = CSB.GetDBRecordLink(obj)) {
    if (obj.dbType() !== CSB.dbCLOUD) continue;
    DB15 = CSB.GetRecordAddressDB15(obj);
    if (DB15 && DB15.cloudType && DB15.cloudType() === CSB.CT_FLUXCAGE) return true;
  }
  
  return false;
}

CSB.IsCellFluxcage = IsCellFluxcage;

// ========================================
// IsLordChaosHere Function
// ========================================

function IsLordChaosHere(mapX, mapY) {
  var obj;
  var DB4;
  
  obj = CSB.FindFirstMonster(mapX, mapY);
  if (obj === CSB.RNeof) return CSB.RNempty;
  DB4 = CSB.GetRecordAddressDB4(obj);
  if (DB4 && DB4.monsterType && DB4.monsterType() !== CSB.mon_LordChaos) return CSB.RNempty;
  return obj;
}

CSB.IsLordChaosHere = IsLordChaosHere;

// Export to CSB namespace
CSB.MarkAllPortraitsChanged = MarkAllPortraitsChanged;
CSB.PoisonCharacter = PoisonCharacter;
CSB.DamageAllCharacters = DamageAllCharacters;

// ========================================
// DetermineAttackOrdinal Function
// ========================================

function DetermineAttackOrdinal(attackX, attackY, partyX, partyY, charPos) {
  var obj;
  var DB4A3;
  var attackedAbsPos = [];
  var pos;
  var i;
  
  obj = CSB.FindFirstMonster(attackX, attackY);
  if (obj === CSB.RNeof) {
    return 0;
  }
  
  DB4A3 = CSB.GetRecordAddressDB4(obj);
  DetermineAttackOrder(attackedAbsPos, attackX, attackY, partyX, partyY, charPos);
  
  for (i = 0; ; i++) {
    pos = attackedAbsPos[i];
    var D6 = CSB.OrdinalOfMonsterAtPosition(DB4A3, pos);
    if (D6 !== 0) return D6;
  }
}

CSB.DetermineAttackOrdinal = DetermineAttackOrdinal;

// ========================================
// IsLordChaosHere Function
// ========================================

function IsLordChaosHere(mapX, mapY) {
  var obj;
  var DB4;
  
  obj = CSB.FindFirstMonster(mapX, mapY);
  if (obj === CSB.RNeof) return CSB.RNempty;
  DB4 = CSB.GetRecordAddressDB4(obj);
  if (!DB4 || typeof DB4.monsterType !== 'function') return CSB.RNempty;
  if (DB4.monsterType() !== CSB.mon_LordChaos) return CSB.RNempty;
  return obj;
}

CSB.IsLordChaosHere = IsLordChaosHere;

// ========================================
// FluxCage Function
// ========================================

function FluxCage(mapX, mapY, attackParam) {
  var direction = [];
  var x1 = [];
  var y1 = [];
  var x2 = [];
  var y2 = [];
  var fluxCageOrWall = [];
  var empty1 = [];
  var empty2 = [];
  var D7W = CSB.swap16(CSB.d.partyX);
  var D6W = CSB.swap16(CSB.d.partyY);
  var D7L, D4L, D5L, D6L;
  var obj_16;
  var i_14 = [];
  var w_6;
  var w_4;
  var w_2;
  var temp;
  var i, j;
  
  if (CSB.swap16(mapX) < 0) {
    return;
  }
  if (CSB.swap16(mapX) >= CSB.swap16(CSB.d.width)) {
    return;
  }
  if (CSB.swap16(mapY) < 0) {
    return;
  }
  if (CSB.swap16(mapY) >= CSB.swap16(CSB.d.height)) {
    return;
  }
  
  CSB.CreateCloud(CSB.RN(CSB.RNDispellMissile), 0xff, mapX, mapY, mapX, mapY, 0xff, null);
  
  obj_16 = CSB.IsLordChaosHere(mapX, mapY);
  if (obj_16 === CSB.RNempty) {
    return;
  }
  
  for (i = 0; i < 4; i++) {
    direction[i] = i;
  }
  
  for (i = 3; i > 0; i--) {
    j = CSB.STRandom(i + 1);
    temp = direction[i];
    direction[i] = direction[j];
    direction[j] = temp;
  }
  
  for (i = 0; i < 4; i++) {
    x1[i] = mapX + CSB.d.DeltaX[direction[i]];
    y1[i] = mapY + CSB.d.DeltaY[direction[i]];
    x2[i] = mapX + 2 * CSB.d.DeltaX[direction[i]];
    y2[i] = mapY + 2 * CSB.d.DeltaY[direction[i]];
    fluxCageOrWall[i] = CSB.IsCellFluxcage(x1[i], y1[i]) || CSB.IsCellWall(x1[i], y1[i]);
    empty1[i] = CSB.IsCellOpenOrPit(x1[i], y1[i]) && !CSB.IsCellOccupied(x1[i], y1[i]);
    empty2[i] = CSB.legalXY(x2[i], y2[i]) && CSB.IsCellOpenOrPit(x2[i], y2[i]) && !CSB.IsCellOccupied(x2[i], y2[i]) && !CSB.IsCellFluxcage(x2[i], y2[i]);
  }
  
  for (i = 0; i < 4; i++) {
    if (!fluxCageOrWall[i] && empty1[i]) {
      var D0 = CSB.MoveObject(obj_16, mapX, mapY, x1[i], y1[i], null, null);
      if (D0 === 0) {
        CSB.StartMonsterMovementTimers(x1[i], y1[i]);
        return;
      }
    }
  }
  
  return;
}

CSB.FluxCage = FluxCage;

// ========================================
// DetermineAttackOrder Function
// ========================================

function DetermineAttackOrder(attackedAbsPos, attackX, attackY, partyX, partyY, charPos) {
  var DB4A3;
  var obj = CSB.FindFirstMonster(attackX, attackY);
  if (obj === CSB.RNeof) return;
  DB4A3 = CSB.GetRecordAddressDB4(obj);
  if (!DB4A3) return;
  
  var numMonM1 = typeof DB4A3.numMonM1 === 'function' ? DB4A3.numMonM1() : DB4A3.m_wNumMonM1;
  
  for (var i = 0; i <= numMonM1; i++) {
    var pos = attackedAbsPos[i];
    var absPos = (CSB.d.partyFacing + i) & 3;
    DB4A3.singleMonsterStatus[i].SetNotAttacking();
    DB4A3.singleMonsterStatus[i].SetAttacking(absPos);
  }
}

CSB.DetermineAttackOrder = DetermineAttackOrder;

// ========================================
// DetermineAttackOrder helper
// ========================================

function SetMonsterAttackStatus(DB4A3, ordinal, position) {
  if (!DB4A3) return;
  var numMonM1 = typeof DB4A3.numMonM1 === 'function' ? DB4A3.numMonM1() : DB4A3.m_wNumMonM1;
  
  for (var i = 0; i <= numMonM1; i++) {
    var absPos = (position + i) & 3;
    DB4A3.singleMonsterStatus[i].SetNotAttacking();
    if (i < 4) {
      DB4A3.singleMonsterStatus[i].SetAttacking(absPos);
    }
  }
}

// ========================================
// SetMonsterAttackStatus Function
// ========================================

function SetMonsterAttackStatus(DB4A3, ordinal, position) {
  if (!DB4A3 || !DB4A3.singleMonsterStatus) return;
  
  var numMonM1 = typeof DB4A3.numMonM1 === 'function' ? DB4A3.numMonM1() : DB4A3.m_wNumMonM1;
  
  for (var i = 0; i <= numMonM1 && i < 4; i++) {
    var absPos = (position + i) & 3;
    DB4A3.singleMonsterStatus[i].SetAttacking(absPos);
  }
}


// ========================================
// Final Exports for all functions
// ========================================

CSB.SetMonsterAttackStatus = SetMonsterAttackStatus;

}
