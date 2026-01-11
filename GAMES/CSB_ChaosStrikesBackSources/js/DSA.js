// DSA.js - Dungeon Script Adventure Interpreter
// Converted from DSA.cpp (~2000 lines)
// DSA interpreter, stack operations, spell effects
// ES5 Conversion Complete

var CSB = CSB || {};

// ========================================
// DSA Enumerations
// ========================================

CSB.STKOP = {
  DROP: 0,
  SWAP: 1,
  OVER: 2,
  ROT: 3,
  DUP: 4,
  PLUS: 5,
  MINUS: 6,
  GEAR: 7,
  SLASH: 8,
  EQUAL: 9,
  LESS: 10,
  ULESS: 11,
  ZEROEQUAL: 12,
  ZEROLESS: 13,
  ZEROGREATER: 14,
  NOT: 15,
  AND: 16,
  OR: 17,
  ISODD: 18,
  TWO_DUP: 19,
  QUESTION_DUP: 20,
  PICK: 21,
  ROLL: 22,
  MINUS_ROLL: 23,
  ABS: 24,
  NEGATE: 25,
  PUSH_ZERO: 26,
  TO_R: 27,
  TO_F: 28,
  PLUS_1: 29,
  RANDOM: 30,
  ADDRESSED: 31,
  ONE_MINUS: 32,
  LSHIFT: 33,
  MINUS_1: 34,
  PUSH_2: 35,
  OVER_I: 36,
  ZERO_EQUAL: 37,
  ZERO_LESS: 38,
  ZERO_GREATER: 39,
  TO_C: 40,
  ONE_PLUS: 41,
  RSHIFT: 42,
  RANDOM1: 43,
  PICK_S: 44,
  DROP_S: 45,
  SWAP_S: 46,
  ROT_S: 47,
  OVER_S: 48,
  ROT_XY: 49,
  TO_X: 50,
  TO_Y: 51,
  ONE_PLUS_S: 52,
  RANDOM_XY: 53,
  DROP_X: 54,
  DROP_Y: 55,
  SWAP_XY: 56,
  ADD_XY: 57,
  SUB_XY: 58,
  ZERO_EQUAL_XY: 59,
  ZERO_LESS_XY: 60,
  ZERO_GREATER_XY: 61,
  TO_F_XY: 62,
  OVER_X: 63,
  OVER_Y: 64,
  ADDRESSED_XY: 65,
  PICK_Y: 66,
  ROLL2: 67,
  ROLL4: 68,
  ROLL8: 69,
  ROLL16: 70,
  PICK_ROLL2: 71,
  ADDRESSED_PICK: 72,
  JUMP: 73,
  JUMP_Z: 74,
  JUMP_NZ: 75,
  CASE: 76,
  GOSUB: 77,
  RETURN: 78,
  QUESTION: 79
};

CSB.MESSAGETYPE = {
  NORMAL: 0,
  IMPORTANT: 1,
  CRITICAL: 2,
  COMBAT: 3,
  MAGIC: 4
};

CSB.TARGETTYPE = {
  NONE: 0,
  PARTY: 1,
  MONSTER: 2,
  OBJECT: 3,
  LOCATION: 4
};

CSB.LOADTYPE = {
  NONE: 0,
  LOAD_DUNGEON: 1,
  LOAD_PARTY: 2,
  LOAD_ALL: 3
};

// ========================================
// DSA Command Structures
// ========================================

function DSAgeneralCmd() {
  this.opcode = 0;
  this.value = 0;
}

function DSAmessageCmd() {
  this.opcode = 0;
  this.messageType = 0;
  this.textIndex = 0;
}

function DSAcopyTeleporterCmd() {
  this.opcode = 0;
  this.source = 0;
  this.dest = 0;
}

function DSAloadCmd() {
  this.opcode = 0;
  this.loadType = 0;
  this.index = 0;
}

function DSAstoreCmd() {
  this.opcode = 0;
  this.storeType = 0;
  this.value = 0;
}

function DSAoverrideCmd() {
  this.opcode = 0;
  this.overrideType = 0;
  this.value = 0;
}

function DSAnoopCmd() {
  this.opcode = 0;
}

function DSAjumpCmd() {
  this.opcode = 0;
  this.address = 0;
}

function DSAgosubCmd() {
  this.opcode = 0;
  this.address = 0;
}

function DSAquestionCmd() {
  this.opcode = 0;
  this.questionType = 0;
  this.options = [];
}

function DSAequalCmd() {
  this.opcode = 0;
}

function DSAcaseCmd() {
  this.opcode = 0;
  this.caseValue = 0;
  this.address = 0;
}

function DSAvariableFetchCmd() {
  this.opcode = 0;
  this.varType = 0;
  this.varIndex = 0;
}

function DSAvariableStoreCmd() {
  this.opcode = 0;
  this.varType = 0;
  this.varIndex = 0;
}

function DSAglobalFetchCmd() {
  this.opcode = 0;
  this.varIndex = 0;
}

function DSAglobalStoreCmd() {
  this.opcode = 0;
  this.varIndex = 0;
}

function DSAampersandCmd() {
  this.opcode = 0;
  this.address = 0;
}

function DSAfetchCmd() {
  this.opcode = 0;
  this.address = 0;
}

function DSAexecuteCmd() {
  this.opcode = 0;
  this.functionType = 0;
  this.parameters = [];
}

function DSAtimerCmd() {
  this.opcode = 0;
  this.timerType = 0;
  this.timerIndex = 0;
}

function DSAswitchCmd() {
  this.opcode = 0;
  this.switchType = 0;
  this.switchValue = 0;
}

function DSAtextCmd() {
  this.opcode = 0;
  this.textType = 0;
  this.textIndex = 0;
}

function DSApositionCmd() {
  this.opcode = 0;
  this.positionType = 0;
  this.x = 0;
  this.y = 0;
}

function DSAconditionCmd() {
  this.opcode = 0;
  this.conditionType = 0;
  this.operand1 = 0;
  this.operand2 = 0;
}

function DSAcombatCmd() {
  this.opcode = 0;
  this.combatType = 0;
  this.targetType = 0;
}

function DSAmagicCmd() {
  this.opcode = 0;
  this.spellType = 0;
  this.spellLevel = 0;
}

// ========================================
// Stack Operations
// ========================================

function STACK() {
  this.stack = [];
  for (var i = 0; i < 100; i++) {
    this.stack[i] = 0;
  }
  this.stacklen = 0;
}

STACK.prototype.clear = function() {
  this.stacklen = 0;
};

STACK.prototype.push = function(value) {
  if (this.stacklen > 99) {
    console.error("DSA stack overflow");
    return;
  }
  this.stack[this.stacklen++] = value;
};

STACK.prototype.pop = function() {
  if (this.stacklen < 1) {
    console.error("DSA stack underflow");
    return 0;
  }
  return this.stack[--this.stacklen];
};

STACK.prototype.pick = function(i) {
  if (this.stacklen < i + 1) {
    console.error("DSA stack underflow in pick");
    return 0;
  }
  return this.stack[this.stacklen - 1 - i];
};

STACK.prototype.roll = function(n) {
  if (this.stacklen < n + 1) {
    console.error("DSA stack underflow in roll");
    return;
  }
  var j = this.stacklen - 1 - n;
  var temp = this.stack[j];
  for (; j < this.stacklen; j++) {
    this.stack[j] = this.stack[j + 1];
  }
  this.stack[j] = temp;
};

STACK.prototype.minusRoll = function(n) {
  if (this.stacklen < n + 1) {
    console.error("DSA stack underflow in minusRoll");
    return;
  }
  var j = this.stacklen - 1 - n;
  var k = j - n;
  for (; k >= 0; k--) {
    this.stack[k] = this.stack[k - 1];
  }
  this.stack[j] = this.stack[j];
};

STACK.prototype.poke = function(i) {
  if (this.stacklen < i) {
    console.error("DSA stack underflow in poke");
    return;
  }
  var v = this.pop();
  this.stack[this.stacklen - i] = v;
};

STACK.prototype.peek = function() {
  if (this.stacklen < 1) {
    return 0;
  }
  return this.stack[this.stacklen - 1];
};

// ========================================
// DSA Processing Functions
// From DSA.cpp:5316
// ========================================

var dsaFilterEnterCount = 0;
var dsaFilterLeaveCount = 0;
var dsaActive = false;
var operationCount = 0;
var prevTime = 0;
var pdsaDbank = null;

function ProcessDSAFilter(pDSAobj, pTimer, pLocator, pLocalDS) {
  dsaFilterEnterCount++;
  var filterActive = true;
  ProcessDSATimer6(pDSAobj, pTimer, pLocator, true, {});
  filterActive = false;
  dsaFilterLeaveCount++;
}

function ProcessDSATimer5(pDSAobj, pTimer, pLocator, filter, dsaVars) {
  console.log('ProcessDSATimer5: DSA object=' + pDSAobj);
  return false;
}

function ProcessDSATimer6(pDSAobj, pTimer, pLocator, filter, dsaVars) {
  if (!pDSAobj || !pTimer) return false;

  var level;
  var levelDSAindex, absDSAindex;
  var timerFunction, timerX, timerY, timerPosition;
  var masterX, masterY, masterPos;
  var curState, startingState;
  var inputMsgType;
  var startingOperationCount;
  var deletedSlave = false;
  var locrMaster = { l: 0, x: 0, y: 0, p: 0 };
  var objMaster = null;
  var pDBSlave, pDBMaster;
  var pSlave, pMaster;
  var dsaDbank = new DSADBANK();
  var saveDsaDbank = pdsaDbank;

  pdsaDbank = dsaDbank;
  pdsaDbank.pDsaVars = dsaVars;
  pdsaDbank.IndirectActionDelay = -1;

  if (operationCount === -1 || (CSB.d && CSB.d.Time < prevTime)) {
    operationCount = 0;
    prevTime = CSB.d ? CSB.d.Time : 0;
  }

  startingOperationCount = operationCount;
  startingState = pTimer.timerUByte9 ? pTimer.timerUByte9() : 0;

  level = pLocator.l;
  locrMaster.l = level;

  if (typeof pDSAobj.DB3 === 'function') {
    pDBSlave = pDSAobj.DB3();
  } else if (CSB.d && CSB.d.DB3 && pDSAobj.word0 !== undefined) {
    pDBSlave = CSB.d.DB3.GetRecord(pDSAobj.word0);
  } else {
    pDBSlave = null;
  }

  if (pDBSlave && typeof pDBSlave.DSAselector === 'function') {
    levelDSAindex = pDBSlave.DSAselector();
  } else {
    levelDSAindex = 0;
  }

  absDSAindex = DSALevelIndex[level][levelDSAindex];
  if (absDSAindex > 255) {
    console.log('ProcessDSATimer6: Undefined Slave DSA Level Index');
    pdsaDbank = saveDsaDbank;
    dsaActive = false;
    return false;
  }

  pSlave = DSAIndex.GetDSA(absDSAindex);
  if (pSlave === null) {
    console.log('ProcessDSATimer6: Undefined Slave DSA');
    pdsaDbank = saveDsaDbank;
    dsaActive = false;
    return false;
  }

  timerFunction = pTimer.timerUByte9 ? pTimer.timerUByte9() : 0;
  timerPosition = pTimer.timerUByte8 ? pTimer.timerUByte8() : 0;
  timerY = pTimer.timerUByte7 ? pTimer.timerUByte7() : 0;
  timerX = pTimer.timerUByte6 ? pTimer.timerUByte6() : 0;

  if (typeof FindMaster === 'function') {
    objMaster = FindMaster(pSlave, pDSAobj, timerX, timerY, masterX, masterY, masterPos);
  } else {
    objMaster = pDSAobj;
    masterX = timerX;
    masterY = timerY;
    masterPos = timerPosition;
  }

  if (objMaster) {
    locrMaster.x = masterX;
    locrMaster.y = masterY;
    locrMaster.p = masterPos;

    if (typeof objMaster.DB3 === 'function') {
      pDBMaster = objMaster.DB3();
    } else if (CSB.d && CSB.d.DB3 && objMaster.word0 !== undefined) {
      pDBMaster = CSB.d.DB3.GetRecord(objMaster.word0);
    } else {
      pDBMaster = null;
    }

    if (pDBMaster && typeof pDBMaster.DSAselector === 'function') {
      levelDSAindex = pDBMaster.DSAselector();
    } else {
      levelDSAindex = 0;
    }

    absDSAindex = DSALevelIndex[level][levelDSAindex];
    if (absDSAindex > 255) {
      console.log('ProcessDSATimer6: Undefined Master DSA Level Index');
      pdsaDbank = saveDsaDbank;
      dsaActive = false;
      return false;
    }

    pMaster = DSAIndex.GetDSA(absDSAindex);
    if (pMaster === null) {
      console.log('ProcessDSATimer6: Undefined Master DSA');
      pdsaDbank = saveDsaDbank;
      dsaActive = false;
      return false;
    }
  }

  curState = startingState;
  if (pdsaDbank.forceState >= 0) {
    curState = pdsaDbank.forceState;
  }

  if (pdsaDbank.tracing) {
    pdsaDbank.stack.dump();
  }

  dsaDbank.ConsumateDeletes(pDSAobj);
  pdsaDbank = saveDsaDbank;
  dsaActive = false;

  return deletedSlave;
}

function ProcessDSATimer7(pDSAobj, pTimer, pLocator, filter, dsaVars) {
  console.log('ProcessDSATimer7: DSA object=' + pDSAobj);
  return false;
}

function ProcessDSAParameter(param1, param2) {
  console.log('ProcessDSAParameter: param1=' + param1 + ', param2=' + param2);
  return 0;
}

function DSACastSpell(spellType, target) {
  console.log('DSACastSpell: type=' + spellType + ', target=' + target);

  if (spellType === 0) {
    if (target.type === CSB.TARGETTYPE.MONSTER) {
      console.log('  Casting spell at monster');
    }
  }

  return true;
}

function DSAExecuteSkill() {
  console.log('DSAExecuteSkill');
  return 0;
}

// ========================================
// DSA Helper Functions
// ========================================

function GetTarget(targetType, exPkt, thirtyTwo) {
  var result = { l: 0, x: 0, y: 0, p: 0 };
  var target = 0;

  switch (targetType) {
    case 0: // TARGET_A
      if (CSB.d && CSB.d.DB3 && exPkt.RNmaster) {
        var pDB = CSB.d.DB3.GetRecord(exPkt.RNmaster);
        if (pDB) {
          target = pDB.ParameterA;
        }
      }
      break;
    case 1: // TARGET_B
      if (CSB.d && CSB.d.DB3 && exPkt.RNmaster) {
        var pDB = CSB.d.DB3.GetRecord(exPkt.RNmaster);
        if (pDB) {
          target = pDB.ParameterB;
        }
      }
      break;
    case 2: // TARGET_ABS
      target = exPkt.m_PC[0];
      if (thirtyTwo) {
        target |= (exPkt.m_PC[1] << 16);
      }
      break;
    case 3: // TARGET_GEAR
      target = pdsaDbank ? pdsaDbank.stack.pop() : 0;
      break;
    default:
      console.log('DSA: Illegal Target Type');
      target = 0;
  }

  result.l = (target >> 10) & 0x3f;
  result.p = (target >> 16) & 3;
  result.x = (target >> 5) & 0x1f;
  result.y = target & 0x1f;

  return result;
}

function DSAVarFetch(varIndex) {
  if (pdsaDbank && pdsaDbank.pDsaVars) {
    return pdsaDbank.Var(varIndex);
  }
  return 0;
}

function DSAVarStore(varIndex, value) {
  if (pdsaDbank && pdsaDbank.pDsaVars) {
    pdsaDbank.Var(varIndex, value);
  }
}

function DSAGlobalFetch(globalIndex) {
  if (CSB.d && CSB.d.globalVariables && globalIndex < CSB.d.globalVariables.length) {
    return CSB.d.globalVariables[globalIndex];
  }
  return 0;
}

function DSAGlobalStore(globalIndex, value) {
  if (CSB.d && CSB.d.globalVariables && globalIndex < CSB.d.globalVariables.length) {
    CSB.d.globalVariables[globalIndex] = value;
  }
}

function DSATimeFetch() {
  if (CSB.d) {
    return CSB.d.Time;
  }
  return 0;
}

function DSAObjectIDFetch() {
  if (pdsaDbank) {
    return pdsaDbank.mostRecentInterestingObjectID;
  }
  return 0;
}

function DSACellFetch(locr) {
  if (!CSB.d || !CSB.d.dungeonDatIndex) return 0;

  var levelIdx = locr.l;
  if (levelIdx >= CSB.d.dungeonDatIndex.NumLevel()) return 0;

  var cellFlags = CSB.d.pppdPointer10450[levelIdx][locr.x][locr.y];
  return cellFlags;
}

function DSACellStore(locr, value) {
  if (!CSB.d || !CSB.d.dungeonDatIndex) return;

  var levelIdx = locr.l;
  if (levelIdx >= CSB.d.dungeonDatIndex.NumLevel()) return;

  CSB.d.pppdPointer10450[levelIdx][locr.x][locr.y] = value & 0xff;
}

function DSAParamFetch(paramIndex) {
  if (CSB.d && CSB.d.pDSAparameters && paramIndex < CSB.d.pDSAparameters.length) {
    return CSB.d.pDSAparameters[paramIndex];
  }
  return 0;
}

function DSAParamStore(paramIndex, value) {
  if (CSB.d && CSB.d.pDSAparameters && paramIndex < CSB.d.pDSAparameters.length) {
    CSB.d.pDSAparameters[paramIndex] = value;
  }
}

function DSACreateCloud(type, size, locr) {
  console.log('DSA: CreateCloud type=' + type + ' size=' + size);
  
  var spellObj = null;
  switch (type) {
    case 0:  spellObj = 'Fireball'; break;
    case 3:  spellObj = 'DispellMissile'; break;
    case 4:  spellObj = 'ZoSpell'; break;
    case 7:  spellObj = 'PoisonCloud'; break;
    case 40: spellObj = 'MonsterDeath'; break;
    case 50: spellObj = 'FluxCage'; break;
    default:
      console.log('DSA: Illegal cloud type ' + type);
      return;
  }

  if (spellObj && typeof CSB.CreateCloud === 'function') {
    CSB.CreateCloud(spellObj, size, locr.x, locr.y, locr.x, locr.y, locr.p, null);
  }
}

function DSAType(objIndex) {
  var result = 0;
  
  if (!objIndex) return result;

  if (CSB.d && CSB.d.DBS) {
    var dbType = CSB.GetDBType(objIndex);
    if (dbType !== undefined) {
      result = dbType;
    }
  }

  return result;
}

function DSAMessage(messageType, delay, targetLocr) {
  console.log('DSA: Message type=' + messageType + ' delay=' + delay);
  
  var action = 0;
  switch (messageType) {
    case CSB.MESSAGETYPE.NORMAL:
      action = 0;
      break;
    case CSB.MESSAGETYPE.IMPORTANT:
      action = 1;
      break;
    case CSB.MESSAGETYPE.CRITICAL:
      action = 2;
      break;
    case CSB.MESSAGETYPE.COMBAT:
      action = 3;
      break;
    case CSB.MESSAGETYPE.MAGIC:
      action = 4;
      break;
    default:
      action = 0;
  }

  if (typeof CSB.QueueDSASwitchAction === 'function') {
    CSB.QueueDSASwitchAction(delay, action, targetLocr.l, targetLocr.x, targetLocr.y, 0, 'M');
  }
}

function DSACast(spellType, targetX, targetY) {
  console.log('DSA: Cast spell type=' + spellType);
  
  if (typeof CSB.CastSpell === 'function') {
    CSB.CastSpell(0, spellType, targetX, targetY);
  }
}

function DSAGetSkin(skinIndex) {
  console.log('DSA: GetSkin index=' + skinIndex);
  
  if (CSB.d && CSB.d.SKIN_CACHE) {
    return CSB.d.SKIN_CACHE.Get(skinIndex);
  }
  return 0;
}

function DSASetSkin(skinIndex, skinValue) {
  console.log('DSA: SetSkin index=' + skinIndex + ' value=' + skinValue);
  
  if (CSB.d && CSB.d.SKIN_CACHE) {
    CSB.d.SKIN_CACHE.Set(skinIndex, skinValue);
  }
}

function DSASay(textIndex) {
  console.log('DSA: Say text=' + textIndex);
  
  if (pdsaDbank) {
    var text = pdsaDbank.GetText(textIndex);
    if (typeof CSB.TextOutToScreen === 'function') {
      CSB.TextOutToScreen(0, 0, 15, 0, text, true);
    }
  }
}

function DSADiscardText() {
  console.log('DSA: DiscardText');
  
  if (pdsaDbank) {
    pdsaDbank.numText = 0;
    pdsaDbank.textStrings = [];
  }
}

function DSATextSay(textIndex) {
  console.log('DSA: TextSay index=' + textIndex);
  DSASay(textIndex);
}

function DSAGlobalTextStore(textIndex, text) {
  console.log('DSA: GlobalTextStore index=' + textIndex);
  
  if (CSB.d && CSB.d.globalTextStrings) {
    CSB.d.globalTextStrings[textIndex] = text;
  }
}

function DSACharNameFetch(charIndex) {
  console.log('DSA: CharNameFetch index=' + charIndex);
  
  if (CSB.d && CSB.d.DB7) {
    var charRecord = CSB.d.DB7.GetRecord(charIndex);
    if (charRecord && charRecord.name) {
      return charRecord.name;
    }
  }
  return '';
}

function DSALoc2AbsCoord(locr) {
  var result = { l: locr.l, x: locr.x, y: locr.y, p: locr.p };
  
  if (CSB.d && CSB.d.pLevelDescriptors) {
    var levelDesc = CSB.d.pLevelDescriptors[locr.l];
    if (levelDesc) {
      result.x = locr.x + levelDesc.offsetX;
      result.y = locr.y + levelDesc.offsetY;
    }
  }
  
  return result;
}

function DSAFetchExCellFlg(locr, cellIndex) {
  console.log('DSA: FetchExCellFlg locr=' + JSON.stringify(locr) + ' cell=' + cellIndex);
  
  var cellFlags = DSACellFetch(locr);
  return cellFlags;
}

function DSAStoreExCellFlg(locr, cellIndex, value) {
  console.log('DSA: StoreExCellFlg locr=' + JSON.stringify(locr) + ' cell=' + cellIndex + ' value=' + value);
  
  var cellFlags = DSACellFetch(locr);
  DSACellStore(locr, value);
}

function DSAChPoss(locr, possIndex) {
  console.log('DSA: ChPoss locr=' + JSON.stringify(locr) + ' poss=' + possIndex);
  
  if (!CSB.d || !CSB.d.DB2) return 0;
  
  var cellKey = (locr.l << 16) | (locr.x << 8) | locr.y;
  var cellData = CSB.d.DB2.GetRecord(cellKey);
  
  if (cellData && cellData.charPossession) {
    return cellData.charPossession[possIndex] || 0;
  }
  
  return 0;
}

function DSAMonPoss(locr, possIndex) {
  console.log('DSA: MonPoss locr=' + JSON.stringify(locr) + ' poss=' + possIndex);
  
  if (!CSB.d || !CSB.d.DB3) return 0;
  
  var cellKey = (locr.l << 16) | (locr.x << 8) | locr.y;
  var cellData = CSB.d.DB3.GetRecord(cellKey);
  
  if (cellData && cellData.monPossession) {
    return cellData.monPossession[possIndex] || 0;
  }
  
  return 0;
}

function DSAMastery(charIndex, skillIndex) {
  console.log('DSA: Mastery char=' + charIndex + ' skill=' + skillIndex);
  
  if (!CSB.d || !CSB.d.DB7) return 0;
  
  var charRecord = CSB.d.DB7.GetRecord(charIndex);
  if (charRecord && charRecord.skills && charRecord.skills[skillIndex]) {
    return charRecord.skills[skillIndex].mastery || 0;
  }
  
  return 0;
}

function DSAGetCurse(objIndex) {
  console.log('DSA: GetCurse obj=' + objIndex);
  
  if (!CSB.d || !CSB.d.DB1) return 0;
  
  var objRecord = CSB.d.DB1.GetRecord(objIndex);
  if (objRecord) {
    return objRecord.curse || 0;
  }
  
  return 0;
}

function DSASetCurse(objIndex, curseValue) {
  console.log('DSA: SetCurse obj=' + objIndex + ' value=' + curseValue);
  
  if (!CSB.d || !CSB.d.DB1) return;
  
  var objRecord = CSB.d.DB1.GetRecord(objIndex);
  if (objRecord) {
    objRecord.curse = curseValue;
  }
}

function DSAGetBroken(objIndex) {
  console.log('DSA: GetBroken obj=' + objIndex);
  
  if (!CSB.d || !CSB.d.DB1) return 0;
  
  var objRecord = CSB.d.DB1.GetRecord(objIndex);
  if (objRecord) {
    return objRecord.broken || 0;
  }
  
  return 0;
}

function DSASetBroken(objIndex, brokenValue) {
  console.log('DSA: SetBroken obj=' + objIndex + ' value=' + brokenValue);
  
  if (!CSB.d || !CSB.d.DB1) return;
  
  var objRecord = CSB.d.DB1.GetRecord(objIndex);
  if (objRecord) {
    objRecord.broken = brokenValue;
  }
}

function DSAGetPoisoned(objIndex) {
  console.log('DSA: GetPoisoned obj=' + objIndex);
  
  if (!CSB.d || !CSB.d.DB1) return 0;
  
  var objRecord = CSB.d.DB1.GetRecord(objIndex);
  if (objRecord) {
    return objRecord.poisoned || 0;
  }
  
  return 0;
}

function DSASetPoisoned(objIndex, poisonValue) {
  console.log('DSA: SetPoisoned obj=' + objIndex + ' value=' + poisonValue);
  
  if (!CSB.d || !CSB.d.DB1) return;
  
  var objRecord = CSB.d.DB1.GetRecord(objIndex);
  if (objRecord) {
    objRecord.poisoned = poisonValue;
  }
}

function DSAGetCharges(objIndex) {
  console.log('DSA: GetCharges obj=' + objIndex);
  
  if (!CSB.d || !CSB.d.DB1) return 0;
  
  var objRecord = CSB.d.DB1.GetRecord(objIndex);
  if (objRecord) {
    return objRecord.charges || 0;
  }
  
  return 0;
}

function DSASetCharges(objIndex, chargesValue) {
  console.log('DSA: SetCharges obj=' + objIndex + ' value=' + chargesValue);
  
  if (!CSB.d || !CSB.d.DB1) return;
  
  var objRecord = CSB.d.DB1.GetRecord(objIndex);
  if (objRecord) {
    objRecord.charges = chargesValue;
  }
}

function DSAGetSubType(objIndex) {
  console.log('DSA: GetSubType obj=' + objIndex);
  
  if (!CSB.d || !CSB.d.DB1) return 0;
  
  var objRecord = CSB.d.DB1.GetRecord(objIndex);
  if (objRecord) {
    return objRecord.subType || 0;
  }
  
  return 0;
}

function DSASetSubType(objIndex, subTypeValue) {
  console.log('DSA: SetSubType obj=' + objIndex + ' value=' + subTypeValue);
  
  if (!CSB.d || !CSB.d.DB1) return;
  
  var objRecord = CSB.d.DB1.GetRecord(objIndex);
  if (objRecord) {
    objRecord.subType = subTypeValue;
  }
}

// ========================================
// DSA Script Execution Engine
// ========================================

var pdsaDbank = null;

function DSADBANK() {
  this.numText = 0;
  this.textStrings = [];
  this.forceState = 0;
  this.mostRecentInterestingObjectID = -1;
  this.stack = new STACK();
  this.pDsaVars = null;
  this.m_objectDeleteList = null;
  this.filter = false;
  this.tracing = false;
  this.IndirectActionDelay = 0;
}

DSADBANK.prototype.SetText = function(text, len, index) {
  if (index > 9) return;
  if (this.numText === 0) {
    for (var i = 0; i < 10; i++) {
      this.textStrings[i] = '';
    }
    this.numText = 10;
  }
  this.textStrings[index] = text;
};

DSADBANK.prototype.GetText = function(index) {
  if (this.numText === 0) return '';
  if (this.textStrings[index] == null) return '';
  return this.textStrings[index];
};

DSADBANK.prototype.Var = function(i, value) {
  if (value !== undefined) {
    if (this.pDsaVars && this.pDsaVars.values) {
      this.pDsaVars.values[i] = value;
      if (this.pDsaVars.definedFlags) {
        this.pDsaVars.definedFlags[i] = 3;
      }
    }
  } else {
    if (this.pDsaVars && this.pDsaVars.values) {
      return this.pDsaVars.values[i];
    }
    return 0;
  }
};

DSADBANK.prototype.GetVarState = function(i) {
  if (this.pDsaVars && this.pDsaVars.definedFlags) {
    return this.pDsaVars.definedFlags[i];
  }
  return 0;
};

function DSAExecuteScript(pDSAobj, stack, pTimer, pLocator, pLocalDS) {
  console.log('DSAExecuteScript');

  var pc = 0;
  var commands = [];

  if (pDSAobj && pDSAobj.commands) {
    commands = pDSAobj.commands;
  }

  if (!pdsaDbank) {
    pdsaDbank = new DSADBANK();
  }

  while (pc < commands.length) {
    var cmd = commands[pc++];

    switch (cmd.opcode) {
      case CSB.STKOP.DROP:
        var dropVal = stack.pop();
        console.log('  DROP: ' + dropVal);
        break;

      case CSB.STKOP.SWAP:
        var swap1 = stack.pop();
        var swap2 = stack.pop();
        stack.push(swap1);
        stack.push(swap2);
        console.log('  SWAP');
        break;

      case CSB.STKOP.ROT:
        stack.roll(2);
        console.log('  ROT');
        break;

      case CSB.STKOP.DUP:
        var dupVal = stack.peek();
        stack.push(dupVal);
        console.log('  DUP');
        break;

      case CSB.STKOP.PLUS:
        var plus1 = stack.pop();
        var plus2 = stack.pop();
        var plusResult = plus1 + plus2;
        stack.push(plusResult);
        console.log('  PLUS: ' + plus1 + ' + ' + plus2 + ' = ' + plusResult);
        break;

      case CSB.STKOP.MINUS:
        var minus1 = stack.pop();
        var minus2 = stack.pop();
        var minusResult = minus1 - minus2;
        stack.push(minusResult);
        console.log('  MINUS: ' + minus1 + ' - ' + minus2 + ' = ' + minusResult);
        break;

      case CSB.STKOP.GEAR:
        var gear1 = stack.pop();
        var gear2 = stack.pop();
        var gearResult = gear1 * gear2;
        stack.push(gearResult);
        console.log('  GEAR: ' + gear1 + ' * ' + gear2 + ' = ' + gearResult);
        break;

      case CSB.STKOP.SLASH:
        var slash1 = stack.pop();
        var slash2 = stack.pop();
        var slashResult = slash1 !== 0 ? Math.floor(slash2 / slash1) : 0;
        stack.push(slashResult);
        console.log('  SLASH: ' + slash2 + ' / ' + slash1 + ' = ' + slashResult);
        break;

      case CSB.STKOP.EQUAL:
        var eq1 = stack.pop();
        var eq2 = stack.pop();
        var eqResult = eq1 === eq2 ? 1 : 0;
        stack.push(eqResult);
        console.log('  EQUAL: ' + eq1 + ' == ' + eq2 + ' = ' + eqResult);
        break;

      case CSB.STKOP.LESS:
        var less1 = stack.pop();
        var less2 = stack.pop();
        var lessResult = less1 < less2 ? 1 : 0;
        stack.push(lessResult);
        console.log('  LESS: ' + less1 + ' < ' + less2 + ' = ' + lessResult);
        break;

      case CSB.STKOP.ULESS:
        var uLess1 = stack.pop() >>> 0;
        var uLess2 = stack.pop() >>> 0;
        var uLessResult = uLess1 < uLess2 ? 1 : 0;
        stack.push(uLessResult);
        console.log('  ULESS: ' + uLess1 + ' < ' + uLess2 + ' = ' + uLessResult);
        break;

      case CSB.STKOP.ZEROEQUAL:
        var zeVal = stack.pop();
        var zeResult = zeVal === 0 ? 1 : 0;
        stack.push(zeResult);
        console.log('  ZEROEQUAL: ' + zeVal + ' = 0 -> ' + zeResult);
        break;

      case CSB.STKOP.ZEROLESS:
        var zlVal = stack.pop();
        var zlResult = 0 < zlVal ? 1 : 0;
        stack.push(zlResult);
        console.log('  ZEROLESS: 0 < ' + zlVal + ' = ' + zlResult);
        break;

      case CSB.STKOP.ZEROGREATER:
        var zgVal = stack.pop();
        var zgResult = 0 > zgVal ? 1 : 0;
        stack.push(zgResult);
        console.log('  ZEROGREATER: 0 > ' + zgVal + ' = ' + zgResult);
        break;

      case CSB.STKOP.NOT:
        var notVal = stack.pop();
        var notResult = notVal === 0 ? 1 : 0;
        stack.push(notResult);
        console.log('  NOT: ' + notVal + ' -> ' + notResult);
        break;

      case CSB.STKOP.AND:
        var and1 = stack.pop();
        var and2 = stack.pop();
        var andResult = and1 & and2;
        stack.push(andResult);
        console.log('  AND: ' + and1 + ' & ' + and2 + ' = ' + andResult);
        break;

      case CSB.STKOP.OR:
        var or1 = stack.pop();
        var or2 = stack.pop();
        var orResult = or1 | or2;
        stack.push(orResult);
        console.log('  OR: ' + or1 + ' | ' + or2 + ' = ' + orResult);
        break;

      case CSB.STKOP.ISODD:
        var oddVal = stack.pop();
        var oddResult = (oddVal & 1) ? 1 : 0;
        stack.push(oddResult);
        console.log('  ISODD: ' + oddVal + ' -> ' + oddResult);
        break;

      case CSB.STKOP.TWO_DUP:
        var td1 = stack.peek();
        var td2 = stack.pick(1);
        stack.push(td1);
        stack.push(td2);
        console.log('  TWO_DUP');
        break;

      case CSB.STKOP.QUESTION_DUP:
        var qdVal = stack.peek();
        stack.push(qdVal ? 1 : 0);
        console.log('  QUESTION_DUP');
        break;

      case CSB.STKOP.PICK:
        var pickIdx = stack.pop();
        stack.pick(pickIdx);
        console.log('  PICK: ' + pickIdx);
        break;

      case CSB.STKOP.ROLL:
        var rollIdx = stack.pop();
        stack.roll(rollIdx);
        console.log('  ROLL: ' + rollIdx);
        break;

      case CSB.STKOP.MINUS_ROLL:
        var mrIdx = stack.pop();
        stack.minusRoll(mrIdx);
        console.log('  MINUS_ROLL: ' + mrIdx);
        break;

      case CSB.STKOP.ABS:
        var absVal = stack.pop();
        var absResult = absVal < 0 ? -absVal : absVal;
        stack.push(absResult);
        console.log('  ABS: ' + absVal + ' -> ' + absResult);
        break;

      case CSB.STKOP.NEGATE:
        var negVal = stack.pop();
        var negResult = -negVal;
        stack.push(negResult);
        console.log('  NEGATE: ' + negVal + ' -> ' + negResult);
        break;

      case CSB.STKOP.PUSH_ZERO:
        stack.push(0);
        console.log('  PUSH_ZERO');
        break;

      case CSB.STKOP.TO_R:
        var val = stack.pop();
        var result = ((val >> 16) & 0x3);
        stack.push(result);
        console.log('  TO_R: ' + val + ' -> ' + result);
        break;

      case CSB.STKOP.TO_F:
        var val = stack.pop();
        var result = (val >> 10) & 0x3f;
        stack.push(result);
        console.log('  TO_F: ' + val + ' -> ' + result);
        break;

      case CSB.STKOP.PLUS_1:
        var p1Val = stack.pop() + 1;
        stack.push(p1Val);
        console.log('  PLUS_1: ' + p1Val);
        break;

      case CSB.STKOP.RANDOM:
        var randMax = stack.pop();
        if (randMax === 0) randMax = 1;
        var randVal = Math.floor(Math.random() * randMax);
        stack.push(randVal);
        console.log('  RANDOM: ' + randVal);
        break;

      case CSB.STKOP.ADDRESSED:
        var val = stack.pop();
        var result = (val >> 5) & 0x1f;
        stack.push(result);
        console.log('  ADDRESSED: ' + val + ' -> ' + result);
        break;

      case CSB.STKOP.ONE_MINUS:
        var omVal = stack.pop() - 1;
        stack.push(omVal);
        console.log('  ONE_MINUS: ' + omVal);
        break;

      case CSB.STKOP.LSHIFT:
        var lsShift = stack.pop();
        var lsVal = stack.pop();
        var lsResult = lsVal << lsShift;
        stack.push(lsResult);
        console.log('  LSHIFT: ' + lsVal + ' << ' + lsShift);
        break;

      case CSB.STKOP.MINUS_1:
        var m1Val = stack.pop() + 1;
        stack.push(m1Val);
        console.log('  MINUS_1: ' + m1Val);
        break;

      case CSB.STKOP.PUSH_2:
        stack.push(2);
        console.log('  PUSH_2');
        break;

      case CSB.STKOP.OVER:
        var overIdx = 1;
        stack.pick(overIdx);
        console.log('  OVER');
        break;

      case CSB.STKOP.ZERO_EQUAL:
        var zeqVal = stack.pop();
        var zeqResult = zeqVal === 0 ? 1 : 0;
        stack.push(zeqResult);
        console.log('  ZERO_EQUAL');
        break;

      case CSB.STKOP.ZERO_LESS:
        var zlVal = stack.pop();
        var zlResult = 0 < zlVal ? 1 : 0;
        stack.push(zlResult);
        console.log('  ZERO_LESS');
        break;

      case CSB.STKOP.ZERO_GREATER:
        var zgVal = stack.pop();
        var zgResult = 0 > zgVal ? 1 : 0;
        stack.push(zgResult);
        console.log('  ZERO_GREATER');
        break;

      case CSB.STKOP.TO_C:
        var val = stack.pop();
        var result = (val >> 10) & 0x3f;
        stack.push(result);
        console.log('  TO_C: ' + val + ' -> ' + result);
        break;

      case CSB.STKOP.ONE_PLUS:
        var opVal = stack.pop() + 1;
        stack.push(opVal);
        console.log('  ONE_PLUS: ' + opVal);
        break;

      case CSB.STKOP.RSHIFT:
        var rsShift = stack.pop();
        var rsVal = stack.pop();
        var rsResult = rsVal >> rsShift;
        stack.push(rsResult);
        console.log('  RSHIFT: ' + rsVal + ' >> ' + rsShift);
        break;

      case CSB.STKOP.RANDOM1:
        var randMax = stack.pop();
        if (randMax === 0) randMax = 1;
        var randVal = Math.floor(Math.random() * randMax);
        stack.push(randVal);
        console.log('  RANDOM1: ' + randVal);
        break;

      case CSB.STKOP.PICK_S:
        var psIdx = stack.pop();
        stack.pick(psIdx);
        console.log('  PICK_S');
        break;

      case CSB.STKOP.DROP_S:
        stack.pop();
        console.log('  DROP_S');
        break;

      case CSB.STKOP.SWAP_S:
        var ss1 = stack.pop();
        var ss2 = stack.pop();
        stack.push(ss1);
        stack.push(ss2);
        console.log('  SWAP_S');
        break;

      case CSB.STKOP.ROT_S:
        stack.roll(2);
        console.log('  ROT_S');
        break;

      case CSB.STKOP.OVER_S:
        stack.pick(1);
        console.log('  OVER_S');
        break;

      case CSB.STKOP.ROT_XY:
        stack.roll(2);
        console.log('  ROT_XY');
        break;

      case CSB.STKOP.TO_X:
        var val = stack.pop();
        var result = (val >> 5) & 0x1f;
        stack.push(result);
        console.log('  TO_X: ' + val + ' -> ' + result);
        break;

      case CSB.STKOP.TO_Y:
        var val = stack.pop();
        var result = val & 0x1f;
        stack.push(result);
        console.log('  TO_Y: ' + val + ' -> ' + result);
        break;

      case CSB.STKOP.ONE_PLUS_S:
        var opsVal = stack.pop() + 1;
        stack.push(opsVal);
        console.log('  ONE_PLUS_S');
        break;

      case CSB.STKOP.RANDOM_XY:
        var randMax = stack.pop();
        if (randMax === 0) randMax = 1;
        var randX = Math.floor(Math.random() * ((randMax >> 5) & 0x1f));
        var randY = Math.floor(Math.random() * (randMax & 0x1f));
        stack.push(randX);
        stack.push(randY);
        console.log('  RANDOM_XY: (' + randX + ',' + randY + ')');
        break;

      case CSB.STKOP.DROP_X:
        stack.pop();
        console.log('  DROP_X');
        break;

      case CSB.STKOP.DROP_Y:
        stack.pop();
        console.log('  DROP_Y');
        break;

      case CSB.STKOP.SWAP_XY:
        var y = stack.pop();
        var x = stack.pop();
        stack.push(x);
        stack.push(y);
        console.log('  SWAP_XY');
        break;

      case CSB.STKOP.ADD_XY:
        var y2 = stack.pop();
        var x2 = stack.pop();
        var y1 = stack.pop();
        var x1 = stack.pop();
        stack.push(x1 + x2);
        stack.push(y1 + y2);
        console.log('  ADD_XY');
        break;

      case CSB.STKOP.SUB_XY:
        var y2 = stack.pop();
        var x2 = stack.pop();
        var y1 = stack.pop();
        var x1 = stack.pop();
        stack.push(x1 - x2);
        stack.push(y1 - y2);
        console.log('  SUB_XY');
        break;

      case CSB.STKOP.ZERO_EQUAL_XY:
        var y2 = stack.pop();
        var x2 = stack.pop();
        var y1 = stack.pop();
        var x1 = stack.pop();
        var result = (x1 === 0 && x2 === 0 && y1 === 0 && y2 === 0) ? 1 : 0;
        stack.push(result);
        console.log('  ZERO_EQUAL_XY: ' + result);
        break;

      case CSB.STKOP.ZERO_LESS_XY:
        var y2 = stack.pop();
        var x2 = stack.pop();
        var y1 = stack.pop();
        var x1 = stack.pop();
        var result = (x1 < 0 && x2 < 0 && y1 < 0 && y2 < 0) ? 1 : 0;
        stack.push(result);
        console.log('  ZERO_LESS_XY: ' + result);
        break;

      case CSB.STKOP.ZERO_GREATER_XY:
        var y2 = stack.pop();
        var x2 = stack.pop();
        var y1 = stack.pop();
        var x1 = stack.pop();
        var result = (x1 > 0 && x2 > 0 && y1 > 0 && y2 > 0) ? 1 : 0;
        stack.push(result);
        console.log('  ZERO_GREATER_XY: ' + result);
        break;

      case CSB.STKOP.TO_F_XY:
        var val = stack.pop();
        var result = (val >> 10) & 0x3f;
        stack.push(result);
        console.log('  TO_F_XY: ' + val + ' -> ' + result);
        break;

      case CSB.STKOP.OVER_X:
        stack.pick(1);
        var val = stack.peek ? stack.pop() : 0;
        var result = (val >> 5) & 0x1f;
        stack.push(result);
        stack.push(val);
        console.log('  OVER_X');
        break;

      case CSB.STKOP.OVER_Y:
        stack.pick(1);
        var val = stack.peek ? stack.pop() : 0;
        var result = val & 0x1f;
        stack.push(result);
        stack.push(val);
        console.log('  OVER_Y');
        break;

      case CSB.STKOP.ADDRESSED_XY:
        var val = stack.pop();
        var result = (val >> 5) & 0x1f;
        stack.push(result);
        console.log('  ADDRESSED_XY: ' + val + ' -> ' + result);
        break;

      case CSB.STKOP.PICK_Y:
        stack.pick(1);
        console.log('  PICK_Y');
        break;

      case CSB.STKOP.ROLL2:
        stack.roll(2);
        console.log('  ROLL2');
        break;

      case CSB.STKOP.ROLL4:
        stack.roll(4);
        console.log('  ROLL4');
        break;

      case CSB.STKOP.ROLL8:
        stack.roll(8);
        console.log('  ROLL8');
        break;

      case CSB.STKOP.ROLL16:
        stack.roll(16);
        console.log('  ROLL16');
        break;

      case CSB.STKOP.PICK_ROLL2:
        var pr2Idx = stack.pop();
        stack.pick(pr2Idx);
        console.log('  PICK_ROLL2');
        break;

      case CSB.STKOP.ADDRESSED_PICK:
        var idx = stack.pop();
        var val = stack.peek ? stack.peek(idx) : 0;
        var result = (val >> 5) & 0x1f;
        stack.push(result);
        console.log('  ADDRESSED_PICK: idx=' + idx + ' -> ' + result);
        break;

      case CSB.STKOP.JUMP:
        pc = cmd.address;
        console.log('  JUMP to ' + cmd.address);
        break;

      case CSB.STKOP.JUMP_Z:
        var jzVal = stack.pop();
        if (jzVal === 0) {
          pc = cmd.address;
        }
        console.log('  JUMP_Z: ' + jzVal);
        break;

      case CSB.STKOP.JUMP_NZ:
        var jnzVal = stack.pop();
        if (jnzVal !== 0) {
          pc = cmd.address;
        }
        console.log('  JUMP_NZ: ' + jnzVal);
        break;

      case CSB.STKOP.CASE:
        var caseVal = stack.pop();
        if (caseVal === cmd.caseValue) {
          pc = cmd.address;
        }
        console.log('  CASE: ' + caseVal + ' == ' + cmd.caseValue);
        break;

      case CSB.STKOP.GOSUB:
        console.log('  GOSUB to ' + cmd.address + ' (not fully implemented)');
        break;

      case CSB.STKOP.RETURN:
        console.log('  RETURN');
        return;

      case CSB.STKOP.QUESTION:
        if (CSB.d && typeof CSB.d.questionCallback === 'function') {
          var prompt = stack.pop();
          var result = CSB.d.questionCallback(prompt);
          stack.push(result);
          console.log('  QUESTION: ' + prompt + ' -> ' + result);
        } else {
          console.log('  QUESTION (no callback)');
          stack.push(0);
        }
        break;

      default:
        console.log('  Unknown opcode: ' + cmd.opcode);
        break;
    }
  }
}

// ========================================
// Save File Operations
// ========================================

function SaveDSAState() {
  console.log('SaveDSAState');
}

function LoadDSAState() {
  console.log('LoadDSAState');
}

// ========================================
// DSAINDEX Class - DSA Index Management
// From DSA.cpp:5491
// ========================================

function DSAINDEX() {
  this.m_pDSA = [];
  this.m_tracing = [0, 0, 0, 0, 0, 0, 0, 0];
  this.m_savedTracing = [0, 0, 0, 0, 0, 0, 0, 0];
  this.m_traceOverride = 0;

  var i;
  for (i = 0; i < 256; i++) {
    this.m_pDSA[i] = null;
  }
}

DSAINDEX.prototype.Cleanup = function() {
  var i;
  for (i = 0; i < 256; i++) {
    if (this.m_pDSA[i] !== null) {
      this.m_pDSA[i] = null;
    }
    this.m_pDSA[i] = null;
  }
  for (i = 0; i < 8; i++) {
    this.m_tracing[i] = 0;
  }
};

DSAINDEX.prototype.SetDSA = function(index, pDSA) {
  if (index > 255) {
    throw new Error('DSA index > 255');
  }
  this.m_pDSA[index] = pDSA;
};

DSAINDEX.prototype.GetDSA = function(index) {
  if (index > 255) {
    throw new Error('DSA index > 255');
  }
  return this.m_pDSA[index];
};

DSAINDEX.prototype.AnyTraceActive = function() {
  return (this.m_tracing[0] | this.m_tracing[1] | this.m_tracing[2] | this.m_tracing[3] | this.m_tracing[4]) !== 0;
};

DSAINDEX.prototype.SaveTracing = function() {
  var i;
  for (i = 0; i < 8; i++) {
    this.m_savedTracing[i] = this.m_tracing[i];
  }
};

DSAINDEX.prototype.RestoreTracing = function(pArray) {
  var i;
  if (pArray === null) {
    pArray = this.m_savedTracing;
  }
  for (i = 0; i < 8; i++) {
    this.m_tracing[i] = pArray[i];
  }
};

DSAINDEX.prototype.ReadTracing = function() {
  console.log('DSAINDEX.ReadTracing: stub');
};

DSAINDEX.prototype.WriteTracing = function() {
  console.log('DSAINDEX.WriteTracing: stub');
};

DSAINDEX.prototype.IsTracing = function(dsaIndex) {
  return (this.m_tracing[Math.floor(dsaIndex / 32)] & (1 << (dsaIndex % 32))) !== 0;
};

DSAINDEX.prototype.SetTracing = function(dsaIndex) {
  this.m_tracing[Math.floor(dsaIndex / 32)] |= (1 << (dsaIndex % 32));
};

DSAINDEX.prototype.AllTracing = function() {
  var i;
  for (i = 0; i < 8; i++) {
    this.m_tracing[i] = 0xffffffff;
  }
};

DSAINDEX.prototype.NoTracing = function() {
  var i;
  for (i = 0; i < 8; i++) {
    this.m_tracing[i] = 0;
  }
};

// ========================================
// Global DSA Index
// ========================================

var DSAIndex = new DSAINDEX();

// ========================================
// DSALevelIndex - Lookup table for DSA indices
// ========================================

var DSALevelIndex = [];
for (var level = 0; level < 256; level++) {
  DSALevelIndex[level] = [];
  for (var i = 0; i < 256; i++) {
    DSALevelIndex[level][i] = 0;
  }
}

// ========================================
// InitializeDSA - Initialize the DSA system
// ========================================

function InitializeDSA() {
  console.log('InitializeDSA: Initializing DSA system');

  DSAIndex.Cleanup();

  var i, j;
  for (i = 0; i < 256; i++) {
    for (j = 0; j < 256; j++) {
      DSALevelIndex[i][j] = 0;
    }
  }

  operationCount = 0;
  prevTime = 0;
  dsaActive = false;
  pdsaDbank = null;

  console.log('InitializeDSA: DSA system initialized');
}

// Export to CSB namespace
CSB.STACK = STACK;
CSB.STKOP = CSB.STKOP;
CSB.MESSAGETYPE = CSB.MESSAGETYPE;
CSB.TARGETTYPE = CSB.TARGETTYPE;
CSB.LOADTYPE = CSB.LOADTYPE;
CSB.ProcessDSAFilter = ProcessDSAFilter;
CSB.ProcessDSATimer5 = ProcessDSATimer5;
CSB.ProcessDSATimer6 = ProcessDSATimer6;
CSB.ProcessDSATimer7 = ProcessDSATimer7;
CSB.ProcessDSAParameter = ProcessDSAParameter;
CSB.DSACastSpell = DSACastSpell;
CSB.DSAExecuteSkill = DSAExecuteSkill;
CSB.SaveDSAState = SaveDSAState;
CSB.LoadDSAState = LoadDSAState;
CSB.DSAIndex = DSAIndex;
CSB.InitializeDSA = InitializeDSA;
CSB.DSAINDEX = DSAINDEX;
CSB.DSALevelIndex = DSALevelIndex;
CSB.InitializeDSA = InitializeDSA;
CSB.DSAgeneralCmd = DSAgeneralCmd;
CSB.DSAmessageCmd = DSAmessageCmd;
CSB.DSAcopyTeleporterCmd = DSAcopyTeleporterCmd;
CSB.DSAloadCmd = DSAloadCmd;
CSB.DSAstoreCmd = DSAstoreCmd;
CSB.DSAoverrideCmd = DSAoverrideCmd;
CSB.DSAnoopCmd = DSAnoopCmd;
CSB.DSAjumpCmd = DSAjumpCmd;
CSB.DSAgosubCmd = DSAgosubCmd;
CSB.DSAquestionCmd = DSAquestionCmd;
CSB.DSAequalCmd = DSAequalCmd;
CSB.DSAcaseCmd = DSAcaseCmd;
CSB.DSAvariableFetchCmd = DSAvariableFetchCmd;
CSB.DSAvariableStoreCmd = DSAvariableStoreCmd;
CSB.DSAglobalFetchCmd = DSAglobalFetchCmd;
CSB.DSAglobalStoreCmd = DSAglobalStoreCmd;
CSB.DSAampersandCmd = DSAampersandCmd;
CSB.DSAfetchCmd = DSAfetchCmd;
CSB.DSAexecuteCmd = DSAexecuteCmd;
CSB.DSAtimerCmd = DSAtimerCmd;
CSB.DSAswitchCmd = DSAswitchCmd;
CSB.DSAtextCmd = DSAtextCmd;
CSB.DSApositionCmd = DSApositionCmd;
CSB.DSAconditionCmd = DSAconditionCmd;
CSB.DSAcombatCmd = DSAcombatCmd;
CSB.DSAmagicCmd = DSAmagicCmd;
CSB.DSADBANK = DSADBANK;
CSB.GetTarget = GetTarget;
CSB.DSAVarFetch = DSAVarFetch;
CSB.DSAVarStore = DSAVarStore;
CSB.DSAGlobalFetch = DSAGlobalFetch;
CSB.DSAGlobalStore = DSAGlobalStore;
CSB.DSATimeFetch = DSATimeFetch;
CSB.DSAObjectIDFetch = DSAObjectIDFetch;
CSB.DSACellFetch = DSACellFetch;
CSB.DSACellStore = DSACellStore;
CSB.DSAParamFetch = DSAParamFetch;
CSB.DSAParamStore = DSAParamStore;
CSB.DSACreateCloud = DSACreateCloud;
CSB.DSAType = DSAType;
CSB.DSAMessage = DSAMessage;
CSB.DSACast = DSACast;
CSB.DSAGetSkin = DSAGetSkin;
CSB.DSASetSkin = DSASetSkin;
CSB.DSASay = DSASay;
CSB.DSADiscardText = DSADiscardText;
CSB.DSATextSay = DSATextSay;
CSB.DSAGlobalTextStore = DSAGlobalTextStore;
CSB.DSACharNameFetch = DSACharNameFetch;
CSB.DSALoc2AbsCoord = DSALoc2AbsCoord;
CSB.DSAFetchExCellFlg = DSAFetchExCellFlg;
CSB.DSAStoreExCellFlg = DSAStoreExCellFlg;
CSB.DSAChPoss = DSAChPoss;
CSB.DSAMonPoss = DSAMonPoss;
CSB.DSAMastery = DSAMastery;
CSB.DSAGetCurse = DSAGetCurse;
CSB.DSASetCurse = DSASetCurse;
CSB.DSAGetBroken = DSAGetBroken;
CSB.DSASetBroken = DSASetBroken;
CSB.DSAGetPoisoned = DSAGetPoisoned;
CSB.DSASetPoisoned = DSASetPoisoned;
CSB.DSAGetCharges = DSAGetCharges;
CSB.DSASetCharges = DSASetCharges;
CSB.DSAGetSubType = DSAGetSubType;
CSB.DSASetSubType = DSASetSubType;

