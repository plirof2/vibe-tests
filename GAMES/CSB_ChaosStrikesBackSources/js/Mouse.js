// Mouse.js - Mouse Input and Interaction System (FULL IMPLEMENTATION)
// Converted from Mouse.cpp (~2035 lines)
// Mouse input handling, object interaction, throwing, clicking, wall interaction, gravity
// ES5 Complete - Option A: Preserve C++ Logic

var CSB = CSB || {};

// ========================================
// Constants
// ========================================

CSB.MOUSEQLEN = 16852;
CSB.UNTRANSLATED_CLICK = 0x1dca;

// Cursor Filter Types
CSB.CURSORFILTER_TakeFromTorchHolder = 1;
CSB.CURSORFILTER_PlaceInTorchHolder = 2;
CSB.CURSORFILTER_SwapRemove = 3;
CSB.CURSORFILTER_SwapReplace = 4;
CSB.CURSORFILTER_TakeKey = 5;
CSB.CURSORFILTER_GiftFromGod = 6;
CSB.CURSORFILTER_PickFromFloor = 7;
CSB.CURSORFILTER_DropObject = 8;
CSB.CURSORFILTER_Throw = 9;
CSB.CURSORFILTER_Cancel = 0xffff;

// Actuator Actions
CSB.actuatorAction_CONSTPRESSURE = 0;
CSB.actuatorAction_SET = 1;
CSB.actuatorAction_CLEAR = 2;

// ========================================
// Mouse Queue Entry Structure
// ========================================

CSB.MouseQueueEnt = function() {
  this.x = 0;
  this.y = 0;
  this.z = 0;
  this.buttons = 0;
  this.translatedButtonNum = CSB.UNTRANSLATED_CLICK;
};

// ========================================
// Global Variables
// ========================================

var lastTime = 0;
var thawCommand = false;

// ========================================
// Object Weight (Full Recursive Implementation)
// ========================================

CSB.GetObjectWeight = function(item) {
  var totalWeight = 0;
  var index;
  var pDB5, pDB6, pDB8, pDB9, pDB10;
  var objContents;
  var pData;
  var size;
  var chestWeight;
  
  if (item === null || item === CSB.RNnul) return totalWeight;
  
  var dbType = item.dbType();
  
  switch (dbType) {
    case CSB.dbWEAPON:
      pDB5 = CSB.GetRecordAddressDB5(item);
      index = pDB5.weaponType();
      totalWeight = CSB.d.weapons[index].weight;
      break;
      
    case CSB.dbCLOTHING:
      pDB6 = CSB.GetRecordAddressDB6(item);
      index = pDB6.clothingType();
      totalWeight = CSB.d.ClothingDesc[index].Weight();
      break;
      
    case CSB.dbMISC:
      pDB10 = CSB.GetRecordAddressDB10(item);
      index = pDB10.miscType();
      totalWeight = CSB.d.Byte8946[index];
      if (pDB10.miscType() === 1) {
        totalWeight += 2 * pDB10.value();
      }
      break;
      
    case CSB.dbCHEST:
      chestWeight = -1;
      size = CSB.expool.Locate((CSB.EDT_DATABASE << 24) | (CSB.EDBT_ObjectWeights << 16) | 0, pData);
      if (size < 1) {
        chestWeight = 50;
      } else {
        chestWeight = pData[0];
      }
      totalWeight = chestWeight;
      
      pDB9 = CSB.GetRecordAddressDB9(item);
      objContents = pDB9.contents();
      while (objContents !== CSB.RNeof) {
        totalWeight += CSB.GetObjectWeight(objContents);
        objContents = CSB.GetDBRecordLink(objContents);
      }
      break;
      
    case CSB.dbPOTION:
      pDB8 = CSB.GetRecordAddressDB8(item);
      if (pDB8.potionType() === CSB.potion_EmptyFlask) {
        totalWeight = 1;
      } else {
        totalWeight = 3;
      }
      break;
      
    case CSB.dbSCROLL:
      totalWeight = 1;
      break;
  }
  
  return totalWeight;
};

// ========================================
// Predefined Missile (Full Implementation)
// ========================================

CSB.ConstructPredefinedMissile = function(missileType) {
  var wpnD6 = CSB.weapon_Rock;
  var miscD6 = CSB.misc_GorCoin;
  var dbTypeD5;
  var RND4;
  var wpnA3, miscA3;
  
  if ((missileType >= 4) && (missileType <= 7)) {
    missileType = 4;
  }
  
  switch (missileType) {
    case 54:
      wpnD6 = CSB.weapon_Rock;
      dbTypeD5 = CSB.dbWEAPON;
      break;
      
    case 128:
      miscD6 = CSB.misc_Boulder;
      dbTypeD5 = CSB.dbMISC;
      break;
      
    case 51:
      wpnD6 = CSB.weapon_Arrow;
      dbTypeD5 = CSB.dbWEAPON;
      break;
      
    case 52:
      wpnD6 = CSB.weapon_Slayer;
      dbTypeD5 = CSB.dbWEAPON;
      break;
      
    case 55:
      wpnD6 = CSB.weapon_PoisonDart;
      dbTypeD5 = CSB.dbWEAPON;
      break;
      
    case 56:
      wpnD6 = CSB.weapon_ThrowingStar;
      dbTypeD5 = CSB.dbWEAPON;
      break;
      
    case 32:
      wpnD6 = CSB.weapon_Dagger;
      dbTypeD5 = CSB.dbWEAPON;
      break;
      
    case 4:
      wpnD6 = CSB.weapon_Torch;
      dbTypeD5 = CSB.dbWEAPON;
      break;
      
    default:
      return CSB.RNnul;
  }
  
  RND4 = CSB.db.FindEmptyDBEntry(dbTypeD5, false);
  if (RND4 === CSB.RNnul) return CSB.RNnul;
  
  switch (dbTypeD5) {
    case CSB.dbWEAPON:
      wpnA3 = CSB.GetRecordAddressDB5(RND4);
      wpnA3.weaponType(wpnD6);
      if (missileType === 4) {
        if (wpnA3.litTorch() !== 0) {
          wpnA3.charges(15);
        }
      }
      break;
      
    case CSB.dbMISC:
      miscA3 = CSB.GetRecordAddressDB10(RND4);
      miscA3.miscType(miscD6);
      break;
      
    default:
      CSB.SystemError(0xa222);
  }
  
  return RND4;
};

// ========================================
// Timer Creation
// ========================================

CSB.CreateTimer = function(func, x, y, pos, action, time) {
  var timer = new CSB.TIMER();
  timer.Time(time);
  timer.Level(CSB.d.LoadedLevel);
  timer.Function(func);
  timer.timerUByte5(0);
  timer.timerUByte6(x);
  timer.timerUByte7(y);
  timer.timerUByte8(pos);
  timer.timerUByte9(action);
  CSB.gameTimers.SetTimer(timer);
};

// ========================================
// Skill Increaser
// ========================================

CSB.SkillIncreaser = function(skillNumber, adjustment, P3) {
  var D7W;
  
  if (P3 !== 0) {
    if (CSB.d.HandChar !== -1) {
      CSB.AdjustSkills(CSB.d.HandChar, skillNumber, adjustment, CSB.ASW_SkillIncreaser1);
    }
    return;
  }
  
  adjustment = Math.floor(adjustment / CSB.d.NumCharacter);
  
  for (D7W = 0; D7W < CSB.d.NumCharacter; D7W++) {
    if (CSB.d.hero[D7W].HP() !== 0) {
      CSB.AdjustSkills(D7W, skillNumber, adjustment, CSB.ASW_SkillIncreaser2);
    }
  }
};

// ========================================
// Local Action
// ========================================

CSB.PerformLocalAction = function(localActionType, mapX, mapY, mapPos) {
  if (localActionType === 10) {
    CSB.SkillIncreaser(8, 300, mapPos === -1 ? 0 : 1);
  } else {
    CSB.d.DelayedActuatorAction = localActionType;
    CSB.d.DelayedActuatorActionX = mapX;
    CSB.d.DelayedActuatorActionY = mapY;
    CSB.d.DelayedActuatorActionPos = mapPos;
  }
};

// ========================================
// Find Object At Position
// ========================================

CSB.FindObjectAtPosition = function(mapX, mapY, pos, objectNameIndex) {
  var objNID6 = objectNameIndex;
  var objD5;
  var objNID0;
  
  objD5 = CSB.FindFirstDrawableObject(mapX, mapY);
  while (objD5 !== CSB.RNeof) {
    objNID0 = CSB.GetBasicObjectType(objD5);
    if (objNID0 === objNID6) {
      if ((pos === -1) || (objD5.pos() === pos)) {
        return objD5;
      }
    }
    objD5 = CSB.GetDBRecordLink(objD5);
  }
  
  return CSB.RN(CSB.RNnul);
};

// ========================================
// Cursor Filter Packet Creator
// ========================================

CSB.CreateCursorFilterPacket = function() {
  var cfp = {
    type: 0,
    object: 0,
    p1: 0,
    p2: 0,
    p3: 0,
    p4: 0
  };
  return cfp;
};

// ========================================
// Touch Wall (Full Implementation - ~340 lines)
// ========================================

CSB.TouchWall = function(mapX, mapY, touchedPosition) {
  var result = 0;
  var objectInHand;
  var remainingActuators = [0, 0, 0, 0];
  var currentListObject;
  var firstListObject;
  var previousListObject;
  var actuatorPos, actuatorType, actuatorValue, actuatorAction;
  var DB3A2;
  var switchOpen;
  var characterAdded = false;
  var activePortrait;
  var objNI_38, objNID0, objD0;
  var D0W, D6W;
  var pdb_28;
  var obj_20;
  
  result = 0;
  
  if (CSB.RememberToPutObjectInHand !== -1) {
    CSB.die(-1, 'RememberToPutObjectInHand not -1 in TouchWall');
  }
  
  objectInHand = CSB.d.objectInHand;
  
  for (actuatorPos = 0; actuatorPos < 4; actuatorPos++) {
    remainingActuators[actuatorPos] = 0;
  }
  
  currentListObject = CSB.FindFirstObject(mapX, mapY);
  firstListObject = currentListObject;
  
  while (currentListObject !== CSB.RNeof) {
    D6W = currentListObject.dbType();
    if (D6W === CSB.dbACTUATOR) {
      D0W = currentListObject.pos();
      remainingActuators[D0W]++;
    } else {
      if (D6W >= CSB.dbMONSTER) {
        break;
      }
    }
    currentListObject = CSB.GetDBRecordLink(currentListObject);
  }
  
  characterAdded = false;
  
  for (currentListObject = firstListObject;
       (currentListObject !== CSB.RNeof);
       previousListObject = currentListObject,
       currentListObject = CSB.GetDBRecordLink(currentListObject)) {
    
    D6W = currentListObject.dbType();
    
    if (D6W === CSB.dbACTUATOR) {
      actuatorPos = currentListObject.pos();
      remainingActuators[actuatorPos]--;
      DB3A2 = CSB.GetRecordAddressDB3(currentListObject);
      actuatorType = DB3A2.actuatorType();
      
      if (actuatorType === 0) continue;
      
      if (CSB.d.HandChar === -1) {
        if (actuatorType !== 127) continue;
      }
      
      if (actuatorPos !== touchedPosition) continue;
      
      actuatorValue = DB3A2.value();
      actuatorAction = DB3A2.action();
      
      switch (actuatorType) {
        case 1:
          switchOpen = false;
          if (DB3A2.action() === CSB.actuatorAction_CONSTPRESSURE) continue;
          break;
          
        case 2:
          switchOpen = (CSB.d.EmptyHanded !== 0);
          switchOpen = (DB3A2.normallyClosed() !== switchOpen);
          break;
          
        case 17:
        case 11:
          D0W = remainingActuators[actuatorPos];
          if (D0W !== 0) continue;
          
        case 3:
        case 4:
          objNI_38 = CSB.GetBasicObjectType(objectInHand);
          switchOpen = (DB3A2.normallyClosed() === (actuatorValue === objNI_38));
          
          if ((!switchOpen) && (actuatorType === 17)) {
            if (previousListObject === currentListObject) break;
            pdb_28 = CSB.GetCommonAddress(previousListObject);
            pdb_28.link(DB3A2.link());
            CSB.DeleteDBEntry(DB3A2);
            currentListObject = previousListObject;
          }
          
          if ((!switchOpen) && (actuatorType === 11)) {
            CSB.PerformLocalAction(2, mapX, mapY, actuatorPos);
          }
          break;
          
        case 12:
          D0W = remainingActuators[actuatorPos];
          if (D0W !== 0) continue;
          switchOpen = (CSB.d.EmptyHanded === 0);
          if (!switchOpen) {
            CSB.PerformLocalAction(2, mapX, mapY, actuatorPos);
          }
          break;
          
        case 13:
          if (CSB.d.EmptyHanded) {
            objectInHand = CSB.FindObjectAtPosition(mapX, mapY, actuatorPos, actuatorValue);
            if (objectInHand === CSB.RN(CSB.RNnul)) continue;
            
            var cfp = CSB.CreateCursorFilterPacket();
            cfp.type = CSB.CURSORFILTER_TakeFromTorchHolder;
            cfp.object = objectInHand.ConvertToInteger();
            cfp.p1 = CSB.d.LoadedLevel;
            cfp.p2 = mapX;
            cfp.p3 = mapY;
            cfp.p4 = actuatorPos;
            CSB.CursorFilter(cfp);
            if (cfp.type === CSB.CURSORFILTER_Cancel) continue;
            
            CSB.ObjectToCursor(objectInHand, 1);
            CSB.RemoveObjectFromRoom(objectInHand, mapX, mapY, null);
          } else {
            objNID0 = CSB.GetBasicObjectType(objectInHand);
            if (objNID0 !== actuatorValue) continue;
            
            objD0 = CSB.FindObjectAtPosition(mapX, mapY, actuatorPos, actuatorValue);
            if (objD0 !== CSB.RNnul) continue;
            
            var cfp2 = CSB.CreateCursorFilterPacket();
            cfp2.type = CSB.CURSORFILTER_PlaceInTorchHolder;
            cfp2.object = objectInHand.ConvertToInteger();
            cfp2.p1 = CSB.d.LoadedLevel;
            cfp2.p2 = mapX;
            cfp2.p3 = mapY;
            cfp2.p4 = actuatorPos;
            CSB.CursorFilter(cfp2);
            if (cfp2.type === CSB.CURSORFILTER_Cancel) continue;
            
            CSB.RemoveObjectFromHand();
          }
          
          objectInHand.pos(actuatorPos);
          CSB.AddObjectToRoom(objectInHand, CSB.RN(CSB.RNempty), mapX, mapY, null);
          objectInHand = CSB.RN(CSB.RNnul);
          
          CSB.PerformLocalAction(2, mapX, mapY, actuatorPos);
          switchOpen = true;
          
          if ((actuatorAction !== CSB.actuatorAction_CONSTPRESSURE) || (CSB.d.EmptyHanded !== 0)) {
            switchOpen = false;
          }
          break;
          
        case 16:
          D0W = remainingActuators[actuatorPos];
          if (D0W !== 0) continue;
          
          obj_20 = CSB.FindFirstDrawableObject(mapX, mapY);
          objNID0 = CSB.GetBasicObjectType(objectInHand);
          
          if ((objNID0 !== actuatorValue) || (obj_20 === CSB.RNnul)) continue;
          
          var cfp3 = CSB.CreateCursorFilterPacket();
          cfp3.type = CSB.CURSORFILTER_SwapRemove;
          cfp3.object = objectInHand.ConvertToInteger();
          cfp3.p1 = CSB.d.LoadedLevel;
          cfp3.p2 = mapX;
          cfp3.p3 = mapY;
          cfp3.p4 = actuatorPos;
          CSB.CursorFilter(cfp3);
          if (cfp3.type === CSB.CURSORFILTER_Cancel) continue;
          
          CSB.RemoveObjectFromHand();
          
          CSB.RemoveObjectFromRoom(obj_20, mapX, mapY, null);
          objectInHand.pos(actuatorPos);
          CSB.AddObjectToRoom(objectInHand, CSB.RN(CSB.RNempty), mapX, mapY, null);
          
          var cfp4 = CSB.CreateCursorFilterPacket();
          cfp4.type = CSB.CURSORFILTER_SwapReplace;
          cfp4.object = obj_20.ConvertToInteger();
          cfp4.p1 = CSB.d.LoadedLevel;
          cfp4.p2 = mapX;
          cfp4.p3 = mapY;
          cfp4.p4 = actuatorPos;
          CSB.CursorFilter(cfp4);
          
          CSB.ObjectToCursor(obj_20, 1);
          switchOpen = false;
          break;
          
        case 127:
          if (characterAdded) continue;
          
          activePortrait = ((DB3A2.State() & CSB.PORTRAIT_InActive) === 0);
          if (!activePortrait) continue;
          
          CSB.AddCharacter(actuatorValue);
          characterAdded = true;
          continue;
          
        default:
          continue;
      }
      
      if (actuatorAction === CSB.actuatorAction_CONSTPRESSURE) {
        if (switchOpen) {
          actuatorAction = CSB.actuatorAction_CLEAR;
        } else {
          actuatorAction = CSB.actuatorAction_SET;
        }
        switchOpen = false;
      }
      
      if (!switchOpen) {
        result = 1;
        if (DB3A2.audible() !== 0) {
          CSB.QueueSound(1, CSB.d.partyX, CSB.d.partyY, 1);
        }
        
        if ((!CSB.d.EmptyHanded) && 
            ((actuatorType === 4) || (actuatorType === 11) || (actuatorType === 17))) {
          var dbA3 = CSB.GetCommonAddress(objectInHand);
          
          var cfp5 = CSB.CreateCursorFilterPacket();
          cfp5.type = CSB.CURSORFILTER_TakeKey;
          cfp5.object = objectInHand.ConvertToInteger();
          cfp5.p1 = CSB.d.LoadedLevel;
          cfp5.p2 = mapX;
          cfp5.p3 = mapY;
          cfp5.p4 = actuatorPos;
          CSB.CursorFilter(cfp5);
          if (cfp5.type !== CSB.CURSORFILTER_Cancel) {
            CSB.RemoveObjectFromHand();
            CSB.DeleteDBEntry(dbA3);
            objectInHand = CSB.RN(CSB.RNempty);
          }
        } else {
          if ((CSB.d.EmptyHanded) && (actuatorType === 12)) {
            var cfp6 = CSB.CreateCursorFilterPacket();
            cfp6.type = CSB.CURSORFILTER_GiftFromGod;
            cfp6.object = objectInHand.ConvertToInteger();
            cfp6.p1 = CSB.d.LoadedLevel;
            cfp6.p2 = mapX;
            cfp6.p3 = mapY;
            cfp6.p4 = actuatorPos;
            CSB.CursorFilter(cfp6);
            
            if (cfp6.type !== CSB.CURSORFILTER_Cancel) {
              objectInHand = CSB.ConstructPredefinedMissile(actuatorValue);
              if (objectInHand !== CSB.RNnul) {
                CSB.ObjectToCursor(objectInHand, 1);
              }
            }
          }
        }
        
        CSB.QueueSwitchAction(DB3A2, actuatorAction, mapX, mapY, actuatorPos);
      }
      
      continue;
    }
    
    if (D6W >= CSB.dbMONSTER) break;
  }
  
  CSB.RotateActuatorList();
  return result;
};

// ========================================
// Remove Object From Hand
// ========================================

CSB.RemoveObjectFromHand = function() {
  var D1W;
  var pcA0;
  var objD7;
  
  CSB.d.EmptyHanded = 1;
  
  if (CSB.TimerTraceActive) {
    CSB.info(" Set EmptyHanded in RemoveObjectFromHand");
  }
  
  if (CSB.RememberToPutObjectInHand !== -1) {
    CSB.die(-1, 'RememberToPutObjectInHand not -1 in RemoveObjectFromHand');
  }
  
  objD7 = CSB.d.objectInHand;
  if (objD7 === CSB.RNnul) return objD7;
  
  CSB.d.objectInHand = CSB.RN(CSB.RNnul);
  CSB.d.ObjectType16574 = -1;
  CSB.STHideCursor(0x44);
  CSB.ClearHeldObjectName();
  CSB.TAG002572();
  CSB.STShowCursor(0x44);
  
  if (CSB.d.HandChar === -1) return objD7;
  
  D1W = CSB.GetObjectWeight(objD7);
  pcA0 = CSB.d.hero[CSB.d.HandChar];
  CSB.DEBUGLOAD(pcA0, D1W, -1, objD7);
  
  pcA0.load = pcA0.load - D1W;
  if (pcA0.load >= CSB.MAXLOAD) {
    CSB.die(-1, 'maxload exceeded');
  }
  pcA0.charFlags |= CSB.CHARFLAG_possession;
  CSB.DrawCharacterState(CSB.d.HandChar);
  
  return objD7;
};

// ========================================
// Throw Distance Calculation
// ========================================

CSB.TAG016382 = function(object) {
  var D7W;
  var D6W;
  
  D7W = Math.floor(CSB.GetObjectWeight(object) / 2);
  D6W = CSB.ApplyLimits(1, D7W, 10);
  
  while ((D7W -= 10) > 0) {
    D6W = D6W + Math.floor(D7W / 2);
  }
  
  return D6W;
};

// ========================================
// Throw By Character
// ========================================

CSB.ThrowByCharacter = function(chIdx, hand, LeftOrRight, disableTime, range, damage, decayRate, record, x, y, f) {
  var D5W, D6W, D7W;
  var weaponDescA2;
  var pcA3 = null;
  var objD4;
  var origObjInWeaponHand = CSB.RNnul;
  
  if (hand < 0) {
    if (CSB.d.EmptyHanded) return 0;
    
    var cfp = CSB.CreateCursorFilterPacket();
    cfp.type = CSB.CURSORFILTER_Throw;
    cfp.object = CSB.d.objectInHand.ConvertToInteger();
    cfp.p1 = LeftOrRight;
    CSB.CursorFilter(cfp);
    if (cfp.type === CSB.CURSORFILTER_Cancel) return 0;
    
    objD4 = CSB.RemoveObjectFromHand();
  }
  
  pcA3 = CSB.d.hero[chIdx];
  origObjInWeaponHand = pcA3.Possession(1);
  pcA3.SetPossession(1, objD4, false);
  hand = 1;
  
  if (record) {
    CSB.RecordFile_Record(x, y, f);
  }
  
  D7W = CSB.DetermineThrowingDistance(chIdx, hand);
  pcA3.SetPossession(hand, origObjInWeaponHand, false);
  
  CSB.QueueSound(16, CSB.d.partyX, CSB.d.partyY, 1);
  CSB.AdjustStamina(chIdx, CSB.TAG016382(objD4));
  CSB.DisableCharacterAction(chIdx, (disableTime < 0) ? 4 : disableTime);
  
  D6W = 8;
  D5W = 1;
  
  if (objD4.dbType() === CSB.dbWEAPON) {
    D6W += 4;
    weaponDescA2 = CSB.TAG0099d2(objD4);
    if (weaponDescA2.uByte1 <= 12) {
      D5W = weaponDescA2.distance;
      D6W = D6W + Math.floor(D5W / 4);
    }
  }
  
  CSB.AdjustSkills(chIdx, 10, D6W, CSB.ASW_ThrowByCharacter);
  D7W = D7W + D5W;
  D5W = CSB.DetermineMastery(chIdx, 10);
  D7W = D7W + CSB.STRandom(16) + Math.floor(D7W / 2) + D5W;
  D6W = CSB.ApplyLimits(40, 8 * D5W + (CSB.STRandom() & 31), 200);
  D5W = Math.max(5, 11 - D5W);
  
  CSB.LaunchMissile(objD4, CSB.d.partyX, CSB.d.partyY, (CSB.d.partyFacing + LeftOrRight) & 3, CSB.d.partyFacing, (range < 0) ? D7W : range, (damage < 0) ? D6W : damage, (decayRate < 0) ? D5W : decayRate, false);
  
  CSB.d.Word11712 = 4;
  CSB.d.Word11714 = CSB.d.partyFacing;
  CSB.DrawCharacterState(chIdx);
  
  return 1;
};

// ========================================
// Throw Object In Hand
// ========================================

CSB.ThrowObjectInHand = function(LeftOrRight, record, x, y, f) {
  if (CSB.d.HandChar === -1) return 0;
  
  return CSB.ThrowByCharacter(CSB.d.HandChar, -1, LeftOrRight, -1, -1, -1, -1, record, x, y, f);
};

// ========================================
// Touch Wall F1
// ========================================

CSB.TouchWallF1 = function() {
  var touchedX = CSB.d.partyX;
  var touchedY = CSB.d.partyY;
  
  touchedX += CSB.d.DeltaX[CSB.d.partyFacing];
  touchedY += CSB.d.DeltaY[CSB.d.partyFacing];
  
  if (touchedX < 0) return;
  if (touchedX >= CSB.d.width) return;
  if (touchedY < 0) return;
  if (touchedY >= CSB.d.height) return;
  
  CSB.d.clockTick = CSB.TouchWall(touchedX, touchedY, (CSB.d.partyFacing + 2) & 3);
};

// ========================================
// Drop Object
// ========================================

CSB.DropObject = function(pos) {
  var D0W, D1W, D5W, D6W, D7W;
  var objD4;
  var DB10A3;
  var timer_16;
  var dropInAlcove;
  var w_4;
  var objNI_2;
  var bonesRecord = [0];
  var character = CSB.CHARDESC ? new CSB.CHARDESC() : null;
  var chIdx;
  var timerTime;
  
  D7W = pos;
  
  if (CSB.d.HandChar === -1) return;
  
  D6W = CSB.d.partyX;
  D5W = CSB.d.partyY;
  dropInAlcove = (D7W === 4);
  if (dropInAlcove) D7W = 2;
  
  if (D7W > 1) {
    D6W = D6W + CSB.d.DeltaX[CSB.d.partyFacing];
    D5W = D5W + CSB.d.DeltaY[CSB.d.partyFacing];
  }
  
  w_4 = (CSB.d.partyFacing + D7W) & 3;
  
  var cfp = CSB.CreateCursorFilterPacket();
  cfp.type = CSB.CURSORFILTER_DropObject;
  cfp.object = CSB.d.objectInHand.ConvertToInteger();
  cfp.p1 = CSB.d.LoadedLevel;
  cfp.p2 = D6W;
  cfp.p3 = D5W;
  cfp.p4 = w_4;
  CSB.CursorFilter(cfp);
  if (cfp.type === CSB.CURSORFILTER_Cancel) return;
  
  objD4 = CSB.RemoveObjectFromHand();
  objD4.pos(w_4);
  
  CSB.MoveObject(objD4, -1, 0, D6W, D5W, null, null);
  
  if (dropInAlcove !== 0 && CSB.d.FacingViAltar !== 0) {
    objNI_2 = objD4.NameIndex();
    
    if (objD4.dbType() === CSB.dbWEAPON && !CSB.nostalgia_mode) {
      var db = CSB.GetRecordAddressDB5(objD4);
      if (db.charges() < CSB.get_default_charges(objNI_2)) {
        timerTime = CSB.d.Time;
        
        timer_16 = new CSB.TIMER();
        timer_16.Time(timerTime);
        timer_16.Level(CSB.d.partyLevel);
        timer_16.Function(CSB.TT_ViAltar);
        timer_16.timerUByte5(0);
        timer_16.timerUByte6(D6W);
        timer_16.timerUByte7(D5W);
        timer_16.timerUByte8(w_4);
        timer_16.timerUByte9(2);
        CSB.gameTimers.SetTimer(timer_16);
      }
    }
    
    if (objNI_2 === CSB.objNI_Bones_a) {
      DB10A3 = CSB.GetRecordAddressDB10(objD4);
      
      if (CSB.expool.CopyChampionBonesRecord(objD4, bonesRecord)) {
        if (character.CopyCharacter(bonesRecord[0] & 0xffff)) {
          if (character.HP() === 0 && DB10A3.value() === 2) {
            timerTime = CSB.d.Time;
            
            timer_16 = new CSB.TIMER();
            timer_16.Time(timerTime);
            timer_16.Level(CSB.d.partyLevel);
            timer_16.Function(CSB.TT_ViAltar);
            timer_16.timerUByte5(0);
            timer_16.timerUByte6(D6W);
            timer_16.timerUByte7(D5W);
            timer_16.timerUByte8(w_4);
            timer_16.timerUByte9(2);
            CSB.gameTimers.SetTimer(timer_16);
          }
        }
      }
    } else {
      chIdx = DB10A3.value();
      if (chIdx < CSB.d.NumCharacter && CSB.d.hero[chIdx].HP() === 0) {
        timerTime = CSB.d.Time;
        
        timer_16 = new CSB.TIMER();
        timer_16.Time(timerTime);
        timer_16.Level(CSB.d.partyLevel);
        timer_16.Function(CSB.TT_ViAltar);
        timer_16.timerUByte5(0);
        timer_16.timerUByte6(D6W);
        timer_16.timerUByte7(D5W);
        timer_16.timerUByte8(w_4);
        timer_16.timerUByte9(2);
        CSB.gameTimers.SetTimer(timer_16);
      }
    }
  }
  
  CSB.d.clockTick = 1;
};

// ========================================
// Test Throw
// ========================================

CSB.TestThrow = function(clickX, clickY) {
  if ((clickY < 47) || (clickY > 102)) {
    return 0;
  }
  
  if (clickX <= 111) {
    if (clickX < 32) return 0;
    
    if (clickX < 64) {
      clickX = 63;
      if (CSB.d.CellTypeJustAhead === CSB.roomDOORFACING) {
        return 0;
      }
    } else {
      clickX = 111;
    }
    
    return CSB.ThrowObjectInHand(0, true, clickX, 47, 80);
  }
  
  if (clickX > 191) return 0;
  
  if (clickX > 163) {
    clickX = 191;
    if (CSB.d.CellTypeJustAhead === CSB.roomDOORFACING) {
      return 0;
    }
  } else {
    clickX = 163;
  }
  
  return CSB.ThrowObjectInHand(1, true, clickX, 47, 80);
};

// ========================================
// Test In Rectangle
// ========================================

CSB.TestInRectangle = function(rectangle, clickX, clickY) {
  var r = rectangle;
  
  if (clickX < r[0]) return 0;
  if (clickX > r[1]) return 0;
  if (clickY < r[2]) return 0;
  if (clickY > r[3]) return 0;
  
  return 1;
};

// ========================================
// Mouse Queue Is Empty
// ========================================

CSB.mouseQueueIsEmpty = function() {
  return CSB.d.MouseQStart === CSB.d.MouseQEnd;
};

// ========================================
// Gravity Move
// ========================================

CSB.GravityMove = function(ent) {
  var axis, absdir, reldir;
  var i, delta, level, x, y;
  var cfh, cfd;
  var rth, rtd;
  
  if (CSB.d.Time < CSB.nextGravityMoveTime) return false;
  
  ent.x = 0;
  ent.y = 0;
  
  for (i = 2; i >= 0; i--) {
    axis = CSB.moveHistory[i];
    delta = (CSB.moveHistory[3] & (1 << axis)) ? 1 : -1;
    level = CSB.d.partyLevel;
    x = CSB.d.partyX;
    y = CSB.d.partyY;
    
    switch (axis) {
      case 0: x += delta; break;
      case 1: y += delta; break;
      case 2: level += delta; break;
    }
    
    if (x < 0) continue;
    if (y < 0) continue;
    if (level < 0) continue;
    if (level >= CSB.d.dungeonDatIndex.NumLevel()) continue;
    if (x > CSB.d.pLevelDescriptors[level].LastColumn()) continue;
    if (y > CSB.d.pLevelDescriptors[level].LastRow()) continue;
    
    cfh = CSB.GetCellFlags(CSB.d.partyLevel, CSB.d.partyX, CSB.d.partyY);
    rth = CSB.RoomType(cfh);
    cfd = CSB.GetCellFlags(level, x, y);
    rtd = CSB.RoomType(cfd);
    
    switch (axis) {
      case 0:
      case 1:
        switch (rtd) {
          case CSB.roomPIT:
          case CSB.roomOPEN:
            break;
          default:
            continue;
        }
        break;
        
      case 2:
        switch (delta) {
          case 1: if (rth !== CSB.roomPIT) continue; break;
          case -1: if (rtd !== CSB.roomPIT) continue; break;
        }
        break;
    }
    
    if (CSB.FindFirstMonster(level, x, y) !== CSB.RNeof) continue;
    
    switch (axis) {
      case 0: absdir = (delta === 1) ? 1 : 3; break;
      case 1: absdir = (delta === 1) ? 2 : 0; break;
      default: absdir = (delta === 1) ? 5 : 4; break;
    }
    
    if (absdir >= 0 && absdir <= 3) {
      reldir = (absdir - CSB.d.partyFacing) & 3;
      switch (reldir) {
        case 0: ent.translatedButtonNum = 3; break;
        case 1: ent.translatedButtonNum = 4; break;
        case 2: ent.translatedButtonNum = 5; break;
        case 3: ent.translatedButtonNum = 6; break;
      }
    } else {
      if (absdir === 4) {
        ent.translatedButtonNum = 0x1125;
      } else {
        ent.translatedButtonNum = 0x1124;
      }
    }
    
    return true;
  }
  
  CSB.gravityMove = false;
  return false;
};

// ========================================
// Handle Click In Viewport (Full Implementation)
// ========================================

CSB.HandleClickInViewport = function(clickX, clickY) {
  var D0W, D1W, D5W;
  var DB0A3;
  var pcA0;
  var touchedY, touchedX;
  var LOCAL_6, obj_LOCAL_6;
  var objNI_4, LOCAL_2;
  var middleX, middleY;
  var btn;
  var cf;
  var rt;
  
  touchedX = CSB.d.partyX;
  touchedY = CSB.d.partyY;
  D1W = CSB.d.partyFacing;
  D1W = CSB.d.DeltaX[D1W];
  touchedX = touchedX + D1W;
  D1W = CSB.d.DeltaY[CSB.d.partyFacing];
  touchedY = touchedY + D1W;
  
  if (CSB.d.CellTypeJustAhead === CSB.roomDOORFACING) {
    if (CSB.d.HandChar === -1) {
      CSB.RecordFile_Record(clickX, clickY, 80);
      return;
    }
    
    D0W = CSB.d.EmptyHanded;
    if (D0W !== 0) {
      DB0A3 = CSB.GetRecordAddressDB0(CSB.FindFirstDoor(touchedX, touchedY));
      D0W = DB0A3.doorSwitch();
      
      if (D0W !== 0) {
        D0W = CSB.TestInRectangle(CSB.d.ViewportObjectButtons[5], clickX, clickY - 33);
        if (D0W !== 0) {
          middleX = Math.floor((CSB.d.ViewportObjectButtons[5].x1 + CSB.d.ViewportObjectButtons[5].x2) / 2);
          middleY = Math.floor((CSB.d.ViewportObjectButtons[5].y1 + CSB.d.ViewportObjectButtons[5].y2) / 2) + 33;
          
          CSB.RecordFile_Record(middleX, middleY, 80);
          CSB.d.clockTick = 1;
          CSB.QueueSound(1, CSB.d.partyX, CSB.d.partyY, 1);
          CSB.CreateTimer(CSB.TT_DOOR, touchedX, touchedY, 0, 2, CSB.d.Time + 1);
          return;
        }
      }
    } else {
      D0W = CSB.TestThrow(clickX, clickY);
      if (D0W !== 0) return;
    }
  }
  
  D0W = CSB.d.EmptyHanded;
  if (D0W !== 0) {
    for (D5W = 0; D5W < 6; D5W++) {
      D0W = CSB.TestInRectangle(CSB.d.ViewportObjectButtons[D5W], clickX, clickY - 33);
      
      if (D0W !== 0) {
        middleX = Math.floor((CSB.d.ViewportObjectButtons[D5W].x1 + CSB.d.ViewportObjectButtons[D5W].x2) / 2);
        middleY = Math.floor((CSB.d.ViewportObjectButtons[D5W].y1 + CSB.d.ViewportObjectButtons[D5W].y2) / 2) + 33;
        
        for (btn = 0; btn < D5W; btn++) {
          if (CSB.TestInRectangle(CSB.d.ViewportObjectButtons[btn], middleX, middleY - 33)) break;
        }
        
        if (btn === D5W) {
          CSB.RecordFile_Record(middleX, middleY, 80);
        } else {
          CSB.RecordFile_Record(clickX, clickY, 80);
        }
        
        if (D5W === 5) {
          if (CSB.d.FacingWaterFountain !== 0) {
            var pc = CSB.d.hero[CSB.d.HandChar];
            pc.water = CSB.LIMIT(-1023, pc.water + 1600, 2048);
            CSB.QueueSound(8, CSB.d.partyX, CSB.d.partyY, 0);
            return;
          }
          
          if (CSB.d.FacingAlcove === 0) {
            CSB.TouchWallF1();
          }
        } else {
          CSB.TAG01a148(D5W);
        }
        return;
      }
    }
    
    if ((CSB.d.FacingAlcove === 0) && (CSB.d.CellTypeJustAhead === 0)) {
      cf = CSB.GetCellFlags(touchedX, touchedY);
      rt = cf >> 5;
      
      if ((rt === CSB.roomSTONE) || ((rt === CSB.roomFALSEWALL) && ((cf & 5) === 0))) {
        if ((clickX >= 33) && (clickX <= 189) && (clickY >= 44) && (clickY <= 150)) {
          CSB.QueueSound(4, CSB.d.partyX, CSB.d.partyY, 0);
        }
      }
    }
    
    CSB.RecordFile_Record(clickX, clickY, 80);
    return;
  }
  
  if (CSB.RememberToPutObjectInHand !== -1) {
    CSB.die(-1, 'RememberToPutObjectInHand not -1 in HandleClickInViewport');
  }
  
  LOCAL_2 = CSB.d.objectInHand;
  
  if (CSB.d.CellTypeJustAhead === 0) {
    for (D5W = 0; D5W < 2; D5W++) {
      D0W = CSB.TestInRectangle(CSB.d.DropAreas + D5W * 4, clickX, clickY);
      if (D0W !== 0) {
        middleX = Math.floor((CSB.d.DropAreas[D5W * 4 + 0] + CSB.d.DropAreas[D5W * 4 + 1]) / 2);
        middleY = Math.floor((CSB.d.DropAreas[D5W * 4 + 2] + CSB.d.DropAreas[D5W * 4 + 3]) / 2);
        
        CSB.RecordFile_Record(middleX, middleY, 80);
        CSB.DropObject(D5W);
        return;
      }
    }
    
    D0W = CSB.TestInRectangle(CSB.d.ViewportObjectButtons[5], clickX, clickY - 33);
    if (D0W !== 0) {
      middleX = Math.floor((CSB.d.ViewportObjectButtons[5].x1 + CSB.d.ViewportObjectButtons[5].x2) / 2);
      middleY = Math.floor((CSB.d.ViewportObjectButtons[5].y1 + CSB.d.ViewportObjectButtons[5].y2) / 2) + 33;
      
      CSB.RecordFile_Record(middleX, middleY, 80);
      
      if (CSB.d.FacingAlcove !== 0) {
        CSB.DropObject(4);
      } else {
        if (CSB.d.FacingWaterFountain !== 0) {
          objNI_4 = LOCAL_2.NameIndex();
          D0W = CSB.GetObjectWeight(LOCAL_2);
          LOCAL_6 = D0W;
          obj_LOCAL_6 = LOCAL_2;
          
          if ((objNI_4 >= CSB.objNI_Waterskin) && (objNI_4 <= CSB.objNI_Water)) {
            LOCAL_2.CastToDB10().value(3);
          } else {
            if (objNI_4 === CSB.objNI_EmptyFlask) {
              LOCAL_2.CastToDB8().potionType(CSB.potion_WaterFlask);
            }
          }
          
          CSB.DrawEightHands();
          D1W = CSB.GetObjectWeight(LOCAL_2);
          D1W = D1W - LOCAL_6;
          pcA0 = CSB.d.hero[CSB.d.HandChar];
          CSB.DEBUGLOAD(pcA0, LOCAL_6, -1, obj_LOCAL_6);
          CSB.DEBUGLOAD(pcA0, CSB.GetObjectWeight(LOCAL_2), +1, LOCAL_2);
          pcA0.load = pcA0.load + D1W;
          
          if (pcA0.load >= CSB.MAXLOAD) {
            CSB.die(-1, 'maxload exceeded');
          }
        }
        
        CSB.TouchWallF1();
      }
      return;
    }
    
    CSB.RecordFile_Record(clickX, clickY, 80);
    return;
  }
  
  D0W = CSB.TestThrow(clickX, clickY);
  if (D0W !== 0) return;
  
  for (D5W = 0; D5W < 4; D5W++) {
    D0W = CSB.TestInRectangle(CSB.d.DropAreas + D5W * 4, clickX, clickY);
    if (D0W !== 0) {
      middleX = Math.floor((CSB.d.DropAreas[D5W * 4 + 0] + CSB.d.DropAreas[D5W * 4 + 1]) / 2);
      middleY = Math.floor((CSB.d.DropAreas[D5W * 4 + 2] + CSB.d.DropAreas[D5W * 4 + 3]) / 2);
      
      CSB.RecordFile_Record(middleX, middleY, 80);
      CSB.DropObject(D5W);
      return;
    }
  }
  
  CSB.RecordFile_Record(clickX, clickY, 80);
};

// ========================================
// Handle Mouse Events (Main Loop - ~650 lines)
// ========================================

CSB.HandleMouseEvents = function(delta) {
  var result = 0;
  var clickX, clickY;
  var D0W, D4W, D5W, D6W, D7W;
  var pEnt;
  var MOVEBUTN_pButton;

  CSB.d.MouseInterlock = 1;
  CSB.DiskMenuNeeded = false;

  // Debug: Log mouse queue state at start
  console.log('HandleMouseEvents called: delta=' + delta + ', queue: Start=' + CSB.d.MouseQStart + ', End=' + CSB.d.MouseQEnd);

  // Check if mouse queue is empty (standard circular buffer logic)
  if (CSB.d.MouseQStart === CSB.d.MouseQEnd) {
    // The queue is empty
    console.log('Mouse queue is empty, returning early');
    CSB.d.MouseInterlock = 0;
    if (typeof CSB.CauseFakeMouseClick === 'function') {
      CSB.CauseFakeMouseClick();
    }
    return 0;
  }

  if (delta === -999887) {
    lastTime = 0;
    return 0;
  }
  
  if (CSB.gravityMove) {
    CSB.d.MouseQStart = CSB.d.MouseQEnd = 0;
    if (CSB.pMouseQueue && CSB.d.MouseQStart >= 0 && CSB.d.MouseQStart < CSB.MOUSEQLEN &&
        !CSB.GravityMove(CSB.pMouseQueue[CSB.d.MouseQStart])) {
      CSB.d.MouseInterlock = 0;
      CSB.d.MouseQStart = 1;
      return 0;
    }
  }
  
  if (!CSB.gravityMove && CSB.IsPlayFileOpen()) {
    CSB.d.MouseQStart = CSB.d.MouseQEnd = 0;
    if (CSB.pMouseQueue && CSB.d.MouseQStart >= 0 && CSB.d.MouseQStart < CSB.MOUSEQLEN &&
        !CSB.PlayFile_Play(CSB.pMouseQueue[CSB.d.MouseQStart])) {
      if (CSB.gameFrozen && CSB.PlayFile_IsEOF()) {
        CSB.PlayFile_ReadEOF();
      }
      CSB.d.MouseInterlock = 0;
      CSB.d.MouseQStart = 1;
      return 0;
    }
  }
  
  // Check for valid mouse queue entry
  D0W = CSB.d.MouseQEnd;
  D0W++;
  D7W = D0W;
  if (D0W > CSB.MOUSEQLEN - 1) {
    D7W = 0;
  }
  
  if (D7W === CSB.d.MouseQStart) {
    CSB.d.MouseInterlock = 0;
    CSB.CauseFakeMouseClick();
    return 0;
  }
  
  // Handle frozen state
  if (!CSB.IsPlayFileOpen()) {
    if (CSB.gameFrozen) {
      if (CSB.pMouseQueue && CSB.d.MouseQStart >= 0 && CSB.d.MouseQStart < CSB.MOUSEQLEN &&
          CSB.pMouseQueue[CSB.d.MouseQStart].translatedButtonNum !== 148) {
        CSB.d.MouseQStart = (CSB.d.MouseQStart + 1) % CSB.MOUSEQLEN;
        CSB.d.MouseInterlock = 0;
        CSB.CauseFakeMouseClick();
        return 0;
      }
    }
  } else {
    if (CSB.gameFrozen && CSB.PlayFile_IsEOF()) {
      CSB.PlayFile_ReadEOF();
    }
  }
  
  // Limit mouse events to one per clock tick
  thawCommand = CSB.gameFrozen && CSB.pMouseQueue && CSB.d.MouseQStart >= 0 && CSB.d.MouseQStart < CSB.MOUSEQLEN &&
              (CSB.pMouseQueue[CSB.d.MouseQStart].translatedButtonNum === 148);
  
  if (!CSB.IsPlayFileOpen() && (lastTime !== 0) && (CSB.d.Time < lastTime + delta) && (!thawCommand)) {
    CSB.d.MouseInterlock = 0;
    return 0;
  }
  
  // Debug mouse queue state
  console.log('Mouse queue debug: Start=' + CSB.d.MouseQStart + ', End=' + CSB.d.MouseQEnd + ', pMouseQueue=' + !!CSB.pMouseQueue);

  // Bounds check for mouse queue access
  if (!CSB.pMouseQueue || CSB.d.MouseQStart < 0 || CSB.d.MouseQStart >= CSB.MOUSEQLEN) {
    console.error('Mouse queue access error: MouseQStart=' + CSB.d.MouseQStart + ', pMouseQueue=' + !!CSB.pMouseQueue);
    CSB.d.MouseInterlock = 0;
    return 0;
  }

  var queueEntry = CSB.pMouseQueue[CSB.d.MouseQStart];
  if (!queueEntry) {
    console.error('Mouse queue entry missing: index=' + CSB.d.MouseQStart);
    // Reset queue to safe state
    CSB.d.MouseQStart = 0;
    CSB.d.MouseQEnd = 0;
    CSB.d.MouseInterlock = 0;
    return 0;
  }

  D6W = queueEntry.translatedButtonNum;
  
  // Check party movement restrictions
  if ((D6W >= 3) && (D6W <= 6) && 
      ((CSB.d.partyMoveDisableTimer !== 0) || 
       ((CSB.d.Word11712 !== 0) && (((CSB.d.partyFacing + D6W - 3) & 3) === CSB.d.Word11714)))) {
    if (CSB.IsPlayFileOpen()) {
      if (CSB.pMouseQueue && CSB.d.MouseQStart >= 0 && CSB.d.MouseQStart < CSB.MOUSEQLEN) {
        CSB.PlayFile_Backspace(CSB.pMouseQueue[CSB.d.MouseQStart]);
      }
    }
    CSB.d.MouseInterlock = 0;
    CSB.CauseFakeMouseClick();
    return 0;
  }
  
  // Record for all except viewport clicks
  if (CSB.pMouseQueue && CSB.d.MouseQStart >= 0 && CSB.d.MouseQStart < CSB.MOUSEQLEN &&
      CSB.pMouseQueue[CSB.d.MouseQStart].translatedButtonNum !== 80) {
      if (CSB.pMouseQueue && CSB.d.MouseQStart >= 0 && CSB.d.MouseQStart < CSB.MOUSEQLEN) {
    if (CSB.pMouseQueue && CSB.d.MouseQStart >= 0 && CSB.d.MouseQStart < CSB.MOUSEQLEN) {
      CSB.RecordFile_Record(CSB.pMouseQueue[CSB.d.MouseQStart]);
    }
  } else {
    if (CSB.pMouseQueue && CSB.d.MouseQStart >= 0 && CSB.d.MouseQStart < CSB.MOUSEQLEN) {
      CSB.RecordFile_Record(CSB.pMouseQueue[CSB.d.MouseQStart]);
    }
  }

  if (CSB.pMouseQueue && CSB.d.MouseQStart >= 0 && CSB.d.MouseQStart < CSB.MOUSEQLEN) {
    clickX = CSB.pMouseQueue[CSB.d.MouseQStart].x;
    clickY = CSB.pMouseQueue[CSB.d.MouseQStart].y;
  } else {
    clickX = 0;
    clickY = 0;
  }
  } else {
    clickX = 0;
    clickY = 0;
  }
  
  if (CSB.IsPlayFileOpen()) {
    CSB.d.NewMouseX = clickX;
    CSB.d.NewMouseY = clickY;
  }
  
  CSB.d.MouseQStart = (CSB.d.MouseQStart + 1) % CSB.MOUSEQLEN;
  CSB.d.MouseInterlock = 0;
  CSB.CauseFakeMouseClick();
  
  // Process button events
  if (D6W === 0x0add) {
    CSB.d.MouseSwitches = 0;
    if (CSB.d.PressingEye !== 0) {
      CSB.d.PressingEyeOrMouth = 0;
      CSB.d.QuitPressingEye = 1;
    } else {
      if (CSB.d.PressingMouth !== 0) {
        CSB.d.PressingEyeOrMouth = 0;
        CSB.d.QuitPressingMouth = 1;
      }
    }
    result |= 1;
    return result;
  }
  
  // Turns (1=left, 2=right)
  if ((D6W === 2) || (D6W === 1)) {
    CSB.TurnParty(0, D6W);
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Moves (3-6), Up (0x1124), Down (0x1125)
  if (((D6W >= 3) && (D6W <= 6)) || (D6W === 0x1124) || (D6W === 0x1125)) {
    MOVEBUTN_pButton = CSB.MoveParty(D6W);
    if (MOVEBUTN_pButton !== null) {
      CSB.FlashButton(0, MOVEBUTN_pButton.x1, MOVEBUTN_pButton.x2, MOVEBUTN_pButton.y1, MOVEBUTN_pButton.y2);
    }
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Character inventory (12-15)
  if ((D6W >= 12) && (D6W <= 15)) {
    D7W = D0W = D6W - 12;
    if (((D0W < CSB.d.NumCharacter) || (D0W === 4)) && (CSB.d.PotentialCharacterOrdinal === 0)) {
      CSB.TAG019c34(D7W, clickX, clickY);
    }
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Hand actions (125-128)
  if ((D6W >= 125) && (D6W <= 128)) {
    if (CSB.IsPlayFileOpen()) {
      CSB.d.NewMouseX = clickX;
      CSB.d.NewMouseY = clickY;
    }
    CSB.TAG0025a6(D6W - 125);
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Clothing (28-66)
  if ((D6W >= 28) && (D6W < 66)) {
    if (CSB.d.HandChar !== -1) {
      CSB.HandleClothingClick(D6W - 20);
    }
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Character selection (7-11)
  if ((D6W >= 7) && (D6W <= 11)) {
    D7W = D0W = D6W - 7;
    if (((D7W === 4) || (D7W < CSB.d.NumCharacter)) && (CSB.d.PotentialCharacterOrdinal === 0)) {
      CSB.ShowHideInventory(D7W);
    }
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Magic casting (83)
  if (D6W === 83) {
    if (CSB.d.HandChar !== -1) {
      CSB.ShowHideInventory(CSB.d.HandChar);
    }
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Spell (100)
  if (D6W === 100) {
    if ((CSB.d.PotentialCharacterOrdinal === 0) && (CSB.d.MagicCaster !== -1)) {
      CSB.HandleMagicClick(0, clickX, clickY);
    }
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Hand swap (111)
  if (D6W === 111) {
    if (CSB.d.PotentialCharacterOrdinal === 0) {
      CSB.TAG019fac(0, clickX, clickY);
    }
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Eat (70)
  if (D6W === 70) {
    CSB.FeedCharacter(0);
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Eye click (71)
  if (D6W === 71) {
    CSB.ClickOnEye(0);
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Viewport click (80)
  if (D6W === 80) {
    if (CSB.d.ClockRunning !== 0) {
      CSB.HandleClickInViewport(clickX, clickY);
    }
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Scroll text (81)
  if (D6W === 81) {
    CSB.TAG01a6ea(0, clickX, clickY);
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Eye/Mouth press
  if (CSB.d.PressingEye !== 0) {
    lastTime = CSB.d.Time;
    return result;
  }
  
  if (CSB.d.PressingMouth !== 0) {
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Sleep (145)
  if (D6W === 145) {
    if (CSB.d.PotentialCharacterOrdinal === 0) {
      if (CSB.d.SelectedCharacterOrdinal !== 0) {
        CSB.ShowHideInventory(4);
      }
      CSB.TAG02076e();
      CSB.d.PartySleeping = 1;
      
      if (CSB.NoSpeedLimit > 0) {
        CSB.VBLperTimer = 50;
      }
      
      CSB.DisplaySleepScreen();
      CSB.MarkViewportUpdated(2);
      CSB.scrollingText.SetNewSpeed(CSB.d.Speed, 0);
      CSB.d.Speed = 0;
      CSB.d.PrimaryButtonList = CSB.d.Buttons17796;
      CSB.d.SecondaryButtonList = null;
      CSB.d.pKeyXlate2 = CSB.d.Byte18440;
      CSB.d.pKeyXlate1 = null;
      CSB.DiscardAllInput();
      CSB.videoMode = CSB.VM_SLEEPING;
    }
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Wake (146)
  if (D6W === 146) {
    CSB.WakeUp();
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Disk menu (140)
  if (D6W === 140) {
    if ((CSB.d.NumCharacter > 0) && (CSB.d.PotentialCharacterOrdinal === 0)) {
      CSB.DiskMenuNeeded = true;
    }
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Freeze (147)
  if (D6W === 147) {
    CSB.d.ClockRunning = 0;
    CSB.gameFrozen = true;
    CSB.videoMode = CSB.VM_FROZEN;
    CSB.TAG02076e();
    CSB.Flood(CSB.d.pViewportBMP, 0, 1904);
    CSB.TextOut_OneLine(CSB.d.pViewportBMP, 112, 81, 69, 4, 0, 'GAME FROZEN', 999, true);
    CSB.MarkViewportUpdated(2);
    
    CSB.d.Pointer18982 = CSB.d.PrimaryButtonList;
    CSB.d.Pointer18986 = CSB.d.SecondaryButtonList;
    CSB.d.pKeyXlate18974 = CSB.d.pKeyXlate2;
    CSB.d.pKeyXlate18978 = CSB.d.pKeyXlate1;
    
    CSB.d.PrimaryButtonList = CSB.d.Buttons17832;
    CSB.d.SecondaryButtonList = null;
    CSB.d.pKeyXlate2 = CSB.d.Byte18448;
    CSB.d.pKeyXlate1 = null;
    CSB.DiscardAllInput();
    
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Unfreeze (148)
  if (D6W === 148) {
    CSB.d.ClockRunning = 1;
    CSB.gameFrozen = false;
    CSB.videoMode = CSB.VM_ADVENTURE;
    CSB.TAG0207cc();
    
    CSB.d.PrimaryButtonList = CSB.d.Pointer18982;
    CSB.d.SecondaryButtonList = CSB.d.Pointer18986;
    CSB.d.pKeyXlate2 = CSB.d.pKeyXlate18974;
    CSB.d.pKeyXlate1 = CSB.d.pKeyXlate18978;
    CSB.DiscardAllInput();
    
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Enter prison (200)
  if (D6W === 200) {
    CSB.d.gameState = CSB.GAMESTATE_EnterPrison;
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Resume (201)
  if (D6W === 201) {
    CSB.d.gameState = CSB.GAMESTATE_ResumeSavedGame;
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Game over (202)
  if (D6W === 202) {
    CSB.TAG01f928(0);
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Menu selection (210-213)
  if ((D6W >= 210) && (D6W <= 213)) {
    CSB.d.Word11764 = D6W - 209;
    lastTime = CSB.d.Time;
    return result;
  }
  
  // Party died (215)
  if (D6W === 215) {
    CSB.d.PartyHasDied = 1;
  }
  
  // Swap text order (216)
  if (D6W === 216) {
    CSB.SwapTextZOrder();
  }
  
  // Mouse outside (move -1)
  if (D6W === -1) {
    CSB.d.NewMouseX = CSB.d.NewMouseY = 0;
    result |= 1;
  }
  
  lastTime = CSB.d.Time;
  return result;
};

// ========================================
// Cursor Show/Hide
// ========================================

var cursorCallers = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

CSB.STShowCursor = function(hc) {
  if (CSB.d.Word23118 <= 0) {
    // Cursor is already visible, do nothing
    console.log('STShowCursor: Cursor already visible (count=' + CSB.d.Word23118 + ')');
    return;
  }
  
  if (cursorCallers[CSB.d.Word23118 & 31] !== (hc & 0xff)) {
    CSB.die(-1, 'CursorCaller malfunction');
  }
  
  CSB.d.Word23118--;
  
  if (CSB.d.Word23118 === 0) {
    CSB.d.Word23134 = 1;
    CSB.d.Word23130 = 1;
  }
};

CSB.STHideCursor = function(hc) {
  var D0W;
  D0W = CSB.d.Word23118;
  cursorCallers[CSB.d.Word23118 & 31] = hc & 0xff;
  CSB.d.Word23118++;
  
  if (D0W === 0) {
    CSB.d.Word23138 = 1;
    CSB.d.Word23134 = 0;
    CSB.d.Word23130 = 0;
    CSB.d.Word23132 = 0;
    
    if (CSB.d.Word23136 !== 0) {
      CSB.d.Word23136 = 0;
      CSB.RemoveCursor();
    }
    
    CSB.d.Word23138 = 0;
  }
};

// ========================================
// Search Button List Helper
// ========================================

CSB.SearchButtonList = function(buttonList, x, y, buttons) {
  var i;
  var btn;
  
  if (buttonList === null) return 0;
  
  for (i = 0; i < 1000; i++) {
    btn = buttonList[i];
    if (btn === null || btn === CSB.RNnul) break;
    
    if ((x >= btn.xMin) && (x <= btn.xMax) &&
        (y >= btn.yMin) && (y <= btn.yMax) &&
        (btn.buttonMask & buttons) !== 0) {
      return i + 1;
    }
  }
  
  return 0;
};

// ========================================
// TAG01a148 - Pick Up Object From Floor
// ========================================
CSB.TAG01a148 = function(P1) {
  var D0, D1, D5, D6, D7;
  var objNID0;
  var objD4;
  var levitated;
  
  D7W = P1;
  
  if (CSB.d.HandChar === -1) return; // owner of cursor
  
  D6W = CSB.d.partyX;
  D5W = CSB.d.partyY;
  
  // Check if next square ahead of party
  if (D7W >= 2) {
    var D1W = CSB.d.DeltaX[CSB.d.partyFacing];
    D6W = D6W + D1W;
    D1W = CSB.d.DeltaY[CSB.d.partyFacing];
    D5W = D5W + D1W;
    objD4 = CSB.FindFirstMonster(D6W, D5W);
    if (objD4 !== CSB.RNeof) {
      levitated = objD4.Levitating();
      if (!levitated) {
        // Check if monster is at the target position
        var D0W = CSB.GetOrdinalOfMonsterAtPosition(
          CSB.GetRecordAddressDB4(objD4),
          (CSB.d.partyFacing + D7W) & 3
        );
        if (D0W !== 0) return;
      }
    }
  }
  
  objD4 = CSB.d.rn10574[D7W];
  objNID0 = objD4.NameIndex();
  
  if (objNID0 !== -1) {
    var cfp = {
      type: CSB.CURSORFILTER_PickFromFloor,
      object: objD4.ConvertToInteger(),
      p1: CSB.d.LoadedLevel,
      p2: D6W,
      p3: D5W,
      p4: D7W
    };
    
    if (typeof CSB.CursorFilter === 'function') {
      CSB.CursorFilter(cfp);
    }
    
    if (cfp.type === CSB.CURSORFILTER_Cancel) return;
    
    if (typeof CSB.MoveObject === 'function') {
      CSB.MoveObject(objD4, D6W, D5W, -1, 0, null, null);
    }
    CSB.d.Word16580 = 1;
    
    if (typeof CSB.ObjectToCursor === 'function') {
      CSB.ObjectToCursor(objD4, 1);
    }
  }
  
  CSB.d.clockTick = 1;
};

// ========================================
// TAG01a228 - Drop Object
// ========================================
CSB.TAG01a228 = function(pos) {
  var D0, D1, D5, D6, D7;
  var objD4;
  var DB10A3;
  var timer_16;
  var dropInAlcove;
  var w_4;
  var objNI_2;
  
  D7W = pos;
  
  if (CSB.d.HandChar === -1) return; // owner of cursor
  
  D6W = CSB.d.partyX;
  D5W = CSB.d.partyY;
  dropInAlcove = (D7W === 4);
  if (dropInAlcove) D7W = 2;
  
  if (D7W > 1) {
    D6W = D6W + CSB.d.DeltaX[CSB.d.partyFacing];
    D5W = D5W + CSB.d.DeltaY[CSB.d.partyFacing];
  }
  
  w_4 = ((CSB.d.partyFacing + D7W) & 3);
  
  var cfp = {
    type: CSB.CURSORFILTER_DropObject,
    object: CSB.d.objectInHand.ConvertToInteger(),
    p1: CSB.d.LoadedLevel,
    p2: D6W,
    p3: D5W,
    p4: w_4
  };
  
  if (typeof CSB.CursorFilter === 'function') {
    CSB.CursorFilter(cfp);
  }
  
  if (cfp.type === CSB.CURSORFILTER_Cancel) return;
  
  objD4 = CSB.RemoveObjectFromHand();
  objD4.pos(w_4);
  
  if (typeof CSB.MoveObject === 'function') {
    CSB.MoveObject(
      objD4,
      -1,
      0,
      D6W,
      D5W,
      null,
      null
    );
  }
  
  if (dropInAlcove !== 0) {
    if (CSB.d.FacingViAltar !== 0) {
      objNI_2 = objD4.NameIndex();
      if (objD4.dbType() === 'dbWEAPON' && !CSB.nostalgia_mode) {
        var db = CSB.GetRecordAddressDB5(objD4);
        if (db.charges() < CSB.get_default_charges(objNI_2)) {
          var D0L = CSB.d.Time;
          timer_16 = {};
          timer_16.Time = D0L;
          timer_16.Level = CSB.d.partyLevel;
          timer_16.Function = CSB.TT.ViAltar;
          timer_16.timerUByte5 = DB10A3.value();
          CSB.gameTimers.SetTimer(timer_16);
        }
      }
      
      if (objNI_2 === 58) { // objNI_Bones_a - bones?
        var DB10A3 = CSB.GetRecordAddressDB10(objD4);
        var bonesRecord = new Array(1);
        if (typeof CSB.CopyChampionBonesRecord === 'function') {
          CSB.CopyChampionBonesRecord(objD4, bonesRecord);
        }
        var character;
        if (character.CopyCharacter(bonesRecord[0] & 0xffff)) {
          if (character.HP() === 0) {
            if (DB10A3.value() === 2) {
              var D0L = CSB.d.Time;
              timer_16 = {};
              timer_16.Time = D0L;
              timer_16.Level = CSB.d.partyLevel;
              timer_16.Function = CSB.TT.ViAltar;
              timer_16.timerUByte5 = DB10A3.value();
              timer_16.timerUByte6 = D6W; // location
              timer_16.timerUByte7 = D5W; // location
              timer_16.timerUByte5 = 0;
              timer_16.packedPos = w_4;
              timer_16.packedState = 2;
              CSB.gameTimers.SetTimer(timer_16);
            }
          }
        }
      }
    }
  }
  
  CSB.d.clockTick = 1;
};
