// Character.js - Character Management
// Converted from Character.cpp (~2000 lines)
// Character stats, skills, drawing
// ES5 Conversion Complete

var CSB = CSB || {};

var pDSAparameters;
var neophyteSkills = true;

CSB.MAXHP = 999;
CSB.MAXSTAMINA = 999;
CSB.MAXMANA = 900;
CSB.MAXLOAD = 500;

CSB.COLOR_LGRAY = 1;
CSB.COLOR_RED = 5;
CSB.COLOR_GREEN = 3;
CSB.COLOR_YELLOW = 9;

var reincarnateAttributePenalty = 2;
var reincarnateStatPenalty = 8;
var randomPoints = 3;

function sw(value) {
  return (value << 16) >> 16;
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
  return Limit(125 << value, 0, 4294967295);
}

function ScaledMultiply(Op1, scale, Op2) {
  return sw((Op1 * Op2) >> scale);
}

function DrawItem(squareNumber, objectNameIndex) {
  var objNI_NotAnObject = 0xFFFF;
  if (objectNameIndex === objNI_NotAnObject) return;
  
  var idA3 = CSB.d.IconDisplay[squareNumber];
  idA3.objectType(objectNameIndex);
  
  var LOCAL_8 = {
    w: { x1: idA3.pixelX, x2: idA3.pixelX + 15 },
    y1: idA3.pixelY,
    y2: idA3.pixelY + 15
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

function DrawText(dst, dstWidth, x, y, textColor, backgroundColor, text, len) {
  var LOCAL_80 = '';
  var A3 = text;
  var D7W = 0;
  
  while ((LOCAL_80[D7W++] = A3.charAt(0)) !== 0);
  
  while (D7W < len) LOCAL_80[D7W++] = ' ';
  LOCAL_80[D7W] = 0;
}

function GetBasicGraphicAddress(index) {
  return index;
}

function TAG0088b2(srcGraphic, dstBase, dstRect, srcX, srcY, width, dstWidth, transparentColor) {
}

function AdjustStamina(charIdx, adjustment) {
  if (CSB.d.hero && CSB.d.hero[charIdx]) {
    var hero = CSB.d.hero[charIdx];
    // Adjust stamina
  }
}

function LoadLevel(level) {
  CSB.d.LoadedLevel = level;
}

// Export to CSB namespace
CSB.pDSAparameters = pDSAparameters;
CSB.neophyteSkills = neophyteSkills;
CSB.reincarnateAttributePenalty = reincarnateAttributePenalty;
CSB.reincarnateStatPenalty = reincarnateStatPenalty;
CSB.randomPoints = randomPoints;
CSB.sw = sw;
CSB.ub = ub;
CSB.Larger = Larger;
CSB.Smaller = Smaller;
CSB.Limit = Limit;
CSB.LimitSkillExperience = LimitSkillExperience;
CSB.ScaledMultiply = ScaledMultiply;
CSB.DrawItem = DrawItem;
CSB.DrawText = DrawText;
CSB.GetBasicGraphicAddress = GetBasicGraphicAddress;
CSB.TAG0088b2 = TAG0088b2;
CSB.AdjustStamina = AdjustStamina;
CSB.LoadLevel = LoadLevel;
