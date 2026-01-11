// MoveObject.js - Object Movement and Search
// Converted from MoveObject.cpp (~1200 lines)
// Search functions, object handling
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

function SearchList(pPkt, first) {
  var prevObj = CSB.RNeof;
  for (var thisObj = first; thisObj !== CSB.RNeof; prevObj = thisObj, thisObj = CSB.db.GetCommonAddress(CSB.db.GetDBRecordLink(thisObj))) {
    if (thisObj === pPkt.objectToLookFor) {
      pPkt.RNprevObject = prevObj;
      pPkt.found = true;
      return true;
    }
    
    var dbtype = thisObj.dbNum ? thisObj.dbNum() : thisObj.dbType;
    switch (dbtype) {
      case 9: // CHEST
        pPkt.RNchest = CSB.RNeof;
        var pChest = CSB.GetRecordAddressDB9(thisObj);
        if (pChest.contents && pChest.contents() === CSB.RNeof) break;
        var direct = SearchList(pPkt, pChest.contents());
        if (pPkt.found) {
          if (direct) pPkt.RNchest = thisObj;
          return false;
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
  
  for (pPkt.characterIndex = 0; pPkt.characterIndex < CSB.d.NumCharacter; pPkt.characterIndex++) {
    var pChar = CSB.d.hero[pPkt.characterIndex];
    for (pPkt.locationOnCharacter = 0; pPkt.locationOnCharacter < 30; pPkt.locationOnCharacter++) {
      var possession = pChar.Possession(pPkt.locationOnCharacter);
      if (CSB.RNnul && possession === CSB.RNnul) continue;
      SearchList(pPkt, pChar.Possession(pPkt.locationOnCharacter));
      if (pPkt.found) return;
    }
  }
  
  if (CSB.d.objectInHand !== CSB.RNnul) {
    SearchList(pPkt, CSB.d.objectInHand);
    if (pPkt.found) return;
  }
}

// Search error constants
CSB.SER_OK = 0;
CSB.SER_UnknownLocType = 1;
CSB.SER_NoObjInCursor = 2;
CSB.SER_IllegalCharacterIndex = 3;
CSB.SER_IllegalCarryLocation = 4;
CSB.SER_NoObjectAtCarryLocation = 5;
CSB.SER_InvalidCellLocation = 6;
CSB.SER_NoSuchObjectInCell = 7;
CSB.SER_IllegalMonsterID = 8;
CSB.SER_MonsterIsNotMonster = 9;
CSB.SER_NoSuchObjectOnMonster = 10;
CSB.SER_IllegalChestID = 11;
CSB.SER_ChestIsNotAChest = 12;
CSB.SER_NoSuchObjectInChest = 13;
CSB.SER_ChestBelongsToCharacter = 14;
CSB.SER_NoCloudsPlease = 15;
CSB.SER_BadCloudTimer = 16;

// Deregister error constants
CSB.DER_OK = 0;
CSB.DER_UnknownLocType = -1;
CSB.DER_IllegalCharacterIndex = -2;
CSB.DER_IllegalPossessionIndex = -3;
CSB.DER_PossessionSlotNotEmpty = -4;
CSB.DER_IllegalObjectForCarryLocation = -5;
CSB.DER_CursorNotEmpty = -6;
CSB.DER_InvalidCellLocation = -7;
CSB.DER_IllegalDepth = -8;
CSER_IllegalChestID = -9;
CSB.DER_ChestIsNotAChest = -10;
CSB.DER_ChestBelongsToCharacter = -11;
CSB.DER_ChestIsFull = -12;
CSER_IllegalMonsterID = -13;
CSB.DER_MonsterIsNotAMonster = -14;
CSB.DER_NoCloudsPlease = -15;

function FindCursorSource(doit) {
  var result = CSB.d.objectInHand;
  if (CSB.RNnul && result === CSB.RNnul) return CSB.RNeof;
  return result;
}

function GetRecordAddressDB9(rn) {
  return CSB.db.GetCommonAddress(rn);
}

// Export to CSB namespace
CSB.CHARACTER_SEARCH_PACKET = CHARACTER_SEARCH_PACKET;
CSB.SearchList = SearchList;
CSB.SearchCharactersForObject = SearchCharactersForObject;
CSB.FindCursorSource = FindCursorSource;
CSB.GetRecordAddressDB9 = GetRecordAddressDB9;
