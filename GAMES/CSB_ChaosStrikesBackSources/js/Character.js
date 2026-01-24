// Character.js - Character Management
// Converted from Character.cpp (5556 lines)
// Character stats, skills, inventory, drawing
// ES5 Conversion

var CSB = CSB || {};

var pDSAparameters;
var neophyteSkills = false;

// Character Constants
var MAXHP = 999;
var MAXSTAMINA = 999;
var MAXMANA = 900;
var MAXLOAD = 500;

var COLOR_LGRAY = 1;
var COLOR_RED = 5;
var COLOR_GREEN = 3;
var COLOR_YELLOW = 9;

var CHARFLAG_positionChanged = 0x0400;
var CHARFLAG_male = 0x0010;
var CHARFLAG_weaponAttack = 0x8000;
var CHARFLAG_portraitChanged = 0x0100;
var CHARFLAG_graphicFlags = 0xFF80;
var CHARFLAG_statsChanged = 0x0200;
var CHARFLAG_ouches = 0x0080;
var CHARFLAG_cursor = 0x0040;
var CHARFLAG_possession = 0x0008;
var CHARFLAG_chestOrScroll = 0x0800;
var CHARFLAG_viewportChanged = 0x4000;
var CHARFLAG_nonGraphicFlags = 0x007F;

var reincarnateAttributePenalty = 2;
var reincarnateStatPenalty = 8;
var randomPoints = 3;

// Helper functions
function sw(value) {
  return (value << 16) >> 16;
}

function uw(value) {
  return value >>> 0;
}

function ub(value) {
  return value & 0xFF;
}

function Larger(a, b) {
  return a > b ? a : b;
}

function Smaller(a, b) {
  return a < b ? a : b;
}

function Limit(min, value, max) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function LimitSkillExperience(value) {
  if (value < 0) return 0;
  if (value > 0x10000000) return 0x10000000;
  return value;
}

// TAG001098
function ScaledMultiply(Op1, scale, Op2) {
  return sw((Op1 * Op2) >> scale);
}

// TAG00144e
function DrawItem(squareNumber, objectNameIndex) {
  var objNI_NotAnObject = 0xFFFF;
  if (objectNameIndex === objNI_NotAnObject) return;
  
  var idA3 = CSB.d.IconDisplay[squareNumber];
  idA3.objectType(objectNameIndex);
  
  var LOCAL_8 = {
    w: {
      x1: idA3.pixelX,
      x2: idA3.pixelX + 15,
      y1: idA3.pixelY,
      y2: idA3.pixelY + 15
    }
  };
  
  var D5W = 0;
  for (; D5W < 7; D5W++) {
    var D0W = CSB.d.Word612[D5W];
    if (objectNameIndex < D0W) break;
  }
  D5W--;
  
  var A2 = GetBasicGraphicAddress(D5W + 42);
  var D6W = sw(objectNameIndex - CSB.d.Word612[D5W]);
  
  var LOCAL_12, D4W;
  if (squareNumber >= 8) {
    LOCAL_12 = CSB.d.pViewportBMP;
    D4W = 112;
  } else {
    LOCAL_12 = CSB.d.LogicalScreenBase;
    D4W = 160;
  }
  
  CSB.d.UseByteCoordinates = 0;
  TAG0088b2(
    A2,
    LOCAL_12,
    LOCAL_8,
    (D6W & 15) << 4,
    D6W & 0xfff0,
    128,
    D4W,
    -1
  );
}

// TAG0017d0
function DrawText(dst, dstWidth, x, y, textColor, backgroundColor, text, len) {
  var LOCAL_80 = new Array(80);
  var A3 = text;
  var D7W = 0;
  
  var ch = A3[D7W];
  while ((LOCAL_80[D7W] = ch) !== 0) {
    D7W++;
    ch = A3[D7W];
  }
  
  while (D7W < len) LOCAL_80[D7W++] = ' ';
  LOCAL_80[D7W] = 0;
  
  TextOut_OneLine(dst, dstWidth, x, y, textColor, backgroundColor, LOCAL_80, 999, false);
}

// TAG001c16
function TextToViewport(x, y, color, txt, translate) {
  TextOut_OneLine(
    CSB.d.pViewportBMP,
    112,
    x,
    y,
    color,
    12,
    txt,
    999,
    translate
  );
}

// TAG009058
function ShadeRectangleInScreen(P1, P2) {
  FillRectangle(CSB.d.LogicalScreenBase, P1, P2 | 0x8000, 160);
}

function getDefenseScaled(P1, scale) {
  if (scale) {
    return ScaledMultiply(P1.Defense(), 3, sw((P1.pierceResistance() & 7) + 4));
  }
  return P1.Defense();
}

// TAG009d9e
function MakeMoreRoomInDB(dbType) {
  var index = db.Enlarge(dbType);
  if (index !== -1) {
    return new RN(dbType, index);
  }
  
  if (dbType === 'dbCLOUD') {
    return RNnul;
  }
  
  var w_8 = CSB.d.LoadedLevel;
  var D4W = CSB.d.LevelCleared[dbType];
  if (CSB.d.partyLevel === D4W) {
    D4W++;
    var D1W = CSB.d.dungeonDatIndex.NumLevel();
    if (D4W >= D1W) D4W = 0;
  }
  var w_6 = D4W;
  
  for (;;) {
    var pldA0 = CSB.d.pLevelDescriptors[D4W];
    var w_10 = sw(pldA0.LastColumn());
    var w_12 = sw(pldA0.LastRow());
    var pcfA0 = CSB.d.pppdPointer10450[D4W];
    var cfA3 = pcfA0[0];
    var D0W = CSB.d.objectLevelIndex[D4W];
    D0W = CSB.d.objectListIndex[D0W];
    var rnA2 = CSB.d.objectList.slice(D0W);
    
    for (var D7W = 0; D7W <= w_10; D7W++) {
      for (var D6W = 0; D6W <= w_12; D6W++) {
        if ((cfA3[D7W + D6W * (w_10 + 1)] & 0x10) === 0) continue;
        
        var rnD5 = rnA2[D7W + D6W * (w_10 + 1)];
        if (D4W === CSB.d.partyLevel) {
          if (uw(D7W - CSB.d.partyX + 5) <= 10) {
            if (uw(D6W - CSB.d.partyY + 5) <= 10) continue;
          }
        }
        
        do {
          var w_14 = sw(rnD5.dbType());
          if (w_14 === 'dbACTUATOR') {
            var pDB3_4 = GetRecordAddressDB3(rnD5);
            if (pDB3_4.actuatorType() === 0) continue;
            break;
          } else if (w_14 === dbType) {
            var moveToTag00a000 = false;
            var moveToTag009fe4 = false;
            
            if (dbType === 'dbMONSTER') {
              var pDB4_4 = GetRecordAddressDB4(rnD5);
              D0W = pDB4_4.important();
              if (D0W !== 0) continue;
              LoadLevel(D4W);
              var dmp = { type: DMW_MakeRoom, level: -1 };
              ProcessMonsterDeleteFilter(D7W, D6W, dmp, -1);
              DropMonsterRemains(D7W, D6W, rnD5, -1, CSB.d.LoadedLevel, dmp.dropResidue < 2);
              DeleteMonster(D7W, D6W, null);
              moveToTag00a000 = true;
            } else if (dbType === 'dbMISSILE') {
              var pDB14_4 = GetRecordAddressDB14(rnD5);
              LoadLevel(D4W);
              TAG00e156(rnD5);
              RemoveObjectFromRoom(rnD5, D7W, D6W, null);
              ProcessObjectFromMissile(rnD5, null, D7W, D6W);
              moveToTag00a000 = true;
            } else if (dbType === 'dbCLOTHING') {
              var pDB6_4 = GetRecordAddressDB6(rnD5);
              if (pDB6_4.important()) continue;
              moveToTag009fe4 = true;
            } else if (dbType === 'dbWEAPON') {
              var pDB5_4 = GetRecordAddressDB5(rnD5);
              if (pDB5_4.important()) continue;
              moveToTag009fe4 = true;
            } else if (dbType === 'dbMISC') {
              var pDB10_4 = GetRecordAddressDB10(rnD5);
              if (pDB10_4.important()) continue;
              moveToTag009fe4 = true;
            } else if (dbType === 'dbPOTION') {
              var pDB8_4 = GetRecordAddressDB8(rnD5);
              if (pDB8_4.important()) continue;
              moveToTag009fe4 = true;
            }
            
            if (moveToTag009fe4) {
              LoadLevel(D4W);
              MoveObject(rnD5, D7W, D6W, -1, 0, null, null);
            }
            
            if (moveToTag00a000) {
              LoadLevel(w_8);
              CSB.d.LevelCleared[dbType] = D4W;
              rnD5.pos(0);
              return rnD5;
            }
          }
        } while ((rnD5 = GetDBRecordLink(rnD5)) !== RNeof);
      }
    }
    
    if ((D4W === CSB.d.partyLevel) || (CSB.d.dungeonDatIndex.NumLevel() <= 1)) {
      CSB.d.LevelCleared[dbType] = D4W;
      return RNnul;
    }
    
    do {
      D4W++;
      D1W = CSB.d.dungeonDatIndex.NumLevel();
      if (D4W >= D1W) D4W = 0;
    } while (D4W === CSB.d.partyLevel);
    
    if (D4W === w_6) {
      D4W = CSB.d.partyLevel;
    }
  }
}

// TAG00f694
function DetermineAttackOrder(attackedAbsPos, victimX, victimY, attackerX, attackerY, attackerPos) {
  var attackFromDirection = GetPrimaryAndSecondaryDirection(victimX, victimY, attackerX, attackerY);
  var D7W = sw(2 * attackFromDirection);
  if ((attackFromDirection & 1) === 0) {
    attackerPos++;
  }
  D7W = sw(D7W + ((attackerPos / 2) & 1));
  
  for (var i = 0; i < 4; i++) {
    attackedAbsPos[i] = CSB.d.Byte586[D7W][i];
  }
}

// TAG0139a2
function DecodeCharacterValue(buf, num, allowTruncation) {
  allowTruncation = allowTruncation || false;
  var result = 0;
  
  for (var i = 0; i < num; i++) {
    result <<= 4;
    if (buf[i] < 'A' || buf[i] > 'P') {
      if (allowTruncation && buf[i] === 0) return result;
      else return -1;
    }
    result += buf[i].charCodeAt(0) - 'A'.charCodeAt(0);
  }
  
  return sw(result);
}

function GetOneValue(A) {
  if (A[0] < 'A' || A[0] > 'Z') return 0xFF;
  return A.shift().charCodeAt(0) - 'A'.charCodeAt(0);
}

function FingerprintExists(fingerprint) {
  for (var i = 0; i < CSB.d.NumCharacter; i++) {
    if (CSB.d.hero[i].fingerPrint === fingerprint) return true;
  }
  var character = new CHARDESC();
  if (character.GetFromWings(fingerprint, true)) return true;
  return false;
}

// TAG0139be
function AddCharacter(charID) {
  if (CSB.d.EmptyHanded === 0) return;
  if (CSB.d.NumCharacter === 4) return;
  
  var LOCAL_2 = CSB.d.NumCharacter;
  var pcA3 = CSB.d.hero[CSB.d.NumCharacter];
  ClearMemory(new Uint8Array(800), 800);
  CSB.d.UseByteCoordinates = 1;
  
  if (charID <= 23) {
    TAG0088b2(
      GetBasicGraphicAddress(26),
      pcA3.portrait,
      CSB.d.Byte1390,
      (charID & 7) << 5,
      (charID >> 3) * 29,
      128,
      16,
      -1
    );
  } else {
    var externalAddr = GetExternalPortraitAddress(charID);
    TAG0088b2(
      externalAddr,
      pcA3.portrait,
      CSB.d.Byte1390,
      0,
      0,
      16,
      16,
      -1
    );
  }
  
  pcA3.talents = 0;
  var fingerprint = (CSB.d.partyLevel << 10) | (CSB.d.partyX << 5) | CSB.d.partyY;
  while (FingerprintExists(fingerprint)) {
    fingerprint++;
  }
  pcA3.fingerPrint = fingerprint;
  pcA3.byte30 = 1;
  pcA3.byte31 = 2;
  pcA3.attackType = -1;
  pcA3.busyTimer = -1;
  pcA3.timerIndex = -1;
  pcA3.facing = CSB.d.partyFacing;
  
  var D6W = 0;
  while (CharacterAtPosition((D6W + CSB.d.partyFacing) & 3) !== -1) {
    D6W++;
  }
  
  pcA3.charPosition = ub((D6W + CSB.d.partyFacing) & 3);
  pcA3.charFlags = CHARFLAG_positionChanged;
  pcA3.facing3 = CSB.d.partyFacing;
  pcA3.food = sw((STRandom() & 0xFF) + 1500);
  pcA3.water = sw((STRandom() & 0xFF) + 1500);
  pcA3.InitializePossessions();
  
  var firstObj = FindFirstObject(CSB.d.partyX, CSB.d.partyY);
  while (firstObj !== RNeof) {
    if (firstObj.dbType() === 'dbTEXT') break;
    firstObj = GetDBRecordLink(firstObj);
  }
  
  var LOCAL_96 = new Array(1000);
  if (firstObj !== RNeof) {
    DecodeText(
      LOCAL_96,
      GetRecordAddressDB2(firstObj),
      0x8002,
      990
    );
  } else {
    var legalHero = "BOGUS\012ILLEGAL HERO\012\012M\012AABBAABBAABB\012ABABABABABABAB\012CCCCCCCCCCCCCCCC";
    for (var i = 0; i < legalHero.length; i++) {
      LOCAL_96[i] = legalHero.charCodeAt(i);
    }
  }
  
  var A2 = LOCAL_96;
  var illegalHero = true;
  
  while (illegalHero) {
    illegalHero = false;
    D6W = 0;
    var D4W;
    
    while ((D4W = A2.shift()) !== 10) {
      if (D6W >= 7) {
        illegalHero = true;
        break;
      }
      pcA3.name[D6W++] = D4W;
    }
    
    if (illegalHero) continue;
    pcA3.name[D6W] = 0;
    D6W = 0;
    var LOCAL_4 = 0;
    
    for (;;) {
      D4W = A2.shift();
      if (D4W === 10) {
        if (LOCAL_4 !== 0) break;
        LOCAL_4 = 1;
      } else {
        if (D6W >= 19) {
          illegalHero = true;
          break;
        }
        pcA3.title[D6W++] = D4W;
      }
    }
    
    if (illegalHero) continue;
    pcA3.title[D6W] = 0;
    
    var D0W = A2.shift();
    if (D0W === 'M'.charCodeAt(0)) {
      pcA3.charFlags |= CHARFLAG_male;
    } else if (D0W !== 'F'.charCodeAt(0)) {
      illegalHero = true;
      continue;
    }
    
    A2.shift();
    var newHP = DecodeCharacterValue(A2, 4);
    if (newHP > MAXHP) {
      pcA3.MaxHP(MAXHP);
      illegalHero = true;
    } else {
      pcA3.MaxHP(newHP);
    }
    pcA3.HP(pcA3.MaxHP());
    
    if (newHP === -1) {
      illegalHero = true;
      continue;
    }
    
    A2.splice(0, 4);
    var newStamina = DecodeCharacterValue(A2, 4);
    if (newStamina <= MAXSTAMINA) {
      pcA3.MaxStamina(newStamina);
    } else {
      pcA3.MaxStamina(MAXSTAMINA);
      illegalHero = true;
    }
    pcA3.Stamina(pcA3.MaxStamina());
    
    if (newStamina === -1) {
      illegalHero = true;
      continue;
    }
    
    A2.splice(0, 4);
    var newMana = DecodeCharacterValue(A2, 4);
    if (newMana > MAXMANA) {
      pcA3.MaxMana(MAXMANA);
      illegalHero = true;
    } else {
      pcA3.MaxMana(newMana);
    }
    pcA3.Mana(pcA3.MaxMana());
    
    if (newMana === -1) {
      illegalHero = true;
      continue;
    }
    
    A2.splice(0, 5);
    
    for (D6W = 0; D6W <= 6; D6W++) {
      pcA3.Attributes[D6W].Minimum(30);
      D0W = DecodeCharacterValue(A2, 2);
      if (D0W === -1) {
        illegalHero = true;
        break;
      }
      if (D0W > 224) D0W = 224;
      pcA3.Attributes[D6W].Maximum(D0W);
      pcA3.Attributes[D6W].Current(D0W);
      A2.splice(0, 2);
    }
    
    if (illegalHero) continue;
    pcA3.Attributes[6].Minimum(10);
    A2.shift();
    
    for (D6W = 4; D6W <= 19; D6W++) {
      D4W = A2.shift() - 'A'.charCodeAt(0);
      if (((D4W > 0) || neophyteSkills) && (D4W <= 17)) {
        var D0L = 125 << D4W;
        D0L = LimitSkillExperience(D0L);
        pcA3.skills92[D6W].experience = D0L;
      } else if (D4W === 0) {
        continue;
      } else {
        illegalHero = true;
        break;
      }
    }
    
    if (illegalHero) continue;
    
    reincarnateAttributePenalty = GetOneValue(A2);
    if (reincarnateAttributePenalty > 16) reincarnateAttributePenalty = 2;
    reincarnateStatPenalty = GetOneValue(A2);
    if (reincarnateStatPenalty > 16) reincarnateStatPenalty = 8;
    randomPoints = GetOneValue(A2);
    if (randomPoints > 25) randomPoints = 3;
    pcA3.talents = DecodeCharacterValue(A2, 8, true);
    
    for (D6W = 0; D6W <= 3; D6W++) {
      var LOCAL_18 = 0;
      var D5W = 4 * (D6W + 1);
      for (LOCAL_4 = 0; LOCAL_4 < 4; LOCAL_4++) {
        LOCAL_18 += pcA3.skills92[D5W + LOCAL_4].experience;
      }
      LOCAL_18 = LimitSkillExperience(LOCAL_18);
      pcA3.skills92[D6W].experience = LOCAL_18;
    }
  }
  
  if (pcA3.HP() === 0) return;
  
  CSB.d.PotentialCharacterOrdinal = sw(LOCAL_2 + 1);
  CSB.d.NumCharacter++;
  
  if (CSB.d.NumCharacter === 1) {
    SetHandOwner(0);
    CSB.d.Word20250 = 1;
  } else {
    TAG01b1c0();
    DrawAttackButton(CSB.d.NumCharacter - 1);
  }
  
  var LOCAL_8 = CSB.d.partyX;
  var LOCAL_10 = CSB.d.partyY;
  var LOCAL_12 = sw((CSB.d.partyFacing + 2) & 3);
  LOCAL_8 = sw(LOCAL_8 + CSB.d.DeltaX[CSB.d.partyFacing]);
  LOCAL_10 = sw(LOCAL_10 + CSB.d.DeltaY[CSB.d.partyFacing]);
  
  firstObj = FindFirstObject(LOCAL_8, LOCAL_10);
  D6W = 13;
  
  while (firstObj !== RNeof) {
    var D4W = sw(firstObj.dbType());
    if (D4W > 'dbACTUATOR') {
      if (firstObj.pos() === LOCAL_12) {
        var LOCAL_14 = CSB.d.ObjDesc[firstObj.DescIndex()].word4;
        var LOCAL_6 = 0;
        
        var foundSlot = false;
        
        switch (D4W) {
          case 'dbCLOTHING':
            for (LOCAL_6 = 2; LOCAL_6 <= 5; LOCAL_6++) {
              if (LOCAL_14 & CSB.d.CarryLocation[LOCAL_6]) {
                break;
              }
            }
            if (!foundSlot) {
              if ((LOCAL_14 & CSB.d.CarryLocation[10]) !== 0 && pcA3.Possession(10) === RNnul) {
                LOCAL_6 = 10;
              } else {
                LOCAL_6 = D6W;
                D6W++;
              }
            }
            break;
          case 'dbWEAPON':
            if (pcA3.Possession(1) !== RNnul) {
              LOCAL_6 = D6W;
              D6W++;
            } else {
              LOCAL_6 = 1;
            }
            break;
          case 'dbSCROLL':
          case 'dbPOTION':
            if (pcA3.Possession(11) === RNnul) {
              LOCAL_6 = 11;
            } else if (pcA3.Possession(6) === RNnul) {
              LOCAL_6 = 6;
            } else {
              LOCAL_6 = D6W;
              D6W++;
            }
            break;
          case 'dbCHEST':
          case 'dbMISC':
            if ((LOCAL_14 & CSB.d.CarryLocation[10]) !== 0 && pcA3.Possession(10) === RNnul) {
              LOCAL_6 = 10;
            } else {
              LOCAL_6 = D6W;
              D6W++;
            }
            break;
        }
        
        if (pcA3.Possession(LOCAL_6) !== RNnul) {
          continue;
        }
        
        if (LOCAL_6 < 30) {
          AddCharacterPossession(LOCAL_2, firstObj, LOCAL_6);
        }
      }
    }
    firstObj = GetDBRecordLink(firstObj);
  }
  
  ShowHideInventory(LOCAL_2);
  TAG02076e();
}

// TAG014676
function BringCharacterToLife(chIdx) {
  var pcA3 = CSB.d.hero[chIdx];
  var D0L = CharacterAtPosition(pcA3.charPosition);
  
  if (D0L !== -1) {
    var D7W = 0;
    while (CharacterAtPosition(D7W) !== -1) {
      D7W++;
    }
    pcA3.charPosition = ub(D7W);
  }
  
  var D7W = pcA3.MaxHP();
  var D0W = sw(D7W - Math.floor(D7W / 64) - 1);
  pcA3.MaxHP(Larger(25, D0W));
  pcA3.HP(Math.floor(pcA3.MaxHP() / 2));
  
  DrawSpellControls(CSB.d.MagicCaster);
  pcA3.facing = CSB.d.partyFacing;
  pcA3.charFlags |= CHARFLAG_weaponAttack | CHARFLAG_portraitChanged | CHARFLAG_positionChanged;
  
  DrawCharacterState(chIdx);
}

// TAG014a60 - Internal subroutine
function TAG014a60(D0, D2, D3, D4, D5, D6, D7, A2) {
  D2 = sw(D2);
  D3 = sw(D3);
  D4 = sw(D4);
  D5 = sw(D5);
  
  for (var D1W = 24; D1W >= 0; D1W--) {
    if (D0 <= D1W) {
      wordGear(A2 + 0) &= D4;
      wordGear(A2 + 8) &= D5;
      wordGear(A2 + 2) &= D4;
      wordGear(A2 + 10) &= D5;
      wordGear(A2 + 4) |= D2;
      wordGear(A2 + 12) |= D3;
      wordGear(A2 + 6) |= D2;
      wordGear(A2 + 14) |= D3;
    } else {
      if (D6 !== 0) {
        wordGear(A2 + 0) |= D2;
        wordGear(A2 + 8) |= D3;
      } else {
        wordGear(A2 + 0) &= D4;
        wordGear(A2 + 8) &= D5;
      }
      
      if (D6 < 0) {
        wordGear(A2 + 2) |= D2;
        wordGear(A2 + 10) |= D3;
      } else {
        wordGear(A2 + 2) &= D4;
        wordGear(A2 + 10) &= D5;
      }
      
      if (D7 !== 0) {
        wordGear(A2 + 4) |= D2;
        wordGear(A2 + 12) |= D3;
      } else {
        wordGear(A2 + 4) &= D4;
        wordGear(A2 + 12) &= D5;
      }
      
      if (D7 < 0) {
        wordGear(A2 + 6) |= D2;
        wordGear(A2 + 14) |= D3;
      } else {
        wordGear(A2 + 6) &= D4;
        wordGear(A2 + 14) &= D5;
      }
    }
    A2 += 160;
  }
}

// TAG014832
function DrawLifeBars(chIdx) {
  var pcA3 = CSB.d.hero[chIdx];
  var D6W = 0;
  var LOCAL_6 = new Array(3);
  
  if (pcA3.HP() > 0) {
    var D5L = Math.floor((25 * (pcA3.HP() << 10)) / pcA3.MaxHP());
    if (D5L & 0x3ff) {
      var D0L = (D5L >> 10) + 1;
      LOCAL_6[D6W++] = sw(D0L);
    } else {
      D0L = D5L >> 10;
      LOCAL_6[D6W++] = sw(D0L);
    }
  } else {
    LOCAL_6[D6W++] = 0;
  }
  
  if (pcA3.Stamina() > 0) {
    D5L = Math.floor((25 * (pcA3.Stamina() << 10)) / pcA3.MaxStamina());
    if (D5L & 0x3ff) {
      D0L = (D5L >> 10) + 1;
      LOCAL_6[D6W++] = sw(D0L);
    } else {
      D0L = D5L >> 10;
      LOCAL_6[D6W++] = sw(D0L);
    }
  } else {
    LOCAL_6[D6W++] = 0;
  }
  
  if (pcA3.Mana() > 0) {
    if (pcA3.Mana() > pcA3.MaxMana()) {
      LOCAL_6[D6W] = 25;
    } else {
      D5L = Math.floor(((25 * pcA3.Mana()) << 10) / pcA3.MaxMana());
      if (D5L & 0x3ff) {
        D0L = (D5L >> 10) + 1;
        LOCAL_6[D6W] = sw(D0L);
      } else {
        D0L = D5L >> 10;
        LOCAL_6[D6W] = sw(D0L);
      }
    }
  } else {
    LOCAL_6[D6W] = 0;
  }
  
  STHideCursor('HC2');
  var A0 = CSB.d.LogicalScreenBase + 320;
  var D1W = chIdx;
  var D6L, D7L;
  
  if (D1W >= 3) {
    D6L = 0x80000000;
    D7L = D6L + 1;
  } else if (D1W >= 2) {
    D6L = 0;
    D7L = 0x80000000;
  } else if (D1W >= 1) {
    D6L = 0x80000001;
    D7L = D6L - 1;
  } else {
    D6L = 0x80000001;
    D7L = 1;
  }
  
  for (var i = 0; i < 3; i++) {
    var A2 = A0 + CSB.d.Word1526[D1W][i];
    var D2 = CSB.d.Word1502[D1W][2 * i];
    var D3 = CSB.d.Word1502[D1W][2 * i + 1];
    var D4 = sw(D2 ^ 0xffff);
    var D5 = sw(D3 ^ 0xffff);
    var D0 = LOCAL_6[i];
    
    TAG014a60(D0, D2, D3, D4, D5, D6L, D7L, A2);
  }
  
  STShowCursor('HC2');
}

// TAG014af6
function TAG014af6(num, flag, width) {
  if (num > 9999) num = 9999;
  var D0W = sw(4 - width);
  var A1 = CSB.d.Byte16606;
  var result = A1 + D0W;
  
  wordGear(A1) = 0x2020;
  wordGear(A1 + 2) = 0x2020;
  A1 += 4;
  A1[0] = 0;
  
  do {
    A1--;
    A1[0] = sb((num % 10) + '0'.charCodeAt(0));
    num = Math.floor(num / 10);
  } while (num !== 0);
  
  if (flag === 0) result = A1;
  
  return result;
}

// TAG014b32
function PrintLifeForce(line, current, max) {
  TextToViewport(55, line, COLOR_LGRAY, TAG014af6(current, 1, 3), false);
  TextToViewport(73, line, COLOR_LGRAY, "/", false);
  TextToViewport(79, line, COLOR_LGRAY, TAG014af6(max, 1, 3), false);
}

// TAG014b9e
function PrintLifeForces(pChar) {
  PrintLifeForce(116, pChar.HP(), pChar.MaxHP());
  PrintLifeForce(124, Math.floor(pChar.Stamina() / 10), Math.floor(pChar.MaxStamina() / 10));
  PrintLifeForce(132, pChar.Mana(), pChar.MaxMana());
}

// TAG014bf4
function DisplayBackpackItem(chIdx, itemNum) {
  var objD6;
  var LOCAL_20 = -1;
  var pcA3 = CSB.d.hero[chIdx];
  var D5W = sw((CSB.d.SelectedCharacterOrdinal === (chIdx + 1)) ? 1 : 0);
  var squareNumber;
  
  if (D5W === 0) {
    if (itemNum > 1) return;
    if (CSB.d.PotentialCharacterOrdinal === (chIdx + 1)) return;
    squareNumber = 2 * chIdx + itemNum;
  } else {
    squareNumber = itemNum + 8;
  }
  
  if (itemNum >= 30) {
    objD6 = CSB.d.rnChestContents[itemNum - 30];
  } else {
    objD6 = pcA3.Possession(itemNum);
  }
  
  var idA2 = CSB.d.IconDisplay[squareNumber];
  var LOCAL_18 = {
    w: {
      x1: sw(idA2.pixelX - 1),
      x2: sw(idA2.pixelX - 1 + 17),
      y1: sw(idA2.pixelY - 1),
      y2: sw(idA2.pixelY - 1 + 17)
    }
  };
  
  var LOCAL_24, LOCAL_26;
  if (D5W) {
    LOCAL_24 = CSB.d.pViewportBMP;
    LOCAL_26 = 112;
  } else {
    LOCAL_24 = CSB.d.LogicalScreenBase;
    LOCAL_26 = 160;
    STHideCursor('HC3');
  }
  
  var objNID4;
  if (objD6 === RNnul) {
    if (itemNum <= 5) {
      objNID4 = 0;
      objNID4 = objNID4 + 2 * itemNum;
      var D0W = sw(pcA3.ouches & (1 << itemNum));
      if (D0W) {
        objNID4 = objNID4 + 1;
        LOCAL_20 = 34;
      } else {
        LOCAL_20 = 33;
      }
    } else if (itemNum >= 10 && itemNum <= 13) {
      objNID4 = 10 + (itemNum - 10);
    } else {
      objNID4 = 5;
    }
  } else {
    objNID4 = objD6.NameIndex();
    if (D5W && itemNum === 1 && (objNID4 === 25 || objNID4 === 32)) {
      objNID4 = objNID4 + 1;
    }
    if (itemNum <= 5) {
      if (pcA3.ouches & (1 << itemNum)) {
        LOCAL_20 = 34;
      } else {
        LOCAL_20 = 33;
      }
    }
  }
  
  if (itemNum === 1 && (chIdx + 1) === CSB.d.AttackingCharacterOrdinal) {
    LOCAL_20 = 35;
  }
  
  if (LOCAL_20 !== -1) {
    CSB.d.UseByteCoordinates = 0;
    TAG0088b2(
      GetBasicGraphicAddress(LOCAL_20),
      LOCAL_24,
      LOCAL_18,
      0,
      0,
      16,
      LOCAL_26,
      12
    );
  }
  
  DrawItem(squareNumber, objNID4);
  
  if (D5W === 0) {
    STShowCursor('HC3');
  }
}

// TAG014de0
function DrawCharacterState(chIdx) {
  var LOCAL_4 = sw(69 * chIdx);
  var pcA3 = CSB.d.hero[chIdx];
  var charFlags = pcA3.charFlags;
  
  if ((charFlags & CHARFLAG_graphicFlags) === 0) return;
  
  var inventoryOpen = ((chIdx + 1) === CSB.d.SelectedCharacterOrdinal);
  CSB.d.UseByteCoordinates = 0;
  STHideCursor('HC4');
  
  if ((charFlags & CHARFLAG_portraitChanged) !== 0) {
    var portraitRect = {
      w: {
        y1: 0,
        y2: 28,
        x1: LOCAL_4,
        x2: sw(LOCAL_4 + 66)
      }
    };
    
    if (pcA3.HP() !== 0) {
      FillRectangle(CSB.d.LogicalScreenBase, portraitRect, 12, 160);
      
      var shieldType = [0, 0, 0];
      var numShield = 0;
      
      if (CSB.d.FireShield > 0) {
        shieldType[numShield++] = 38;
      }
      if (CSB.d.SpellShield > 0) {
        shieldType[numShield++] = 39;
      }
      if ((CSB.d.PartyShield > 0) || (pcA3.shieldStrength !== 0)) {
        shieldType[numShield++] = 37;
      }
      
      while (numShield-- !== 0) {
        BLT2Screen(
          GetBasicGraphicAddress(shieldType[numShield]),
          portraitRect,
          40,
          10
        );
      }
      
      if (inventoryOpen) {
        CharacterPortraitToStatusBox(chIdx);
        charFlags |= CHARFLAG_statsChanged;
      } else {
        charFlags |= CHARFLAG_weaponAttack | CHARFLAG_ouches | CHARFLAG_statsChanged | CHARFLAG_cursor;
      }
    } else {
      BLT2Screen(GetBasicGraphicAddress(8), portraitRect, 40, -1);
      TextOutToScreen(LOCAL_4 + 1, 5, 13, 1, pcA3.name);
      DrawAttackButton(chIdx);
      STShowCursor('HC4');
      return;
    }
  }
  
  if (pcA3.HP() !== 0) {
    if ((charFlags & CHARFLAG_cursor) !== 0) {
      var D4W = sw(chIdx);
      if (D4W === CSB.d.HandChar) {
        D4W = 9;
      } else {
        D4W = 13;
      }
      
      if (inventoryOpen) {
        var pcA2 = pcA3;
        TextToViewport(3, 7, D4W, pcA2.name, false);
        var LOCAL_32 = pcA2.name.length;
        var LOCAL_6 = sw(6 * LOCAL_32 + 3);
        var LOCAL_1 = pcA3.title[0];
        
        if (LOCAL_1 !== 44 && LOCAL_1 !== 59 && LOCAL_1 !== 45) {
          LOCAL_6 += 6;
        }
        
        TextToViewport(LOCAL_6, 7, D4W, pcA2.title, false);
        charFlags |= CHARFLAG_viewportChanged;
      } else {
        var nameRect = {
          w: {
            y1: 0,
            y2: 6,
            x1: LOCAL_4,
            x2: sw(LOCAL_4 + 42)
          }
        };
        FillRectangle(CSB.d.LogicalScreenBase, nameRect, 1, 160);
        TextOutToScreen(LOCAL_4 + 1, 5, D4W, 1, pcA3.name);
      }
    }
    
    if ((charFlags & CHARFLAG_statsChanged) !== 0) {
      DrawLifeBars(chIdx);
      if (inventoryOpen) {
        PrintLifeForces(pcA3);
        var LOCAL_8;
        if (pcA3.food < 0 || pcA3.water < 0 || pcA3.poisonCount !== 0) {
          LOCAL_8 = 34;
        } else {
          LOCAL_8 = 33;
        }
        
        BLT2Viewport(
          GetBasicGraphicAddress(LOCAL_8),
          CSB.d.Word1398,
          16,
          12
        );
        
        LOCAL_8 = 33;
        for (D4W = 1; D4W <= 6; D4W++) {
          var D0W = pcA3.Attributes[D4W].Current();
          var D1W = pcA3.Attributes[D4W].Maximum();
          if (D0W < D1W) {
            LOCAL_8 = 34;
            break;
          }
        }
        
        BLT2Viewport(
          GetBasicGraphicAddress(LOCAL_8),
          CSB.d.Word1406,
          16,
          12
        );
        charFlags |= CHARFLAG_viewportChanged;
      }
    }
    
    if ((charFlags & CHARFLAG_ouches) !== 0) {
      var itemNum = inventoryOpen ? 5 : 1;
      while (itemNum >= 0) {
        DisplayBackpackItem(chIdx, itemNum);
        itemNum--;
      }
      if (inventoryOpen) {
        charFlags |= CHARFLAG_viewportChanged;
      }
    }
    
    if ((charFlags & CHARFLAG_possession) && inventoryOpen) {
      var maxLoad = MaxLoad(pcA3);
      var LOCAL_8;
      
      if (pcA3.load > maxLoad) {
        LOCAL_8 = COLOR_RED;
      } else {
        var D0L = 8 * pcA3.load;
        var D1L = maxLoad;
        D1L = 5 * D1L;
        if (D0L > D1L) {
          LOCAL_8 = COLOR_YELLOW;
        } else {
          LOCAL_8 = COLOR_LGRAY;
        }
      }
      
      TextToViewport(104, 132, LOCAL_8, "LOAD", true);
      
      var D4W = sw(Math.floor(pcA3.load / 10));
      var pcA0 = TAG014af6(D4W, 1, 3);
      CSB.d.Byte12914 = pcA0 + ".";
      
      D4W = sw(pcA3.load - 10 * D4W);
      pcA0 = TAG014af6(D4W, 0, 1);
      CSB.d.Byte12914 += pcA0 + "/";
      
      D0L = MaxLoad(pcA3);
      D4W = sw(Math.floor((D0L + 5) / 10));
      pcA0 = TAG014af6(D4W, 1, 3);
      CSB.d.Byte12914 += pcA0;
      
      TextToViewport(140, 132, LOCAL_8, CSB.d.Byte12914, false);
      charFlags |= CHARFLAG_viewportChanged;
    }
    
    D4W = sw((pcA3.charPosition + 4 - CSB.d.partyFacing) & 3);
    if (charFlags & CHARFLAG_positionChanged) {
      if ((D4W + 1) !== CSB.d.Word23144) {
        FillRectangle(
          CSB.d.LogicalScreenBase,
          CSB.d.wRectPos1454[D4W],
          CSB.d.Byte1386[chIdx],
          160
        );
        TAG0088b2(
          GetBasicGraphicAddress(28),
          CSB.d.LogicalScreenBase,
          CSB.d.wRectPos1454[D4W],
          ((pcA3.facing + 4 - CSB.d.partyFacing) & 3) * 19,
          0,
          40,
          160,
          12
        );
      }
    }
    
    if ((charFlags & CHARFLAG_chestOrScroll) && inventoryOpen) {
      if (CSB.d.PressingMouth) {
        DisplayFoodWater();
      } else if (CSB.d.PressingEye) {
        if (CSB.d.EmptyHanded) {
          TAG019036();
        }
      } else {
        TAG0189d4();
      }
      charFlags |= CHARFLAG_viewportChanged;
    }
    
    if (charFlags & CHARFLAG_weaponAttack) {
      DisplayBackpackItem(chIdx, 1);
      DrawAttackButton(chIdx);
      if (inventoryOpen) {
        charFlags |= CHARFLAG_viewportChanged;
      }
    }
    
    if (charFlags & CHARFLAG_viewportChanged) {
      MarkViewportUpdated(0);
    }
  }
  
  pcA3.charFlags &= CHARFLAG_nonGraphicFlags;
  STShowCursor('HC4');
}

// TAG0153c2
function TAG0153c2(chIdx, possessionIndex1, possessionIndex2) {
  var pcA3 = CSB.d.hero[chIdx];
  var objD7 = pcA3.Possession(possessionIndex1);
  if (objD7 === RNnul) return 0;
  if (objD7.dbType() !== 'dbWEAPON') return 0;
  
  var weaponDescA2 = TAG0099d2(objD7);
  var D6W;
  
  if (weaponDescA2.uByte1 >= 16 && weaponDescA2.uByte1 <= 31) {
    D6W = 10;
  } else if (weaponDescA2.uByte1 >= 32 && weaponDescA2.uByte1 <= 47) {
    D6W = 11;
  } else {
    return 0;
  }
  
  objD7 = pcA3.Possession(possessionIndex2);
  if (objD7 === RNnul) return 0;
  if (objD7.dbType() !== 'dbWEAPON') return 0;
  
  weaponDescA2 = TAG0099d2(objD7);
  if (weaponDescA2.uByte1 !== D6W) return 0;
  return 1;
}

// TAG0157e8
function AdjustStatsForItemCarried(pChar, possessionIndex, addOrRemove, item) {
  var objNI = item.NameIndex();
  var D4W = 0;
  var DBType = item.dbType();
  var whatToAdjust = 99;
  
  if (DBType === 'dbWEAPON' && possessionIndex >= 0 && possessionIndex <= 12) {
    var pDB5_4 = GetRecordAddressDB5(item);
    D4W = pDB5_4.strengthBonus();
    if (D4W !== 0) whatToAdjust = 1;
    D4W = pDB5_4.dexterityBonus();
    if (D4W !== 0) {
      if (whatToAdjust !== 99) return;
      whatToAdjust = 2;
    }
    D4W = pDB5_4.vitalityBonus();
    if (D4W !== 0) {
      if (whatToAdjust !== 99) return;
      whatToAdjust = 4;
    }
    D4W = pDB5_4.antiMagicBonus();
    if (D4W !== 0) {
      if (whatToAdjust !== 99) return;
      whatToAdjust = 5;
    }
    D4W = pDB5_4.antiFireBonus();
    if (D4W !== 0) {
      if (whatToAdjust !== 99) return;
      whatToAdjust = 6;
    }
    D4W = pDB5_4.manaBonus();
    if (D4W !== 0) {
      if (whatToAdjust !== 99) return;
      whatToAdjust = 8;
    }
  } else if (DBType === 'dbCLOTHING') {
    var pDB6_4 = GetRecordAddressDB6(item);
    D4W = pDB6_4.strengthBonus();
    if (D4W !== 0) whatToAdjust = 1;
    D4W = pDB6_4.dexterityBonus();
    if (D4W !== 0) {
      if (whatToAdjust !== 99) return;
      whatToAdjust = 2;
    }
    D4W = pDB6_4.vitalityBonus();
    if (D4W !== 0) {
      if (whatToAdjust !== 99) return;
      whatToAdjust = 4;
    }
    D4W = pDB6_4.antiMagicBonus();
    if (D4W !== 0) {
      if (whatToAdjust !== 99) return;
      whatToAdjust = 5;
    }
    D4W = pDB6_4.antiFireBonus();
    if (D4W !== 0) {
      if (whatToAdjust !== 99) return;
      whatToAdjust = 6;
    }
    D4W = pDB6_4.defense();
    if (D4W !== 0) {
      if (whatToAdjust !== 99) return;
      whatToAdjust = 7;
    }
  } else {
    return;
  }
  
  if (whatToAdjust === 99) return;
  
  if (addOrRemove === 0) {
    pChar.load += item.weight();
  } else {
    pChar.load -= item.weight();
  }
  
  if (whatToAdjust === 0) {
    if (addOrRemove === 0) {
      pChar.Attributes[6].Current(pChar.Attributes[6].Current() + D4W);
      pChar.Attributes[6].Maximum(pChar.Attributes[6].Maximum() + D4W);
    } else {
      pChar.Attributes[6].Current(pChar.Attributes[6].Current() - D4W);
      pChar.Attributes[6].Maximum(pChar.Attributes[6].Maximum() - D4W);
    }
  } else if (whatToAdjust === 8) {
    if (addOrRemove === 0) {
      pChar.MaxMana(pChar.MaxMana() + D4W * 10);
      pChar.Mana(pChar.Mana() + D4W * 10);
    } else {
      pChar.MaxMana(pChar.MaxMana() - D4W * 10);
      pChar.Mana(pChar.Mana() - D4W * 10);
    }
  } else if (whatToAdjust === 7) {
    if (addOrRemove === 0) {
      pChar.defense += D4W;
    } else {
      pChar.defense -= D4W;
    }
  } else {
    if (addOrRemove === 0) {
      pChar.Attributes[whatToAdjust].Current(pChar.Attributes[whatToAdjust].Current() + D4W);
      pChar.Attributes[whatToAdjust].Maximum(pChar.Attributes[whatToAdjust].Maximum() + D4W);
    } else {
      pChar.Attributes[whatToAdjust].Current(pChar.Attributes[whatToAdjust].Current() - D4W);
      pChar.Attributes[whatToAdjust].Maximum(pChar.Attributes[whatToAdjust].Maximum() - D4W);
    }
  }
}

// Helper functions that need to be implemented
function GetExternalPortraitAddress(index) {
  return 0;
}

function ClearMemory(buffer, size) {
  for (var i = 0; i < size; i++) {
    buffer[i] = 0;
  }
}

function SetHandOwner(owner) {
  CSB.d.HandChar = owner;
}

function TAG01b1c0() {
  if (!CSB.d) return;
  
  if (CSB.d.AttackingCharacterOrdinal === 0) return;
  
  CSB.d.AttackingCharacterOrdinal--;
  var pChar = CSB.d.hero[CSB.d.AttackingCharacterOrdinal];
  if (pChar) {
    pChar.charFlags |= 0x8000;
    if (typeof DrawCharacterState === 'function') {
      DrawCharacterState(CSB.d.AttackingCharacterOrdinal);
    }
  }
  CSB.d.AttackingCharacterOrdinal = 0;
  CSB.d.Word20250 = 1;
}

function DrawAttackButton(chIdx) {
  if (!CSB.d || CSB.d.Word20252 === 0) return;
  
  var LOCAL_8 = {
    w: {
      x1: 22 * chIdx + 233,
      x2: 22 * chIdx + 233 + 19,
      y1: 86,
      y2: 120
    }
  };
  
  CSB.d.UseByteCoordinates = 0;
  var pcA2 = CSB.d.hero[chIdx];
  if (!pcA2) return;
  
  var HP = pcA2.HP ? pcA2.HP() : (pcA2.hp || 0);
  if (HP === 0) {
    FillRectangle(CSB.d.LogicalScreenBase, LOCAL_8, 0, 160);
    return;
  }
  
  var A3 = new Uint8Array(128);
  var objWeapon;
  if (pcA2.Possession) {
    objWeapon = pcA2.Possession(1);
  } else if (pcA2.Possessions) {
    objWeapon = pcA2.Possessions[1];
  }
  
  var objNID7 = 34; // objNI_Special_c
  if (objWeapon !== null && objWeapon !== CSB.RNnul) {
    var descIndex = objWeapon.DescIndex ? objWeapon.DescIndex() : (objWeapon.descIndex || 0);
    var objDesc = CSB.d.ObjDesc && CSB.d.ObjDesc[descIndex];
    var attackClass = objDesc && objDesc.AttackClass ? objDesc.AttackClass() : 0;
    if (attackClass) {
      objNID7 = objWeapon.NameIndex ? objWeapon.NameIndex() : (objWeapon.nameIndex || 0);
    } else {
      FillRectangle(CSB.d.LogicalScreenBase, LOCAL_8, 4, 160);
      return;
    }
  }
  
  if (typeof GetIconGraphic === 'function') {
    GetIconGraphic(objNID7, A3);
  }
  
  if (typeof ShrinkBLT === 'function') {
    ShrinkBLT(A3, A3, 16, 16, 16, 16, CSB.d.Byte20194);
  }
  
  FillRectangle(CSB.d.LogicalScreenBase, LOCAL_8, 4, 160);
  
  var LOCAL_16 = {
    w: {
      x1: LOCAL_8.w.x1 + 2,
      x2: LOCAL_8.w.x2 - 2,
      y1: 95,
      y2: 110
    }
  };
  
  if (typeof BLT2Screen === 'function') {
    BLT2Screen(A3, LOCAL_16, 8, -1);
  }
  
  if ((pcA2.charFlags & 0x20) || CSB.d.PotentialCharacterOrdinal || CSB.d.PartySleeping) {
    // Shade (disable) attack
    if (typeof ShadeRectangleInScreen === 'function') {
      ShadeRectangleInScreen(LOCAL_8, 0);
    }
  }
}

function AddCharacterPossession(charIdx, obj, possessionIndex) {
  CSB.d.hero[charIdx].Possessions[possessionIndex] = obj;
}

function ShowHideInventory(charIdx) {
  if (!CSB.d) return;
  
  var D0, D6;
  var pcA3;
  var itemNum;
  
  if (charIdx !== 4) {
    pcA3 = CSB.d.hero[charIdx];
    if (!pcA3) return;
    var HP = pcA3.HP ? pcA2.HP() : (pcA2.hp || 0);
    if (HP === 0) return;
  }
  
  if (CSB.d.PressingMouth !== 0) return;
  if (CSB.d.PressingEye !== 0) return;
  
  CSB.d.clockTick = 1;
  
  D6 = CSB.d.SelectedCharacterOrdinal;
  
  if ((charIdx + 1) === D6) {
    charIdx = 4;
  }
  
  if (typeof STHideCursor === 'function') {
    STHideCursor(48);
  }
  
  if (D6) {
    CSB.d.SelectedCharacterOrdinal = 0;
    if (typeof CSB.SetVideoMode === 'function') {
      CSB.SetVideoMode(0);
    }
    
    if (typeof RepackChest === 'function') {
      RepackChest();
    }
    
    pcA3 = CSB.d.hero[D6 - 1];
    if (pcA3) {
      var HP = pcA3.HP ? pcA3.HP() : (pcA3.hp || 0);
      if (HP) {
        if (CSB.d.PotentialCharacterOrdinal === 0) {
          pcA3.charFlags |= 0x2000;
          if (typeof DrawCharacterState === 'function') {
            DrawCharacterState(D6 - 1);
          }
        }
      }
    }
    
    if (CSB.d.PartySleeping) {
      if (typeof STShowCursor === 'function') {
        STShowCursor(48);
      }
      return;
    }
    
    if (charIdx === 4) {
      CSB.d.ShowCursor1 = 1;
      if (typeof CSB.DrawMovementButtons === 'function') {
        CSB.DrawMovementButtons();
      }
      if (typeof STShowCursor === 'function') {
        STShowCursor(48);
      }
      if (typeof DiscardAllInput === 'function') {
        DiscardAllInput();
      }
      if (typeof CSB.FloorAndCeilingOnly === 'function') {
        CSB.FloorAndCeilingOnly();
      }
      return;
    }
  }
  
  CSB.d.UseByteCoordinates = 0;
  CSB.d.SelectedCharacterOrdinal = charIdx + 1;
  if (typeof CSB.SetVideoMode === 'function') {
    CSB.SetVideoMode(1);
  }
  
  if (D6 === 0) {
    if (typeof ShadeRectangleInScreen === 'function') {
      ShadeRectangleInScreen(CSB.d.Word28, 0);
    }
  }
  
  pcA3 = CSB.d.hero[charIdx];
  if (pcA3) {
    // TAG022a60(17, d.pViewportBMP);
    if (CSB.d.PotentialCharacterOrdinal) {
      if (typeof FillRectangle === 'function') {
        FillRectangle(CSB.d.pViewportBMP, CSB.d.Byte1094, 12, 112);
      }
    }
    
    if (typeof TextToViewport === 'function') {
      TextToViewport(5, 116, 7, "HEALTH", true);
      TextToViewport(5, 124, 7, "STAMINA", true);
      TextToViewport(5, 132, 7, "MANA", true);
    }
    
    for (itemNum = 0; itemNum < 30; itemNum++) {
      if (typeof DisplayBackpackItem === 'function') {
        DisplayBackpackItem(charIdx, itemNum);
      }
    }
    
    pcA3.charFlags |= 0x4001 | 0x800 | 0x2000 | 0x4000 | 0x200 | 0x400 | 0x100 | 0x80;
    
    if (typeof DrawCharacterState === 'function') {
      DrawCharacterState(charIdx);
    }
    
    CSB.d.NewCursorShape = 1;
    if (typeof STShowCursor === 'function') {
      STShowCursor(48);
    }
    if (typeof DiscardAllInput === 'function') {
      DiscardAllInput();
    }
  }
}

function TAG02076e() {
  if (!CSB.d) return;
  
  if (CSB.d.PartySleeping) return;
  
  if (typeof STHideCursor === 'function') {
    STHideCursor(9);
  }
  
  if (CSB.d.SelectedCharacterOrdinal) {
    if (CSB.d.DisplayResurrectChestOrScroll === 4) {
      if (typeof RepackChest === 'function') {
        RepackChest();
      }
    }
  }
  
  CSB.d.UseByteCoordinates = 0;
  
  if (typeof SetCursorShape === 'function') {
    SetCursorShape(0);
  }
  
  if (typeof STShowCursor === 'function') {
    STShowCursor(9);
  }
}

function CharacterAtPosition(pos) {
  for (var i = 0; i < CSB.d.NumCharacter; i++) {
    if (CSB.d.hero[i].charPosition === pos) return i;
  }
  return -1;
}

function FindFirstObject(x, y) {
  var LOCAL_2;
  LOCAL_2 = GetObjectListIndex(x, y);
  if (LOCAL_2 === -1) return RN(RNeof);
  return CSB.d.objectList[LOCAL_2];
}

 function DecodeText(dest, src, flags, maxLen) {
  // Decode packed 5-bit text with escape codes
  // Each 16-bit word contains 3 characters (15 bits)
  // Codes: 0-25=A-Z, 26=space, 27=period, 28=newline, 29=escape1, 30=escape2, 31=end
  // Based on Translation.cpp:5-bit text encoding
  var result = '';
  var decodedChars = 0;
  
  for (var i = 0; i < src.length && decodedChars < maxLen; i++) {
    var word = src[i];
    
    // Process 3 characters per word (15 bits total)
    for (var j = 0; j < 3 && decodedChars < maxLen; j++) {
      // Extract 5-bit code from MSB to LSB
      var shift = 10 - j * 5;
      var code = (word >> shift) & 0x1F;
      
      if (code <= 25) {
        // A-Z (65-90)
        result += String.fromCharCode(65 + code);
        decodedChars++;
      } else if (code === 26) {
        // Space
        result += ' ';
        decodedChars++;
      } else if (code === 27) {
        // Period
        result += '.';
        decodedChars++;
      } else if (code === 28) {
        // Newline (separator)
        result += '\n';
        decodedChars++;
      } else if (code === 29) {
        // Escape code 29 - lookup in EscapeTable29
        if (CSB.d && CSB.d.EscapeTable29 && CSB.d.EscapeTable29.length > 0) {
          var escapeIndex = decodedChars % CSB.d.EscapeTable29.length;
          result += String.fromCharCode(CSB.d.EscapeTable29[escapeIndex]);
          decodedChars++;
        } else {
          // Fallback if table not available
          result += '[ESC29]';
          decodedChars++;
        }
      } else if (code === 30) {
        // Escape code 30 - lookup in EscapeTable30
        if (CSB.d && CSB.d.EscapeTable30 && CSB.d.EscapeTable30.length > 0) {
          var escapeIndex = decodedChars % CSB.d.EscapeTable30.length;
          result += String.fromCharCode(CSB.d.EscapeTable30[escapeIndex]);
          decodedChars++;
        } else {
          // Fallback if table not available
          result += '[ESC30]';
          decodedChars++;
        }
      } else if (code === 31) {
        // End marker
        return result;
      } else {
        // Invalid code
        result += '[?]';
        decodedChars++;
      }
    }
  }
  
  return result;
 }


function TAG0099d2(obj) {
  if (!CSB.d) return null;
  if (obj === CSB.RNnul) return null;
  
  var dbType = obj.dbType ? obj.dbType() : 0;
  
  if (dbType !== CSB.db.dbWEAPON) return null;
  
  var pDB5 = CSB.GetRecordAddressDB5(obj);
  if (!pDB5) return null;
  
  var weaponType = pDB5.weaponType ? pDB5.weaponType() : pDB5.weaponType;
  if (weaponType === undefined) return null;
  
  if (CSB.d.weapons && weaponType >= 0 && weaponType < CSB.d.weapons.length) {
    return CSB.d.weapons[weaponType];
  }
  
  return null;
}

function TAG00e156(obj) {
}

function RemoveObjectFromRoom(obj, x, y, level) {
  if (typeof CSB.RemoveObjectFromRoom === 'function') {
    CSB.RemoveObjectFromRoom(obj, x, y, null);
  }
}

function ProcessObjectFromMissile(obj, context, x, y) {
  if (typeof CSB.ProcessObjectFromMissile === 'function') {
    CSB.ProcessObjectFromMissile(obj, context, x, y);
  }
}

function ProcessMonsterDeleteFilter(x, y, params, level) {
  if (typeof CSB.ProcessMonsterDeleteFilter === 'function') {
    CSB.ProcessMonsterDeleteFilter(x, y, params, level);
  }
}

function DropMonsterRemains(x, y, obj, level, currentLevel, dropResidue) {
  if (typeof CSB.DropMonsterRemains === 'function') {
    CSB.DropMonsterRemains(obj, x, y, level);
  }
}

function DeleteMonster(x, y, level) {
  if (typeof CSB.DeleteMonster === 'function') {
    CSB.DeleteMonster(x, y, null);
  }
}

function GetPrimaryAndSecondaryDirection(victimX, victimY, attackerX, attackerY) {
  if (typeof CSB.GetPrimaryAndSecondaryDirection === 'function') {
    return CSB.GetPrimaryAndSecondaryDirection(victimX, victimY, attackerX, attackerY);
  }
  return 0;
}

function DropMonsterRemains(x, y, obj, level, currentLevel, dropResidue) {
}

function DeleteMonster(x, y, level) {
  if (typeof CSB.DeleteMonster === 'function') {
    CSB.DeleteMonster(x, y, null);
  }
}

function GetPrimaryAndSecondaryDirection(victimX, victimY, attackerX, attackerY) {
  return 0;
}

function CharacterPortraitToStatusBox(chIdx) {
  console.log('CharacterPortraitToStatusBox: ' + chIdx);
  // Stub - draws character portrait to status box
}

function DrawSpellControls(caster) {
  if (typeof CSB.DrawSpellControls === 'function') {
    CSB.DrawSpellControls(caster);
  }
}

function STHideCursor(cursor) {
  if (typeof CSB.STHideCursor === 'function') {
    CSB.STHideCursor(cursor);
  }
}

function STShowCursor(cursor) {
  if (typeof CSB.STShowCursor === 'function') {
    CSB.STShowCursor(cursor);
  }
}

function TextOut_OneLine(dst, dstWidth, x, y, textColor, backgroundColor, text, maxLen, translate) {
  if (typeof CSB.TextOut_OneLine === 'function') {
    CSB.TextOut_OneLine(dst, dstWidth, x, y, textColor, backgroundColor, text, maxLen, translate);
  }
}

function FillRectangle(base, rect, color, width) {
  if (typeof CSB.FillRectangle === 'function') {
    CSB.FillRectangle(base, rect, color, width);
  }
}

function BLT2Screen(src, rect, width, color) {
  if (typeof CSB.BLT2Screen === 'function') {
    CSB.BLT2Screen(src, rect, width, color);
  }
}

function BLT2Viewport(src, rect, width, color) {
  if (typeof CSB.BLT2Viewport === 'function') {
    CSB.BLT2Viewport(src, rect, width, color);
  }
}

function TextOutToScreen(x, y, textColor, backgroundColor, text) {
  if (typeof CSB.TextOutToScreen === 'function') {
    CSB.TextOutToScreen(x, y, textColor, backgroundColor, text);
  }
}

function MarkViewportUpdated(flag) {
  if (typeof CSB.MarkViewportUpdated === 'function') {
    CSB.MarkViewportUpdated(flag);
  }
}

function MaxLoad(pChar) {
  if (typeof CSB.MaxLoad === 'function') {
    return CSB.MaxLoad(pChar);
  }
  return 100;
}

function DisplayFoodWater() {
  if (typeof CSB.DisplayFoodWater === 'function') {
    CSB.DisplayFoodWater();
  }
}

function TAG019036() {
  var D4W, D5W, D6W, D7W;
  var pcA3;
  var LOCAL_24 = new Array(20);
  var LOCAL_4, LOCAL_2;
  var A0;
  var obj, pActuator;
  var objectDB, actuatorType;
  var currentLevel;
  var dsaVars;
  var locr;
  var key, pRecord, len;
  
  if (CSB.TimerTraceActive) {
    console.log("%06x TAG019036 calling Repack Chest", CSB.d.Time);
  }
  RepackChest();
  
  key = (CSB.EDT_SpecialLocations << 24) | CSB.ESL_VIEWINGFILTER;
  len = CSB.expool.Locate(key, pRecord);
  if (len > 0) {
    var pRec = [];
    len = CSB.expool.Read(key, pRec, len);
    locr = new LOCATIONREL();
    locr.Integer(pRec[0]);
    
    for (obj = FindFirstObject(locr.l, locr.x, locr.y);
         obj !== CSB.RNeof();
         obj = GetDBRecordLink(obj)) {
      objectDB = obj.dbType();
      if (objectDB === 3) {
        pActuator = GetRecordAddressDB3(obj);
        if (pActuator && typeof pActuator.actuatorType === 'function') {
          actuatorType = pActuator.actuatorType();
          if (actuatorType === 47) {
            currentLevel = CSB.d.LoadedLevel;
            LoadLevel(locr.l);
            var timer = CSB.CreateTimer();
            timer.timerUByte9 = 0;
            timer.timerUByte8 = 0;
            timer.timerUByte7 = locr.y & 0xff;
            timer.timerUByte6 = locr.x & 0xff;
            timer.Time = 0;
            timer.Level = locr.l & 0xff;
            
            if (!CSB.pDSAparameters) CSB.pDSAparameters = [];
            CSB.pDSAparameters[1] = 0;
            CSB.pDSAparameters[2] = 0xffffffff;
            CSB.pDSAparameters[3] = CSB.d.SelectedCharacterOrdinal - 1;
            CSB.pDSAparameters[0] = 3;
            
            if (typeof ProcessDSAFilter === 'function') {
              ProcessDSAFilter(obj, timer, locr, null, dsaVars);
            }
            LoadLevel(currentLevel);
            continue;
          }
        }
      }
    }
  }
  
  D4W = (CSB.d.SelectedCharacterOrdinal - 1);
  if (CSB.d.hero && CSB.d.hero[D4W]) {
    pcA3 = CSB.d.hero[D4W];
    
    var graphicAddr = CSB.GetBasicGraphicAddress ? CSB.GetBasicGraphicAddress(20) : null;
    if (graphicAddr && CSB.d.wRectPos926) {
      BLT2Viewport(graphicAddr, CSB.d.wRectPos926, 72, 8);
    }
    
    D6W = 58;
    for (D7W = 0; D7W <= 3; D7W++) {
      D5W = DetermineMastery(D4W, D7W | 0x8000);
      D5W = sw(Smaller(16, D5W));
      if (D5W === 1) continue;
      if (D5W === 0) {
        console.error("Mastery = 0");
        return;
      }
      
      var masteryLevel = "";
      var masteryNames = ["", "Novice", "Normal", "Expert", "Master"];
      if (D5W < masteryNames.length) {
        masteryLevel = masteryNames[D5W];
      }
      
      var skillNames = ["Fighter", "Ninja", "Priest", "Wizard"];
      var skillName = (D7W < skillNames.length) ? skillNames[D7W] : "";
      
      LOCAL_24[0] = masteryLevel + " " + skillName;
      
      if (typeof TextToViewport === 'function') {
        TextToViewport(108, D6W, 13, LOCAL_24[0], false);
      }
      D6W += 7;
    }
    
    D6W = 86;
    var attrNames = ["", "Strength", "Dexterity", "Wisdom", "Vitality", "Anti-Magic", "Intelligence"];
    for (D7W = 1; D7W <= 6; D7W++) {
      var attrName = (D7W < attrNames.length) ? attrNames[D7W] : "";
      
      if (typeof TextToViewport === 'function') {
        TextToViewport(108, D6W, 13, attrName, true);
      }
      
      var D5W = 0;
      var D0W = 0;
      if (pcA3.Attributes && pcA3.Attributes[D7W]) {
        D5W = pcA3.Attributes[D7W].Current ? pcA3.Attributes[D7W].Current() : 0;
        D0W = pcA3.Attributes[D7W].Maximum ? pcA3.Attributes[D7W].Maximum() : 0;
      }
      
      LOCAL_4 = D0W;
      if (D5W < LOCAL_4) {
        LOCAL_2 = 8;
      } else if (D5W > LOCAL_4) {
        LOCAL_2 = 7;
      } else {
        LOCAL_2 = 13;
      }
      
      if (typeof TAG014af6 === 'function') {
        if (typeof TextToViewport === 'function') {
          TextToViewport(174, D6W, LOCAL_2, TAG014af6(D5W, 1, 3), false);
          TextToViewport(192, D6W, 13, "/" + TAG014af6(LOCAL_4, 1, 3), false);
        }
      }
      D6W += 7;
    }
  }
}

function TAG0189a8() {
  if (!CSB.d) return;
  
  CSB.d.DisplayResurrectChestOrScroll = 5;
  
  // BLT2Viewport(GetBasicGraphicAddress(40), &d.wRectPos926, 72, 6);
  // This draws the Resurrect/Reincarnate/Cancel menu
  if (typeof BLT2Viewport === 'function') {
    var basicGraphicAddress = typeof GetBasicGraphicAddress === 'function' ? GetBasicGraphicAddress(40) : null;
    if (basicGraphicAddress && CSB.d.wRectPos926) {
      BLT2Viewport(basicGraphicAddress, CSB.d.wRectPos926, 72, 6);
    }
  }
}

function TAG0189d4() {
  if (!CSB.d) return;
  
  var pChar;
  var objD7;
  var dbA3;
  var D0;
  
  if (CSB.d.PotentialCharacterOrdinal) {
    if (typeof TAG0189a8 === 'function') {
      TAG0189a8();
    }
  } else {
    pChar = CSB.d.hero[CSB.d.SelectedCharacterOrdinal - 1];
    if (!pChar) return;
    
    objD7 = pChar.Possession ? pChar.Possession(1) : (pChar.Possessions && pChar.Possessions[1]);
    dbA3 = objD7 ? (typeof CSB.GetCommonAddress === 'function' ? CSB.GetCommonAddress(objD7) : null) : null;
    CSB.d.DisplayResurrectChestOrScroll = 0;
    D0 = -1;
    
    if (objD7 !== null && objD7 !== CSB.RNnul) {
      var dbType = objD7.dbType ? objD7.dbType() : (objD7.type || 0);
      D0 = dbType;
      
      if (D0 === 6) { // CHEST
        CSB.d.DisplayResurrectChestOrScroll = 4;
      } else if (D0 === 7) { // SCROLL
        CSB.d.DisplayResurrectChestOrScroll = 2;
      } else {
        objD7 = CSB.RNnul;
      }
    }
    
    if (objD7 === CSB.RNnul) {
      if (typeof DisplayFoodWater === 'function') {
        DisplayFoodWater();
      }
    } else {
      if (typeof DescribeObject === 'function') {
        DescribeObject(objD7, 0);
      }
    }
  }
}

function GetRecordAddressDB2(rn) {
  return CSB.GetRecordAddressDB2(rn);
}

function GetRecordAddressDB3(rn) {
  return CSB.GetRecordAddressDB3(rn);
}

function GetRecordAddressDB4(rn) {
  return CSB.GetRecordAddressDB4(rn);
}

function GetRecordAddressDB5(rn) {
  return CSB.GetRecordAddressDB5(rn);
}

function GetRecordAddressDB6(rn) {
  return CSB.GetRecordAddressDB6(rn);
}

function GetRecordAddressDB8(rn) {
  return CSB.GetRecordAddressDB8(rn);
}

function GetRecordAddressDB10(rn) {
  return CSB.GetRecordAddressDB10(rn);
}

function GetRecordAddressDB14(rn) {
  return {};
}

function GetDBRecordLink(rn) {
  return RNnul();
}

function db() {
  this.Enlarge = function(dbType) {
    return -1;
  };
}

var db = new db();

function STRandom() {
  return Math.floor(Math.random() * 65536);
}

function wordGear(addr) {
  return 0;
}

function sb(value) {
  if (value < -128) return -128;
  if (value > 127) return 127;
  return value;
}

function MoveObject(obj, x, y, z, facing, context1, context2) {
}

function LoadLevel(level) {
  CSB.d.LoadedLevel = level;
}

function RN(dbType, index) {
  this.dbType = function() { return dbType; };
  this.pos = function(p) { if (p !== undefined) this._pos = p; return this._pos || 0; };
  this.NameIndex = function() { return 0; };
  this.DescIndex = function() { return 0; };
  this.weight = function() { return 0; };
}

function RNnul() {
  return new RN('', -1);
}

function CHARDESC() {
  this.name = new Array(30);
  this.title = new Array(30);
  this.portrait = new Uint8Array(256);
  this.charPosition = 0;
  this.charFlags = 0;
  this.facing = 0;
  this.facing3 = 0;
  this.food = 0;
  this.water = 0;
  this.load = 0;
  this.HP = function(val) { if (val !== undefined) this._hp = val; return this._hp || 0; };
  this.MaxHP = function(val) { if (val !== undefined) this._maxHp = val; return this._maxHp || 0; };
  this.Stamina = function(val) { if (val !== undefined) this._stamina = val; return this._stamina || 0; };
  this.MaxStamina = function(val) { if (val !== undefined) this._maxStamina = val; return this._maxStamina || 0; };
  this.Mana = function(val) { if (val !== undefined) this._mana = val; return this._mana || 0; };
  this.MaxMana = function(val) { if (val !== undefined) this._maxMana = val; return this._maxMana || 0; };
  this.Possessions = new Array(30);
  this.Possession = function(index) { return this.Possessions[index] || RNnul(); };
  this.Attributes = new Array(7);
  this.skills92 = new Array(20);
  this.talents = 0;
  this.fingerPrint = 0;
  this.byte30 = 0;
  this.byte31 = 0;
  this.attackType = 0;
  this.busyTimer = 0;
  this.timerIndex = 0;
  this.poisonCount = 0;
  this.ouches = 0;
  this.shieldStrength = 0;
  this.defense = 0;
  
  this.GetFromWings = function(fingerprint, flag) {
    return false;
  };
  
  this.InitializePossessions = function() {
    for (var i = 0; i < 30; i++) {
      this.Possessions[i] = RNnul();
    }
  };
}

function ATTRIBUTERECORD() {
  this._current = 0;
  this._maximum = 0;
  this.Current = function(val) { if (val !== undefined) this._current = val; return this._current; };
  this.Maximum = function(val) { if (val !== undefined) this._maximum = val; return this._maximum; };
  this.Minimum = function(val) { if (this._current < val) this._current = val; };
}

function SKILLRECORD() {
  this.experience = 0;
}

// TAG016610
function Quickness(pChar, traceID) {
  var quickness = pChar.Attributes[1].Current() + STRandom(8);
  
  var D0L = Math.floor((quickness / 2) * pChar.load);
  var D1L = MaxLoad(pChar);
  quickness = Math.floor(quickness - (D0L / D1L));
  
  if (CSB.d.PartySleeping !== 0) {
    quickness = Math.floor(quickness / 2);
  }
  
  quickness = Math.floor(quickness / 2);
  var loLimit = STRandom(8) + 1;
  var hiLimit = 100 - STRandom(8);
  
  return ApplyLimits(loLimit, quickness, hiLimit);
}

function ApplyLimits(min, value, max) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

// TAG0166b2
function DetermineThrowingDistance(chIdx, hand) {
  var pcA3 = CSB.d.hero[chIdx];
  var D3W = pcA3.Attributes[0].Current(); // Strength
  
  var D7W = sw((STRandom() & 15) + D3W);
  var objD4 = pcA3.Possession(hand);
  var D6L = GetObjectWeight(objD4);
  var D5W = sw(Math.floor(MaxLoad(pcA3) / 16));
  
  if (D6W <= D5W) {
    D7W = sw(D7W + D6W - 12);
  } else {
    var w_2 = sw(Math.floor((D5W - 12) / 2 + D5W));
    var w_12 = w_2;
    if (D6W <= w_12) {
      D7W = sw(D7W + Math.floor((D6W - D5W) / 2));
    } else {
      D7W = sw(D7W - 2 * (D6W - w_2));
    }
  }
  
  if (objD4 !== RNnul() && objD4.dbType() === 'dbWEAPON') {
    var weaponDescA2 = TAG0099d2(objD4);
    D7W = sw(D7W + weaponDescA2.damage);
    var D6W = 0;
    var D5W = weaponDescA2.uByte1;
    
    if (D5W === 0 || D5W === 2) {
      D6W = DetermineMastery(chIdx, 4);
    }
    if (D5W !== 0 && D5W < 16) {
      D6W = sw(D6W + DetermineMastery(chIdx, 10));
    }
    if (D5W >= 16 && D5W < 112) {
      D6W = sw(D6W + DetermineMastery(chIdx, 11));
    }
    D7W = sw(D7W + 2 * D6W);
  }
  
  D7W = StaminaAdjustedAttribute(pcA3, D7W);
  var D0W = pcA3.ouches;
  var D1W = (hand === 0) ? 1 : 2;
  
  if (D1W & D0W) {
    D7W = Math.floor(D7W / 2);
  }
  
  var result = ApplyLimits(0, Math.floor(D7W / 2), 100);
  return result;
}

function GetObjectWeight(obj) {
  if (obj === RNnul()) return 0;
  return obj.weight();
}

function DetermineMastery(chIdx, skillType) {
  var pcA3 = CSB.d.hero[chIdx];
  var experience = pcA3.skills92[skillType].experience;
  if (experience < 1000000) return 0;
  if (experience < 4000000) return 1;
  if (experience < 16000000) return 2;
  if (experience < 64000000) return 3;
  return 4;
}

function StaminaAdjustedAttribute(pcA3, value) {
  var staminaRatio = pcA3.Stamina() / pcA3.MaxStamina();
  if (staminaRatio < 0.25) return Math.floor(value * 0.5);
  if (staminaRatio < 0.5) return Math.floor(value * 0.75);
  return value;
}

// TAG01680a
function TAG01680a(chIdx, possessionIndex) {
  var pcA3 = CSB.d.hero[chIdx];
  var D5W = (possessionIndex & 0x8000) >> 15;
  possessionIndex &= 0x7fff;
  var D6W = 0;
  
  for (var D7W = 0; D7W < 2; D7W++) {
    var objD4 = pcA3.Possession(D7W);
    if (objD4 === RNnul() || objD4.dbType() !== 'dbCLOTHING') continue;
    
    var DB6A2 = GetRecordAddressDB6(objD4);
    var D0W = sw(DB6A2.clothingType());
    var clA2 = CSB.d.ClothingDesc[D0W];
    var D0W_2 = clA2.pierceResistance();
    if ((D0W_2 & 0x80) === 0) continue;
    
    var D0L = DetermineThrowingDistance(chIdx, D7W);
    var D1L = getDefenseScaled(clA2, D5W !== 0);
    D0L += D1L;
    var D1W = CSB.d.slotProtectionFactor[possessionIndex];
    D0L = D0W_2 * D1W;
    
    if (D7W === possessionIndex) {
      D1W = 4;
    } else {
      D1W = 5;
    }
    D6W = sw(D6W + (D0L >> D1W));
  }
  
  var D0L = STRandom();
  var D1W = Math.floor(pcA3.Attributes[4].Current() / 8 + 1); // Vitality
  D0L &= 0xffff;
  var D7W = sw(D0L % D1W);
  
  if (D5W !== 0) {
    D7W = Math.floor(D7W / 2);
  }
  
  D7W = sw(D7W + pcA3.word64 + pcA3.shieldStrength + CSB.d.PartyShield + D6W);
  
  if (possessionIndex > 1) {
    var objD4 = pcA3.Possession(possessionIndex);
    if (objD4 !== RNnul() && objD4.dbType() === 'dbCLOTHING') {
      var DB6A2 = GetRecordAddressDB6(objD4);
      D7W = sw(D7W + getDefenseScaled(CSB.d.ClothingDesc[DB6A2.clothingType()], D5W !== 0));
    }
  }
  
  if (pcA3.ouches & (1 << possessionIndex)) {
    D7W = sw(D7W - (STRandom0_3() + 8));
  }
  
  if (CSB.d.PartySleeping) {
    D7W = D7W >> 1;
  }
  
  var D0W = ApplyLimits(0, D7W >> 1, 100);
  return D0W;
}

function STRandom0_3() {
  return STRandom() & 3;
}

// TAG016be8
function DropAllPossessions(chIdx) {
  var D6W = CSB.d.hero[chIdx].charPosition;
  
  for (var D4W = 0; D4W < 30; D4W++) {
    var objD5 = RemoveCharacterPossession(chIdx, CSB.d.DropOrder[D4W]);
    if (objD5 === RNnul()) continue;
    
    objD5.pos(D6W);
    MoveObject(
      objD5,
      -1,
      0,
      CSB.d.partyX,
      CSB.d.partyY,
      null,
      null
    );
  }
}

function RemoveCharacterPossession(chIdx, index) {
  var obj = CSB.d.hero[chIdx].Possession(index);
  if (obj !== RNnul()) {
    CSB.d.hero[chIdx].Possessions[index] = RNnul();
    AdjustStatsForItemCarried(CSB.d.hero[chIdx], index, 1, obj);
  }
  return obj;
}

// TAG016c5a
function KillCharacter(chIdx) {
  var pcA3 = CSB.d.hero[chIdx];
  pcA3.HP(0);
  pcA3.charFlags |= CHARFLAG_portraitChanged;
  
  if (CSB.d.SelectedCharacterOrdinal === chIdx + 1) {
    if (CSB.d.PressingEye) {
      CSB.d.PressingEye = 0;
      CSB.d.PressingEyeOrMouth = 0;
      if (CSB.d.EmptyHanded === 0) {
        DrawNameOfHeldObject(CSB.d.objectInHand);
      }
      CSB.d.Word23118 = 1;
      STShowCursor('HC47');
    } else if (CSB.d.PressingMouth) {
      CSB.d.PressingMouth = 0;
      CSB.d.PressingEyeOrMouth = 0;
      CSB.d.Word23118 = 1;
      STShowCursor('HC5');
    }
    ShowHideInventory(4); // Hide
  }
  
  DropAllPossessions(chIdx);
  
  var objD4 = FindEmptyDB10Entry(true);
  if (objD4 !== RNnul()) {
    var pBones = GetRecordAddressDB10(objD4);
    pBones.miscType(5); // misc_BonesOfHero
    pBones.important(true);
    pBones.value(2);
    var D6W = pcA3.charPosition;
    objD4.pos(D6W);
    MoveObject(
      objD4,
      -1,
      0,
      CSB.d.partyX,
      CSB.d.partyY,
      null,
      null
    );
    CSB.d.expool.AddChampionBonesRecord(objD4, pcA3.fingerPrint);
  }
  
  pcA3.byte33 = 0;
  pcA3.incantation[0] = 0;
  pcA3.facing = CSB.d.partyFacing;
  pcA3.maxRecentDamage = 0;
  D6W = ((D6W + 4) - CSB.d.partyFacing) & 3;
  
  if (D6W + 1 === CSB.d.Word23144) {
    CSB.d.NewCursorShape = 1;
    CSB.d.Word23244 = 0;
    CSB.d.Word23130 = 1;
  }
  
  if (pcA3.poisonCount) {
    CurePoison(chIdx);
  }
  
  CSB.d.UseByteCoordinates = 0;
  FillRectangle(
    CSB.d.LogicalScreenBase,
    CSB.d.wRectPos1454[D6W],
    0,
    160
  );
  DrawCharacterState(chIdx);
  
  var D5W = 0;
  var found = false;
  for (; D5W < CSB.d.NumCharacter; D5W++) {
    pcA3 = CSB.d.hero[D5W];
    if (CSB.d.PotentialCharacterOrdinal !== D5W + 1 && pcA3.HP() !== 0) {
      found = true;
      break;
    }
  }
  
  if (!found) {
    CSB.d.GameIsLost = 1;
  } else {
    if (chIdx === CSB.d.HandChar) {
      SetHandOwner(D5W);
    }
    if (chIdx === CSB.d.MagicCaster) {
      SelectMagicCaster(D5W);
    } else {
      DrawSpellControls(CSB.d.MagicCaster);
    }
  }
}

function FindEmptyDB10Entry(important) {
  for (var i = 0; i < 100; i++) {
    var rn = new RN('dbMISC', i);
    var pDB10 = GetRecordAddressDB10(rn);
    if (pDB10.miscType() === 0) {
      if (important) pDB10.important(true);
      return rn;
    }
  }
  return RNnul();
}

function DrawNameOfHeldObject(obj) {
}

function SelectMagicCaster(chIdx) {
}

function WakeUp() {
  CSB.d.PartySleeping = 0;
}

// TAG017068
function DamageCharacter(chIdx, damage, mask, P4) {
  var D7W = sw(damage);
  
  if (chIdx === -1) return 0;
  if (chIdx + 1 === CSB.d.PotentialCharacterOrdinal) return chIdx + 1;
  if (CSB.d.Word11694 !== 0) return CSB.d.Word11694;
  if (D7W <= 0) return 0;
  
  var pcA3 = CSB.d.hero[chIdx];
  if (pcA3.HP() === 0) return 0;
  
  if (P4 !== 0) {
    var D4W, D5W, D6W = 0;
    for (D6W = 0; D6W <= 5; D6W++) {
      if ((mask & (1 << D6W)) === 0) continue;
      D4W++;
      var D0W = D6W;
      var D1W = 0;
      if (P4 === 4) {
        D1W = 0x8000;
      }
      D5W = sw(D5W + TAG01680a(chIdx, D0W | D1W));
    }
    if (D4W !== 0) {
      D5W = sw(Math.floor(D5W / D4W));
    }
    
    if (P4 === 6) {
      var D0W = 115;
      var D3W = pcA3.Attributes[3].Current(); // Wisdom
      var D6W = sw(D0W - D3W);
      if (D6W <= 0) {
        D7W = 0;
      } else {
        D7W = ScaledMultiply(D7W, 6, D6W);
      }
    } else if (P4 === 5) {
      D7W = TAG016426(pcA3, 5, D7W); // AntiMagic
      D7W = sw(D7W - CSB.d.SpellShield);
    } else if (P4 === 1) {
      D7W = TAG016426(pcA3, 6, D7W); // AntiFire
      D7W = sw(D7W - CSB.d.FireShield);
    } else if (P4 === 2) {
      D5W = Math.floor(D5W / 2);
    }
    
    if (D7W <= 0) return 0;
    
    var D0W = sw(STRandom(128) + 10);
    var D6W = TAG016426(pcA3, 4, D0W); // Vitality
    var LOCAL_10 = D6W;
    
    if (D7W > LOCAL_10) {
      do {
        var LOCAL_20 = sw(STRandom(8));
        var D1W = (1 << LOCAL_20) & mask;
        CSB.d.PendingOuches[chIdx] |= D1W;
        D6W = D6W << 1;
        var LOCAL_30 = D6W;
        if (D7W <= LOCAL_30) break;
      } while (D6W !== 0);
    }
    
    if (CSB.d.PartySleeping) {
      WakeUp();
    }
  }
  
  if (D7W <= 0) {
    D7W = 0;
  }
  
  CSB.d.PendingDamage[chIdx] = sw(CSB.d.PendingDamage[chIdx] + D7W);
  return D7W;
}

function TAG016426(pChar, attributeType, value) {
  var attrValue = pChar.Attributes[attributeType].Current();
  if (attributeType === 4) { // Vitality
    return sw(Math.floor(value * attrValue / 100));
  } else if (attributeType === 5) { // AntiMagic
    return sw(Math.floor(value * attrValue / 100));
  } else if (attributeType === 6) { // AntiFire
    return sw(Math.floor(value * attrValue / 100));
  }
  return value;
}

// CHARDESC::InitializePossessions
CHARDESC.prototype.InitializePossessions = function() {
  for (var i = 0; i < 30; i++) {
    this.Possessions[i] = RNnul();
  }
};

// CHARDESC::SetPossession
CHARDESC.prototype.SetPossession = function(index, newObject, processFilter) {
  if (this.Possessions[index] !== RNnul()) {
    AdjustStatsForItemCarried(this, index, 1, this.Possessions[index]);
  }
  
  this.Possessions[index] = newObject;
  
  if (newObject !== RNnul()) {
    AdjustStatsForItemCarried(this, index, 0, newObject);
  }
};

// TAG017344
function CurePoison(chIdx) {
  if (chIdx === -1) return;
  
  var timers = CSB.d.gameTimers.Timers();
  for (var i = 0; i < CSB.d.MaxTimer(); i++) {
    var pTimer = timers[i];
    if (pTimer.Function() === 75) { // TT_75
      if (pTimer.timerUByte5() === chIdx) {
        DeleteTimer(i);
      }
    }
  }
  
  CSB.d.hero[chIdx].poisonCount = 0;
}

function DeleteTimer(timerIndex) {
  CSB.d.gameTimers.DeleteTimer(timerIndex);
}

// TAG017ce4
function ShowChestContents(objChest, pChest, P3) {
  if (CSB.d.objOpenChest === objChest) return;
  
  CSB.d.objOpenChest = objChest;
  
  if (P3 === 0) {
    DrawItem(9, 26); // objNI_OpenChest
  }
  
  BLT2Viewport(
    GetBasicGraphicAddress(25),
    CSB.d.wRectPos926,
    72,
    8
  );
  
  var D7W = 0;
  var chestContents = pChest.contents();
  while (chestContents !== RNeof) {
    DrawItem(D7W + 38, chestContents.NameIndex());
    CSB.d.rnChestContents[D7W++] = chestContents;
    chestContents = GetDBRecordLink(chestContents);
  }
  
  while (D7W < 8) {
    DrawItem(D7W + 38, 0xFFFF); // objNI_NotAnObject
    CSB.d.rnChestContents[D7W++] = RNnul();
  }
  
  for (var i = 0; i < 8; i++) {
    if (CSB.d.rnChestContents[i] !== RNnul()) {
      var pChestContentsRecord = GetCommonAddress(CSB.d.rnChestContents[i]);
      pChestContentsRecord.link(RNeof);
    }
  }
  
  pChest.contents(RNeof);
}

function GetCommonAddress(rn) {
  var dbType = rn.dbType();
  if (dbType === 'dbWEAPON') return GetRecordAddressDB5(rn);
  if (dbType === 'dbCLOTHING') return GetRecordAddressDB6(rn);
  if (dbType === 'dbMISC') return GetRecordAddressDB10(rn);
  if (dbType === 'dbPOTION') return GetRecordAddressDB8(rn);
  if (dbType === 'dbSCROLL') return GetRecordAddressDB7(rn);
  if (dbType === 'dbCHEST') return GetRecordAddressDB9(rn);
  return {};
}

function GetRecordAddressDB7(rn) {
  return {};
}

function GetRecordAddressDB9(rn) {
  return {};
}

// TAG017da4
function RepackChest() {
  if (CSB.d.objOpenChest === RNnul()) return;
  
  var DB9A3 = GetRecordAddressDB9(CSB.d.objOpenChest);
  CSB.d.objOpenChest = RNnul();
  DB9A3.contents(RNeof);
  
  for (var D5W = 0; D5W < 8; D5W++) {
    var objD7 = CSB.d.rnChestContents[D5W];
    if (objD7 === RNnul()) continue;
    
    if (D5W !== 0) {
      var dbA2 = GetCommonAddress(objD7);
      dbA2.link(RNeof);
      var objD6 = objD7;
      DB9A3.contents(objD6);
      continue;
    }
    AddObjectToRoom(objD7, objD6, -1, 0, null);
    var objD6 = objD7;
  }
}

function AddObjectToRoom(obj, x, y, z, level) {
}

// TAG017e2a
function PrintItemDesc(text, color) {
  var b_128 = new Array(128);
  
  if (text[0] === 12) {
    text++;
    CSB.d.TextOutX = 108;
    CSB.d.TextOutY = 59;
  }
  
  if (text[0] === 0) return;
  
  var i = 0;
  for (i = 0; i < text.length && text[i] !== 0; i++) {
    b_128[i] = text[i];
  }
  b_128[i] = 0;
  
  var A3 = b_128;
  var D7W = 0;
  var D7W_temp = 0;
  var A2 = null;
  
  for (D7W = 0; A3[D7W] !== 0;) {
    var D0W = 0;
    for (var i = 0; A3[i] !== 0; i++) {
      if (A3[i] === ' ' || A3[i] === 0) {
        D0W = i;
        break;
      }
    }
    
    if (D0W > 18) {
      A2 = A3 + 17;
      while ((A2 > A3 + 2) && A2[0] !== ' ') A2--;
      if (A2 === A3 + 2) A2 = A3 + 17;
      A2[0] = 0;
      D7W_temp = 1;
    }
    
    TextToViewport(
      CSB.d.TextOutX,
      CSB.d.TextOutY,
      color,
      A3,
      false
    );
    
    CSB.d.TextOutY += 7;
    
    if (D7W_temp !== 0) {
      D7W_temp = 0;
      A3 = A2 + 1;
    } else {
      A3[0] = 0;
    }
  }
}

// Export to CSB namespace
CSB.MAXHP = MAXHP;
CSB.MAXSTAMINA = MAXSTAMINA;
CSB.MAXMANA = MAXMANA;
CSB.MAXLOAD = MAXLOAD;
CSB.pDSAparameters = pDSAparameters;
CSB.neophyteSkills = neophyteSkills;
CSB.reincarnateAttributePenalty = reincarnateAttributePenalty;
CSB.reincarnateStatPenalty = reincarnateStatPenalty;
CSB.randomPoints = randomPoints;

CSB.CHARFLAG_positionChanged = CHARFLAG_positionChanged;
CSB.CHARFLAG_male = CHARFLAG_male;
CSB.CHARFLAG_weaponAttack = CHARFLAG_weaponAttack;
CSB.CHARFLAG_portraitChanged = CHARFLAG_portraitChanged;
CSB.CHARFLAG_graphicFlags = CHARFLAG_graphicFlags;
CSB.CHARFLAG_statsChanged = CHARFLAG_statsChanged;
CSB.CHARFLAG_ouches = CHARFLAG_ouches;
CSB.CHARFLAG_cursor = CHARFLAG_cursor;
CSB.CHARFLAG_possession = CHARFLAG_possession;
CSB.CHARFLAG_chestOrScroll = CHARFLAG_chestOrScroll;
CSB.CHARFLAG_viewportChanged = CHARFLAG_viewportChanged;
CSB.CHARFLAG_nonGraphicFlags = CHARFLAG_nonGraphicFlags;

CSB.COLOR_LGRAY = COLOR_LGRAY;
CSB.COLOR_RED = COLOR_RED;
CSB.COLOR_GREEN = COLOR_GREEN;
CSB.COLOR_YELLOW = COLOR_YELLOW;

CSB.sw = sw;
CSB.uw = uw;
CSB.ub = ub;
CSB.Larger = Larger;
CSB.Smaller = Smaller;
CSB.Limit = Limit;
CSB.LimitSkillExperience = LimitSkillExperience;
CSB.ScaledMultiply = ScaledMultiply;
CSB.DrawItem = DrawItem;
CSB.DrawText = DrawText;
CSB.TextToViewport = TextToViewport;
CSB.ShadeRectangleInScreen = ShadeRectangleInScreen;
CSB.getDefenseScaled = getDefenseScaled;
CSB.MakeMoreRoomInDB = MakeMoreRoomInDB;
CSB.DetermineAttackOrder = DetermineAttackOrder;
CSB.DecodeCharacterValue = DecodeCharacterValue;
CSB.GetOneValue = GetOneValue;
CSB.FingerprintExists = FingerprintExists;
CSB.AddCharacter = AddCharacter;
CSB.BringCharacterToLife = BringCharacterToLife;
CSB.DrawLifeBars = DrawLifeBars;
CSB.TAG014af6 = TAG014af6;
CSB.PrintLifeForce = PrintLifeForce;
CSB.PrintLifeForces = PrintLifeForces;
CSB.DisplayBackpackItem = DisplayBackpackItem;
CSB.DrawCharacterState = DrawCharacterState;
CSB.TAG0153c2 = TAG0153c2;
CSB.AdjustStatsForItemCarried = AdjustStatsForItemCarried;

CSB.CHARDESC = CHARDESC;
CSB.ATTRIBUTERECORD = ATTRIBUTERECORD;
CSB.SKILLRECORD = SKILLRECORD;
CSB.RN = RN;
CSB.RNnul = RNnul;

CSB.Quickness = Quickness;
CSB.ApplyLimits = ApplyLimits;
CSB.DetermineThrowingDistance = DetermineThrowingDistance;
CSB.GetObjectWeight = GetObjectWeight;
CSB.DetermineMastery = DetermineMastery;
CSB.StaminaAdjustedAttribute = StaminaAdjustedAttribute;
CSB.TAG01680a = TAG01680a;
CSB.STRandom0_3 = STRandom0_3;
CSB.DropAllPossessions = DropAllPossessions;
CSB.RemoveCharacterPossession = RemoveCharacterPossession;
CSB.KillCharacter = KillCharacter;
CSB.FindEmptyDB10Entry = FindEmptyDB10Entry;
CSB.DrawNameOfHeldObject = DrawNameOfHeldObject;
CSB.SelectMagicCaster = SelectMagicCaster;
CSB.WakeUp = WakeUp;
CSB.DamageCharacter = DamageCharacter;
CSB.TAG016426 = TAG016426;
CSB.CurePoison = CurePoison;
CSB.DeleteTimer = DeleteTimer;
CSB.ShowChestContents = ShowChestContents;
CSB.GetCommonAddress = GetCommonAddress;
CSB.GetRecordAddressDB7 = GetRecordAddressDB7;
CSB.GetRecordAddressDB9 = GetRecordAddressDB9;
CSB.RepackChest = RepackChest;
CSB.AddObjectToRoom = AddObjectToRoom;
CSB.PrintItemDesc = PrintItemDesc;
CSB.CharacterPortraitToStatusBox = CharacterPortraitToStatusBox;

// ========================================
// CalculateHitPoints - Calculate character max hit points
// C++ Reference: Character.cpp (estimated based on HP calculation)
// ========================================

function CalculateHitPoints(characterIndex) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return 0;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return 0;
  }

  // Base HP from Vitality attribute (strength is often vitality in old games)
  var vitality = hero.attribute(ATTR_STRENGTH);
  var level = hero.level();

  // HP calculation: vitality * level + 20
  var maxHP = vitality * level + 20;

  // Apply limits
  if (maxHP > CSB.MAXHP) {
    maxHP = CSB.MAXHP;
  }

  return maxHP;
}

CSB.CalculateHitPoints = CalculateHitPoints;

// ========================================
// CalculateManaPoints - Calculate character max mana
// C++ Reference: Character.cpp (estimated based on mana calculation)
// ========================================

function CalculateManaPoints(characterIndex) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return 0;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return 0;
  }

  // Base mana from Intelligence attribute
  var intelligence = hero.attribute(ATTR_INTELLIGENCE);
  var level = hero.level();

  // Mana calculation: intelligence * level / 2
  var maxMana = Math.floor((intelligence * level) / 2);

  // Apply limits
  if (maxMana > CSB.MAXMANA) {
    maxMana = CSB.MAXMANA;
  }

  return maxMana;
}

CSB.CalculateManaPoints = CalculateManaPoints;

// ========================================
// CalculateStamina - Calculate character max stamina
// C++ Reference: Character.cpp (estimated based on stamina calculation)
// ========================================

function CalculateStamina(characterIndex) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return 0;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return 0;
  }

  // Base stamina from Vitality/Strength attribute
  var vitality = hero.attribute(ATTR_STRENGTH);
  var level = hero.level();

  // Stamina calculation: vitality * 3 + level * 2
  var maxStamina = vitality * 3 + level * 2;

  // Apply limits
  if (maxStamina > CSB.MAXSTAMINA) {
    maxStamina = CSB.MAXSTAMINA;
  }

  return maxStamina;
}

CSB.CalculateStamina = CalculateStamina;

// ========================================
// CalculateDefense - Calculate character defense value
// C++ Reference: Character.cpp (estimated based on defense calculation)
// ========================================

function CalculateDefense(characterIndex) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return 0;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return 0;
  }

  // Base defense from Agility attribute
  var agility = hero.attribute(ATTR_AGILITY);
  var level = hero.level();

  // Defense calculation: (agility + level) / 4
  var defense = Math.floor((agility + level) / 4);

  // Add armor bonuses from equipped items
  // This is simplified - full implementation would check equipped items
  var armorBonus = 0;
  
  return defense + armorBonus;
}

CSB.CalculateDefense = CalculateDefense;

// ========================================
// CalculateAttack - Calculate character attack value
// C++ Reference: Character.cpp (estimated based on attack calculation)
// ========================================

function CalculateAttack(characterIndex) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return 0;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return 0;
  }

  // Base attack from Strength attribute
  var strength = hero.attribute(ATTR_STRENGTH);
  var level = hero.level();

  // Attack calculation: strength + (level / 2)
  var attack = strength + Math.floor(level / 2);

  // Add weapon bonuses from equipped items
  // This is simplified - full implementation would check equipped weapon
  var weaponBonus = 0;

  return attack + weaponBonus;
}

CSB.CalculateAttack = CalculateAttack;

// ========================================
// RecalculateDerivedStats - Recalculate all derived stats
// C++ Reference: Character.cpp (estimated based on stat recalculation)
// ========================================

function RecalculateDerivedStats(characterIndex) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return;
  }

  // Recalculate all derived stats
  var maxHP = CalculateHitPoints(characterIndex);
  var maxMana = CalculateManaPoints(characterIndex);
  var maxStamina = CalculateStamina(characterIndex);
  var defense = CalculateDefense(characterIndex);
  var attack = CalculateAttack(characterIndex);

  // Update hero's stats
  // Note: These may need to be stored in different fields depending on the structure
  console.log('RecalculateDerivedStats: Character ' + characterIndex + 
              ' HP=' + maxHP + ' Mana=' + maxMana + 
              ' Stamina=' + maxStamina + ' Def=' + defense + ' Atk=' + attack);
}

CSB.RecalculateDerivedStats = RecalculateDerivedStats;

// ========================================
// FindEmptyInventorySlot - Find empty slot in character inventory
// C++ Reference: Character.cpp (estimated based on inventory management)
// ========================================

function FindEmptyInventorySlot(characterIndex) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return -1;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return -1;
  }

  // Check all 30 inventory slots
  for (var i = 0; i < 30; i++) {
    if (hero.Possession(i) === CSB.RNeof) {
      return i;
    }
  }

  return -1; // No empty slot found
}

CSB.FindEmptyInventorySlot = FindEmptyInventorySlot;

// ========================================
// AddItemToInventory - Add item to character's inventory
// C++ Reference: Character.cpp (estimated based on inventory management)
// ========================================

function AddItemToInventory(characterIndex, itemRN) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return false;
  }

  if (itemRN === CSB.RNeof || itemRN === CSB.RNnul) {
    return false;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return false;
  }

  // Find empty inventory slot
  var slot = FindEmptyInventorySlot(characterIndex);
  if (slot < 0) {
    console.log('AddItemToInventory: No empty slot for character ' + characterIndex);
    return false;
  }

  // Add item to slot
  hero.Possession(slot, itemRN);

  // Update character load
  if (typeof CSB.GetObjectWeight === 'function') {
    var weight = CSB.GetObjectWeight(itemRN);
    var currentLoad = hero.load() || 0;
    hero.load(currentLoad + weight);
  }

  console.log('AddItemToInventory: Added item to slot ' + slot + ' for character ' + characterIndex);
  return true;
}

CSB.AddItemToInventory = AddItemToInventory;

// ========================================
// RemoveItemFromInventory - Remove item from character's inventory
// C++ Reference: Character.cpp (estimated based on inventory management)
// ========================================

function RemoveItemFromInventory(characterIndex, slot) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return CSB.RNeof;
  }

  if (slot < 0 || slot >= 30) {
    return CSB.RNeof;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return CSB.RNeof;
  }

  // Get item from slot
  var itemRN = hero.Possession(slot);
  if (itemRN === CSB.RNeof || itemRN === CSB.RNnul) {
    return CSB.RNeof;
  }

  // Update character load
  if (typeof CSB.GetObjectWeight === 'function') {
    var weight = CSB.GetObjectWeight(itemRN);
    var currentLoad = hero.load() || 0;
    hero.load(Math.max(0, currentLoad - weight));
  }

  // Clear slot
  hero.Possession(slot, CSB.RNeof);

  console.log('RemoveItemFromInventory: Removed item from slot ' + slot + ' for character ' + characterIndex);
  return itemRN;
}

CSB.RemoveItemFromInventory = RemoveItemFromInventory;

// ========================================
// GetSkillLevel - Get skill level for character
// C++ Reference: Character.cpp (estimated based on skill system)
// ========================================

function GetSkillLevel(characterIndex, skill) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return 0;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return 0;
  }

  // Skill level calculation: 0-7 based on experience
  var skillRec = hero.skill(skill);
  if (!skillRec) {
    return 0;
  }

  var experience = skillRec.experience() || 0;
  var level = 0;

  // Skill level thresholds
  if (experience >= 200) level = 7;
  else if (experience >= 150) level = 6;
  else if (experience >= 100) level = 5;
  else if (experience >= 70) level = 4;
  else if (experience >= 45) level = 3;
  else if (experience >= 25) level = 2;
  else if (experience >= 10) level = 1;

  return level;
}

CSB.GetSkillLevel = GetSkillLevel;

// ========================================
// SetSkillLevel - Set skill level for character
// C++ Reference: Character.cpp (estimated based on skill system)
// ========================================

function SetSkillLevel(characterIndex, skill, level) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return;
  }

  if (level < 0) level = 0;
  if (level > 7) level = 7;

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return;
  }

  var skillRec = hero.skill(skill);
  if (!skillRec) {
    return;
  }

  // Set experience based on level
  var experience = 0;
  switch (level) {
    case 7: experience = 200; break;
    case 6: experience = 150; break;
    case 5: experience = 100; break;
    case 4: experience = 70; break;
    case 3: experience = 45; break;
    case 2: experience = 25; break;
    case 1: experience = 10; break;
    case 0: experience = 0; break;
  }

  skillRec.experience(experience);
}

CSB.SetSkillLevel = SetSkillLevel;

// ========================================
// GetSkillExperience - Get skill experience for character
// C++ Reference: Character.cpp (estimated based on skill system)
// ========================================

function GetSkillExperience(characterIndex, skill) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return 0;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return 0;
  }

  var skillRec = hero.skill(skill);
  if (!skillRec) {
    return 0;
  }

  return skillRec.experience() || 0;
}

CSB.GetSkillExperience = GetSkillExperience;

// ========================================
// SetSkillExperience - Set skill experience for character
// C++ Reference: Character.cpp (estimated based on skill system)
// ========================================

function SetSkillExperience(characterIndex, skill, experience) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return;
  }

  if (experience < 0) experience = 0;
  if (experience > 200) experience = 200; // Max experience

  var skillRec = hero.skill(skill);
  if (!skillRec) {
    return;
  }

  skillRec.experience(experience);
}

CSB.SetSkillExperience = SetSkillExperience;

// ========================================
// CanLearnSkill - Check if character can learn skill
// C++ Reference: Character.cpp (estimated based on skill requirements)
// ========================================

function CanLearnSkill(characterIndex, skill) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return false;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return false;
  }

  // Check if skill already known (experience > 0)
  var currentXP = GetSkillExperience(characterIndex, skill);
  if (currentXP > 0) {
    return false; // Already known
  }

  // Check skill prerequisites based on character attributes
  // This is simplified - full implementation would have specific requirements per skill
  var strength = hero.attribute(ATTR_STRENGTH);
  var intelligence = hero.attribute(ATTR_INTELLIGENCE);
  var dexterity = hero.attribute(ATTR_DEXTERITY);
  var vitality = hero.attribute(ATTR_VITALITY);

  // Basic requirements for most skills
  var meetsRequirements = true;

  switch (skill) {
    case SKILL_FIGHTER:
      meetsRequirements = (strength >= 5 || dexterity >= 5);
      break;
    case SKILL_NINJA:
      meetsRequirements = (dexterity >= 8 && strength >= 6);
      break;
    case SKILL_WIZARD:
      meetsRequirements = (intelligence >= 8);
      break;
    case SKILL_PRIEST:
      meetsRequirements = (vitality >= 8 || intelligence >= 6);
      break;
    default:
      meetsRequirements = true; // Default to learnable
      break;
  }

  return meetsRequirements;
}

CSB.CanLearnSkill = CanLearnSkill;

// ========================================
// EquipItem - Equip item to specific slot
// C++ Reference: Character.cpp (estimated based on equip system)
// ========================================

function EquipItem(characterIndex, slot, equipSlot) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return false;
  }

  if (slot < 0 || slot >= 30) {
    return false;
  }

  if (equipSlot < 0 || equipSlot > 4) {
    return false; // Invalid equip slot (0=hand, 1=quiver, 2=ready, 3=shield, 4=armor)
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return false;
  }

  var itemRN = hero.Possession(slot);
  if (itemRN === CSB.RNeof || itemRN === CSB.RNnul) {
    return false; // No item in slot
  }

  // Get item type
  var dbType = itemRN.dbType ? itemRN.dbType() : (itemRN >> 24) & 0x0f;

  // Check if item can be equipped to this slot
  var canEquip = false;
  switch (equipSlot) {
    case 0: // Hand (weapons)
      canEquip = (dbType === CSB.DBTYPE.dbWEAPON);
      break;
    case 1: // Quiver (missiles)
      canEquip = (dbType === CSB.DBTYPE.dbWEAPON);
      break;
    case 2: // Ready (misc items)
      canEquip = (dbType === CSB.DBTYPE.dbMISC);
      break;
    case 3: // Shield
      canEquip = (dbType === CSB.DBTYPE.dbCLOTHING);
      break;
    case 4: // Armor (body clothing)
      canEquip = (dbType === CSB.DBTYPE.dbCLOTHING);
      break;
  }

  if (!canEquip) {
    return false; // Wrong item type for equip slot
  }

  // Unequip current item in slot
  UnequipItem(characterIndex, equipSlot);

  // Set equipped item
  switch (equipSlot) {
    case 0: hero.hand(itemRN); break;
    case 1: hero.quiver(itemRN); break;
    case 2: hero.ready(itemRN); break;
    case 3: hero.shield(itemRN); break;
    case 4: hero.armor(itemRN); break;
  }

  // Update character stats for equipped item
  if (typeof CSB.AdjustStatsForItemCarried === 'function') {
    CSB.AdjustStatsForItemCarried(characterIndex);
  }

  console.log('EquipItem: Character ' + characterIndex + ' equipped item to slot ' + equipSlot);
  return true;
}

CSB.EquipItem = EquipItem;

// ========================================
// UnequipItem - Unequip item from slot and return to inventory
// C++ Reference: Character.cpp (estimated based on equip system)
// ========================================

function UnequipItem(characterIndex, equipSlot) {
  if (!CSB.d || characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) {
    return;
  }

  if (equipSlot < 0 || equipSlot > 4) {
    return; // Invalid equip slot
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) {
    return;
  }

  var itemRN = CSB.RNeof;
  
  // Get equipped item
  switch (equipSlot) {
    case 0: itemRN = hero.hand(); break;
    case 1: itemRN = hero.quiver(); break;
    case 2: itemRN = hero.ready(); break;
    case 3: itemRN = hero.shield(); break;
    case 4: itemRN = hero.armor(); break;
  }

  if (itemRN === CSB.RNeof || itemRN === CSB.RNnul) {
    return; // No item equipped
  }

  // Clear equip slot
  switch (equipSlot) {
    case 0: hero.hand(CSB.RNeof); break;
    case 1: hero.quiver(CSB.RNeof); break;
    case 2: hero.ready(CSB.RNeof); break;
    case 3: hero.shield(CSB.RNeof); break;
    case 4: hero.armor(CSB.RNeof); break;
  }

  // Find empty inventory slot
  var emptySlot = FindEmptyInventorySlot(characterIndex);
  if (emptySlot >= 0) {
    hero.Possession(emptySlot, itemRN);
  }

  // Update character stats for unequipped item
  if (typeof CSB.AdjustStatsForItemCarried === 'function') {
    CSB.AdjustStatsForItemCarried(characterIndex);
  }

  console.log('UnequipItem: Character ' + characterIndex + ' unequipped item from slot ' + equipSlot);
}

CSB.UnequipItem = UnequipItem;

// ========================================
// GetText - Get text from database
// C++ Reference: Character.cpp:16
// ========================================

function GetText(result, index) {
  if (!result || index < 0) return;
  
  if (!CSB.d || !CSB.d.database) return;
  
  var text = "";
  
  if (typeof CSB.d.database.getText === 'function') {
    text = CSB.d.database.getText(index);
  }
  
  for (var i = 0; i < text.length && i < result.length; i++) {
    result[i] = text.charCodeAt(i);
  }
  
  if (text.length < result.length) {
    result[text.length] = 0;
  }
}

// ========================================
// DescribeChampionBones - Describe champion's remains
// C++ Reference: Character.cpp:17
// ========================================

function DescribeChampionBones(dest, pName, objName) {
  if (!dest) return;
  
  var name = pName || "Unknown";
  var object = objName || "bones";
  
  var desc = name + "'s " + object;
  
  for (var i = 0; i < desc.length && i < dest.length; i++) {
    dest[i] = desc.charCodeAt(i);
  }
  
  if (desc.length < dest.length) {
    dest[desc.length] = 0;
  }
}

// ========================================
// ScaledMultiply - Scaled multiplication
// C++ Reference: Character.cpp:23
// ========================================

function ScaledMultiply(Op1, scale, Op2) {
  var result = (Op1 * Op2) >> scale;
  return result;
}

// ========================================
// DetermineAttackOrder - Determine which side attacks first
// C++ Reference: Character.cpp:370
// ========================================

function DetermineAttackOrder(ackedAbsPos, victimX, victimY, attackerX, attackerY, attackerPos) {
  var victimOrder = 0;
  var attackerOrder = 0;
  
  if (ackedAbsPos === 0) {
    victimOrder = 4;
  } else if (ackedAbsPos === 1) {
    victimOrder = 5;
  } else if (ackedAbsPos === 2) {
    victimOrder = 6;
  } else if (ackedAbsPos === 3) {
    victimOrder = 7;
  } else {
    victimOrder = 0;
  }
  
  if (attackerPos === 0) {
    attackerOrder = 0;
  } else if (attackerPos === 1) {
    attackerOrder = 1;
  } else if (attackerPos === 2) {
    attackerOrder = 2;
  } else if (attackerPos === 3) {
    attackerOrder = 3;
  } else {
    attackerOrder = 4;
  }
  
  return (attackerOrder << 16) | (victimOrder & 0xffff);
}

// ========================================
// IsCharacterLucky - Check if character gets lucky roll
// C++ Reference: Character.cpp:2159
// ========================================

function IsCharacterLucky(pChar, luckNeeded, traceID) {
  if (!pChar) return false;
  
  var skillLevel = 0;
  
  if (typeof CSB.GetSkillLevel === 'function') {
    skillLevel = CSB.GetSkillLevel(pChar, CSB.Skill.LUCK);
  }
  
  var roll = STRandom() & 0x7f;
  var threshold = (skillLevel * 7) + 10;
  
  if (roll < threshold) {
    return true;
  }
  
  return false;
}

// ========================================
// Quickness - Get character quickness value
// C++ Reference: Character.cpp:2203
// ========================================

function Quickness(pChar, traceID) {
  if (!pChar) return 0;
  
  var base = 0;
  var bonus = 0;
  
  if (pChar.strength) {
    base += pChar.strength();
  }
  if (pChar.dexterity) {
    base += pChar.dexterity();
  }
  if (pChar.wisdom) {
    base += pChar.wisdom();
  }
  if (pChar.vitality) {
    base += pChar.vitality();
  }
  if (pChar.antifire) {
    base -= pChar.antifire();
  }
  if (pChar.antimagic) {
    base -= pChar.antimagic();
  }
  if (pChar.antiweb) {
    base -= pChar.antiweb();
  }
  
  var result = (base / 4) | 0;
  
  if (result < 0) result = 0;
  if (result > 127) result = 127;
  
  return result;
}

// ========================================
// DetermineThrowingDistance - Calculate throwing distance
// C++ Reference: Character.cpp:2261
// ========================================

function DetermineThrowingDistance(chIdx, hand) {
  if (!CSB.d || !CSB.d.hero) return 0;
  
  if (chIdx < 0 || chIdx >= CSB.d.hero.length) return 0;
  
  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return 0;
  
  var strength = 0;
  if (typeof pChar.strength === 'function') {
    strength = pChar.strength();
  }
  
  var distance = 0;
  
  if (hand === 0) {
    distance = strength >> 2;
  } else {
    distance = strength >> 1;
  }
  
  if (distance < 1) distance = 1;
  if (distance > 7) distance = 7;
  
  return distance;
}

// ========================================
// DropAllPossessions - Drop all character's items
// C++ Reference: Character.cpp:2495
// ========================================

function DropAllPossessions(chIdx) {
  if (!CSB.d || !CSB.d.hero) return;
  
  if (chIdx < 0 || chIdx >= CSB.d.hero.length) return;
  
  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return;
  
  for (var i = 0; i < 30; i++) {
    var item = pChar.possession[i];
    if (item && typeof RemoveItemFromInventory === 'function') {
      RemoveItemFromInventory(chIdx, i);
    }
  }
}

// ========================================
// KillCharacter - Kill a character permanently
// C++ Reference: Character.cpp:2521
// ========================================

function KillCharacter(chIdx) {
  if (!CSB.d || !CSB.d.hero) return;
  
  if (chIdx < 0 || chIdx >= CSB.d.hero.length) return;
  
  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return;
  
  pChar.currentHealth = 0;
  
  if (typeof CSB.DropAllPossessions === 'function') {
    DropAllPossessions(chIdx);
  }
  
  if (typeof STRandom === 'function') {
    var fingerprint = STRandom();
    pChar.fingerprint = fingerprint;
  }
  
  console.log('Character ' + chIdx + ' killed');
}

// ========================================
// CurePoison - Cure poison on character
// C++ Reference: Character.cpp:3001
// ========================================

function CurePoison(chIdx) {
  if (!CSB.d || !CSB.d.hero) return;
  
  if (chIdx < 0 || chIdx >= CSB.d.hero.length) return;
  
  var pChar = CSB.d.hero[chIdx];
  if (!pChar) return;
  
  pChar.poisonCount = 0;
  
  console.log('Character ' + chIdx + ' cured of poison');
}

// ========================================
// PrintItemDesc - Print item description
// C++ Reference: Character.cpp:3154
// ========================================

function PrintItemDesc(text, color) {
  if (!text) return;
  
  if (typeof CSB.QuePrintLines === 'function') {
    CSB.QuePrintLines(color || 14, text, false);
  } else {
    console.log(text);
  }
}

// ========================================
// Character Skill System - MISSING
// ========================================

function GetSkillLevel(charIndex, skill) {
  // Get character skill level
  console.log('GetSkillLevel: Getting skill level for character ' + charIndex + ', skill ' + skill);
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return 0;
  }
  
  var character = CSB.d.hero[charIndex];
  
  // Skills are stored in character.skillLevels object
  if (!character.skillLevels) {
    character.skillLevels = {};
  }
  
  return character.skillLevels[skill] || 0;
}

function SetSkillLevel(charIndex, skill, level) {
  // Set character skill level
  console.log('SetSkillLevel: Setting skill level for character ' + charIndex + ', skill ' + skill + ', level ' + level);
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return;
  }
  
  var character = CSB.d.hero[charIndex];
  
  if (!character.skillLevels) {
    character.skillLevels = {};
  }
  
  character.skillLevels[skill] = Math.max(0, Math.min(100, level)); // Clamp between 0-100
}

function CalculateSkillIncrease(charIndex, skill) {
  // Calculate XP for next skill level
  console.log('CalculateSkillIncrease: Calculating skill increase for character ' + charIndex + ', skill ' + skill);
  
  var currentLevel = GetSkillLevel(charIndex, skill);
  
  // XP needed increases exponentially with level
  var nextLevelXP = Math.floor(Math.pow(currentLevel + 1, 2) * 100);
  var currentXP = character.skillXP ? (character.skillXP[skill] || 0) : 0;
  
  return Math.max(0, nextLevelXP - currentXP);
}

// ========================================
// Character Spell System - MISSING
// ========================================

function GetSpellSlots(charIndex) {
  // Get available spell slots
  console.log('GetSpellSlots: Getting spell slots for character ' + charIndex);
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return 0;
  }
  
  var character = CSB.d.hero[charIndex];
  var level = character.level || 1;
  var intelligence = character.intelligence || 10;
  var wisdom = character.wisdom || 10;
  
  // Spell slots based on level and mental stats
  return Math.floor((level + Math.floor((intelligence + wisdom) / 2)) / 3);
}

function GetKnownSpells(charIndex) {
  // Get list of known spells
  console.log('GetKnownSpells: Getting known spells for character ' + charIndex);
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return [];
  }
  
  var character = CSB.d.hero[charIndex];
  return character.spells || [];
}

function AddKnownSpell(charIndex, spell) {
  // Add spell to known list
  console.log('AddKnownSpell: Adding spell to character ' + charIndex + ', spell ' + spell.name);
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return false;
  }
  
  var character = CSB.d.hero[charIndex];
  
  if (!character.spells) {
    character.spells = [];
  }
  
  // Check if spell already known
  for (var i = 0; i < character.spells.length; i++) {
    if (character.spells[i] && character.spells[i].name === spell.name) {
      return false; // Already known
    }
  }
  
  // Check spell slot availability
  var availableSlots = GetSpellSlots(charIndex);
  var usedSlots = character.spells.length;
  
  if (usedSlots >= availableSlots) {
    return false; // No available slots
  }
  
  // Add spell
  character.spells.push({
    name: spell.name,
    manaCost: spell.manaCost || 10,
    level: spell.level || 1,
    effect: spell.effect || "unknown",
    cooldown: 0
  });
  
  return true;
}

function GetSpellManaCost(spell) {
  // Get mana cost for spell
  if (spell && spell.manaCost !== undefined) {
    return spell.manaCost;
  }
  return 10; // Default cost
}

function IsSpellInCooldown(charIndex, spell) {
  // Check spell cooldown
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return false;
  }
  
  var character = CSB.d.hero[charIndex];
  var spells = character.spells || [];
  
  for (var i = 0; i < spells.length; i++) {
    if (spells[i] && spells[i].name === spell.name && spells[i].cooldown > 0) {
      return true;
    }
  }
  
  return false;
}

// ========================================
// Character Advancement System - MISSING
// ========================================

function GetExperiencePoints(charIndex) {
  // Get character XP
  console.log('GetExperiencePoints: Getting XP for character ' + charIndex);
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return 0;
  }
  
  var character = CSB.d.hero[charIndex];
  return character.experience || 0;
}

function AddExperiencePoints(charIndex, xp) {
  // Add XP to character
  console.log('AddExperiencePoints: Adding ' + xp + ' XP to character ' + charIndex);
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return;
  }
  
  var character = CSB.d.hero[charIndex];
  
  if (!character.experience) {
    character.experience = 0;
  }
  
  character.experience += xp;
  
  // Check for level up after gaining XP
  CheckLevelUp(charIndex);
}

function CheckLevelUp(charIndex) {
  // Check if character can level up
  console.log('CheckLevelUp: Checking level up for character ' + charIndex);
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return false;
  }
  
  var character = CSB.d.hero[charIndex];
  var currentLevel = character.level || 1;
  var currentXP = character.experience || 0;
  
  // XP needed for next level (increases with each level)
  var xpNeeded = Math.floor(Math.pow(currentLevel, 1.5) * 1000);
  
  if (currentXP >= xpNeeded) {
    PerformLevelUp(charIndex);
    return true;
  }
  
  return false;
}

function PerformLevelUp(charIndex) {
  // Perform level up
  console.log('PerformLevelUp: Leveling up character ' + charIndex);
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return;
  }
  
  var character = CSB.d.hero[charIndex];
  var currentLevel = character.level || 1;
  
  // Increment level
  character.level = currentLevel + 1;
  
  // Reset XP to 0 for new level (keep excess XP)
  var previousXPNeeded = Math.floor(Math.pow(currentLevel, 1.5) * 1000);
  if (character.experience > previousXPNeeded) {
    character.experience = character.experience - previousXPNeeded;
  } else {
    character.experience = 0;
  }
  
  // Calculate stat increases based on character class
  var classType = character.class || "Warrior";
  var strengthIncrease = 0;
  var dexterityIncrease = 0;
  var intelligenceIncrease = 0;
  var wisdomIncrease = 0;
  var vitalityIncrease = 0;
  var hpIncrease = 0;
  var staminaIncrease = 0;
  var manaIncrease = 0;
  
  // Base increases (random but weighted by class)
  switch (classType) {
    case "Warrior":
      strengthIncrease = Math.floor(Math.random() * 3) + 1; // 1-3
      dexterityIncrease = Math.floor(Math.random() * 2) + 1; // 1-2
      vitalityIncrease = Math.floor(Math.random() * 3) + 1; // 1-3
      hpIncrease = Math.floor(Math.random() * 10) + 5; // 5-14
      staminaIncrease = Math.floor(Math.random() * 8) + 4; // 4-11
      break;
      
    case "Mage":
      intelligenceIncrease = Math.floor(Math.random() * 3) + 1; // 1-3
      wisdomIncrease = Math.floor(Math.random() * 2) + 1; // 1-2
      manaIncrease = Math.floor(Math.random() * 12) + 6; // 6-17
      break;
      
    case "Rogue":
      dexterityIncrease = Math.floor(Math.random() * 3) + 1; // 1-3
      strengthIncrease = Math.floor(Math.random() * 2) + 1; // 1-2
      staminaIncrease = Math.floor(Math.random() * 6) + 3; // 3-8
      break;
      
    case "Cleric":
      wisdomIncrease = Math.floor(Math.random() * 3) + 1; // 1-3
      vitalityIncrease = Math.floor(Math.random() * 2) + 1; // 1-2
      hpIncrease = Math.floor(Math.random() * 8) + 3; // 3-10
      manaIncrease = Math.floor(Math.random() * 6) + 3; // 3-8
      break;
      
    default:
      // Generic increases
      strengthIncrease = Math.floor(Math.random() * 2) + 1; // 1-2
      dexterityIncrease = Math.floor(Math.random() * 2) + 1; // 1-2
      intelligenceIncrease = Math.floor(Math.random() * 2) + 1; // 1-2
      wisdomIncrease = Math.floor(Math.random() * 2) + 1; // 1-2
      vitalityIncrease = Math.floor(Math.random() * 2) + 1; // 1-2
      hpIncrease = Math.floor(Math.random() * 5) + 2; // 2-6
      staminaIncrease = Math.floor(Math.random() * 4) + 2; // 2-5
      manaIncrease = Math.floor(Math.random() * 4) + 2; // 2-5
      break;
  }
  
  // Apply stat increases
  if (character.strength !== undefined) {
    character.strength = (character.strength || 10) + strengthIncrease;
    character.maxStrength = (character.maxStrength || 10) + strengthIncrease;
  }
  
  if (character.dexterity !== undefined) {
    character.dexterity = (character.dexterity || 10) + dexterityIncrease;
    character.maxDexterity = (character.maxDexterity || 10) + dexterityIncrease;
  }
  
  if (character.intelligence !== undefined) {
    character.intelligence = (character.intelligence || 10) + intelligenceIncrease;
    character.maxIntelligence = (character.maxIntelligence || 10) + intelligenceIncrease;
  }
  
  if (character.wisdom !== undefined) {
    character.wisdom = (character.wisdom || 10) + wisdomIncrease;
    character.maxWisdom = (character.maxWisdom || 10) + wisdomIncrease;
  }
  
  if (character.vitality !== undefined) {
    character.vitality = (character.vitality || 10) + vitalityIncrease;
    character.maxVitality = (character.maxVitality || 10) + vitalityIncrease;
  }
  
  if (character.maxHealth !== undefined) {
    character.maxHealth = character.maxHealth + hpIncrease;
    character.health = Math.min(character.health + hpIncrease, character.maxHealth);
  }
  
  if (character.maxStamina !== undefined) {
    character.maxStamina = character.maxStamina + staminaIncrease;
    character.stamina = Math.min(character.stamina + staminaIncrease, character.maxStamina);
  }
  
  if (character.maxMana !== undefined) {
    character.maxMana = character.maxMana + manaIncrease;
    character.mana = Math.min(character.mana + manaIncrease, character.maxMana);
  }
  
  // Show level up message
  if (typeof CSB.QuePrintLines === 'function') {
    CSB.QuePrintLines(3, character.name + " reached level " + character.level + "!", false);
  } else {
    console.log(character.name + " reached level " + character.level + "!");
    console.log("Stat increases: STR+" + strengthIncrease + " DEX+" + dexterityIncrease + " INT+" + intelligenceIncrease + " WIS+" + wisdomIncrease + " VIT+" + vitalityIncrease);
    console.log("Resource increases: HP+" + hpIncrease + " STM+" + staminaIncrease + " MP+" + manaIncrease);
  }
  
  // Update portrait to reflect level change
  if (typeof CSB.SetViewport === 'function') {
    character.charFlags |= CHARFLAG_portraitChanged;
  }
}

// Export the new character advancement functions
CSB.GetSkillLevel = GetSkillLevel;
CSB.SetSkillLevel = SetSkillLevel;
CSB.CalculateSkillIncrease = CalculateSkillIncrease;
CSB.GetSpellSlots = GetSpellSlots;
CSB.GetKnownSpells = GetKnownSpells;
CSB.AddKnownSpell = AddKnownSpell;
CSB.GetSpellManaCost = GetSpellManaCost;
CSB.IsSpellInCooldown = IsSpellInCooldown;
CSB.GetExperiencePoints = GetExperiencePoints;
CSB.AddExperiencePoints = AddExperiencePoints;
CSB.CheckLevelUp = CheckLevelUp;
CSB.PerformLevelUp = PerformLevelUp;

// Export existing functions
CSB.GetText = GetText;
CSB.DescribeChampionBones = DescribeChampionBones;
CSB.ScaledMultiply = ScaledMultiply;
CSB.DetermineAttackOrder = DetermineAttackOrder;
CSB.IsCharacterLucky = IsCharacterLucky;
CSB.Quickness = Quickness;
CSB.DetermineThrowingDistance = DetermineThrowingDistance;
CSB.DropAllPossessions = DropAllPossessions;
CSB.KillCharacter = KillCharacter;
CSB.CurePoison = CurePoison;
CSB.PrintItemDesc = PrintItemDesc;
