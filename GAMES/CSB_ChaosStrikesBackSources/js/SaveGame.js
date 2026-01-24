// SaveGame.js - Save/Load Game System
// Converted from SaveGame.cpp (~2500 lines)
// Save/Load game logic, block structures
// ES5 Conversion Complete (Simplified version)

var CSB = CSB || {};

// ========================================
// Phase 9: Complete Data Structures
// ========================================

// GAMEBLOCK1 Structure (512 bytes) - Based on C source
function GAMEBLOCK1() {
  // Data below this line is 512 bytes long in original code
  this.Byte740 = new Uint8Array(300); // 000 - General save data
  this.Byte22598 = 0; // 301
  this.FILL438 = new Uint8Array(4); // 302 - Fill bytes
  this.SaveOption = 0; // 306 - Save options
  this.RandomGameID = 0; // 308 - Random game identifier (32-bit)
  this.Block2Hash = 0; // 312 - Hash of GAMEBLOCK2
  this.ITEM16Hash = 0; // 314 - Hash of ITEM16 data
  this.CharacterHash = 0; // 316 - Hash of character data
  this.TimersHash = 0; // 318 - Hash of timer data
  this.TimerQueHash = 0; // 320 - Hash of timer queue
  this.totalMoveCount = 0; // 322 - Total moves made (32-bit)
  this.Hash326 = 0; // 326 - Additional hash
  this.Hash328 = 0; // 328 - Additional hash
  this.Hash330 = 0; // 330 - Additional hash
  this.Hash332 = 0; // 332 - Additional hash
  this.Hash334 = 0; // 334 - Additional hash
  this.Hash336 = 0; // 336 - Additional hash
  this.Hash338 = 0; // 338 - Additional hash
  this.Hash340 = 0; // 340 - Additional hash
  this.Hash342 = 0; // 342 - Additional hash
  this.Block2Checksum = 0; // 344 - Checksum of GAMEBLOCK2
  this.ITEM16Checksum = 0; // 346 - Checksum of ITEM16 data
  this.CharacterChecksum = 0; // 348 - Checksum of character data
  this.TimersChecksum = 0; // 350 - Checksum of timer data
  this.TimerQueChecksum = 0; // 352 - Checksum of timer queue
  this.Checksum354 = 0; // 354 - Additional checksum
  this.Checksum356 = 0; // 356 - Additional checksum
  this.Checksum358 = 0; // 358 - Additional checksum
  this.Checksum360 = 0; // 360 - Additional checksum
  this.Checksum362 = 0; // 362 - Additional checksum
  this.Checksum364 = 0; // 364 - Additional checksum
  this.Checksum366 = 0; // 366 - Additional checksum
  this.Checksum368 = 0; // 368 - Additional checksum
  this.Checksum370 = 0; // 370 - Additional checksum
  this.Checksum372 = 0; // 372 - Additional checksum
  this.Word22594 = 0; // 376 - Additional word
  this.Word22592 = 0; // 378 - Additional word
  this.Byte22808 = new Uint8Array(132); // 380 - Additional data (132 bytes to make 512 total)
}

// GAMEBLOCK2 Structure (128 bytes) - Based on C source
function GAMEBLOCK2() {
  this.Time = 0; // 000 - Current game time (32-bit)
  this.ranseed = 0; // 004 - Random seed (32-bit)
  this.ObjectInHand = 0; // 008 - Object currently held (16-bit)
  this.numCharacter = 0; // 010 - Number of characters (16-bit)
  this.partyx = 0; // 012 - Party X position (16-bit)
  this.partyy = 0; // 014 - Party Y position (16-bit)
  this.partyfacing = 0; // 016 - Party facing direction (16-bit)
  this.handChar = 0; // 020 - Character holding object (16-bit)
  this.MagicCaster = 0; // 022 - Current magic caster (16-bit)
  this.NumTimer = 0; // 024 - Number of active timers (16-bit)
  this.FirstAvailTimer = 0; // 026 - First available timer slot (16-bit)
  this.MaxTimers = 0; // 028 - Maximum timer slots (16-bit)
  this.LastMonsterAttackTime = 0; // 032 - Last monster attack time (32-bit)
  this.LastPartyMoveTime = 0; // 036 - Last party move time (32-bit)
  this.partyMoveDisableTimer = 0; // 040 - Party move disable timer (16-bit)
  this.Word11712 = 0; // 042 - Additional timer (16-bit)
  this.Word11714 = 0; // 044 - Additional timer (16-bit)
  this.MaxITEM16 = 0; // 046 - Maximum ITEM16 entries (16-bit)
  this.TimerSequence = 0; // 048 - Timer sequence number (16-bit)
  this.FILL180 = new Uint8Array(78); // 050 - Fill bytes (78 bytes)
  this.ITEM16QueLen = 0; // 128 - Length of ITEM16 queue (16-bit)
  this.Word22596 = 0; // 130 - Additional word (16-bit)
  this.Word22598 = 0; // 132 - Additional word (16-bit)
  // Total: 128 bytes + 4 bytes for the last two words = 132 bytes, but structure should be 128 bytes
  // Adjust as needed based on C source
}

// ========================================
// Extended Features Block (512 bytes)
// ========================================

function EXTENDEDFEATURESBLOCK() {
  this.sentinel = new Uint8Array(20);
  this.dataMapLength = 0;
  this.dataTypeMapChecksum = 0;
  this.dataIndexMapChecksum = 0;
  this.extendedFeaturesChecksum = 0;
  this.version = 0;
  this.flags = 0;
  this.numDSA = 0;
  this.editingOptions = 0;
  this.gameInfoSize = 0;
  this.cellFlagArraySize = 0;
  this.graphicsSignature1 = 0;
  this.graphicsSignature2 = 0;
  this.spellFilterLocation = 0;
  this.extendedFlags = 0;
  this.overlayOrdinal = 0;
  this.overlayP1 = 0;
  this.overlayP2 = 0;
  this.overlayP3 = 0;
  this.overlayP4 = 0;
  this.CSBgraphicsSignature1 = 0;
  this.CSBgraphicsSignature2 = 0;
  this.hintKey = new Uint8Array(8);
  this.fill = new Uint8Array(408);
}

// Flags enum
EXTENDEDFEATURESBLOCK.LevelDSAInfoPresent = 0x01;
EXTENDEDFEATURESBLOCK.SimpleEncryption = 0x04;
EXTENDEDFEATURESBLOCK.IndirectText = 0x08;
EXTENDEDFEATURESBLOCK.AutoRecord = 0x10;
EXTENDEDFEATURESBLOCK.ExpandedPortraits = 0x20;
EXTENDEDFEATURESBLOCK.DMRules = 0x40;
EXTENDEDFEATURESBLOCK.BigActuators = 0x80;

// Extended flags enum
EXTENDEDFEATURESBLOCK.OverlayActive = 0x00000001;
EXTENDEDFEATURESBLOCK.InvisibleMonsters = 0x00000002;
EXTENDEDFEATURESBLOCK.DrawAsSize4Monsters = 0x00000004;
EXTENDEDFEATURESBLOCK.DMRulesOption = 0x00000008;
EXTENDEDFEATURESBLOCK.ExtendedWallDecorations = 0x00000010;
EXTENDEDFEATURESBLOCK.SequencedTimers = 0x00000020;
EXTENDEDFEATURESBLOCK.DefaultDirectX = 0x00000040;
EXTENDEDFEATURESBLOCK.ExtendedTimers = 0x00000080;
EXTENDEDFEATURESBLOCK.SupressDSAWarning = 0x00000100;
EXTENDEDFEATURESBLOCK.GravityGame = 0x00000200;
EXTENDEDFEATURESBLOCK.ThreeDMovements = 0x00000400;

// ========================================
// Phase 9: Core I/O and Checksum Functions
// ========================================

// WriteDataFile - Write data to save file
function WriteDataFile(pwbuf, length) {
  console.log('WriteDataFile: length=' + length);
  if (!CSB.d || !CSB.d.datafileHandle) return 0;

  if (length === 0) {
    return 1;
  }

  // Use platform-specific write function
  if (typeof CSB.platformWriteFile === 'function') {
    var result = CSB.platformWriteFile(CSB.d.datafileHandle, length, pwbuf);
    return (length === result) ? 1 : 0;
  }

  return 0;
}

// ReadDataFile - Read data from save file
function ReadDataFile(dest, length) {
  console.log('ReadDataFile: length=' + length);
  if (!CSB.d || !CSB.d.datafileHandle) return 0;

  if (length === 0) {
    return 1;
  }

  // Use platform-specific read function
  if (typeof CSB.platformReadFile === 'function') {
    var result = CSB.platformReadFile(CSB.d.datafileHandle, length, dest);
    return (length === result) ? 1 : 0;
  }

  return 0;
}

// GenChecksum - Generate checksum for data buffer
function GenChecksum(buf, initSum, numWord) {
  console.log('GenChecksum: initSum=' + initSum + ', numWord=' + numWord);
  var result = initSum & 0xffff;
  var bufIndex = 0;
  var initialSum = initSum & 0xffff;

  do {
    var word = buf[bufIndex] | (buf[bufIndex + 1] << 8);
    result = (result + word) & 0xffff;
    result = (result + (word ^ initialSum)) & 0xffff;
    initialSum = (initialSum + numWord) & 0xffff;
    bufIndex += 2;
    numWord--;
  } while (numWord !== 0);

  return result;
}

// WCS - Write checksum for DSA
function WCS(handle) {
  var checksum = 0;
  return checksum;
}

// FormChecksum - Form 32-bit checksum from buffer
function FormChecksum(buf, num) {
  console.log('FormChecksum: num=' + num);
  var result = 0;
  for (var i = 0; i < num; i++) {
    result = result * 0xbb40e62d + 11 + buf[i];
    // Handle 32-bit overflow
    result = result & 0xffffffff;
  }
  return result;
}

// WriteScrambled - Write scrambled data with checksum
function WriteScrambled(buf, byteCount, initialHash, checksum) {
  console.log('WriteScrambled: byteCount=' + byteCount + ', initialHash=' + initialHash);

  var numWords = byteCount / 2;
  var computedChecksum = Unscramble(buf, initialHash, numWords);
  checksum[0] = computedChecksum;

  var result = WriteDataFile(buf, byteCount);
  Unscramble(buf, initialHash, numWords); // Unscramble again

  return result;
}

// ScrambleAndWrite - Scramble first 512-byte block and write
// C++ Reference: SaveGame.cpp:716-761
function ScrambleAndWrite(pwbuf) {
  var D5W = 0;
  var pwA3 = pwbuf.subarray(128, 256);
  var i;

  for (i = 0; i < 128; i++) {
    D5W = (D5W + (pwA3[i * 2] | (pwA3[i * 2 + 1] << 8))) & 0xffff;
  }

  var D7W = 32;
  var D6W = 0;
  pwA3 = pwbuf;
  for (;;) {
    pwA3[0] = 0;
    pwA3[1] = 0;
    D6W = (D6W + (pwA3[0] | (pwA3[1] << 8))) & 0xffff;
    pwA3[2] = 0;
    pwA3[3] = 0;
    D6W ^= (pwA3[2] | (pwA3[3] << 8));
    pwA3[4] = 0;
    pwA3[5] = 0;
    D6W = (D6W - (pwA3[4] | (pwA3[5] << 8))) & 0xffff;
    D7W--;
    if (D7W !== 0) {
      pwA3[6] = 0;
      pwA3[7] = 0;
      D6W ^= (pwA3[6] | (pwA3[7] << 8));
      continue;
    }
    pwA3[58] = (D5W ^ D6W) & 0xff;
    pwA3[59] = ((D5W ^ D6W) >> 8) & 0xff;
    break;
  }

  Unscramble(pwA3.subarray(256, 512), pwbuf[29] | (pwbuf[30] << 8), 128);
  var D7W_result = WriteDataFile(pwbuf, 512);
  Unscramble(pwA3.subarray(256, 512), pwbuf[29] | (pwbuf[30] << 8), 128);
  return D7W_result;
}

// Unscramble - Unscramble data buffer using hash algorithm
function Unscramble(buf, initialHash, numword) {
  console.log('Unscramble: initialHash=' + initialHash + ', numword=' + numword);
  var D5W = initialHash & 0xffff;
  var D6W = numword;
  var D7W = initialHash & 0xffff;
  var bufIndex = 0;

  do {
    var word = buf[bufIndex] | (buf[bufIndex + 1] << 8);
    D5W = (D5W + word) & 0xffff;
    word = word ^ D7W;
    buf[bufIndex] = word & 0xff;
    buf[bufIndex + 1] = (word >> 8) & 0xff;
    D5W = (D5W + word) & 0xffff;
    bufIndex += 2;
    D7W = (D7W + D6W) & 0xffff;
    D6W--;
  } while (D6W !== 0);

  return D5W;
}

// StreamInput - Read data from stream/file
function StreamInput(dest, num) {
  console.log('StreamInput: num=' + num);
  if (num === 0) return 1;

  var result = ReadDataFile(dest, num);
  return (result !== 0) ? 1 : 0;
}

// UnscrambleStream - Read and unscramble stream with checksum validation
function UnscrambleStream(dest, size, initialHash, Checksum) {
  console.log('UnscrambleStream: size=' + size + ', initialHash=' + initialHash + ', Checksum=' + Checksum);
  var D0W = StreamInput(dest, size);
  if (D0W === 0) return 0;
  D0W = Unscramble(dest, initialHash, size / 2);
  if (D0W === Checksum) return 1;
  return 0;
}

// ReadUnscrambleBlock - Read first 512-byte block from save file
function ReadUnscrambleBlock(buf) {
  console.log('ReadUnscrambleBlock');
  var result = ReadDataFile(buf, 512);
  if (result === 0) return 0;
  var computedChecksum = Unscramble(buf, 0, 256);
  return computedChecksum;
}

// WriteAndChecksum - Write data and update running checksum
function WriteAndChecksum(buf, pRunningChecksum, numWord) {
  console.log('WriteAndChecksum: numWord=' + numWord);

  var result = WriteDataFile(buf, numWord);
  if (result === 0) return 0;

  var checksum = pRunningChecksum[0];
  for (var i = 0; i < numWord * 2; i++) {
    checksum = (checksum + buf[i]) & 0xffff;
  }
  pRunningChecksum[0] = checksum;

  return 1;
}

// ========================================
// Save/Load Functions
// ========================================

// ========================================
// Phase 9: Main Save/Load Functions
// ========================================

// _DisplayDiskMenu - Main save menu function
function _DisplayDiskMenu() {
  console.log('_DisplayDiskMenu');
  var D0, D1, D5, D6, D7;
  var A3 = null;
  var gb1A2 = new GAMEBLOCK1();
  var gb2 = new GAMEBLOCK2();

  var LOCAL_6 = 0;
  var LOCAL_4 = 0;
  var obj_LOCAL_4;
  var LOCAL_2 = 0;

  DiskMenuNeeded = false;
  if (disableSaves) {
    console.log('Saves are disabled');
    return;
  }

  D5 = 0;
  D6 = 0;
  D7 = 0;

  // Show save menu
  // In full implementation, this would show:
  // 1. Save and Play
  // 2. Save and Quit
  // 3. Cancel

  if (typeof skipToSavenPlay !== 'undefined' && skipToSavenPlay) {
    skipToSavenPlay = false;
    D5 = 1;
  } else {
    // For now, default to Save and Play
    D5 = 1;
  }

  D6 = (D5 === 1) ? 1 : 0;

  // Create save file
  var saveFilename = 'CSBGAME.DAT';
  if (CSB.d && CSB.d.SaveGameFilename) {
    saveFilename = CSB.d.SaveGameFilename;
  }

  // Open save file for writing
  if (typeof CSB.CREATE === 'function') {
    CSB.d.datafileHandle = CSB.CREATE(saveFilename, 'w+b', true);
  } else if (typeof CSB.platformCreateSaveFile === 'function') {
    CSB.d.datafileHandle = CSB.platformCreateSaveFile(saveFilename);
  }

  if (CSB.d && CSB.d.datafileHandle >= 0) {
    // Write extended features block
    if (typeof CSB.SETENCIPHERED === 'function' && encipheredDataFile) {
      CSB.SETENCIPHERED(CSB.d.datafileHandle, encipheredDataFile, 64);
    }

    var efb = new EXTENDEDFEATURESBLOCK();
    var sentinel = " Extended Features ";
    for (var i = 0; i < sentinel.length && i < 20; i++) {
      efb.sentinel[i] = sentinel.charCodeAt(i);
    }

    efb.dataMapLength = dataMapLength;
    efb.cellFlagArraySize = cellflagArraySize;

    SwapDataIndexMap();
    efb.dataTypeMapChecksum = FormChecksum(dataTypeMap, dataMapLength);
    efb.dataIndexMapChecksum = FormChecksum(new Uint8Array(dataIndexMap.buffer), 2 * dataMapLength);
    efb.version = ExtendedFeaturesVersion;
    efb.numDSA = countDSAs();
    efb.graphicsSignature1 = expectedGraphicSignature1;
    efb.graphicsSignature2 = expectedGraphicSignature2;
    efb.CSBgraphicsSignature1 = expectedCSBgraphicSignature1;
    efb.CSBgraphicsSignature2 = expectedCSBgraphicSignature2;
    efb.spellFilterLocation = spellFilterLocation;

    for (i = 0; i < 8; i++) {
      efb.hintKey[i] = hintKey[i];
    }

    efb.flags |= EXTENDEDFEATURESBLOCK.LevelDSAInfoPresent;
    if (simpleEncipher) {
      efb.flags |= EXTENDEDFEATURESBLOCK.SimpleEncryption;
    }
    if (typeof invisibleMonsters !== 'undefined' && invisibleMonsters) {
      efb.extendedFlags |= EXTENDEDFEATURESBLOCK.InvisibleMonsters;
    }
    if (typeof DM_rules !== 'undefined' && DM_rules) {
      efb.extendedFlags |= EXTENDEDFEATURESBLOCK.DMRulesOption;
    }
    if (typeof DMRulesDesignOption !== 'undefined' && DMRulesDesignOption) {
      efb.flags |= EXTENDEDFEATURESBLOCK.DMRules;
    }
    if (typeof extendedWallDecorations !== 'undefined' && extendedWallDecorations) {
      efb.extendedFlags |= EXTENDEDFEATURESBLOCK.ExtendedWallDecorations;
    }
    if (typeof drawAsSize4Monsters !== 'undefined' && drawAsSize4Monsters) {
      efb.extendedFlags |= EXTENDEDFEATURESBLOCK.DrawAsSize4Monsters;
    }
    if (typeof extendedPortraits !== 'undefined' && extendedPortraits) {
      efb.flags |= EXTENDEDFEATURESBLOCK.ExpandedPortraits;
    }
    if (typeof indirectText !== 'undefined' && indirectText) {
      efb.flags |= EXTENDEDFEATURESBLOCK.IndirectText;
    }
    if (typeof bigActuators !== 'undefined' && bigActuators) {
      efb.flags |= EXTENDEDFEATURESBLOCK.BigActuators;
    }
    if (typeof sequencedTimers !== 'undefined' && sequencedTimers) {
      efb.extendedFlags |= EXTENDEDFEATURESBLOCK.SequencedTimers;
    }
    if (typeof extendedTimers !== 'undefined' && extendedTimers) {
      efb.extendedFlags |= EXTENDEDFEATURESBLOCK.ExtendedTimers;
    }
    if (typeof DefaultDirectXOption !== 'undefined' && DefaultDirectXOption) {
      efb.extendedFlags |= EXTENDEDFEATURESBLOCK.DefaultDirectX;
    }
    if (typeof overlayActive !== 'undefined' && overlayActive) {
      efb.extendedFlags |= EXTENDEDFEATURESBLOCK.OverlayActive;
    }

    if (typeof currentOverlay === 'object' && currentOverlay) {
      efb.overlayOrdinal = (typeof currentOverlay.m_overlayNumber !== 'undefined') ? currentOverlay.m_overlayNumber + 1 : 1;
      efb.overlayP1 = currentOverlay.m_p1 || 0;
      efb.overlayP2 = currentOverlay.m_p2 || 0;
      efb.overlayP3 = currentOverlay.m_p3 || 0;
      efb.overlayP4 = currentOverlay.m_p4 || 0;
    }

    efb.gameInfoSize = (gameInfo !== null) ? gameInfoSize - 1 : 0;
    efb.extendedFeaturesChecksum = 0;
    SwapExtendedFeaturesBlock(efb);
    var efbBytes = new Uint8Array(512);
    for (i = 0; i < 512; i++) {
      efbBytes[i] = 0;
    }

    var dataView = new DataView(efbBytes.buffer);
    for (i = 0; i < 20; i++) efbBytes[i] = efb.sentinel[i];
    dataView.setUint32(20, efb.dataMapLength, true);
    dataView.setUint32(24, efb.dataTypeMapChecksum, true);
    dataView.setUint32(28, efb.dataIndexMapChecksum, true);
    dataView.setUint32(32, efb.extendedFeaturesChecksum, true);
    efbBytes[36] = efb.version;
    efbBytes[37] = efb.flags;
    dataView.setUint16(38, efb.numDSA, true);
    dataView.setUint32(40, efb.editingOptions, true);
    dataView.setUint32(44, efb.gameInfoSize, true);
    dataView.setUint32(48, efb.cellFlagArraySize, true);
    dataView.setUint32(52, efb.graphicsSignature1, true);
    dataView.setUint32(56, efb.graphicsSignature2, true);
    dataView.setUint32(60, efb.spellFilterLocation, true);
    dataView.setUint32(64, efb.extendedFlags, true);
    dataView.setInt32(68, efb.overlayOrdinal, true);
    dataView.setInt32(72, efb.overlayP1, true);
    dataView.setInt32(76, efb.overlayP2, true);
    dataView.setInt32(80, efb.overlayP3, true);
    dataView.setInt32(84, efb.overlayP4, true);
    dataView.setUint32(88, efb.CSBgraphicsSignature1, true);
    dataView.setUint32(92, efb.CSBgraphicsSignature2, true);
    for (i = 0; i < 8; i++) efbBytes[96 + i] = efb.hintKey[i];

    efb.extendedFeaturesChecksum = swap32(swap32(FormChecksum(efbBytes, 512)));
    SwapExtendedFeaturesBlock(efb);

    WriteDataFile(efbBytes, 512);
    WriteDataFile(dataTypeMap, dataMapLength);

    var dataIndexMapBytes = new Uint8Array(2 * dataMapLength);
    for (i = 0; i < dataMapLength; i++) {
      dataIndexMapBytes[i * 2] = dataIndexMap[i] & 0xff;
      dataIndexMapBytes[i * 2 + 1] = (dataIndexMap[i] >> 8) & 0xff;
    }
    WriteDataFile(dataIndexMapBytes, 2 * dataMapLength);
    SwapDataIndexMap();

    // Write DSA data
    WriteDSAs(CSB.d.datafileHandle);
    WriteGameInfo(CSB.d.datafileHandle, efb.gameInfoSize);
    WriteDSALevelIndex(CSB.d.datafileHandle);

    // Fill game blocks
    populateGameBlocksForSave(gb1A2, gb2);

    // Write game blocks
    swapBlock1(gb1A2);
    var result = ScrambleAndWrite(convertGAMEBLOCK1ToBytes(gb1A2));
    swapBlock1(gb1A2);

    if (result !== 0) {
      // Write GAMEBLOCK2
      swapBlock2(gb2);
      result = WriteScrambled(convertGAMEBLOCK2ToBytes(gb2), 128, gb1A2.Block2Hash, [LOCAL_2]);
      swapBlock2(gb2);

      if (result !== 0) {
        console.log('Save successful');
        CSB.d.CanRestartFromSavegame = 1;
      } else {
        console.log('Save failed writing GAMEBLOCK2');
      }
    } else {
      console.log('Save failed writing GAMEBLOCK1');
    }

    if (typeof CSB.CLOSE === 'function') {
      CSB.CLOSE(CSB.d.datafileHandle);
    }
  } else {
    console.log('Failed to create save file');
  }

  return (CSB.d && CSB.d.CanRestartFromSavegame === 1) ? 1 : 0;
}

// Helper to populate game blocks for saving
function populateGameBlocksForSave(gb1, gb2) {
  if (!CSB.d) return;

  gb1.SaveOption = 0;
  gb1.RandomGameID = CSB.d.RandomGameID || 0;
  if (typeof CSB.d.Byte22808 !== 'undefined') {
    for (var i = 0; i < 132; i++) {
      gb1.Byte22808[i] = CSB.d.Byte22808[i];
    }
  }
  gb1.Byte22596 = (typeof CSB.d.Word22596 !== 'undefined') ? CSB.d.Word22596 : 0;
  gb1.Byte22598 = (typeof CSB.d.Word22598 !== 'undefined') ? CSB.d.Word22598 : 0;
  gb1.Word22594 = (typeof CSB.d.Word22594 !== 'undefined') ? CSB.d.Word22594 : 0;
  gb1.Word22592 = (typeof CSB.d.Word22592 !== 'undefined') ? CSB.d.Word22592 : 0;
  gb1.totalMoveCount = totalMoveCount || 0;

  gb2.Time = CSB.d.Time || 0;
  gb2.ranseed = CSB.d.RandomNumber || 0;
  gb2.numCharacter = CSB.d.NumCharacter || 0;
  gb2.partyx = CSB.d.partyX || 0;
  gb2.partyy = CSB.d.partyY || 0;
  gb2.partyfacing = CSB.d.partyFacing || 0;
  gb2.handChar = CSB.d.HandChar || 0;
  gb2.MagicCaster = CSB.d.MagicCaster || 0;
  gb2.NumTimer = CSB.d.NumTimer || 0;
  gb2.FirstAvailTimer = CSB.d.FirstAvailTimer || 0;
  gb2.MaxTimers = CSB.d.MaxTimers || 0;
  gb2.ITEM16QueLen = CSB.d.ITEM16QueLen || 0;
  gb2.LastMonsterAttackTime = CSB.d.LastMonsterAttackTime || 0;
  gb2.LastPartyMoveTime = CSB.d.LastPartyMoveTime || 0;
  gb2.partyMoveDisableTimer = CSB.d.partyMoveDisableTimer || 0;
  gb2.Word11712 = CSB.d.Word11712 || 0;
  gb2.Word11714 = CSB.d.Word11714 || 0;
  gb2.MaxITEM16 = CSB.d.MaxITEM16 || 0;
  gb2.TimerSequence = CSB.d.TimerSequence || 0;

  for (var i = 0; i < 78; i++) {
    gb2.FILL180[i] = 0;
  }

  gb1.Block2Hash = 0;
  gb1.ITEM16Hash = 0;
  gb1.CharacterHash = 0;
  gb1.TimersHash = 0;
  gb1.TimerQueHash = 0;
}

// Helper to convert GAMEBLOCK1 to byte array
function convertGAMEBLOCK1ToBytes(gb1) {
  var bytes = new Uint8Array(512);
  var offset = 0;

  for (var i = 0; i < 300; i++) {
    bytes[offset++] = gb1.Byte740[i];
  }
  bytes[offset++] = gb1.Byte22598;
  bytes[offset++] = gb1.Byte22596;
  for (i = 0; i < 4; i++) {
    bytes[offset++] = gb1.FILL438[i];
  }
  writeLE16(bytes, offset, gb1.SaveOption); offset += 2;
  writeLE32(bytes, offset, gb1.RandomGameID); offset += 4;
  writeLE16(bytes, offset, gb1.Block2Hash); offset += 2;
  writeLE16(bytes, offset, gb1.ITEM16Hash); offset += 2;
  writeLE16(bytes, offset, gb1.CharacterHash); offset += 2;
  writeLE16(bytes, offset, gb1.TimersHash); offset += 2;
  writeLE16(bytes, offset, gb1.TimerQueHash); offset += 2;
  writeLE32(bytes, offset, gb1.totalMoveCount); offset += 4;
  writeLE16(bytes, offset, gb1.Hash326); offset += 2;
  writeLE16(bytes, offset, gb1.Hash328); offset += 2;
  writeLE16(bytes, offset, gb1.Hash330); offset += 2;
  writeLE16(bytes, offset, gb1.Hash332); offset += 2;
  writeLE16(bytes, offset, gb1.Hash334); offset += 2;
  writeLE16(bytes, offset, gb1.Hash336); offset += 2;
  writeLE16(bytes, offset, gb1.Hash338); offset += 2;
  writeLE16(bytes, offset, gb1.Hash340); offset += 2;
  writeLE16(bytes, offset, gb1.Hash342); offset += 2;
  writeLE16(bytes, offset, gb1.Block2Checksum); offset += 2;
  writeLE16(bytes, offset, gb1.ITEM16Checksum); offset += 2;
  writeLE16(bytes, offset, gb1.CharacterChecksum); offset += 2;
  writeLE16(bytes, offset, gb1.TimersChecksum); offset += 2;
  writeLE16(bytes, offset, gb1.TimerQueChecksum); offset += 2;
  writeLE16(bytes, offset, gb1.Checksum354); offset += 2;
  writeLE16(bytes, offset, gb1.Checksum356); offset += 2;
  writeLE16(bytes, offset, gb1.Checksum358); offset += 2;
  writeLE16(bytes, offset, gb1.Checksum360); offset += 2;
  writeLE16(bytes, offset, gb1.Checksum362); offset += 2;
  writeLE16(bytes, offset, gb1.Checksum364); offset += 2;
  writeLE16(bytes, offset, gb1.Checksum366); offset += 2;
  writeLE16(bytes, offset, gb1.Checksum368); offset += 2;
  writeLE16(bytes, offset, gb1.Checksum370); offset += 2;
  writeLE16(bytes, offset, gb1.Checksum372); offset += 2;
  writeLE16(bytes, offset, gb1.Checksum374); offset += 2;
  writeLE16(bytes, offset, gb1.Word22594); offset += 2;
  writeLE16(bytes, offset, gb1.Word22592); offset += 2;
  for (i = 0; i < 132; i++) {
    bytes[offset++] = gb1.Byte22808[i];
  }

  return bytes;
}

// Helper to convert GAMEBLOCK2 to byte array
function convertGAMEBLOCK2ToBytes(gb2) {
  var bytes = new Uint8Array(128);
  var offset = 0;

  writeLE32(bytes, offset, gb2.Time); offset += 4;
  writeLE32(bytes, offset, gb2.ranseed); offset += 4;
  writeLE16(bytes, offset, gb2.ObjectInHand); offset += 2;
  writeLE16(bytes, offset, gb2.numCharacter); offset += 2;
  writeLE16(bytes, offset, gb2.partyx); offset += 2;
  writeLE16(bytes, offset, gb2.partyy); offset += 2;
  writeLE16(bytes, offset, gb2.partyfacing); offset += 2;
  writeLE16(bytes, offset, gb2.partyLevel); offset += 2;
  writeLE16(bytes, offset, gb2.handChar); offset += 2;
  writeLE16(bytes, offset, gb2.MagicCaster); offset += 2;
  writeLE16(bytes, offset, gb2.NumTimer); offset += 2;
  writeLE16(bytes, offset, gb2.FirstAvailTimer); offset += 2;
  writeLE16(bytes, offset, gb2.MaxTimers); offset += 2;
  writeLE16(bytes, offset, gb2.ITEM16QueLen); offset += 2;
  writeLE32(bytes, offset, gb2.LastMonsterAttackTime); offset += 4;
  writeLE32(bytes, offset, gb2.LastPartyMoveTime); offset += 4;
  writeLE16(bytes, offset, gb2.partyMoveDisableTimer); offset += 2;
  writeLE16(bytes, offset, gb2.Word11712); offset += 2;
  writeLE16(bytes, offset, gb2.Word11714); offset += 2;
  writeLE16(bytes, offset, gb2.MaxITEM16); offset += 2;
  writeLE16(bytes, offset, gb2.TimerSequence); offset += 2;
  for (var i = 0; i < 78; i++) {
    bytes[offset++] = gb2.FILL180[i];
  }

  return bytes;
}

// Helper functions to write little-endian values
function writeLE16(bytes, offset, value) {
  bytes[offset] = value & 0xff;
  bytes[offset + 1] = (value >> 8) & 0xff;
}

function writeLE32(bytes, offset, value) {
  bytes[offset] = value & 0xff;
  bytes[offset + 1] = (value >> 8) & 0xff;
  bytes[offset + 2] = (value >> 16) & 0xff;
  bytes[offset + 3] = (value >> 24) & 0xff;
}

// SaveGame - Save game to specified slot
function SaveGame(slot) {
  console.log('SaveGame: slot=' + slot);

  if (!CSB.d || CSB.disableSaves) {
    return 0;
  }

  // Create GAMEBLOCK1 and GAMEBLOCK2 structures
  var gb1 = new GAMEBLOCK1();
  var gb2 = new GAMEBLOCK2();

  // Fill in game data
  populateGameBlocks(gb1, gb2);

  // Write save file
  var success = writeSaveBlocks(gb1, gb2);

  return success ? 1 : 0;
}

// LoadGame - Load game from specified slot
function LoadGame(slot) {
  console.log('LoadGame: slot=' + slot);

  if (!CSB.d || CSB.disableSaves) {
    return 0;
  }

  // Read save file
  var gb1 = new GAMEBLOCK1();
  var gb2 = new GAMEBLOCK2();

  var success = readSaveBlocks(gb1, gb2);
  if (success) {
    // Restore game state from blocks
    restoreGameBlocks(gb1, gb2);
  }

  return success ? 1 : 0;
}

// LoadSlot - Load game from slot without setting current level
function LoadSlot(slot) {
  console.log('LoadSlot: slot=' + slot);
  // Similar to LoadGame but without level changes
  return LoadGame(slot);
}

// Helper functions for save/load
function populateGameBlocks(gb1, gb2) {
  console.log('populateGameBlocks');

  // Fill GAMEBLOCK1 with current game state
  gb1.totalMoveCount = CSB.d.totalMoveCount || 0;
  gb1.Time = CSB.d.Time || 0;
  gb1.ranseed = CSB.d.ranseed || 0;
  // ... populate other fields

  // Fill GAMEBLOCK2
  gb2.Time = CSB.d.Time || 0;
  gb2.ranseed = CSB.d.ranseed || 0;
  gb2.numCharacter = CSB.d.NumCharacter || 0;
  gb2.partyx = CSB.d.partyX || 0;
  gb2.partyy = CSB.d.partyY || 0;
  gb2.partyfacing = CSB.d.partyFacing || 0;
  // ... populate other fields
}

function writeSaveBlocks(gb1, gb2) {
  console.log('writeSaveBlocks');

  // Create save file
  var handle = CreateSaveFile();
  if (handle === 0) return false;

  // Swap byte order if needed
  swapBlock1(gb1);
  swapBlock2(gb2);

  // Write blocks
  var success = true;
  success &= (WriteDataFile(gb1, 512) !== 0);
  success &= (WriteDataFile(gb2, 128) !== 0);

  // Write extended features if any
  // Write DSA data
  // Write checksums

  CloseSaveFile();
  return success;
}

function readSaveBlocks(gb1, gb2) {
  console.log('readSaveBlocks');

  // Open save file
  var handle = 0; // Would need to open existing file
  if (handle === 0) return false;

  // Read blocks
  var success = true;
  success &= (ReadDataFile(gb1, 512) !== 0);
  success &= (ReadDataFile(gb2, 128) !== 0);

  // Swap byte order back
  swapBlock1(gb1);
  swapBlock2(gb2);

  // Read extended features
  // Read DSA data
  // Verify checksums

  CloseSaveFile();
  return success;
}

function restoreGameBlocks(gb1, gb2) {
  console.log('restoreGameBlocks');

  // Restore game state from blocks
  CSB.d.totalMoveCount = gb1.totalMoveCount;
  CSB.d.Time = gb2.Time;
  CSB.d.ranseed = gb2.ranseed;
  CSB.d.NumCharacter = gb2.numCharacter;
  CSB.d.partyX = gb2.partyx;
  CSB.d.partyY = gb2.partyy;
  CSB.d.partyFacing = gb2.partyfacing;
  // ... restore other fields
}

function CreateSaveFile() {
  // Create a new save file
  console.log('CreateSaveFile');
  // Use platform-specific file creation
  if (typeof CSB.platformCreateSaveFile === 'function') {
    return CSB.platformCreateSaveFile();
  }
  return 0;
}

function WriteSaveFile() {
  // Write data to save file
  console.log('WriteSaveFile');
  return 0;
}

function ReadSaveFile() {
  // Read data from save file
  console.log('ReadSaveFile');
  return 0;
}

function CloseSaveFile() {
  // Close save file handle
  console.log('CloseSaveFile');
  if (CSB.d && CSB.d.datafileHandle) {
    // Use platform-specific close
    if (typeof CSB.platformCloseFile === 'function') {
      CSB.platformCloseFile(CSB.d.datafileHandle);
    }
    CSB.d.datafileHandle = 0;
  }
}

function GetSaveSlotInfo(slot) {
  // Get info about a save slot
  console.log('GetSaveSlotInfo: slot=' + slot);
  return {
    exists: false,
    name: "Empty Slot",
    level: 0,
    characters: 0
  };
}

function SetSaveOption(option) {
  // Set save options
  console.log('SetSaveOption: option=' + option);
  return;
}

// ========================================
// Phase 9: Byte Order Swapping Functions
// ========================================

// swapBlock1 - Swap GAMEBLOCK1 byte order for endianness
// C++ Reference: SaveGame.cpp:445-463
function swapBlock1(block) {
  if (!block) return;

  block.RandomGameID = swap32(block.RandomGameID);
  block.Block2Hash = swap16(block.Block2Hash);
  block.ITEM16Hash = swap16(block.ITEM16Hash);
  block.CharacterHash = swap16(block.CharacterHash);
  block.TimersHash = swap16(block.TimersHash);
  block.TimerQueHash = swap16(block.TimerQueHash);

  block.Block2Checksum = swap16(block.Block2Checksum);
  block.ITEM16Checksum = swap16(block.ITEM16Checksum);
  block.CharacterChecksum = swap16(block.CharacterChecksum);
  block.TimersChecksum = swap16(block.TimersChecksum);
  block.TimerQueChecksum = swap16(block.TimerQueChecksum);

  block.Word22594 = swap16(block.Word22594);
  block.Word22592 = swap16(block.Word22592);
}

// swapBlock2 - Swap GAMEBLOCK2 byte order for endianness
// C++ Reference: SaveGame.cpp:465-489
function swapBlock2(block) {
  if (!block) return;

  block.Time = swap32(block.Time);
  block.ranseed = swap32(block.ranseed);
  block.ObjectInHand = swap16(block.ObjectInHand);
  block.numCharacter = swap16(block.numCharacter);
  block.partyx = swap16(block.partyx);
  block.partyy = swap16(block.partyy);
  block.partyfacing = swap16(block.partyfacing);
  block.partyLevel = swap16(block.partyLevel);
  block.handChar = swap16(block.handChar);
  block.MagicCaster = swap16(block.MagicCaster);
  block.NumTimer = swap16(block.NumTimer);
  block.FirstAvailTimer = swap16(block.FirstAvailTimer);
  block.MaxTimers = swap16(block.MaxTimers);
  block.ITEM16QueLen = swap16(block.ITEM16QueLen);
  block.LastMonsterAttackTime = swap32(block.LastMonsterAttackTime);
  block.LastPartyMoveTime = swap32(block.LastPartyMoveTime);
  block.partyMoveDisableTimer = swap16(block.partyMoveDisableTimer);
  block.Word11712 = swap16(block.Word11712);
  block.Word11714 = swap16(block.Word11714);
  block.MaxITEM16 = swap16(block.MaxITEM16);
  block.TimerSequence = swap16(block.TimerSequence);
}

// swapITEM16s - Swap ITEM16 entries byte order
// C++ Reference: SaveGame.cpp:491-498
function swapITEM16s() {
  if (!CSB.d || !CSB.d.Item16) return;

  var i;
  for (i = 0; i < CSB.d.MaxITEM16; i++) {
    if (CSB.d.Item16[i]) {
      CSB.d.Item16[i].word0 = swap16(CSB.d.Item16[i].word0);
    }
  }
}

// swapCharacter - Swap character data byte order
// C++ Reference: SaveGame.cpp:500-531
function swapCharacter(index) {
  if (!CSB.d || !CSB.d.hero || index < 0 || index >= CSB.d.NumCharacter) return;

  var character = CSB.d.hero[index];
  if (!character) return;

  var j;
  character.busyTimer = swap16(character.busyTimer);
  character.timerIndex = swap16(character.timerIndex);
  character.charFlags = swap16(character.charFlags);
  character.ouches = swap16(character.ouches);
  character.m_wHP = swap16(character.m_wHP);
  character.m_wMaxHP = swap16(character.m_wMaxHP);
  character.m_wStamina = swap16(character.m_wStamina);
  character.m_wMaxStamina = swap16(character.m_wMaxStamina);
  character.m_wMana = swap16(character.m_wMana);
  character.m_wMaxMana = swap16(character.m_wMaxMana);
  character.word64 = swap16(character.word64);
  character.food = swap16(character.food);
  character.water = swap16(character.water);

  for (j = 0; j < 20; j++) {
    character.skills92[j].tempAdjust = swap16(character.skills92[j].tempAdjust);
    character.skills92[j].experience = swap32(character.skills92[j].experience);
  }

  for (j = 0; j < 30; j++) {
    character.possessions[j] = swap16(character.possessions[j]);
  }

  character.load = swap16(character.load);
  character.shieldStrength = swap16(character.shieldStrength);
}

// swapTimers - Swap timer data byte order
// C++ Reference: SaveGame.cpp:575-617
function swapTimers() {
  if (!CSB.d || !CSB.gameTimers) return;

  var i;
  for (i = 0; i < CSB.d.MaxTimers; i++) {
    var pTimer = CSB.gameTimers[i];
    if (!pTimer) continue;

    pTimer.m_time = swap32(pTimer.m_time);
    pTimer.timerSequence = swap16(pTimer.timerSequence);
  }
}

// swapCharacterData - Swap all character data
function swapCharacterData() {
  if (!CSB.d) return;

  var i;
  for (i = 0; i < 4; i++) {
    swapCharacter(i);
  }
  if (CSB.d.Brightness !== undefined) {
    CSB.d.Brightness = swap16(CSB.d.Brightness);
  }
  if (CSB.d.PartyFootprints) {
    for (i = 0; i < 24; i++) {
      CSB.d.PartyFootprints[i] = swap16(CSB.d.PartyFootprints[i]);
    }
  }
}

// swapLevelDescriptors - Swap level descriptors
// C++ Reference: SaveGame.cpp:619-630
function swapLevelDescriptors(numLevel) {
  if (!CSB.d || !CSB.d.pLevelDescriptors) return;

  var j;
  for (j = 0; j < numLevel; j++) {
    if (CSB.d.pLevelDescriptors[j]) {
      CSB.d.pLevelDescriptors[j].cellOffset = swap16(CSB.d.pLevelDescriptors[j].cellOffset);
      CSB.d.pLevelDescriptors[j].word8 = swap16(CSB.d.pLevelDescriptors[j].word8);
      CSB.d.pLevelDescriptors[j].word10 = swap16(CSB.d.pLevelDescriptors[j].word10);
      CSB.d.pLevelDescriptors[j].word12 = swap16(CSB.d.pLevelDescriptors[j].word12);
      CSB.d.pLevelDescriptors[j].word14 = swap16(CSB.d.pLevelDescriptors[j].word14);
    }
  }
}

// swapPointer10454 - Swap pointer array
// C++ Reference: SaveGame.cpp:533-537
function swapPointer10454() {
  if (!CSB.d || !CSB.d.objectListIndex) return;

  var i;
  for (i = 0; i < CSB.d.numColumnPointers; i++) {
    CSB.d.objectListIndex[i] = swap16(CSB.d.objectListIndex[i]);
  }
}

// swapPRN10464 - Swap object list entries
// C++ Reference: SaveGame.cpp:539-543
function swapPRN10464(num) {
  if (!CSB.d || !CSB.d.objectList) return;

  var i;
  for (i = 0; i < num; i++) {
    if (CSB.d.objectList[i] && typeof CSB.d.objectList[i].LittleEndian === 'function') {
      CSB.d.objectList[i].LittleEndian();
    }
  }
}

// SwapDataIndexMap - Swap data index map
// C++ Reference: SaveGame.cpp:166-173
function SwapDataIndexMap(dataIndexMap) {
  if (!dataIndexMap) return;

  var i;
  for (i = 0; i < dataIndexMap.length; i++) {
    dataIndexMap[i] = swap16(dataIndexMap[i]);
  }
}

// SwapIndirectTextIndex - Swap indirect text index
// C++ Reference: SaveGame.cpp:175-182
function SwapIndirectTextMap(indirectTextIndex) {
  if (!indirectTextIndex) return;

  var i;
  for (i = 0; i < indirectTextIndex.length; i++) {
    indirectTextIndex[i] = swap32(indirectTextIndex[i]);
  }
}

// Helper functions for byte swapping
function swap16(value) {
  return ((value & 0xff) << 8) | ((value >> 8) & 0xff);
}

function swap32(value) {
  return ((value & 0xff) << 24) | ((value & 0xff00) << 8) |
         ((value & 0xff0000) >> 8) | ((value >> 24) & 0xff);
}

// ========================================
// Phase 9: DSA Save/Load Functions
// ========================================

// Global running checksum state
var rcs_accumulator = 0;
var rcs_handle = 0;

// RCS - Running checksum restart (for DSA reads)
// C++ Reference: SaveGame.cpp:216-247
function RCS(handle) {
  rcs_accumulator = 0;
  rcs_handle = handle;
  return rcs_accumulator;
}

// WCS - Running checksum write (for DSA writes)
// C++ Reference: SaveGame.cpp:777-790
function WCS(handle) {
  rcs_accumulator = 0;
  rcs_handle = handle;
  return rcs_accumulator;
}

// Update running checksum from file read
function RCS_ReadUpdate(data, numBytes) {
  var i;
  for (i = 0; i < numBytes; i++) {
    rcs_accumulator = (rcs_accumulator + data[i]) & 0xffff;
  }
}

// Update running checksum from data
function RCS_Update(data, numWords) {
  var i;
  for (i = 0; i < numWords * 2; i++) {
    rcs_accumulator = (rcs_accumulator + data[i]) & 0xffff;
  }
}

// countDSAs - Count number of DSAs in index
function countDSAs() {
  if (!CSB.DSAIndex || typeof CSB.DSAIndex.GetDSA !== 'function') return 0;

  var numDSA = 0;
  var i;
  for (i = 0; i < 256; i++) {
    if (CSB.DSAIndex.GetDSA(i) !== null) {
      numDSA++;
    }
  }
  return numDSA;
}

// ReadDSAs - Read DSA scripts from save file
// C++ Reference: SaveGame.cpp:216-247
function ReadDSAs(handle, numDSA) {
  var i;
  var dsaNum;
  var computedChecksum;
  var fileChecksum;
  var fileChecksumBytes = new Uint8Array(4);

  if (numDSA !== 0) {
    RCS(handle);

    for (i = 0; i < numDSA; i++) {
      var dsaNumBytes = new Uint8Array(2);
      ReadDataFile(dsaNumBytes, 2);
      dsaNum = dsaNumBytes[0] | (dsaNumBytes[1] << 8);
      RCS_Update(dsaNumBytes, 1);

      if (CSB.DSAIndex && typeof CSB.DSAIndex.GetDSA === 'function') {
        if (CSB.DSAIndex.GetDSA(dsaNum) !== null) {
          console.log('Duplicate DSA');
          return;
        }
        if (dsaNum > 255) {
          console.log('DSA number greater than 255');
          return;
        }
        if (typeof CSB.DSA === 'function') {
          CSB.DSAIndex.SetDSA(dsaNum, new CSB.DSA());
          if (typeof CSB.DSAIndex.GetDSA(dsaNum).Read === 'function') {
            CSB.DSAIndex.GetDSA(dsaNum).Read();
          }
        }
      }
    }

    computedChecksum = rcs_accumulator;
    ReadDataFile(fileChecksumBytes, 4);
    fileChecksum = fileChecksumBytes[0] | (fileChecksumBytes[1] << 8) |
                  (fileChecksumBytes[2] << 16) | (fileChecksumBytes[3] << 24);

    if (fileChecksum !== computedChecksum) {
      console.log('Improper DSA checksum');
    }
  }

  if (CSB.DSAIndex && typeof CSB.DSAIndex.IsLoaded === 'function') {
    CSB.DSAIndex.IsLoaded(true);
  }
}

// WriteDSAs - Write DSA scripts to save file
// C++ Reference: SaveGame.cpp:777-790
function WriteDSAs(handle) {
  var i;
  var checksum;

  if (!CSB.DSAIndex) return;

  var numDSA = countDSAs();
  if (numDSA === 0) return;

  WCS(handle);

  for (i = 0; i < 256; i++) {
    if (typeof CSB.DSAIndex.GetDSA === 'function') {
      if (CSB.DSAIndex.GetDSA(i) !== null) {
        var dsaNumBytes = new Uint8Array(2);
        dsaNumBytes[0] = i & 0xff;
        dsaNumBytes[1] = (i >> 8) & 0xff;
        WriteDataFile(dsaNumBytes, 2);
        RCS_Update(dsaNumBytes, 1);

        if (typeof CSB.DSAIndex.GetDSA(i).Write === 'function') {
          CSB.DSAIndex.GetDSA(i).Write();
        }
      }
    }
  }

  checksum = rcs_accumulator;
  var checksumBytes = new Uint8Array(4);
  checksumBytes[0] = checksum & 0xff;
  checksumBytes[1] = (checksum >> 8) & 0xff;
  checksumBytes[2] = (checksum >> 16) & 0xff;
  checksumBytes[3] = (checksum >> 24) & 0xff;
  WriteDataFile(checksumBytes, 4);
}

// ReadDSALevelIndex - Read DSA level index
function ReadDSALevelIndex(handle) {
  console.log('ReadDSALevelIndex: handle=' + handle);
  var triple = new Uint8Array(3);
  var DSALevelIndex = [];

  if (typeof CSB.DSALevelIndex === 'undefined') {
    CSB.DSALevelIndex = [];
  }

  for (var level = 0; level < 64; level++) {
    CSB.DSALevelIndex[level] = [];
    for (var index = 0; index < 32; index++) {
      CSB.DSALevelIndex[level][index] = 0xffff;
    }
  }

  for (;;) {
    ReadDataFile(triple, 3);
    if (triple[0] > 63) break;
    if (CSB.DSALevelIndex[triple[0]]) {
      CSB.DSALevelIndex[triple[0]][triple[1]] = triple[2];
    }
  }
}

// WriteDSALevelIndex - Write DSA level index
function WriteDSALevelIndex(handle) {
  console.log('WriteDSALevelIndex: handle=' + handle);
  var level, index;
  var DSAindex;
  var triple = new Uint8Array(3);

  if (typeof CSB.DSALevelIndex === 'undefined') return;

  for (level = 0; level < 64; level++) {
    for (index = 0; index < 32; index++) {
      DSAindex = 0xffff;
      if (CSB.DSALevelIndex[level] && CSB.DSALevelIndex[level][index] !== undefined) {
        DSAindex = CSB.DSALevelIndex[level][index];
      }
      if (DSAindex < 256) {
        triple[0] = level;
        triple[1] = index;
        triple[2] = DSAindex;
        WriteDataFile(triple, 3);
      }
    }
  }

  triple[0] = 255;
  triple[1] = 255;
  triple[2] = 255;
  WriteDataFile(triple, 3);
}

// countDSAs - Count DSA entries
function countDSAs() {
  console.log('countDSAs');
  var i;
  var numDSA = 0;
  if (!CSB.DSAIndex) return 0;

  for (i = 0; i < 256; i++) {
    if (typeof CSB.DSAIndex.GetDSA === 'function') {
      if (CSB.DSAIndex.GetDSA(i) !== null) {
        numDSA++;
      }
    }
  }
  return numDSA;
}

// ClearDSALevelIndex - Clear DSA level index
function ClearDSALevelIndex() {
  console.log('ClearDSALevelIndex');
  var i, j;
  if (typeof CSB.DSALevelIndex === 'undefined') {
    CSB.DSALevelIndex = [];
  }
  for (i = 0; i < 64; i++) {
    CSB.DSALevelIndex[i] = [];
    for (j = 0; j < 32; j++) {
      CSB.DSALevelIndex[i][j] = 0xffff;
    }
  }
}

// WriteDSALevelIndex - Write DSA level index
function WriteDSALevelIndex(handle) {
  console.log('WriteDSALevelIndex: handle=' + handle);
  // Write DSA level index data
}

// countDSAs - Count DSA entries
function countDSAs() {
  console.log('countDSAs');
  if (!CSB.DSAIndex) return 0;

  // Count DSA entries in the index
  return 0; // Placeholder
}

// ClearDSALevelIndex - Clear DSA level index
function ClearDSALevelIndex() {
  console.log('ClearDSALevelIndex');
  // Clear DSA level index data
}

// ========================================
// Phase 9: Extended Features Functions
// ========================================

// ReadExtendedFeatures - Read extended features block (512 bytes)
function ReadExtendedFeatures(handle) {
  console.log('ReadExtendedFeatures: handle=' + handle);
  var efb = new EXTENDEDFEATURESBLOCK();
  var startPos, endPos;
  var n0, n1, n2;
  var i;
  var savechecksum;
  var efbBytes = new Uint8Array(512);

  ExtendedFeaturesVersion = '@';
  indirectText = false;
  bigActuators = false;
  sequencedTimers = false;
  extendedTimers = false;
  DefaultDirectXOption = false;
  SupressDSAWarningOption = false;
  extendedWallDecorations = false;
  spellFilterLocation = 0;
  dataMapLength = 0;
  for (i = 0; i < 8; i++) {
    hintKey[i] = 0;
  }
  cellflagArraySize = 0;

  if (dataIndexMap !== null) {
    dataIndexMap = null;
  }
  if (dataTypeMap !== null) {
    dataTypeMap = null;
  }

  startPos = 0;
  n0 = ReadDataFile(efbBytes, 512);

  var efbStr = '';
  for (i = 0; i < 512; i++) {
    efbStr += String.fromCharCode(efbBytes[i]);
  }

  if (n0 !== 0) {
    var dataView = new DataView(efbBytes.buffer);
    efb.sentinel = new Uint8Array(efbBytes.subarray(0, 20));
    efb.dataMapLength = dataView.getUint32(20, true);
    efb.dataTypeMapChecksum = dataView.getUint32(24, true);
    efb.dataIndexMapChecksum = dataView.getUint32(28, true);
    efb.extendedFeaturesChecksum = dataView.getUint32(32, true);
    efb.version = efbBytes[36];
    efb.flags = efbBytes[37];
    efb.numDSA = dataView.getUint16(38, true);
    efb.editingOptions = dataView.getUint32(40, true);
    efb.gameInfoSize = dataView.getUint32(44, true);
    efb.cellFlagArraySize = dataView.getUint32(48, true);
    efb.graphicsSignature1 = dataView.getUint32(52, true);
    efb.graphicsSignature2 = dataView.getUint32(56, true);
    efb.spellFilterLocation = dataView.getUint32(60, true);
    efb.extendedFlags = dataView.getUint32(64, true);
    efb.overlayOrdinal = dataView.getInt32(68, true);
    efb.overlayP1 = dataView.getInt32(72, true);
    efb.overlayP2 = dataView.getInt32(76, true);
    efb.overlayP3 = dataView.getInt32(80, true);
    efb.overlayP4 = dataView.getInt32(84, true);
    efb.CSBgraphicsSignature1 = dataView.getUint32(88, true);
    efb.CSBgraphicsSignature2 = dataView.getUint32(92, true);
    efb.hintKey = new Uint8Array(efbBytes.subarray(96, 104));
    efb.fill = new Uint8Array(efbBytes.subarray(104, 512));

    SwapExtendedFeaturesBlock(efb);
  }

  if (n0 === 0) {
    return 0;
  }

  var sentinelStr = '';
  for (i = 0; i < 20 && efb.sentinel[i] !== 0; i++) {
    sentinelStr += String.fromCharCode(efb.sentinel[i]);
  }

  if (sentinelStr !== " Extended Features ") {
    if (typeof CSB.RC4_prepare_key === 'function' && typeof CSB.RC4_encipher === 'function') {
      var simple = new Uint8Array([1, 0]);
      CSB.RC4_prepare_key(simple, 1);
      SwapExtendedFeaturesBlock(efb);
      CSB.RC4_encipher(efbBytes, 512, 0);
      SwapExtendedFeaturesBlock(efb);

      sentinelStr = '';
      for (i = 0; i < 20 && efb.sentinel[i] !== 0; i++) {
        sentinelStr += String.fromCharCode(efb.sentinel[i]);
      }

      if (sentinelStr === " Extended Features " && (efb.flags & EXTENDEDFEATURESBLOCK.SimpleEncryption)) {
        simpleEncipher = true;
      } else {
        return 0;
      }
    } else {
      return 0;
    }
  }

  savechecksum = efb.extendedFeaturesChecksum;
  efb.extendedFeaturesChecksum = 0;
  SwapExtendedFeaturesBlock(efb);

  var checksum = FormChecksum(efbBytes, 512);
  if (checksum !== savechecksum) {
    SwapExtendedFeaturesBlock(efb);
    return 0;
  }
  SwapExtendedFeaturesBlock(efb);

  dataTypeMap = new Uint8Array(efb.dataMapLength);
  dataIndexMap = new Uint16Array(efb.dataMapLength);

  n1 = ReadDataFile(dataTypeMap, efb.dataMapLength);
  var dataIndexMapBytes = new Uint8Array(2 * efb.dataMapLength);
  n2 = ReadDataFile(dataIndexMapBytes, 2 * efb.dataMapLength);
  for (i = 0; i < efb.dataMapLength; i++) {
    dataIndexMap[i] = dataIndexMapBytes[i * 2] | (dataIndexMapBytes[i * 2 + 1] << 8);
  }

  if (FormChecksum(dataTypeMap, efb.dataMapLength) !== efb.dataTypeMapChecksum ||
      FormChecksum(dataIndexMapBytes, 2 * efb.dataMapLength) !== efb.dataIndexMapChecksum ||
      n1 === 0 ||
      n2 === 0) {
    console.log('Extended features damaged');
    return 0;
  }

  ExtendedFeaturesVersion = efb.version;
  if (efb.cellFlagArraySize !== 0) {
    cellflagArraySize = efb.cellFlagArraySize;
  }

  spellFilterLocation = efb.spellFilterLocation;
  expectedGraphicSignature1 = efb.graphicsSignature1;
  expectedGraphicSignature2 = efb.graphicsSignature2;
  expectedCSBgraphicSignature1 = efb.CSBgraphicsSignature1;
  expectedCSBgraphicSignature2 = efb.CSBgraphicsSignature2;

  for (i = 0; i < 8; i++) {
    hintKey[i] = efb.hintKey[i];
  }

  dataMapLength = efb.dataMapLength;
  SwapDataIndexMap();

  ReadDSAs(handle, efb.numDSA);
  ReadGameInfo(handle, efb.gameInfoSize);
  ClearDSALevelIndex();

  if (efb.flags & EXTENDEDFEATURESBLOCK.LevelDSAInfoPresent) {
    ReadDSALevelIndex(handle);
  }

  DMRulesDesignOption = (efb.flags & EXTENDEDFEATURESBLOCK.DMRules) !== 0;
  invisibleMonsters = (efb.extendedFlags & EXTENDEDFEATURESBLOCK.InvisibleMonsters) !== 0;
  DM_rules = (efb.extendedFlags & EXTENDEDFEATURESBLOCK.DMRulesOption) !== 0;
  drawAsSize4Monsters = (efb.extendedFlags & EXTENDEDFEATURESBLOCK.DrawAsSize4Monsters) !== 0;
  extendedPortraits = (efb.flags & EXTENDEDFEATURESBLOCK.ExpandedPortraits) !== 0;
  indirectText = (efb.flags & EXTENDEDFEATURESBLOCK.IndirectText) !== 0;
  bigActuators = (efb.flags & EXTENDEDFEATURESBLOCK.BigActuators) !== 0;
  sequencedTimers = (efb.extendedFlags & EXTENDEDFEATURESBLOCK.SequencedTimers) !== 0;
  extendedTimers = (efb.extendedFlags & EXTENDEDFEATURESBLOCK.ExtendedTimers) !== 0;
  SupressDSAWarningOption = (efb.extendedFlags & EXTENDEDFEATURESBLOCK.SupressDSAWarning) !== 0;
  DefaultDirectXOption = (efb.extendedFlags & EXTENDEDFEATURESBLOCK.DefaultDirectX) !== 0;
  extendedWallDecorations = (efb.extendedFlags & EXTENDEDFEATURESBLOCK.ExtendedWallDecorations) !== 0;
  overlayActive = (efb.extendedFlags & EXTENDEDFEATURESBLOCK.OverlayActive) !== 0;
  bGravityGame = (efb.extendedFlags & EXTENDEDFEATURESBLOCK.GravityGame) !== 0;
  bThreeDMovements = (efb.extendedFlags & EXTENDEDFEATURESBLOCK.ThreeDMovements) !== 0;

  if (efb.overlayOrdinal > 0) {
    if (typeof SelectOverlay === 'function') {
      SelectOverlay(efb.overlayOrdinal - 1, efb.overlayP1, efb.overlayP2, efb.overlayP3, efb.overlayP4);
    }
  }

  endPos = 512 + efb.dataMapLength + 2 * efb.dataMapLength;
  return endPos;
}

// _DisplayDiskMenu - Main save/load menu function
CSB._DisplayDiskMenu = function() {
  return _DisplayDiskMenu();
};

// ReadGameInfo - Read game info block
function ReadGameInfo(handle, size) {
  console.log('ReadGameInfo: handle=' + handle + ', size=' + size);

  var gameInfo = new Uint8Array(size);
  if (typeof CSB.platformReadFile === 'function') {
    CSB.platformReadFile(handle, size, gameInfo);
  }

  return gameInfo;
}

// WriteGameInfo - Write game info block
function WriteGameInfo(handle, size) {
  console.log('WriteGameInfo: handle=' + handle + ', size=' + size);

  if (size === 0) return 0;

  if (gameInfo !== null && typeof gameInfo === 'string') {
    var gameInfoBytes = new Uint8Array(gameInfo.length);
    for (var i = 0; i < gameInfo.length; i++) {
      gameInfoBytes[i] = gameInfo.charCodeAt(i);
    }
    WriteDataFile(gameInfoBytes, gameInfoBytes.length);
    return gameInfoBytes.length;
  }

  return 0;
}

// SwapDataIndexMap - Swap data index map byte order
function SwapDataIndexMap() {
  console.log('SwapDataIndexMap');
  if (!dataIndexMap) return;
  var i;
  for (i = 0; i < dataMapLength; i++) {
    dataIndexMap[i] = ((dataIndexMap[i] & 0xff) << 8) | ((dataIndexMap[i] >> 8) & 0xff);
  }
}

// SwapIndirectTextIndex - Swap indirect text index byte order
function SwapIndirectTextIndex() {
  console.log('SwapIndirectTextIndex');
  if (!CSB.d || !CSB.d.indirectTextIndex) return;
  var i;
  var numWords = CSB.d.indirectTextIndex.length;
  for (i = 0; i < numWords; i++) {
    CSB.d.indirectTextIndex[i] = (
      (CSB.d.indirectTextIndex[i] >>> 24) |
      ((CSB.d.indirectTextIndex[i] >>> 8) & 0xff00) |
      ((CSB.d.indirectTextIndex[i] << 8) & 0xff0000) |
      ((CSB.d.indirectTextIndex[i] << 24) & 0xff000000)
    );
  }
}

// SwapExtendedFeaturesBlock - Swap extended features block byte order
function SwapExtendedFeaturesBlock(efb) {
  console.log('SwapExtendedFeaturesBlock');
  if (!efb) return;
  efb.dataMapLength = swap32(efb.dataMapLength);
  efb.dataTypeMapChecksum = swap32(efb.dataTypeMapChecksum);
  efb.dataIndexMapChecksum = swap32(efb.dataIndexMapChecksum);
  efb.extendedFeaturesChecksum = swap32(efb.extendedFeaturesChecksum);
  efb.numDSA = swap16(efb.numDSA);
  efb.editingOptions = swap32(efb.editingOptions);
  efb.gameInfoSize = swap32(efb.gameInfoSize);
  efb.cellFlagArraySize = swap32(efb.cellFlagArraySize);
  efb.graphicsSignature1 = swap32(efb.graphicsSignature1);
  efb.graphicsSignature2 = swap32(efb.graphicsSignature2);
  efb.spellFilterLocation = swap32(efb.spellFilterLocation);
  efb.extendedFlags = swap32(efb.extendedFlags);
  efb.overlayOrdinal = swap32(efb.overlayOrdinal);
  efb.overlayP1 = swap32(efb.overlayP1);
  efb.overlayP2 = swap32(efb.overlayP2);
  efb.overlayP3 = swap32(efb.overlayP3);
  efb.overlayP4 = swap32(efb.overlayP4);
  efb.CSBgraphicsSignature1 = swap32(efb.CSBgraphicsSignature1);
  efb.CSBgraphicsSignature2 = swap32(efb.CSBgraphicsSignature2);
}

// ========================================
// Game State Validation
// ========================================

function ValidateGameState() {
  // Validate game state
  return true;
}

function ResetGameState() {
  // Reset game to initial state
}

// Export to CSB namespace
CSB.GAMEBLOCK1 = GAMEBLOCK1;
CSB.GAMEBLOCK2 = GAMEBLOCK2;
CSB.EXTENDEDFEATURESBLOCK = EXTENDEDFEATURESBLOCK;

// Core I/O functions
CSB.WriteDataFile = WriteDataFile;
CSB.ReadDataFile = ReadDataFile;
CSB.WriteScrambled = WriteScrambled;
CSB.ScrambleAndWrite = ScrambleAndWrite;
CSB.WriteAndChecksum = WriteAndChecksum;

// Checksum functions
CSB.GenChecksum = GenChecksum;
CSB.FormChecksum = FormChecksum;

// Byte order swapping functions
CSB.swapBlock1 = swapBlock1;
CSB.swapBlock2 = swapBlock2;
CSB.swapITEM16s = swapITEM16s;
CSB.swapCharacter = swapCharacter;
CSB.swapTimers = swapTimers;
CSB.swapCharacterData = swapCharacterData;
CSB.swapLevelDescriptors = swapLevelDescriptors;
CSB.swapPointer10454 = swapPointer10454;

// DSA functions
CSB.ReadDSAs = ReadDSAs;
CSB.WriteDSAs = WriteDSAs;
CSB.ReadDSALevelIndex = ReadDSALevelIndex;
CSB.WriteDSALevelIndex = WriteDSALevelIndex;
CSB.countDSAs = countDSAs;
CSB.ClearDSALevelIndex = ClearDSALevelIndex;

// Extended features functions
CSB.ReadExtendedFeatures = ReadExtendedFeatures;
CSB.ReadGameInfo = ReadGameInfo;
CSB.WriteGameInfo = WriteGameInfo;
CSB.SwapDataIndexMap = SwapDataIndexMap;

// Main save/load functions
CSB.SaveGame = SaveGame;
CSB.LoadGame = LoadGame;
CSB.LoadSlot = LoadSlot;
CSB.CreateSaveFile = CreateSaveFile;
CSB.WriteSaveFile = WriteSaveFile;
CSB.ReadSaveFile = ReadSaveFile;
CSB.CloseSaveFile = CloseSaveFile;
CSB.GetSaveSlotInfo = GetSaveSlotInfo;
CSB.SetSaveOption = SetSaveOption;
CSB.ValidateGameState = ValidateGameState;
CSB.ResetGameState = ResetGameState;

// ========================================
// Phase 2: _ReadEntireGame - Main CSBGAME.DAT loading
// ========================================

var b = {
  gb1: null,
  gb2: null
};

function _ReadEntireGame() {
  console.log('_ReadEntireGame');
  var D0, D1, D5, D6, D7;
  var saveD0;
  var A3 = null;
  var numLevel;

  indirectText = false;
  extendedPortraits = false;

  if (!b.gb1) b.gb1 = new GAMEBLOCK1();
  if (!b.gb2) b.gb2 = new GAMEBLOCK2();

  D6 = 0;
  D5 = 0;

  if (CSB.d && typeof CSB.d.gameState === 'undefined') {
    CSB.d.gameState = 0;
  }

  if (CSB.d && CSB.d.gameState !== GAMESTATE_ResumeSavedGame) {
    D5 = 0;
  }

  if (CSB.d) {
    if (typeof CSB.d.Word22596 === 'undefined') CSB.d.Word22596 = 2;
    if (typeof CSB.d.Word22598 === 'undefined') CSB.d.Word22598 = 1;
    if (typeof CSB.d.Word22594 === 'undefined') CSB.d.Word22594 = 1;
    if (typeof CSB.d.Word22592 === 'undefined') CSB.d.Word22592 = 13;
  }

  if (typeof currentOverlay === 'undefined') {
    currentOverlay = { Cleanup: function() {} };
  } else if (typeof currentOverlay.Cleanup === 'function') {
    currentOverlay.Cleanup();
  }

  if (CSB.d && CSB.d.gameState === GAMESTATE_ResumeSavedGame) {
    gotoTag01bbe();
  } else {
    gotoTag01ebec();
  }

  function gotoTag01bbe() {
    console.log('tag01bbe: Resume saved game path');
    if (CSB.d) {
      CSB.d.datafileHandle = CSB.OPEN ? CSB.OPEN(CSB.d.SaveGameFilename || 'CSBGAME.DAT', 'rb') : 0;
    }
    gotoTag01eb82();
  }

  function gotoTag01ebec() {
    console.log('tag01ebec: New game path');
    if (CSB.d) {
      CSB.d.datafileHandle = CSB.OPEN ? CSB.OPEN(CSB.d.SaveGameFilename || 'CSBGAME.DAT', 'rb') : 0;
    }
    A3 = null;
  }

  function gotoTag01eb82() {
    console.log('tag01eb82: Open file and read signature');
    if (typeof Signature === 'function' && CSB.d && CSB.d.datafileHandle >= 0) {
      Signature(CSB.d.datafileHandle);
    }
    if (CSB.d) {
      CSB.d.CanRestartFromSavegame = 0;
      CSB.d.NumCharacter = 0;
    }
    gotoTag01ece8();
  }

  function gotoTag01ece8() {
    console.log('tag01ece8: Read extended features');
    ExtendedFeaturesSize = 0;

    if (CSB.d && CSB.d.datafileHandle >= 0) {
      D0 = ReadExtendedFeatures(CSB.d.datafileHandle);
    } else {
      D0 = 0;
    }

    if (D0 === 0) {
      console.log('Cannot read save file');
      return -1;
    }

    D0 = ReadUnscrambleBlock(new Uint8Array(512));
    if (D0 === 0) {
      console.log('Error reading block 1');
      return -1;
    }

    swapBlock1(b.gb1);

    if (CSB.d) {
      if (typeof CSB.d.RandomGameID === 'undefined') CSB.d.RandomGameID = 0;
      if (typeof CSB.d.Byte22808 === 'undefined') CSB.d.Byte22808 = new Uint8Array(132);
      if (typeof CSB.d.Word22596 === 'undefined') CSB.d.Word22596 = 0;
      if (typeof CSB.d.Word22598 === 'undefined') CSB.d.Word22598 = 0;
      if (typeof CSB.d.Word22594 === 'undefined') CSB.d.Word22594 = 0;
      if (typeof CSB.d.Word22592 === 'undefined') CSB.d.Word22592 = 0;

      totalMoveCount = b.gb1.totalMoveCount;
      CSB.d.RandomGameID = b.gb1.RandomGameID;

      for (var i = 0; i < 132; i++) {
        CSB.d.Byte22808[i] = b.gb1.Byte22808[i];
      }
      CSB.d.Word22596 = b.gb1.Byte22596;
      CSB.d.Word22598 = b.gb1.Byte22598;
      CSB.d.Word22594 = b.gb1.Word22594;
      CSB.d.Word22592 = b.gb1.Word22592;
    }

    D5 = b.gb1.Byte22596;
    if (D5 === 1) {
      gotoTag01ed86();
    }

    gotoTag01ed86();

    function gotoTag01ed86() {
      console.log('tag01ed86: Read game block 2');
      D0 = UnscrambleStream(new Uint8Array(128), 128, b.gb1.Block2Hash, b.gb1.Block2Checksum);
      if (D0 === 0) {
        console.log('Error reading block 2');
        return -1;
      }

      swapBlock2(b.gb2);

      if (CSB.d) {
        CSB.d.Time = b.gb2.Time;
        CSB.d.RandomNumber = b.gb2.ranseed;
        CSB.d.NumCharacter = b.gb2.numCharacter;
        CSB.d.partyX = b.gb2.partyx;
        CSB.d.partyY = b.gb2.partyy;
        CSB.d.partyFacing = b.gb2.partyfacing;
        CSB.d.partyLevel = b.gb2.partyLevel;
        CSB.d.HandChar = b.gb2.handChar;
        CSB.d.MagicCaster = b.gb2.MagicCaster;
        CSB.d.NumTimer = b.gb2.NumTimer;
        CSB.d.FirstAvailTimer = b.gb2.FirstAvailTimer;
        CSB.d.MaxTimers = b.gb2.MaxTimers;
        CSB.d.ITEM16QueLen = b.gb2.ITEM16QueLen;
        CSB.d.LastMonsterAttackTime = b.gb2.LastMonsterAttackTime;
        CSB.d.LastPartyMoveTime = b.gb2.LastPartyMoveTime;
        CSB.d.partyMoveDisableTimer = b.gb2.partyMoveDisableTimer;
        CSB.d.Word11712 = b.gb2.Word11712;
        CSB.d.Word11714 = b.gb2.Word11714;
        CSB.d.MaxITEM16 = b.gb2.MaxITEM16;
      }
    }
  }

  return 0;
}

CSB._ReadEntireGame = _ReadEntireGame;
CSB.b = b;
CSB.WCS = WCS;
CSB.populateGameBlocksForSave = populateGameBlocksForSave;
CSB.convertGAMEBLOCK1ToBytes = convertGAMEBLOCK1ToBytes;
CSB.convertGAMEBLOCK2ToBytes = convertGAMEBLOCK2ToBytes;
CSB.writeLE16 = writeLE16;
CSB.writeLE32 = writeLE32;

// ========================================
// ClearDSALevelIndex - Clear DSA level index array
// C++ Reference: SaveGame.cpp:273
// ========================================

function ClearDSALevelIndex() {
  if (!CSB.DSALevelIndex) {
    CSB.DSALevelIndex = [];
    for (var i = 0; i < 64; i++) {
      CSB.DSALevelIndex[i] = [];
      for (var j = 0; j < 32; j++) {
        CSB.DSALevelIndex[i][j] = 0xffff;
      }
    }
  }
}

// ========================================
// ReadDSALevelIndex - Read DSA level index from save file
// C++ Reference: SaveGame.cpp:286
// ========================================

function ReadDSALevelIndex(handle) {
  var triple = new Uint8Array(3);
  
  for (;;) {
    if (typeof CSB.READ === 'function') {
      CSB.READ(handle, 3, triple);
    }
    
    if (triple[0] > 63) break;
    
    if (!CSB.DSALevelIndex) {
      ClearDSALevelIndex();
    }
    
    CSB.DSALevelIndex[triple[0]][triple[1]] = triple[2];
  }
}

// ========================================
// ReadExtendedFeatures - Read extended features block from save file
// C++ Reference: SaveGame.cpp:299
// ========================================

function ReadExtendedFeatures(handle) {
  if (!CSB.d) CSB.d = {};
  
  var efb = new EXTENDEDFEATURESBLOCK();
  
  CSB.ExtendedFeaturesVersion = '@';
  CSB.indirectText = false;
  CSB.bigActuators = false;
  CSB.sequencedTimers = false;
  CSB.extendedTimers = false;
  CSB.DefaultDirectXOption = false;
  CSB.SuppressDSAWarningOption = false;
  CSB.extendedWallDecorations = false;
  CSB.spellFilterLocation = 0;
  CSB.dataMapLength = 0;
  
  if (!CSB.hintKey) CSB.hintKey = [];
  for (var i = 0; i < 8; i++) CSB.hintKey[i] = 0;
  
  CSB.cellflagArraySize = 0;
  
  if (CSB.dataIndexMap) {
    CSB.dataIndexMap = null;
  }
  
  if (CSB.dataTypeMap) {
    CSB.dataTypeMap = null;
  }
  
  var startPos = 0;
  if (typeof CSB.LSEEK === 'function') {
    startPos = CSB.LSEEK(0, handle, 'CUR');
  }
  
  var n0 = 0;
  if (typeof CSB.READ === 'function') {
    n0 = CSB.READ(handle, 512, new Uint8Array(512));
  }
  
  if (typeof SwapExtendedFeaturesBlock === 'function') {
    SwapExtendedFeaturesBlock(efb);
  }
  
  if (n0 !== 512) {
    if (typeof CSB.LSEEK === 'function') {
      CSB.LSEEK(startPos, handle, 'SET');
    }
    return 0;
  }
  
  if (efb.sentinel !== " Extended Features ") {
    var simple = new Uint8Array(2);
    simple[0] = 1;
    simple[1] = 0;
    
    if (typeof CSB.RC4_prepare_key === 'function') {
      CSB.RC4_prepare_key(simple, 1);
    }
    
    if (typeof SwapExtendedFeaturesBlock === 'function') {
      SwapExtendedFeaturesBlock(efb);
    }
    
    if (typeof CSB.RC4_encipher === 'function') {
      CSB.RC4_encipher(new Uint8Array(efb), 512, 0);
    }
    
    if (typeof SwapExtendedFeaturesBlock === 'function') {
      SwapExtendedFeaturesBlock(efb);
    }
    
    if (efb.sentinel === " Extended Features " && (efb.flags & 0x01)) {
      if (typeof CSB.GETFILETABLE === 'function') {
        var fileTable = CSB.GETFILETABLE(handle);
        if (fileTable) fileTable.Enciphered(true);
      }
      CSB.simpleEncipher = true;
    } else {
      if (typeof CSB.LSEEK === 'function') {
        CSB.LSEEK(startPos, handle, 'SET');
      }
      return 0;
    }
  }
  
  var savechecksum = efb.extendedFeaturesChecksum;
  efb.extendedFeaturesChecksum = 0;
  
  if (typeof SwapExtendedFeaturesBlock === 'function') {
    SwapExtendedFeaturesBlock(efb);
  }
  
  var formChecksum = 0;
  if (typeof FormChecksum === 'function') {
    formChecksum = FormChecksum(new Uint8Array(efb), 512);
  }
  
  if (formChecksum !== savechecksum) {
    if (typeof CSB.LSEEK === 'function') {
      CSB.LSEEK(startPos, handle, 'SET');
    }
    return 0;
  }
  
  var n1 = 0;
  var endPos = 0;
  
  if (typeof CSB.LSEEK === 'function' && typeof CSB.READ === 'function') {
    for (;;) {
      n0 = CSB.READ(handle, 512, new Uint8Array(512));
      if (n0 !== 512) break;
      
      if (typeof SwapExtendedFeaturesBlock === 'function') {
        SwapExtendedFeaturesBlock(efb);
      }
      
      if (efb.sentinel !== " Extended Features ") {
        if (n1 === 0) {
          if (typeof CSB.LSEEK === 'function') {
            CSB.LSEEK(startPos, handle, 'SET');
          }
          return 0;
        }
        
        if (n1 === 1) {
          if (typeof SwapExtendedFeaturesBlock === 'function') {
            SwapExtendedFeaturesBlock(efb);
          }
          
          if (typeof CSB.RC4_encipher === 'function') {
            CSB.RC4_encipher(new Uint8Array(efb), 512, 0);
          }
          
          if (typeof SwapExtendedFeaturesBlock === 'function') {
            SwapExtendedFeaturesBlock(efb);
          }
          
          if (efb.sentinel === " Extended Features ") {
            if (typeof CSB.GETFILETABLE === 'function') {
              var fileTable = CSB.GETFILETABLE(handle);
              if (fileTable) fileTable.Enciphered(true);
            }
            CSB.simpleEncipher = true;
          }
        }
      }
      
      n1++;
    }
  }
  
  if (endPos !== 0) {
    if (typeof CSB.LSEEK === 'function') {
      CSB.LSEEK(startPos, handle, 'SET');
    }
    return 0;
  }
  
  return 1;
}

// Export new functions
CSB.ClearDSALevelIndex = ClearDSALevelIndex;
CSB.ReadDSALevelIndex = ReadDSALevelIndex;
CSB.ReadExtendedFeatures = ReadExtendedFeatures;

// ========================================
// SwapExtendedFeaturesBlock - Swap byte order for extended features
// C++ Reference: SaveGame.cpp:396
// ========================================

function SwapExtendedFeaturesBlock(efb) {
  if (!efb) return;
  
  if (typeof swapBytes === 'function') {
    efb.flags = swapBytes(efb.flags);
    efb.dataMapLength = swapBytes(efb.dataMapLength);
    efb.extendedFeaturesChecksum = swapBytes(efb.extendedFeaturesChecksum);
  }
}

// ========================================
// WriteExtendedFeatures - Write extended features to save file
// C++ Reference: SaveGame.cpp:450
// ========================================

function WriteExtendedFeatures(handle) {
  if (!CSB.d) return;
  
  var startPos = 0;
  if (typeof CSB.LSEEK === 'function') {
    startPos = CSB.LSEEK(0, handle, 'CUR');
  }
  
  var efb = new EXTENDEDFEATURESBLOCK();
  efb.sentinel = " Extended Features ";
  efb.flags = 0;
  
  if (CSB.simpleEncipher) {
    efb.flags |= 0x01;
  }
  
  efb.dataMapLength = CSB.dataMapLength || 0;
  efb.extendedFeaturesChecksum = 0;
  
  var efbBytes = new Uint8Array(512);
  
  var offset = 0;
  
  for (var i = 0; i < efb.sentinel.length && i < 18; i++) {
    efbBytes[offset++] = efb.sentinel.charCodeAt(i);
  }
  while (offset < 18) {
    efbBytes[offset++] = 0;
  }
  
  if (typeof writeLE16 === 'function') {
    writeLE16(efbBytes, offset, efb.flags);
    offset += 2;
    writeLE16(efbBytes, offset, efb.dataMapLength);
    offset += 2;
  }
  
  if (typeof writeLE32 === 'function') {
    writeLE32(efbBytes, offset, efb.extendedFeaturesChecksum);
    offset += 4;
  }
  
  while (offset < 512) {
    efbBytes[offset++] = 0;
  }
  
  if (typeof WriteDataFile === 'function') {
    WriteDataFile(efbBytes, 512);
  }
  
  var checksum = 0;
  if (typeof GenChecksum === 'function') {
    checksum = GenChecksum(efbBytes, 0, 512);
  }
  
  efbBytes[20] = (checksum >> 0) & 0xff;
  efbBytes[21] = (checksum >> 8) & 0xff;
  efbBytes[22] = (checksum >> 16) & 0xff;
  efbBytes[23] = (checksum >> 24) & 0xff;
  
  if (typeof CSB.LSEEK === 'function') {
    CSB.LSEEK(startPos, handle, 'SET');
  }
  
  if (typeof WriteDataFile === 'function') {
    WriteDataFile(efbBytes, 512);
  }
}

// ========================================
// WriteGameInfo - Write game information to save file
// C++ Reference: SaveGame.cpp:266
// ========================================

function WriteGameInfo(handle, size) {
  if (size === 0) return 0;
  
  if (typeof CSB.WRITE === 'function' && typeof gameInfo === 'string') {
    var infoBytes = new Uint8Array(size);
    for (var i = 0; i < size && i < gameInfo.length; i++) {
      infoBytes[i] = gameInfo.charCodeAt(i);
    }
    CSB.WRITE(handle, size, infoBytes);
  }
  
  return size;
}

// ========================================
// ReadGameInfo - Read game information from save file
// C++ Reference: SaveGame.cpp:236
// ========================================

var gameInfo = "";
var gameInfoSize = 0;

function ReadGameInfo(handle, size) {
  if (typeof gameInfo !== 'undefined' && gameInfo.length > 0) {
    if (typeof UI_free === 'function') {
      UI_free(gameInfo);
    }
  }
  
  gameInfo = "";
  gameInfoSize = 0;
  
  if (size === 0) {
    gameInfo = "No game information was provided";
    gameInfoSize = gameInfo.length + 1;
    return;
  }
  
  var infoBytes = new Uint8Array(size);
  
  if (typeof CSB.READ === 'function') {
    CSB.READ(handle, size, infoBytes);
  }
  
  var chars = [];
  for (var i = 0; i < size; i++) {
    chars.push(String.fromCharCode(infoBytes[i]));
  }
  gameInfo = chars.join('');
  gameInfoSize = size + 1;
}

// ========================================
// swapBlock2 - Swap byte order in GAMEBLOCK2
// C++ Reference: SaveGame.cpp:465
// ========================================

function swapBlock2(b) {
  if (!b) return;
  
  if (typeof swapBytes === 'function') {
    b.Time = swapBytes(b.Time);
    b.ranseed = swapBytes(b.ranseed);
    b.ObjectInHand = swapBytes(b.ObjectInHand);
    b.numcharacter = swapBytes(b.numcharacter);
    b.partyx = swapBytes(b.partyx);
    b.partyy = swapBytes(b.partyy);
    b.partyfacing = swapBytes(b.partyfacing);
    b.partyLevel = swapBytes(b.partyLevel);
    b.handChar = swapBytes(b.handChar);
    b.MagicCaster = swapBytes(b.MagicCaster);
    b.NumTimer = swapBytes(b.NumTimer);
    b.FirstAvailTimer = swapBytes(b.FirstAvailTimer);
    b.MaxTimers = swapBytes(b.MaxTimers);
    b.ITEM16QueLen = swapBytes(b.ITEM16QueLen);
    b.LastMonsterAttackTime = swapBytes(b.LastMonsterAttackTime);
    b.LastPartyMoveTime = swapBytes(b.LastPartyMoveTime);
    b.partyMoveDisableTimer = swapBytes(b.partyMoveDisableTimer);
    b.Word11712 = swapBytes(b.Word11712);
    b.Word11714 = swapBytes(b.Word11714);
    b.MaxITEM16 = swapBytes(b.MaxITEM16);
    b.TimerSequence = swapBytes(b.TimerSequence);
  }
}

// Export additional functions
CSB.SwapExtendedFeaturesBlock = SwapExtendedFeaturesBlock;
CSB.WriteExtendedFeatures = WriteExtendedFeatures;
CSB.WriteGameInfo = WriteGameInfo;
CSB.ReadGameInfo = ReadGameInfo;

// ========================================
// Save/Load System Validation Functions - MISSING
// ========================================

function ValidateSaveData(saveData) {
  // Validate save data integrity
  console.log('ValidateSaveData: Validating save data integrity');
  
  if (!saveData) {
    console.warn('ValidateSaveData: No save data provided');
    return false;
  }
  
  // Validate essential fields
  if (!saveData.version || !saveData.timestamp || !saveData.checksum) {
    console.warn('ValidateSaveData: Missing essential fields');
    return false;
  }
  
  // Validate character data
  if (!saveData.party || !saveData.characters || saveData.characters.length === 0) {
    console.warn('ValidateSaveData: Invalid character data');
    return false;
  }
  
  // Validate each character
  for (var i = 0; i < saveData.characters.length; i++) {
    var char = saveData.characters[i];
    if (!ValidateCharacterData(char)) {
      console.warn('ValidateSaveData: Invalid character data at index ' + i);
      return false;
    }
  }
  
  // Validate game state
  if (!ValidateGameState(saveData.gameState)) {
    console.warn('ValidateSaveData: Invalid game state');
    return false;
  }
  
  console.log('ValidateSaveData: Save data validation successful');
  return true;
  
  // Validate character data
  if (!saveData.party || !saveData.characters || saveData.characters.length === 0) {
    console.warn('ValidateSaveData: Invalid character data');
    return false;
  }
  
  // Validate each character
  for (var i = 0; i < saveData.characters.length; i++) {
    var char = saveData.characters[i];
    if (!ValidateCharacterData(char)) {
      console.warn('ValidateSaveData: Invalid character data at index ' + i);
      return false;
    }
  }
  
  // Validate game state
  if (!saveData.dungeonLevel || saveData.dungeonLevel < 0) {
    console.warn('ValidateSaveData: Invalid dungeon level');
    return false;
  }
  
  console.log('ValidateSaveData: Save data validation successful');
  return true;
}

function CompressSaveData(data) {
  // Compress save data to reduce storage space
  console.log('CompressSaveData: Compressing save data');
  
  if (!data) {
    console.warn('CompressSaveData: No data provided');
    return null;
  }
  
  // Simple RLE compression for game data
  var compressed = [];
  var dataString = JSON.stringify(data);
  var i = 0;
  
  while (i < dataString.length) {
    var char = dataString.charAt(i);
    var count = 1;
    
    // Count consecutive characters
    while (i + 1 < dataString.length && dataString.charAt(i + 1) === char) {
      count++;
      i++;
    }
    
    // Add character and count
    if (count <= 255) {
      compressed.push(char.charCodeAt(0));
      compressed.push(count); // Single byte count
    } else {
      // Extended count indicator
      compressed.push(255); // Max count indicator
      compressed.push(count - 255); // Extended count
      compressed.push((count - 255) >> 8); // Extended count bits
      compressed.push((count - 255) & 0xFF); // Extended count remaining bits
    }
  }
  
function CompressSaveData(data) {
  // Compress save data to reduce storage space
  console.log('CompressSaveData: Compressing save data');
  
  if (!data) {
    console.warn('CompressSaveData: No data provided');
    return null;
  }
  
  // Simple RLE compression for game data
  var compressed = [];
  var dataString = JSON.stringify(data);
  var i = 0;
  
  while (i < dataString.length) {
    var char = dataString.charAt(i);
    var count = 1;
    
    // Count consecutive characters
    while (i + 1 < dataString.length && dataString.charAt(i + 1) === char) {
      count++;
      i++;
    }
    
    // Add character and count
    if (count <= 255) {
      compressed.push(char.charCodeAt(0));
      compressed.push(count); // Single byte count
    } else {
      // Extended count indicator
      compressed.push(255); // Max count indicator
      compressed.push(count - 255); // Extended count
      compressed.push((count - 255) >> 8); // Extended count bits
      compressed.push((count - 255) & 0xFF); // Extended count remaining bits
    }
  }
  
  console.log('CompressSaveData: Compressed ' + dataString.length + ' characters to ' + compressed.length + ' bytes');
  return compressed;
}

function CreateSaveFile(slot) {
  // Create new save file in specified slot
  console.log('CreateSaveFile: Creating save file in slot ' + slot);
  
  if (!CSB.d || !CSB.d.saveSlots) {
    console.warn('CreateSaveFile: Save data structures not initialized');
    return false;
  }
  
  if (slot < 0 || slot >= 10) {
    console.warn('CreateSaveFile: Invalid slot number ' + slot);
    return false;
  }
  
  // Get current timestamp for save ID
  var timestamp = Date.now();
  var saveId = 'CSB_SAVE_' + slot + '_' + timestamp;
  
  // Create save data structure
  var saveData = {
    version: 1,
    timestamp: timestamp,
    checksum: 0,
    slot: slot,
    gameState: GetCurrentGameState(),
    characters: CSB.d.hero || []
  };
  
  // Calculate checksum
  saveData.checksum = CalculateSaveChecksum(saveData);
  
  // Store save data
  CSB.d.saveSlots[slot] = {
    id: saveId,
    data: saveData,
    timestamp: timestamp
  };
  
  console.log('CreateSaveFile: Save file created with ID ' + saveId);
  return true;
}

function DeleteSaveFile(slot) {
  // Delete save file from specified slot
  console.log('DeleteSaveFile: Deleting save file in slot ' + slot);
  
  if (!CSB.d || !CSB.d.saveSlots) {
    console.warn('DeleteSaveFile: Save data structures not initialized');
    return false;
  }
  
  // Remove save file
  if (!CSB.d.saveSlots[slot]) {
    console.warn('DeleteSaveFile: No save file in slot ' + slot);
    return false;
  }
  
  var saveId = CSB.d.saveSlots[slot].id;
  delete CSB.d.saveSlots[slot];
  
  console.log('DeleteSaveFile: Save file ' + saveId + ' deleted');
  return true;
}

function ListSaveFiles() {
  // List all available save files
  console.log('ListSaveFiles: Listing save files');
  
  if (!CSB.d || !CSB.d.saveSlots) {
    console.warn('ListSaveFiles: Save data structures not initialized');
    return [];
  }
  
  var saveList = [];
  
  for (var i = 0; i < 10; i++) {
    if (CSB.d.saveSlots[i]) {
      var save = CSB.d.saveSlots[i];
      saveList.push({
        slot: i,
        id: save.id,
        timestamp: save.timestamp,
        version: save.data.version,
        characters: save.data.characters ? save.data.characters.length : 0,
        dungeonLevel: save.data.gameState.dungeonLevel || 0,
        isCorrupted: ValidateSaveData(save.data) ? false : true,
        age: {
          hours: Math.floor((Date.now() - save.timestamp) / (1000 * 60 * 60)),
          minutes: Math.floor(((Date.now() - save.timestamp) / 1000 / 60) % 60),
          milliseconds: (Date.now() - save.timestamp) % (1000 * 60)
        }
      });
    }
  }
  
  console.log('ListSaveFiles: Found ' + saveList.length + ' save files');
  return saveList;
}

function CalculateSaveChecksum(data) {
  // Calculate checksum for save data validation
  console.log('CalculateSaveChecksum: Calculating checksum for data');
  
  if (!data) {
    return 0;
  }
  
  // Simple additive checksum for save validation
  var checksum = 0;
  var dataString = JSON.stringify(data);
  
  for (var i = 0; i < dataString.length; i++) {
    checksum = ((checksum << 5) - checksum + dataString.charCodeAt(i)) & 0xFFFFFFFF;
  }
  
  return checksum & 0xFFFFFFFF; // 32-bit checksum
}

function GetCurrentGameState() {
  // Get current game state for saving
  console.log('GetCurrentGameState: Getting current game state');
  
  if (!CSB.d) {
    console.warn('GetCurrentGameState: CSB data not available');
    return null;
  }
  
  return {
    version: 1,
    timestamp: Date.now(),
    party: CSB.d.hero || [],
    dungeonLevel: (CSB.d && CSB.d.dungeonLevel) || 0,
    currentPosition: (CSB.d && CSB.d.currentPosition) ? CSB.d.currentPosition : {x: 0, y: 0},
    gameFlags: (CSB.d && CSB.d.gameFlags) || {},
    miscState: (CSB.d && CSB.d.miscState) || {}
  };
}

function DecompressSaveData(compressed) {
  // Decompress RLE compressed save data
  console.log('DecompressSaveData: Decompressing save data');
  
  if (!compressed) {
    console.warn('DecompressSaveData: No compressed data provided');
    return null;
  }
  
  var decompressed = [];
  var i = 0;
  
  while (i < compressed.length) {
    var count = compressed[i++];
    var char = String.fromCharCode(compressed[i++]);
    
    if (count === 255) {
      // Max count reached, skip to next character
      i += 1;
    } else {
      // Regular character - repeat 'count' times
      for (var j = 0; j < count; j++) {
        decompressed.push(char);
      }
    }
  }
  
  var result = decompressed.join('');
  console.log('DecompressSaveData: Decompressed ' + compressed.length + ' bytes to ' + result.length + ' characters');
  return result;
}

function CreateSaveFile(slot) {
  // Create new save file in specified slot
  console.log('CreateSaveFile: Creating save file in slot ' + slot);
  
  if (!CSB.d || !CSB.d.saveSlots) {
    console.warn('CreateSaveFile: Save data structures not initialized');
    return false;
  }
  
  if (slot < 0 || slot >= 10) {
    console.warn('CreateSaveFile: Invalid slot number ' + slot);
    return false;
  }
  
  // Get current timestamp for save ID
  var timestamp = Date.now();
  var saveId = 'CSB_SAVE_' + slot + '_' + timestamp;
  
  // Create save data structure
  var saveData = {
    version: 1,
    timestamp: timestamp,
    checksum: 0,
    slot: slot,
    gameState: GetCurrentGameState(),
    characters: CSB.d.hero || []
  };
  
  // Calculate checksum
  saveData.checksum = CalculateSaveChecksum(saveData);
  
  // Store save data
  CSB.d.saveSlots[slot] = {
    id: saveId,
    data: saveData,
    timestamp: timestamp
  };
  
  console.log('CreateSaveFile: Save file created with ID ' + saveId);
  return true;
}

function DeleteSaveFile(slot) {
  // Delete save file from specified slot
  console.log('DeleteSaveFile: Deleting save file in slot ' + slot);
  
  if (!CSB.d || !CSB.d.saveSlots) {
    console.warn('DeleteSaveFile: Save data structures not initialized');
    return false;
  }
  
  if (slot < 0 || slot >= 10) {
    console.warn('DeleteSaveFile: Invalid slot number ' + slot);
    return false;
  }
  
  // Remove save file
  if (!CSB.d.saveSlots[slot]) {
    console.warn('DeleteSaveFile: No save file in slot ' + slot);
    return false;
  }
  
  var saveId = CSB.d.saveSlots[slot].id;
  delete CSB.d.saveSlots[slot];
  
  console.log('DeleteSaveFile: Save file ' + saveId + ' deleted');
  return true;
}

function ListSaveFiles() {
  // List all available save files
  console.log('ListSaveFiles: Listing save files');
  
  if (!CSB.d || !CSB.d.saveSlots) {
    console.warn('ListSaveFiles: Save data structures not initialized');
    return [];
  }
  
  var saveList = [];
  
  for (var i = 0; i < 10; i++) {
    if (CSB.d.saveSlots[i]) {
      var save = CSB.d.saveSlots[i];
      saveList.push({
        slot: i,
        id: save.id,
        timestamp: save.timestamp,
        version: save.data.version,
        characters: save.data.characters ? save.data.characters.length : 0,
        dungeonLevel: save.data.gameState.dungeonLevel || 0,
        isCorrupted: ValidateSaveData(save.data) ? false : true,
        age: {
          hours: Math.floor((Date.now() - save.timestamp) / (1000 * 60 * 60)),
          minutes: Math.floor(((Date.now() - save.timestamp) / 1000 / 60) % 60),
          milliseconds: (Date.now() - save.timestamp) % (1000 * 60)
        }
      });
    }
  }
  
  console.log('ListSaveFiles: Found ' + saveList.length + ' save files');
  return saveList;
}

function ValidateCharacterData(character) {
  // Validate individual character data
  if (!character || !character.name || character.name.length === 0) {
    console.warn('ValidateCharacterData: Invalid character name');
    return false;
  }
  
  // Validate stats
  if (character.maxHealth < 0 || character.currentHealth < 0 || character.currentHealth > character.maxHealth) {
    console.warn('ValidateCharacterData: Invalid health values for ' + character.name);
    return false;
  }
  
  // Validate levels and experience
  if (character.level < 1 || character.level > 50) {
    console.warn('ValidateCharacterData: Invalid level for ' + character.name);
    return false;
  }
  
  if (character.experience < 0) {
    console.warn('ValidateCharacterData: Invalid experience for ' + character.name);
    return false;
  }
  
  // Validate inventory
  if (character.inventory && character.inventory.length > 100) {
    console.warn('ValidateCharacterData: Invalid inventory size for ' + character.name);
    return false;
  }
  
  return true;
}

function ValidateGameState(gameState) {
  // Validate overall game state
  console.log('ValidateGameState: Validating game state');
  
  if (!gameState) {
    console.warn('ValidateGameState: No game state provided');
    return false;
  }
  
  // Check essential game data
  if (!gameState.party || !gameState.dungeonLevel || !gameState.currentPosition) {
    console.warn('ValidateGameState: Missing essential game data');
    return false;
  }
  
  // Validate dungeon bounds
  if (gameState.dungeonLevel < 0 || gameState.dungeonLevel >= 20) {
    console.warn('ValidateGameState: Invalid dungeon level');
    return false;
  }
  
  // Validate position bounds
  if (gameState.currentPosition.x < 0 || gameState.currentPosition.x >= 20 ||
      gameState.currentPosition.y < 0 || gameState.currentPosition.y >= 20) {
    console.warn('ValidateGameState: Invalid position');
    return false;
  }
  
  console.log('ValidateGameState: Game state validation successful');
  return true;
}

function CalculateSaveChecksum(data) {
  // Calculate checksum for save data validation
  console.log('CalculateSaveChecksum: Calculating checksum for data');
  
  if (!data) {
    return 0;
  }
  
  // Simple additive checksum for save validation
  var checksum = 0;
  var dataString = JSON.stringify(data);
  
  for (var i = 0; i < dataString.length; i++) {
    checksum = ((checksum << 5) - checksum) + dataString.charCodeAt(i);
  }
  
  return checksum & 0xFFFFFFFF; // 32-bit checksum
}

// ========================================
// Save/Load System Compression Functions
// ========================================

function CompressSaveData(data) {
  // Compress save data to reduce storage space
  console.log('CompressSaveData: Compressing save data');
  
  if (!data) {
    return null;
  }
  
  // Simple RLE compression (Run-Length Encoding)
  var compressed = [];
  var dataString = JSON.stringify(data);
  
  var i = 0;
  while (i < dataString.length) {
    var char = dataString.charAt(i);
    var count = 1;
    
    // Count consecutive characters
    while (i + 1 < dataString.length && dataString.charAt(i + 1) === char) {
      count++;
      i++;
    }
    
    // Add character and count
    compressed.push(char.charCodeAt(0));
    if (count <= 255) {
      compressed.push(count); // Single byte count
    } else {
      compressed.push(255); // Max count indicator
      compressed.push(count - 255);
    }
  }
  
  return compressed;
}

function DecompressSaveData(compressed) {
  // Decompress RLE compressed save data
  console.log('DecompressSaveData: Decompressing save data');
  
  if (!compressed) {
    return null;
  }
  
  var decompressed = [];
  var i = 0;
  
  while (i < compressed.length) {
    var count = compressed[i];
    var char = compressed[i + 1];
    
    if (count === 255) {
      // Extended count indicator
      var extCount = compressed[i + 2];
      if (i + 3 < compressed.length) {
        count = (count << 8) | compressed[i + 2];
        i += 3;
      }
    }
    
    // Add character count times
    for (var j = 0; j < count; j++) {
      decompressed.push(String.fromCharCode(char));
    }
    
    i++;
  }
  
  return decompressed;
}

// ========================================
// Save/Load System File Management - MISSING
// ========================================

function CreateSaveFile(slot) {
  // Create new save file in specified slot
  console.log('CreateSaveFile: Creating save file in slot ' + slot);
  
  if (!CSB.d || !CSB.d.saveSlots) {
    console.warn('CreateSaveFile: Save data structures not initialized');
    return false;
  }
  
  if (slot < 0 || slot >= 10) {
    console.warn('CreateSaveFile: Invalid slot number ' + slot);
    return false;
  }
  
  // Get current timestamp for save ID
  var timestamp = Date.now();
  var saveId = 'CSB_SAVE_' + slot + '_' + timestamp;
  
  // Create save data structure
  var saveData = {
    version: 1,
    timestamp: timestamp,
    checksum: 0,
    slot: slot,
    gameState: GetCurrentGameState(),
    characters: CSB.d.hero || [],
    dungeonLevel: (CSB.d && CSB.d.dungeonLevel) || 0
  };
  
  // Calculate checksum
  saveData.checksum = CalculateSaveChecksum(saveData);
  
  // Store save data
  CSB.d.saveSlots[slot] = {
    id: saveId,
    data: saveData,
    timestamp: timestamp
  };
  
  console.log('CreateSaveFile: Save file created with ID ' + saveId);
  return true;
}

function DeleteSaveFile(slot) {
  // Delete save file from specified slot
  console.log('DeleteSaveFile: Deleting save file in slot ' + slot);
  
  if (!CSB.d || !CSB.d.saveSlots) {
    console.warn('DeleteSaveFile: Save data structures not initialized');
    return false;
  }
  
  if (slot < 0 || slot >= 10) {
    console.warn('DeleteSaveFile: Invalid slot number ' + slot);
    return false;
  }
  
  // Remove save file
  if (!CSB.d.saveSlots[slot]) {
    console.warn('DeleteSaveFile: No save file in slot ' + slot);
    return false;
  }
  
  var saveId = CSB.d.saveSlots[slot].id;
  delete CSB.d.saveSlots[slot];
  
  console.log('DeleteSaveFile: Save file ' + saveId + ' deleted');
  return true;
}

function ListSaveFiles() {
  // List all available save files
  console.log('ListSaveFiles: Listing save files');
  
  if (!CSB.d || !CSB.d.saveSlots) {
    console.warn('ListSaveFiles: Save data structures not initialized');
    return [];
  }
  
  var saveList = [];
  
  for (var i = 0; i < 10; i++) {
    if (CSB.d.saveSlots[i]) {
      var save = CSB.d.saveSlots[i];
      saveList.push({
        slot: i,
        id: save.id,
        timestamp: save.timestamp,
        version: save.data.version,
        characters: save.data.characters ? save.data.characters.length : 0
      });
    }
  }
  
  console.log('ListSaveFiles: Found ' + saveList.length + ' save files');
  return saveList;
}

function GetSaveFileInfo(slot) {
  // Get detailed information about save file
  console.log('GetSaveFileInfo: Getting info for save file in slot ' + slot);
  
  if (!CSB.d || !CSB.d.saveSlots || !CSB.d.saveSlots[slot]) {
    console.warn('GetSaveFileInfo: Invalid slot or save not initialized');
    return null;
  }
  
  var save = CSB.d.saveSlots[slot];
  var age = Date.now() - save.timestamp;
  var ageHours = Math.floor(age / (1000 * 60 * 60)); // Age in hours
  var ageMinutes = Math.floor((age % (1000 * 60 * 60)) / (1000 * 60));
  
  return {
    slot: slot,
    id: save.id,
    timestamp: save.timestamp,
    age: {
      hours: ageHours,
      minutes: ageMinutes,
      milliseconds: age % (1000 * 60)
    },
    version: save.data.version,
    characters: save.data.characters ? save.data.characters.length : 0,
    dungeonLevel: save.data.dungeonLevel || 0,
    isCorrupted: ValidateSaveData(save.data) ? false : true
  };
}

function GetCurrentGameState() {
  // Get current game state for saving
  console.log('GetCurrentGameState: Getting current game state');
  
  if (!CSB.d) {
    console.warn('GetCurrentGameState: CSB data not available');
    return null;
  }
  
  return {
    version: 1,
    timestamp: Date.now(),
    party: CSB.d.hero || [],
    dungeonLevel: (CSB.d && CSB.d.dungeonLevel) || 0,
    currentPosition: (CSB.d && CSB.d.currentPosition) ? CSB.d.currentPosition : {x: 0, y: 0},
    gameFlags: (CSB.d && CSB.d.gameFlags) || {},
    miscState: (CSB.d && CSB.d.miscState) || {}
  };
}

// ========================================
// Export All Functions to CSB Namespace
// ========================================

// Core validation functions
CSB.ValidateSaveData = ValidateSaveData;
CSB.ValidatePartyData = ValidatePartyData;
CSB.ValidateCharacterData = ValidateCharacterData;
CSB.ValidateGameState = ValidateGameState;

// Checksum functions
CSB.CalculateSaveChecksum = CalculateSaveChecksum;
CSB.VerifySaveChecksum = VerifySaveChecksum;

// Compression functions
CSB.CompressSaveData = CompressSaveData;
CSB.DecompressSaveData = DecompressSaveData;

// File management functions
CSB.CreateSaveFile = CreateSaveFile;
CSB.LoadSaveFile = LoadSaveFile;
CSB.LoadGameState = LoadGameState;

// Enhanced operations
CSB.BackupSaveFile = BackupSaveFile;
CSB.RestoreBackup = RestoreBackup;
CSB.ExportSaveFile = ExportSaveFile;
CSB.ImportSaveFile = ImportSaveFile;

// Existing exports
CSB.GetCurrentGameState = GetCurrentGameState;
CSB.ListSaveFiles = ListSaveFiles;
CSB.GetSaveFileInfo = GetSaveFileInfo;
CSB.DeleteSaveFile = DeleteSaveFile;
}

