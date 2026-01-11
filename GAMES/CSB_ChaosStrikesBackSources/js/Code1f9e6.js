// Code1f9e6.js - Credits and Game Over Screen Functions
// Converted from src/Code1f9e6.cpp
// ES5 Conversion Complete

var CSB = CSB || {};

// Darken a palette color by reducing RGB components
function Darken(color) {
  if (color & 0x007) color -= 0x001;
  if (color & 0x070) color -= 0x010;
  if (color & 0x700) color -= 0x100;
  return color;
}

// Display hero name on screen with modified letters
function DisplayHeroName(P1, P2, P3, heroName) {
  var b_50 = [];
  for (var i = 0; i < 50; i++) {
    b_50[i] = 0;
  }
  var A3 = heroName;
  var A2 = 0;
  while ((b_50[A2] = A3.charCodeAt(A2) || 0) !== 0) {
    if ((b_50[A2] >= 65) && (b_50[A2] <= 90)) {
      b_50[A2] -= 0x40;
    }
    A2++;
  }
  var text = "";
  for (var i = 0; i < b_50.length; i++) {
    if (b_50[i] === 0) break;
    text += String.fromCharCode(b_50[i]);
  }
  TextOutToScreen(P1, P2, P3, 12, text);
}

// Show credits or game over screen
function ShowCredits(P1) {
  var LOCAL_132 = 1;
  var LOCAL_14 = null;
  var A2 = null;

  SetCursorShape(0);
  STHideCursor(50);

  CSB.d.PrimaryButtonList = null;
  CSB.d.SecondaryButtonList = null;
  CSB.d.pKeyXlate1 = null;
  CSB.d.pKeyXlate2 = null;

  if (P1) {
    if (CSB.d.Word11694 === 0) {
      QueueSound(6, CSB.d.partyX, CSB.d.partyY, 0);
      VBLDelay(1, 240);
    }
  }

  InsertDisk(0, 0);
  openGraphicsFile();

  var A3 = CSB.d.pWallBitmaps[2];
  if (P1) {
    A2 = A3;
    A3 += 560;
    ReadAndExpandGraphic(6, A2, 0, 0);
    if (CSB.d.Word11694) {
      LOCAL_14 = A3;
      A3 += 1376;
      ReadAndExpandGraphic(208, LOCAL_14, 0, 0);
    }
  }

  ReadAndExpandGraphic(0x8005, A3, 0, 0);
  var LOCAL_10 = A3;
  closeGraphicsFile();

  if (CSB.d.DynamicPaletteSwitching) {
    var LOCAL_78 = new Uint8Array(32);
    memcopy(CSB.d.Palette11978, LOCAL_78, 32);

    for (var D6W = 0; D6W <= 7; D6W++) {
      for (var D7W = 0; D7W < 16; D7W++) {
        var D0W = Darken(CSB.d.Palette11946[D7W]);
        CSB.d.Palette11946[D7W] = D0W;
        D0W = Darken(CSB.d.Palette11978[D7W]);
        CSB.d.Palette11978[D7W] = D0W;
      }
    }

    if (P1) CSB.d.DynamicPaletteSwitching = 0;
    wvbl(3);
    memcopy(LOCAL_78, CSB.d.Palette11978, 32);
  } else {
    FadeToPalette(4, CSB.d.Palette11914);
  }

  if (P1) {
    if (CSB.d.Word11694) {
      Flood(CSB.d.LogicalScreenBase, 12, 0xfa0);

      for (var D7W = 0; D7W < CSB.d.NumCharacter; D7W++) {
        var D6L = 48 * D7W;
        var pcA0 = CSB.d.hero[D7W];
        var LOCAL_6 = pcA0;

        BLT2Screen(LOCAL_14, CSB.d.Word132, 32, 10);
        BLT2Screen(LOCAL_6.portrait, CSB.d.Word140, 16, 1);
        DisplayHeroName(87, (D6L = (D6L + 14)), 9, LOCAL_6.name);

        var LOCAL_142 = LOCAL_6.name.length;
        var D5W = 6 * LOCAL_142 + 87;
        var LOCAL_1 = LOCAL_6.name[9];

        if (LOCAL_1 !== 44 && LOCAL_1 !== 59 && LOCAL_1 !== 45) {
          D5W += 5;
        }

        DisplayHeroName(D5W, D6L++, 9, LOCAL_6.title);

        for (var D5W = 0; D5W <= 3; D5W++) {
          var D0W = DetermineMastery(D7W, D5W | 0xc000);
          var D4W = Smaller(16, D0W);

          if (D4W === 1) continue;
          if (D4W === 0) die(0x8d49, "Mastery = 0");

          var LOCAL_130 = CSB.d.Pointer16770[D4W] + ' ' + CSB.d.Pointer16596[D5W];
          DisplayHeroName(105, D6L = (D6L + 8), 13, LOCAL_130);
        }

        CSB.d.Word132[3] += 48;
        CSB.d.Word132[2] += 48;
        CSB.d.Word140[3] += 48;
        CSB.d.Word140[2] += 48;
      }

      CSB.d.DynamicPaletteSwitching = 0;
      videoMode = VM_CAST;
      FadeToPalette(5, LOCAL_78);

      for (var i = 0; (i < 2000) && RepeatGame || !RepeatGame; i++) {
        wvbl(24);
      }

      GameIsComplete = true;
      return;
    }

    ClearMemory(CSB.d.LogicalScreenBase, 32000);
    BLT2Screen(A2, CSB.d.Word108, 40, -1);

    var LOCAL_110 = new Uint8Array(16);
    fillMemory(LOCAL_110, 16, 2, 2);
    var LOCAL_46 = new Uint8Array(32);
    memcopy(LOCAL_110, LOCAL_46, 32);

    ForceScreenDraw();
    LOCAL_46[15] = 0x777;
    videoMode = VM_THEEND;
    FadeToPalette(6, LOCAL_46);

    if (LOCAL_132) {
      VBLDelay(7, 300);
    }

    if (CSB.d.CanRestartFromSavegame) {
      CSB.d.UseByteCoordinates = 0;
      FillRectangle(CSB.d.LogicalScreenBase, CSB.d.Word116, 1, 160);
      ForceScreenDraw();
      wvbl(21);
      FillRectangle(CSB.d.LogicalScreenBase, CSB.d.Word124, 0, 160);
      TextOutToScreen(110, 0x9a, 4, 0, "RESTART THIS GAME");

      LOCAL_46[1] = 0x437;
      LOCAL_46[4] = 0x777;

      CSB.d.PrimaryButtonList = CSB.d.Buttons16956;
      CSB.d.PrimaryButtonList.word0 = 0xd7;
      CSB.d.PrimaryButtonList.xMin = 0x67;
      CSB.d.PrimaryButtonList.xMax = 0xd9;
      CSB.d.PrimaryButtonList.yMin = 0x91;
      CSB.d.PrimaryButtonList.yMax = 0x9f;

      DiscardAllInput();
      STShowCursor(50);

      if (IsPlayFileOpen()) PlayFile_Close();
      FadeToPalette(8, LOCAL_46);

      var D7W = 900;
      while ((--D7W !== 0) && CSB.d.PartyHasDied === 0) {
        do {
          HandleMouseEvents(22, -999887);
        } while (intResult & 1);

        do {
          HandleMouseEvents(15, 0);
        } while (intResult & 1);

        if (DiskMenuNeeded) {
          DisplayDiskMenu(23);
        }
        wvbl(9);
      }

      HandleMouseEvents(16, -999887);
      STHideCursor(51);
      ForceScreenDraw();

      if (CSB.d.PartyHasDied) {
        var recording = IsRecordFileRecording();
        FadeToPalette(10, LOCAL_110);
        ClearMemory(CSB.d.LogicalScreenBase, 32000);
        FadeToPalette(11, CSB.d.Palette552[0]);
        memcopy(CSB.d.Palette552[0], CSB.d.Palette11946, 32);

        CSB.d.gameState = GAMESTATE_ResumeSavedGame;

        if (recording) {
          RecordFile_Close();
          scrollingText.ResetTime(0);
          CSB.d.Time = 0;
          parameterMessageSequence = 0;

          do {
            HandleMouseEvents(17, -999887);
          } while (intResult & 1);
        }

        Cleanup(false);

        if (recording) {
          UI_BeginRecordOK(true);
          RecordFile_Open();
          RecordFile_Record(0x100, 0x54, 0xc9);
        }

        CSB.d.Initialize();
        GameSetup(25, 0);
        TAG021028(18);
        CSB.d.PartyHasDied = 0;
        STShowCursor(51);
        DiscardAllInput();
        return;
      }
    }

    FadeToPalette(12, LOCAL_110);
  }

  ExpandGraphic(LOCAL_10, CSB.d.LogicalScreenBase, 0, 0);
  FadeToPalette(13, CSB.d.Palette328);

  var i = 0;
  do {
    i++;
    if (CSB.d.MouseSwitches !== 0) break;
    wvbl(19);
    var D0W = UI_CONSTAT();
  } while ((D0W === 0) && !RepeatGame || (i < 2000) && RepeatGame);

  if (CSB.d.CanRestartFromSavegame) {
    if (P1) {
      LOCAL_132 = 0;
      FadeToPalette(14, LOCAL_110);
      STShowCursor(51);
      STHideCursor(50);
    }
  }

  if (!RepeatGame) UI_PushMessage(UIM_TERMINATE);

  for (i = 0; (i < 2000) && RepeatGame || !RepeatGame; i++) {
    wvbl(20);
  }
}

// Stub functions (to be implemented)
function SetCursorShape(shape) { }
function STHideCursor(cursor) { }
function STShowCursor(cursor) { }
function QueueSound(sndNum, x, y, z) { }
function VBLDelay(tag, ticks) { }
function InsertDisk(diskNum, track) { }
function openGraphicsFile() { }
function ReadAndExpandGraphic(graphicNum, dest, x, y) { }
function closeGraphicsFile() { }
function Flood(dest, color, numBytes) { }
function BLT2Screen(src, dst, width, height) { }
function TextOutToScreen(x, y, color, unknown, text) { }
function wvbl(tag) { }
function FadeToPalette(tag, palette) { }
function ClearMemory(dest, numBytes) { }
function FillRectangle(dest, rect, color, height) { }
function ForceScreenDraw() { }
function DiscardAllInput() { }
function HandleMouseEvents(tag, param) { }
function DisplayDiskMenu(tag) { }
function IsPlayFileOpen() { return false; }
function PlayFile_Close() { }
function IsRecordFileRecording() { return false; }
function RecordFile_Close() { }
function Cleanup(param) { }
function UI_BeginRecordOK(ok) { }
function RecordFile_Open() { }
function RecordFile_Record(x, y, z) { }
function TAG021028(tag) { }
function UI_PushMessage(msg) { }
function UI_CONSTAT() { return 0; }
function DetermineMastery(chIdx, skill) { return 0; }
function Smaller(a, b) { return a < b ? a : b; }
function memcopy(src, dst, size) { dst.set(src.subarray(0, size)); }
function ExpandGraphic(src, dst, x, y) { }
function TAG00a4a2(rslt, right, rear, left, facing, x, y, param) { }

// Export to CSB namespace
CSB.Darken = Darken;
CSB.DisplayHeroName = DisplayHeroName;
CSB.ShowCredits = ShowCredits;
