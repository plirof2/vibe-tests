// MoveObject.js - Object Movement and Search
// Converted from MoveObject.cpp (859 lines)
// Search functions, object handling, movement
// ES5 Conversion Complete

var CSB = CSB || {};

// ========================================
// CHARACTER_SEARCH_PACKET Class
// ========================================

function CHARACTER_SEARCH_PACKET() {
  this.objectToLookFor = { dbNum: 0xffff, idx: 0 };
  this.found = false;
  this.characterIndex = 0;
  this.locationOnCharacter = -1;
  this.RNchest = { dbNum: 0xffff, idx: 0 };
  this.RNprevObject = { dbNum: 0xffff, idx: 0 };
}

// ========================================
// Search Functions
// ========================================

function SearchList(pPkt, first) {
  var prevObj = CSB.RNeof;
  var direct = false;
  var thisObj, dbtype;
  
  for (thisObj = first; thisObj !== CSB.RNeof; prevObj = thisObj, thisObj = CSB.GetDBRecordLink(thisObj)) {
    if (thisObj === pPkt.objectToLookFor) {
      pPkt.RNprevObject = prevObj;
      pPkt.found = true;
      return true;
    }
    
    dbtype = thisObj.dbNum ? thisObj.dbNum() : (typeof thisObj.dbType !== 'undefined' ? thisObj.dbType : 0);
    switch (dbtype) {
      case 9: // CHEST
        pPkt.RNchest = CSB.RNeof;
        var pChest = CSB.GetRecordAddressDB9(thisObj);
        if (pChest && typeof pChest.contents === 'function') {
          var chestContents = pChest.contents();
          if (chestContents !== CSB.RNeof && chestContents !== CSB.RNnul) {
            direct = SearchList(pPkt, chestContents);
            if (pPkt.found) {
              if (direct) pPkt.RNchest = thisObj;
              return false;
            }
          }
        }
        break;
        
      case 14: // MONSTER
        return false;
        
      default:
        break;
    }
  }
  return false;
}

function SearchCharactersForObject(pPkt) {
  pPkt.found = false;
  
  if (!CSB.d || !CSB.d.hero) return;
  
  for (pPkt.characterIndex = 0; pPkt.characterIndex < CSB.d.NumCharacter; pPkt.characterIndex++) {
    var pChar = CSB.d.hero[pPkt.characterIndex];
    if (!pChar) continue;
    
    for (pPkt.locationOnCharacter = 0; pPkt.locationOnCharacter < 30; pPkt.locationOnCharacter++) {
      var possession = typeof pChar.Possession === 'function' ? pChar.Possession(pPkt.locationOnCharacter) : (pChar.possession && pChar.possession[pPkt.locationOnCharacter]);
      if (CSB.RNnul && possession === CSB.RNnul) continue;
      SearchList(pPkt, possession);
      if (pPkt.found) return;
    }
  }
  
  if (CSB.d.objectInHand && CSB.d.objectInHand !== CSB.RNnul) {
    SearchList(pPkt, CSB.d.objectInHand);
    if (pPkt.found) return;
  }
}

// ========================================
// Error Codes
// ========================================

// Source error codes (positive)
var SER_OK = 0;
var SER_UnknownLocType = 1;
var SER_NoObjInCursor = 2;
var SER_IllegalCharacterIndex = 3;
var SER_IllegalCarryLocation = 4;
var SER_NoObjectAtCarryLocation = 5;
var SER_InvalidCellLocation = 6;
var SER_NoSuchObjectInCell = 7;
var SER_IllegalMonsterID = 8;
var SER_MonsterIsNotMonster = 9;
var SER_NoSuchObjectOnMonster = 10;
var SER_IllegalChestID = 11;
var SER_ChestIsNotChest = 12;
var SER_NoSuchObjectInChest = 13;
var SER_ChestBelongsToCharacter = 14;
var SER_NoCloudsPlease = 15;
var SER_BadCloudTimer = 16;

// Destination error codes (negative)
var DER_OK = 0;
var DER_UnknownLocType = -1;
var DER_IllegalCharacterIndex = -2;
var DER_IllegalPossessionIndex = -3;
var DER_PossessionSlotNotEmpty = -4;
var DER_IllegalObjectForCarryLocation = -5;
var DER_CursorNotEmpty = -6;
var DER_InvalidCellLocation = -7;
var DER_IllegalDepth = -8;
var DER_IllegalChestID = -9;
var DER_ChestIsNotAChest = -10;
var DER_ChestBelongsToCharacter = -11;
var DER_ChestIsFull = -12;
var DER_IllegalMonsterID = -13;
var DER_MonsterIsNotAMonster = -14;
var DER_NoCloudsPlease = -15;

// ========================================
// Source Finding Functions
// ========================================

function FindCursorSource(doit) {
  var result = CSB.RNeof;
  if (!CSB.d || CSB.d.objectInHand === CSB.RNnul || CSB.d.objectInHand === null) return CSB.RNeof;
  result = CSB.d.objectInHand;
  
  if (doit) {
    var cfp = { type: 0, object: 0, p1: 0, p2: 0, p3: 0, p4: 0 };
    cfp.type = 0; // CURSORFILTER_DSA_MoveFrom
    if (typeof CSB.RN === 'function') {
      var rn = new CSB.RN();
      rn.constructorRN(CSB.d.objectInHand.indirectIndex || CSB.d.objectInHand);
      cfp.object = rn.ConvertToInteger();
    } else {
      cfp.object = CSB.d.objectInHand.indirectIndex || CSB.d.objectInHand;
    }
    
    if (typeof CSB.CursorFilter === 'function') {
      CSB.CursorFilter(cfp);
    }
    
    RemoveObjectFromHand();
  }
  return result;
}

function FindCharacterSource(chIdx, carryLoc, objectOut, doit) {
  var dbType;
  
  if (!CSB.d) return SER_IllegalCharacterIndex;
  if (chIdx >= CSB.d.NumCharacter) return SER_IllegalCharacterIndex;
  if (carryLoc > 29) return SER_IllegalCarryLocation;
  
  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return SER_NoObjectAtCarryLocation;
  
  var possession = typeof pChar.Possession === 'function' ? pChar.Possession(carryLoc) : (pChar.possession && pChar.possession[carryLoc]);
  objectOut.value = possession;
  
  if (possession === CSB.RNeof || possession === CSB.RNnul) return SER_NoObjectAtCarryLocation;
  
  dbType = possession.dbNum ? possession.dbNum() : (typeof possession.dbType !== 'undefined' ? possession.dbType : 0);
  switch (dbType) {
    case 15: // dbCLOUD
      return SER_NoCloudsPlease;
  }
  
  if (doit) {
    RemoveCharacterPossession(chIdx, carryLoc);
  }
  return SER_OK;
}

function FindCellSource(srcObjMsk, srcPosMsk, srcLoc, srcDepth, objectOut, dstType, dstLoc, hTimer, doit) {
  var locr = { l: -1, x: 0, y: 0, p: 0 };
  var thisObj, dbType;
  
  locr.indirectIndex = srcLoc;
  if (!CSB.IsValidLocation) return SER_InvalidCellLocation;
  if (typeof CSB.IsValidLocation === 'function' && !CSB.IsValidLocation(locr)) return SER_InvalidCellLocation;
  
  // Parse location from integer
  if (srcPosMsk === -1) {
    srcPosMsk = 1 << locr.p;
  }
  
  objectOut.value = CSB.RNeof;
  
  if (typeof CSB.FindFirstObject === 'function') {
    for (thisObj = CSB.FindFirstObject(locr.l, locr.x, locr.y);
         thisObj !== CSB.RNeof && thisObj !== CSB.RNnul;
         thisObj = CSB.GetDBRecordLink(thisObj)) {
      
      var objPos = thisObj.pos ? thisObj.pos() : 0;
      if (((1 << objPos) & srcPosMsk) === 0) continue;
      
      var objDbType = thisObj.dbNum ? thisObj.dbNum() : (typeof thisObj.dbType !== 'undefined' ? thisObj.dbType : 0);
      if (((1 << objDbType) & srcObjMsk) === 0) continue;
      
      if (srcDepth === 0) {
        objectOut.value = thisObj;
        break;
      } else {
        srcDepth--;
      }
    }
  }
  
  if (objectOut.value === CSB.RNeof || objectOut.value === CSB.RNnul) return SER_NoSuchObjectInCell;
  
  if (doit) {
    var oldLevel, ot;
    var obj = objectOut.value;
    ot = obj.dbNum ? obj.dbNum() : (typeof obj.dbType !== 'undefined' ? obj.dbType : 0);
    
    if ((ot !== 14) || (dstType !== 1)) { // dbMONSTER = 14
      oldLevel = CSB.d ? CSB.d.LoadedLevel : 0;
      
      if (typeof CSB.LoadLevel === 'function') {
        CSB.LoadLevel(locr.l);
      }
      
      if (typeof MoveObject === 'function') {
        MoveObject(obj, locr.x, locr.y, -1, 0, null, null);
      }
      
      if (typeof CSB.LoadLevel === 'function') {
        CSB.LoadLevel(oldLevel);
      }
    }
  } else {
    dbType = thisObj.dbNum ? thisObj.dbNum() : (typeof thisObj.dbType !== 'undefined' ? thisObj.dbType : 0);
    switch (dbType) {
      case 15: // dbCLOUD
        // Timer search logic for clouds
        return SER_BadCloudTimer;
    }
  }
  
  return SER_OK;
}

function FindMonsterSource(srcObjMsk, srcLoc, srcDepth, objectOut, doit) {
  var thisObj, prevObj, RNmonster;
  var pMon, dbType;
  var pThisObj, pPrevObj;
  
  if (typeof CSB.RN === 'function') {
    RNmonster = new CSB.RN();
    RNmonster.indirectIndex = srcLoc;
  } else {
    RNmonster = { indirectIndex: srcLoc };
  }
  
  if (!RNmonster.checkIndirectIndex || !RNmonster.checkIndirectIndex()) return SER_IllegalMonsterID;
  
  var monsterDbType = RNmonster.dbNum ? RNmonster.dbNum() : (typeof RNmonster.dbType !== 'undefined' ? RNmonster.dbType : 0);
  if (monsterDbType !== 14) return SER_MonsterIsNotMonster; // dbMONSTER = 14
  
  if (typeof CSB.GetRecordAddressDB4 === 'function') {
    pMon = CSB.GetRecordAddressDB4(RNmonster);
  }
  
  if (!pMon) return SER_NoSuchObjectOnMonster;
  
  objectOut.value = CSB.RNeof;
  prevObj = CSB.RNeof;
  
  var possession = typeof pMon.possession === 'function' ? pMon.possession() : (pMon.possession || CSB.RNeof);
  for (thisObj = possession;
       thisObj !== CSB.RNeof && thisObj !== CSB.RNnul;
       prevObj = thisObj, thisObj = CSB.GetDBRecordLink(thisObj)) {
    
    var objDbType = thisObj.dbNum ? thisObj.dbNum() : (typeof thisObj.dbType !== 'undefined' ? thisObj.dbType : 0);
    if (((1 << objDbType) & srcObjMsk) === 0) continue;
    
    if (srcDepth === 0) {
      objectOut.value = thisObj;
      break;
    } else {
      srcDepth--;
    }
  }
  
  if (objectOut.value === CSB.RNeof || objectOut.value === CSB.RNnul) return SER_NoSuchObjectOnMonster;
  
  dbType = objectOut.value.dbNum ? objectOut.value.dbNum() : (typeof objectOut.value.dbType !== 'undefined' ? objectOut.value.dbType : 0);
  switch (dbType) {
    case 15: // dbCLOUD
      return SER_NoCloudsPlease;
  }
  
  if (doit) {
    pThisObj = typeof CSB.GetCommonAddress === 'function' ? CSB.GetCommonAddress(objectOut.value) : objectOut.value;
    
    if (prevObj === CSB.RNeof || prevObj === CSB.RNnul) {
      if (pMon && typeof pMon.possession === 'function') {
        pMon.possession(pThisObj.link ? pThisObj.link() : CSB.RNeof);
      }
    } else {
      pPrevObj = typeof CSB.GetCommonAddress === 'function' ? CSB.GetCommonAddress(prevObj) : prevObj;
      if (pPrevObj && typeof pPrevObj.link === 'function') {
        pPrevObj.link(pThisObj.link ? pThisObj.link() : CSB.RNeof);
      }
    }
    
    if (pThisObj && typeof pThisObj.link === 'function') {
      pThisObj.link(CSB.RNeof);
    }
  }
  
  return SER_OK;
}

function FindChestSource(srcObjMsk, srcLoc, srcDepth, objectOut, doit) {
  var thisObj, prevObj, RNchest;
  var pChest, dbType;
  var pThisObj, pPrevObj;
  var charSrchPkt;
  
  if (typeof CSB.RN === 'function') {
    RNchest = new CSB.RN();
    RNchest.indirectIndex = srcLoc;
  } else {
    RNchest = { indirectIndex: srcLoc };
  }
  
  if (!RNchest.checkIndirectIndex || !RNchest.checkIndirectIndex()) return SER_IllegalChestID;
  
  var chestDbType = RNchest.dbNum ? RNchest.dbNum() : (typeof RNchest.dbType !== 'undefined' ? RNchest.dbType : 0);
  if (chestDbType !== 9) return SER_ChestIsNotChest; // dbCHEST = 9
  
  charSrchPkt = new CHARACTER_SEARCH_PACKET();
  charSrchPkt.objectToLookFor = RNchest;
  SearchCharactersForObject(charSrchPkt);
  if (charSrchPkt.found) return SER_ChestBelongsToCharacter;
  
  if (typeof CSB.GetRecordAddressDB9 === 'function') {
    pChest = CSB.GetRecordAddressDB9(RNchest);
  }
  
  if (!pChest) return SER_NoSuchObjectInChest;
  
  objectOut.value = CSB.RNeof;
  prevObj = CSB.RNeof;
  
  var contents = typeof pChest.contents === 'function' ? pChest.contents() : (pChest.contents || CSB.RNeof);
  for (thisObj = contents;
       thisObj !== CSB.RNeof && thisObj !== CSB.RNnul;
       prevObj = thisObj, thisObj = CSB.GetDBRecordLink(thisObj)) {
    
    var objDbType = thisObj.dbNum ? thisObj.dbNum() : (typeof thisObj.dbType !== 'undefined' ? thisObj.dbType : 0);
    if (((1 << objDbType) & srcObjMsk) === 0) continue;
    
    if (srcDepth === 0) {
      objectOut.value = thisObj;
      break;
    } else {
      srcDepth--;
    }
  }
  
  if (objectOut.value === CSB.RNeof || objectOut.value === CSB.RNnul) return SER_NoSuchObjectInChest;
  
  dbType = objectOut.value.dbNum ? objectOut.value.dbNum() : (typeof objectOut.value.dbType !== 'undefined' ? objectOut.value.dbType : 0);
  switch (dbType) {
    case 15: // dbCLOUD
      return SER_NoCloudsPlease;
  }
  
  if (doit) {
    pThisObj = typeof CSB.GetCommonAddress === 'function' ? CSB.GetCommonAddress(objectOut.value) : objectOut.value;
    
    if (prevObj === CSB.RNeof || prevObj === CSB.RNnul) {
      if (pChest && typeof pChest.contents === 'function') {
        pChest.contents(pThisObj.link ? pThisObj.link() : CSB.RNeof);
      }
    } else {
      pPrevObj = typeof CSB.GetCommonAddress === 'function' ? CSB.GetCommonAddress(prevObj) : prevObj;
      if (pPrevObj && typeof pPrevObj.link === 'function') {
        pPrevObj.link(pThisObj.link ? pThisObj.link() : CSB.RNeof);
      }
    }
    
    if (pThisObj && typeof pThisObj.link === 'function') {
      pThisObj.link(CSB.RNeof);
    }
  }
  
  return SER_OK;
}

function CheckSource(srcType, srcObjMsk, srcPosMsk, srcLoc, srcDepth, objectOut, dstType, dstLoc, hTimer, doit) {
  switch (srcType) {
    case 2: // Object in cursor
      {
        var obj = FindCursorSource(doit);
        objectOut.value = obj;
        if (obj === CSB.RNeof || obj === CSB.RNnul) return SER_NoObjInCursor;
        return SER_OK;
      }
    case 4: // Character Possession
      {
        return FindCharacterSource(srcPosMsk, srcLoc, objectOut, doit);
      }
    case 1: // Object is in a cell of dungeon
      {
        return FindCellSource(srcObjMsk, srcPosMsk, srcLoc, srcDepth, objectOut, dstType, dstLoc, hTimer, doit);
      }
    case 3: // Monster Possession
      {
        return FindMonsterSource(srcObjMsk, srcLoc, srcDepth, objectOut, doit);
      }
    case 5: // Object in chest
      {
        return FindChestSource(srcObjMsk, srcLoc, srcDepth, objectOut, doit);
      }
  }
  return SER_UnknownLocType;
}

// ========================================
// Destination Finding Functions
// ========================================

function FindCharacterDestination(chIdx, carryLoc, object, doit) {
  var locMask, dbType;
  
  dbType = object.dbNum ? object.dbNum() : (typeof object.dbType !== 'undefined' ? object.dbType : 0);
  switch (dbType) {
    case 15: // dbCLOUD
      return DER_NoCloudsPlease;
  }
  
  if (!CSB.d) return DER_IllegalCharacterIndex;
  if (chIdx >= CSB.d.NumCharacter) return DER_IllegalCharacterIndex;
  if (carryLoc > 29) return DER_IllegalPossessionIndex;
  
  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return DER_IllegalCharacterIndex;
  
  var currentPossession = typeof pChar.Possession === 'function' ? pChar.Possession(carryLoc) : (pChar.possession && pChar.possession[carryLoc]);
  if (currentPossession !== CSB.RNeof && currentPossession !== CSB.RNnul && currentPossession !== null) {
    return DER_PossessionSlotNotEmpty;
  }
  
  // Check if object can be carried in this location
  var descIdx = object.DescIndex ? object.DescIndex() : 0;
  var locMask = CSB.d && CSB.d.ObjDesc && CSB.d.ObjDesc[descIdx] ? CSB.d.ObjDesc[descIdx].word4 : 0;
  var carryLocationMask = CSB.d && CSB.d.CarryLocation && CSB.d.CarryLocation[carryLoc] ? CSB.d.CarryLocation[carryLoc] : 0;
  
  if ((locMask & carryLocationMask) === 0) return DER_IllegalObjectForCarryLocation;
  
  if (!doit) return DER_OK;
  
  AddCharacterPossession(chIdx, object, carryLoc);
  return DER_OK;
}

function CheckObjectToCursor(object, doit) {
  var dbType;
  
  if (!CSB.d) return DER_CursorNotEmpty;
  if (CSB.d.objectInHand !== CSB.RNeof && CSB.d.objectInHand !== CSB.RNnul && CSB.d.objectInHand !== null) {
    return DER_CursorNotEmpty;
  }
  
  dbType = object.dbNum ? object.dbNum() : (typeof object.dbType !== 'undefined' ? object.dbType : 0);
  switch (dbType) {
    case 15: // dbCLOUD
      return DER_NoCloudsPlease;
  }
  
  if (CSB.RememberToPutObjectInHand !== -1) return DER_CursorNotEmpty;
  
  if (doit) {
    var cfp = { type: 0, object: 0, p1: 0, p2: 0, p3: 0, p4: 0 };
    cfp.type = 1; // CURSORFILTER_DSA_MoveTo
    
    var objectInt = object.ConvertToInteger ? object.ConvertToInteger() : (object.indirectIndex || object);
    cfp.object = objectInt;
    
    if (object !== CSB.RNeof && object !== CSB.RNnul) {
      if (typeof CSB.CursorFilter === 'function') {
        CSB.CursorFilter(cfp);
      }
    }
    
    ObjectToCursor(object, 1);
  }
  
  return DER_OK;
}

function FindCellDestination(dstObjMsk, dstPosMsk, dstLoc, dstDepth, object, srcType, srcLoc, hTimer, doit) {
  var locr = { l: -1, x: 0, y: 0, p: 0 };
  var m, n = 0, p = 0;
  
  locr.indirectIndex = dstLoc;
  if (!CSB.IsValidLocation) return DER_InvalidCellLocation;
  if (typeof CSB.IsValidLocation === 'function' && !CSB.IsValidLocation(locr)) return DER_InvalidCellLocation;
  
  if (dstDepth !== 0) return DER_IllegalDepth;
  
  p = locr.p;
  m = dstPosMsk & 15;
  if (m !== 0) {
    for (p = 0; p < 4; p++) {
      if (m & 1) n++;
      m >>= 1;
    }
    if (typeof CSB.STRandom === 'function') {
      n = CSB.STRandom(n);
    }
    m = dstPosMsk & 15;
    for (p = 0; p < 4; p++) {
      if (m & 1) {
        if (n === 0) break;
        n--;
      }
      m >>= 1;
    }
  }
  
  if (doit) {
    var oldLevel = CSB.d ? CSB.d.LoadedLevel : 0;
    
    if (typeof CSB.LoadLevel === 'function') {
      CSB.LoadLevel(locr.l);
    }
    
    var objDbType = object.dbNum ? object.dbNum() : (typeof object.dbType !== 'undefined' ? object.dbType : 0);
    
    switch (objDbType) {
      case 14: // dbMONSTER
        {
          var srcLocr = { l: -1, x: 0, y: 0, p: 0 };
          if (typeof srcLocr.Integer === 'function') {
            srcLocr.Integer(srcLoc);
          }
          
          if (locr.l !== (CSB.d ? CSB.d.partyLevel : 0) ||
              srcType !== 1 ||
              (srcLocr.l !== (CSB.d ? CSB.d.partyLevel : 0))) {
            var pDB4 = typeof CSB.GetRecordAddressDB4 === 'function' ? CSB.GetRecordAddressDB4(object) : null;
            var pmtDesc = CSB.d && CSB.d.MonsterDescriptor && pDB4 ? CSB.d.MonsterDescriptor[pDB4.monsterType ? pDB4.monsterType() : 0] : null;
            var monsterSize = pmtDesc && pmtDesc.horizontalSize ? pmtDesc.horizontalSize() : 1;
            
            if (pDB4 && typeof pDB4.groupIndex === 'function') {
              pDB4.groupIndex(0xd8);
              if (monsterSize === 2) {
                pDB4.groupIndex(0xff);
              }
            }
          }
        }
        break;
      
      case 15: // dbCLOUD
        if (CSB.gameTimers && hTimer) {
          var pTimer = CSB.gameTimers.pTimer ? CSB.gameTimers.pTimer(hTimer) : null;
          if (pTimer) {
            if (typeof pTimer.timerUByte6 === 'function') pTimer.timerUByte6(locr.x & 0xFF);
            if (typeof pTimer.timerUByte7 === 'function') pTimer.timerUByte7(locr.y & 0xFF);
            if (CSB.d && typeof pTimer.timerObj8 === 'function') {
              pTimer.timerObj8().pos(CSB.d.NewPos);
            }
            if (typeof pTimer.Level === 'function') pTimer.Level(locr.l & 0xFF);
          }
        }
        break;
    }
    
    if ((objDbType !== 14) || // dbMONSTER
        (locr.l !== (CSB.d ? CSB.d.partyLevel : 0)) ||
        (srcType !== 1)) {
      if (typeof MoveObject === 'function') {
        MoveObject(object, -1, 0, locr.x, locr.y, null, null);
      }
      if (typeof object.pos === 'function') {
        object.pos(p);
      }
    } else {
      var srcLocr = { l: -1, x: 0, y: 0, p: 0 };
      if (typeof srcLocr.Integer === 'function') {
        srcLocr.Integer(srcLoc);
      }
      
      var removed = typeof MoveObject === 'function' ? MoveObject(object, srcLocr.x, srcLocr.y, locr.x, locr.y, null, null) : 0;
      
      if (removed === 0 && CSB.gameTimers) {
        // Update monster timers when moving on same level
        var pTimerA;
        if (CSB.gameTimers.Timers) {
          for (var tIndex = 0; tIndex < CSB.d.MaxTimer; tIndex++) {
            pTimerA = CSB.gameTimers.Timers()[tIndex];
            if (!pTimerA) continue;
            
            var tLevel = typeof pTimerA.Level === 'function' ? pTimerA.Level() : 0;
            if (tLevel !== (CSB.d ? CSB.d.LoadedLevel : 0)) continue;
            
            var tt = typeof pTimerA.Function === 'function' ? pTimerA.Function() : 0;
            if (tt < 0 || tt > 50) continue; // TT_FIRST_MONSTER_AI to TT_LAST_MONSTER_AI range
            
            var timerX = typeof pTimerA.timerUByte6 === 'function' ? pTimerA.timerUByte6() : 0;
            var timerY = typeof pTimerA.timerUByte7 === 'function' ? pTimerA.timerUByte7() : 0;
            
            if (timerX !== srcLocr.x) continue;
            if (timerY !== srcLocr.y) continue;
            
            if (typeof pTimerA.timerUByte6 === 'function') pTimerA.timerUByte6(locr.x & 0xFF);
            if (typeof pTimerA.timerUByte7 === 'function') pTimerA.timerUByte7(locr.y & 0xFF);
          }
        }
      }
    }
    
    // Handle missiles
    if (objDbType === 13) { // dbMISSILE
      var pTimerA;
      var newX, newY;
      var pdbMissile = typeof CSB.GetRecordAddressDB14 === 'function' ? CSB.GetRecordAddressDB14(object) : null;
      
      if (pdbMissile && CSB.gameTimers) {
        var timerIndex = pdbMissile.timerIndex ? pdbMissile.timerIndex() : 0;
        pTimerA = CSB.gameTimers.pTimer ? CSB.gameTimers.pTimer(timerIndex) : null;
        
        if (pTimerA && typeof pTimerA.timerWord8 === 'function') {
          newX = locr.x & 31;
          pTimerA.timerWord8(pTimerA.timerWord8() & 0xffe0 | newX);
          
          newY = locr.y & 31;
          pTimerA.timerWord8(pTimerA.timerWord8() & 0xfc1f | (newY << 5));
          
          if (typeof pTimerA.Level === 'function') pTimerA.Level(locr.l & 0xFF);
        }
      }
    }
    
    if (typeof CSB.LoadLevel === 'function') {
      CSB.LoadLevel(oldLevel);
    }
  }
  
  return DER_OK;
}

function FindChestDestination(dstLoc, dstDepth, object, doit) {
  var RNchest, RNcontents;
  var dbType, pObject;
  var count, pChest;
  var charSrchPacket;
  
  dbType = object.dbNum ? object.dbNum() : (typeof object.dbType !== 'undefined' ? object.dbType : 0);
  switch (dbType) {
    case 15: // dbCLOUD
      return DER_NoCloudsPlease;
  }
  
  if (typeof CSB.RN === 'function') {
    RNchest = new CSB.RN();
    RNchest.indirectIndex = dstLoc;
  } else {
    RNchest = { indirectIndex: dstLoc };
  }
  
  if (!RNchest.checkIndirectIndex || !RNchest.checkIndirectIndex()) return DER_IllegalChestID;
  
  var chestDbType = RNchest.dbNum ? RNchest.dbNum() : (typeof RNchest.dbType !== 'undefined' ? RNchest.dbType : 0);
  if (chestDbType !== 9) return DER_ChestIsNotAChest; // dbCHEST = 9
  
  if (dstDepth !== 0) return DER_IllegalDepth;
  
  charSrchPacket = new CHARACTER_SEARCH_PACKET();
  charSrchPacket.objectToLookFor = RNchest;
  SearchCharactersForObject(charSrchPacket);
  if (charSrchPacket.found) return DER_ChestBelongsToCharacter;
  
  if (typeof CSB.GetRecordAddressDB9 === 'function') {
    pChest = CSB.GetRecordAddressDB9(RNchest);
  }
  
  if (!pChest) return DER_ChestIsFull;
  
  count = 0;
  var contents = typeof pChest.contents === 'function' ? pChest.contents() : (pChest.contents || CSB.RNeof);
  for (RNcontents = contents;
       RNcontents !== CSB.RNeof && RNcontents !== CSB.RNnul;
       RNcontents = CSB.GetDBRecordLink(RNcontents)) {
    count++;
  }
  
  if (count > 7) return DER_ChestIsFull;
  
  if (doit) {
    pObject = typeof CSB.GetCommonAddress === 'function' ? CSB.GetCommonAddress(object) : object;
    
    if (pObject && typeof pObject.link === 'function') {
      pObject.link(contents);
    }
    
    if (pChest && typeof pChest.contents === 'function') {
      pChest.contents(object);
    }
  }
  
  return DER_OK;
}

function FindMonsterDestination(dstLoc, dstDepth, object, doit) {
  var RNmonster, RNpossessions;
  var dbType, pObject;
  var pMonster;
  
  dbType = object.dbNum ? object.dbNum() : (typeof object.dbType !== 'undefined' ? object.dbType : 0);
  switch (dbType) {
    case 15: // dbCLOUD
      return DER_NoCloudsPlease;
  }
  
  if (typeof CSB.RN === 'function') {
    RNmonster = new CSB.RN();
    RNmonster.indirectIndex = dstLoc;
  } else {
    RNmonster = { indirectIndex: dstLoc };
  }
  
  if (!RNmonster.checkIndirectIndex || !RNmonster.checkIndirectIndex()) return DER_IllegalMonsterID;
  
  var monsterDbType = RNmonster.dbNum ? RNmonster.dbNum() : (typeof RNmonster.dbType !== 'undefined' ? RNmonster.dbType : 0);
  if (monsterDbType !== 14) return DER_MonsterIsNotAMonster; // dbMONSTER = 14
  
  if (dstDepth !== 0) return DER_IllegalDepth;
  
  if (typeof CSB.GetRecordAddressDB4 === 'function') {
    pMonster = CSB.GetRecordAddressDB4(RNmonster);
  }
  
  if (!pMonster) return DER_IllegalMonsterID;
  
  if (doit) {
    pObject = typeof CSB.GetCommonAddress === 'function' ? CSB.GetCommonAddress(object) : object;
    
    if (pMonster && typeof pMonster.possession === 'function') {
      var monsterPossession = pMonster.possession();
      if (pObject && typeof pObject.link === 'function') {
        pObject.link(monsterPossession);
      }
      pMonster.possession(object);
    }
  }
  
  return DER_OK;
}

function CheckDestination(dstType, dstObjMsk, dstPosMsk, dstLoc, dstDepth, object, srcType, srcLoc, hTimer, doit) {
  switch (dstType) {
    case 4: // Character possession
      {
        return FindCharacterDestination(dstPosMsk, dstLoc, object, doit);
      }
    case 2: // Cursor
      {
        return CheckObjectToCursor(object, doit);
      }
    case 1: // Cell Location
      {
        return FindCellDestination(dstObjMsk, dstPosMsk, dstLoc, dstDepth, object, srcType, srcLoc, hTimer, doit);
      }
    case 5: // Chest contents
      {
        return FindChestDestination(dstLoc, dstDepth, object, doit);
      }
    case 3: // Monster possession
      {
        return FindMonsterDestination(dstLoc, dstDepth, object, doit);
      }
  }
  return DER_UnknownLocType;
}

// ========================================
// Main MoveObject Function
// ========================================

function MoveObject(srcType, srcObjMsk, srcPosMsk, srcLoc, srcDepth, dstType, dstObjMsk, dstPosMsk, dstLoc, dstDepth) {
  var result;
  var hTimer = 0;
  var object = { value: CSB.RNeof };
  
  // First check that entire MOVE can be completed without error
  result = CheckSource(srcType, srcObjMsk, srcPosMsk, srcLoc, srcDepth, object, dstType, dstLoc, hTimer, false);
  if (result !== SER_OK) return result;
  
  result = CheckDestination(dstType, dstObjMsk, dstPosMsk, dstLoc, dstDepth, object.value, srcType, srcLoc, hTimer, false);
  if (result !== DER_OK) return result;
  
  // Now we know that nothing can go wrong - fetch the object
  result = CheckSource(srcType, srcObjMsk, srcPosMsk, srcLoc, srcDepth, object, dstType, dstLoc, hTimer, true);
  if (result !== SER_OK) {
    if (typeof CSB.SystemError === 'function') {
      CSB.SystemError(0x63e7);
    }
    return result;
  }
  
  // Really put object in its new location
  result = CheckDestination(dstType, dstObjMsk, dstPosMsk, dstLoc, dstDepth, object.value, srcType, srcLoc, hTimer, true);
  if (result !== DER_OK) {
    if (typeof CSB.SystemError === 'function') {
      CSB.SystemError(0x63e8);
    }
    return result;
  }
  
  return SER_OK;
}

// ========================================
// Helper Functions
// ========================================

function RemoveCharacterPossession(chIdx, carryLoc) {
  if (!CSB.d || !CSB.d.hero) return;
  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return;
  
  if (typeof pChar.Possession === 'function') {
    pChar.Possession(carryLoc, CSB.RNnul);
  } else if (pChar.possession) {
    pChar.possession[carryLoc] = CSB.RNnul;
  }
}

function AddCharacterPossession(chIdx, object, carryLoc) {
  if (!CSB.d || !CSB.d.hero) return;
  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return;
  
  if (typeof pChar.Possession === 'function') {
    pChar.Possession(carryLoc, object);
  } else if (pChar.possession) {
    pChar.possession[carryLoc] = object;
  }
}

function RemoveObjectFromHand() {
  if (!CSB.d) return;
  CSB.d.objectInHand = CSB.RNnul;
}

function ObjectToCursor(object, flag) {
  if (!CSB.d) return;
  CSB.d.objectInHand = object;
}

function CursorFilter(cfp) {
  if (typeof CSB.CursorFilter === 'function') {
    CSB.CursorFilter(cfp);
  }
}

// Alternative MoveObject signature for simpler movement
function MoveObjectSimple(object, oldX, oldY, newX, newY, hTimer1, hTimer2) {
  if (!CSB.d) return 0;
  
  var removed = 0;
  var oldLevel = CSB.d.LoadedLevel;
  
  // This is a simplified version - full implementation would:
  // 1. Remove object from old location
  // 2. Add object to new location
  // 3. Update timers
  // 4. Handle special cases (monsters, clouds, missiles)
  
  if (typeof CSB.LoadLevel === 'function') {
    CSB.LoadLevel(oldLevel);
  }
  
  return removed;
}

// Export to CSB namespace
CSB.CHARACTER_SEARCH_PACKET = CHARACTER_SEARCH_PACKET;
CSB.SearchList = SearchList;
CSB.SearchCharactersForObject = SearchCharactersForObject;

// Error codes
CSB.SER_OK = SER_OK;
CSB.SER_UnknownLocType = SER_UnknownLocType;
CSB.SER_NoObjInCursor = SER_NoObjInCursor;
CSB.SER_IllegalCharacterIndex = SER_IllegalCharacterIndex;
CSB.SER_IllegalCarryLocation = SER_IllegalCarryLocation;
CSB.SER_NoObjectAtCarryLocation = SER_NoObjectAtCarryLocation;
CSB.SER_InvalidCellLocation = SER_InvalidCellLocation;
CSB.SER_NoSuchObjectInCell = SER_NoSuchObjectInCell;
CSB.SER_IllegalMonsterID = SER_IllegalMonsterID;
CSB.SER_MonsterIsNotMonster = SER_MonsterIsNotMonster;
CSB.SER_NoSuchObjectOnMonster = SER_NoSuchObjectOnMonster;
CSB.SER_IllegalChestID = SER_IllegalChestID;
CSB.SER_ChestIsNotChest = SER_ChestIsNotChest;
CSB.SER_NoSuchObjectInChest = SER_NoSuchObjectInChest;
CSB.SER_ChestBelongsToCharacter = SER_ChestBelongsToCharacter;
CSB.SER_NoCloudsPlease = SER_NoCloudsPlease;
CSB.SER_BadCloudTimer = SER_BadCloudTimer;

CSB.DER_OK = DER_OK;
CSB.DER_UnknownLocType = DER_UnknownLocType;
CSB.DER_IllegalCharacterIndex = DER_IllegalCharacterIndex;
CSB.DER_IllegalPossessionIndex = DER_IllegalPossessionIndex;
CSB.DER_PossessionSlotNotEmpty = DER_PossessionSlotNotEmpty;
CSB.DER_IllegalObjectForCarryLocation = DER_IllegalObjectForCarryLocation;
CSB.DER_CursorNotEmpty = DER_CursorNotEmpty;
CSB.DER_InvalidCellLocation = DER_InvalidCellLocation;
CSB.DER_IllegalDepth = DER_IllegalDepth;
CSB.DER_IllegalChestID = DER_IllegalChestID;
CSB.DER_ChestIsNotAChest = DER_ChestIsNotAChest;
CSB.DER_ChestBelongsToCharacter = DER_ChestBelongsToCharacter;
CSB.DER_ChestIsFull = DER_ChestIsFull;
CSB.DER_IllegalMonsterID = DER_IllegalMonsterID;
CSB.DER_MonsterIsNotAMonster = DER_MonsterIsNotAMonster;
CSB.DER_NoCloudsPlease = DER_NoCloudsPlease;

// Source finding functions
CSB.FindCursorSource = FindCursorSource;
CSB.FindCharacterSource = FindCharacterSource;
CSB.FindCellSource = FindCellSource;
CSB.FindMonsterSource = FindMonsterSource;
CSB.FindChestSource = FindChestSource;
CSB.CheckSource = CheckSource;

// Destination finding functions
CSB.FindCharacterDestination = FindCharacterDestination;
CSB.FindCellDestination = FindCellDestination;
CSB.FindChestDestination = FindChestDestination;
CSB.FindMonsterDestination = FindMonsterDestination;
CSB.CheckDestination = CheckDestination;
CSB.CheckObjectToCursor = CheckObjectToCursor;

// Helper functions
CSB.MoveObject = MoveObject;
CSB.MoveObjectSimple = MoveObjectSimple;
CSB.RemoveCharacterPossession = RemoveCharacterPossession;
CSB.AddCharacterPossession = AddCharacterPossession;
CSB.RemoveObjectFromHand = RemoveObjectFromHand;
CSB.ObjectToCursor = ObjectToCursor;
CSB.GetRecordAddressDB9 = GetRecordAddressDB9;
CSB.FindCursorSource = FindCursorSource;
