// Sound.cpp - Sound System

var CSB = CSB || {};

// Volume constants
CSB.VOLUME_OFF = 0;
CSB.VOLUME_1 = 1;
CSB.VOLUME_2 = 2;
CSB.VOLUME_FULL = 3;

CSB.MAXWAVE = 1;

function SNDHEAD() {
  this.byte0 = new Uint8Array(4);
  this.Size = 0;
  this.byte8 = new Uint8Array(8);
  this.int16 = 0;
  this.wFormatTag = 0;
  this.nChannels = 0;
  this.nSamplesPerSecond = 0;
  this.nAvgBytesPerSecond = 0;
  this.nBlockAlign = 0;
  this.wBitsPerSample = 0;
  this.byte50 = new Uint8Array(4);
  this.numSamples54 = 0;
  this.sample58 = null;
}

var ChannelA = 0, ChannelB = 0, ChannelC = 0;
var SampleCount = 0;
var SampleRepeat = 0;
var SamplePointer = null;

CSB.volTable = new Uint8Array(256);
var curVol = -1;

CSB.SoundDecode = function(pGraphic, numSample, volume) {
  var wav = new Uint8Array(numSample);
  var n = numSample;
  var pN = new Uint8Array(pGraphic);
  var pW = 0;
  var even = true;

  if (curVol !== volume) {
    for (var k = 0; k < 128; k++) {
      CSB.volTable[k] = Math.floor((k - 128 - volume / 2) / volume + 128);
    }
    for (var k = 128; k < 256; k++) {
      CSB.volTable[k] = Math.floor((k - 128 + volume / 2) / volume + 128);
    }
    curVol = volume;
  }

  while (n > 0) {
    var sample;
    if (even) {
      sample = pN[0] & 0xf0;
      even = false;
    } else {
      sample = (pN[0] << 4) & 0xf0;
      pN++;
      even = true;
    }

    if (sample !== 0) {
      wav[pW++] = CSB.volTable[sample];
      n--;
    } else {
      var repeat = 0;
      var nibble;
      for (;;) {
        if (even) {
          nibble = pN[0] >> 4;
          even = false;
        } else {
          nibble = pN[0] & 0x0f;
          pN++;
          even = true;
        }
        repeat = (repeat << 3) | (nibble & 7);
        if ((nibble & 8) === 0) break;
      }
      repeat += 3;
      if (repeat > n) repeat = n;
      n -= repeat;
      var lastSample = wav[pW - 1];
      for (var i = 0; i < repeat; i++) {
        wav[pW++] = lastSample;
      }
    }
  }

  return wav;
};

function SOUNDDATA() {
  this.m_sound = null;
  this.m_soundNum = -1;
  this.m_size = -1;
}

SOUNDDATA.prototype.Allocate = function(numSample) {
  if (this.m_sound !== null) UI_free(this.m_sound);
  this.m_sound = new Uint8Array(numSample);
};

SOUNDDATA.prototype.ReadSound = function(soundNum) {
  if (!SOUNDDATA._firstTime) {
    SOUNDDATA._firstTime = true;
  }
  var firstTime = SOUNDDATA._firstTime;
  var numSample;
  var fileData = ReadCSBgraphic(
    CGT_Sound,
    soundNum,
    44,
    null,
    true,
    MALLOC122
  );

  if (fileData.m === null) {
    if (!firstTime) return false;
    firstTime = false;
    SOUNDDATA._firstTime = false;
    UI_MessageBox("Cannot find Sound", "error", MESSAGE_OK);
    return false;
  }

  var fileSize = fileData.size;
  for (var i = 0, prevByte = 0; i < fileSize; i++) {
    var temp = fileData.m[i];
    fileData.m[i] = (fileData.m[i] + prevByte) & 0xff;
    prevByte = temp;
  }

  numSample = fileData.m[40] | (fileData.m[41] << 8) | (fileData.m[42] << 16) | (fileData.m[43] << 24);
  if (numSample + 44 > fileSize) {
    UI_MessageBox("Sound too short", "error", MESSAGE_OK);
    return false;
  }

  this.Allocate(numSample);
  this.m_size = numSample;
  this.m_sound.set(fileData.m.subarray(44, 44 + numSample));
  return true;
};

SOUNDDATA._firstTime = true;

SOUNDDATA.prototype.Decode = function(volume) {
  var wavSize = this.m_size + 58;
  var wav = new Uint8Array(wavSize);
  var wavView = new DataView(wav.buffer);

  if (curVol !== volume) {
    for (var i = 0; i < 128; i++) {
      CSB.volTable[i] = Math.floor((i - 128 - volume / 2) / volume + 128);
    }
    for (var i = 128; i < 256; i++) {
      CSB.volTable[i] = Math.floor((i - 128 + volume / 2) / volume + 128);
    }
    curVol = volume;
  }

  wav.set([0x52, 0x49, 0x46, 0x46], 0);
  wavView.setUint32(4, wavSize - 8, true);
  wav.set([0x57, 0x41, 0x56, 0x45, 0x66, 0x6d, 0x74, 0x20], 8);
  wavView.setUint32(16, 16, true);
  wavView.setUint16(20, 1, true);
  wavView.setUint16(22, 1, true);
  wavView.setUint32(24, 11025, true);
  wavView.setUint32(28, 11025, true);
  wavView.setUint16(32, 1, true);
  wavView.setUint16(34, 8, true);
  wav.set([0x64, 0x61, 0x74, 0x61], 36);
  wavView.setUint32(40, this.m_size, true);

  for (var i = 0; i < this.m_size; i++) {
    wav[58 + i] = CSB.volTable[this.m_sound[i]];
  }

  return wav;
};

SOUNDDATA.prototype.Cleanup = function() {
  if (this.m_sound !== null) {
    UI_free(this.m_sound);
    this.m_sound = null;
  }
};

function SOUNDER() {
  this.m_wave = new Array(CSB.MAXWAVE);
  for (var i = 0; i < CSB.MAXWAVE; i++) {
    this.m_wave[i] = null;
  }
  this.m_toFree = null;
  this.m_attenuation = new Int32Array(CSB.MAXWAVE);
}

SOUNDER.prototype.Cleanup = function() {
  if (this.m_toFree !== null) UI_free(this.m_toFree);
  this.m_toFree = null;

  if (this.m_wave[0] !== null) {
    UI_StopSound();
    UI_free(this.m_wave[0]);
    this.m_wave[0] = null;
  }

  for (var i = 1; i < CSB.MAXWAVE; i++) {
    if (this.m_wave[i] !== null) {
      UI_free(this.m_wave[i]);
      this.m_wave[i] = null;
    }
  }
};

SOUNDER.prototype.CheckQueue = function() {
  if (this.m_wave[1] !== null) {
    if (UI_PlaySound(this.m_wave[1], SOUND_ASYNC | SOUND_MEMORY, this.m_attenuation[1])) {
      if (this.m_toFree !== null) {
        UI_free(this.m_toFree);
      }
      this.m_toFree = this.m_wave[0];
      for (var i = 0; i < CSB.MAXWAVE - 1; i++) {
        this.m_wave[i] = this.m_wave[i + 1];
        this.m_attenuation[i] = this.m_attenuation[i + 1];
      }
      this.m_wave[CSB.MAXWAVE - 1] = null;
    }
    for (var i = 1; i < CSB.MAXWAVE; i++) {
      if (this.m_wave[i] === null) break;
    }
    return i - 1;
  }
  return 0;
};

SOUNDER.prototype.AddWave = function(wave, attenuation) {
  if (this.m_wave[0] === null) {
    this.m_wave[0] = wave;
    this.m_attenuation[0] = attenuation;
    UI_PlaySound(this.m_wave[0], SOUND_ASYNC | SOUND_MEMORY, this.m_attenuation[0]);
    return;
  }

  for (var i = 0; i < CSB.MAXWAVE; i++) {
    if (this.m_wave[i] === null) {
      this.m_wave[i] = wave;
      this.m_attenuation[i] = attenuation;
      return;
    }
  }
  UI_free(wave);
};

SOUNDER.prototype.Sound = function(wave, attenuation, size) {
  if (VBLMultiplier !== 1) {
    UI_free(wave);
    return;
  }

  this.CheckQueue();
  this.AddWave(wave, attenuation, size);
  this.CheckQueue();
};

CSB.sounder = new SOUNDER();
CSB.currentSound = new SOUNDDATA();

CSB.StartSound = function(SoundBytes, highVolume) {
  if (SoundBytes === null) {
    CSB.sounder.Cleanup();
    return;
  }
  if (gameVolume === VOLUME_OFF) return;
  if (NoSound) return;

  var size = LE16(wordGear(SoundBytes));
  var volume = 1;
  if (highVolume === 0) volume = 18;
  volume *= volumeTable[gameVolume].divisor;
  var Wave = CSB.SoundDecode(SoundBytes + 2, size, volume);
  CSB.sounder.Sound(Wave, volumeTable[gameVolume].attenuation, size);
};

CSB.SoundFilter = function(soundNumber, highVolume, soundLocr) {
  var filterActive = false;

  var key = (EDT_SpecialLocations << 24) | ESL_SOUNDFILTER;
  var len = expool.Locate(key);
  if (len > 0) {
    var obj = FindFirstObject(soundLocr.l, soundLocr.x, soundLocr.y);
    while (obj !== RNeof) {
      var objectDB = obj.dbType();
      if (objectDB === dbACTUATOR) {
        var pActuator = GetRecordAddressDB3(obj);
        var actuatorType = pActuator.actuatorType();
        if (actuatorType === 47) {
          var currentLevel = d.LoadedLevel;
          LoadLevel(soundLocr.l);
          var timer = new TIMER();
          timer.timerUByte9(0);
          timer.timerUByte8(0);
          timer.timerUByte7(soundLocr.y);
          timer.timerUByte6(soundLocr.x);
          timer.Time(soundLocr.l << 24);

          pDSAparameters[1 + 0] = soundNumber + 1;
          pDSAparameters[1 + 1] = highVolume;
          pDSAparameters[1 + 2] = 0;
          pDSAparameters[1 + 3] = soundLocr.l;
          pDSAparameters[1 + 4] = soundLocr.x;
          pDSAparameters[1 + 5] = soundLocr.y;
          pDSAparameters[1 + 6] = gameVolume;
          pDSAparameters[1 + 7] = NoSound;
          pDSAparameters[1 + 8] = 100;
          pDSAparameters[0] = 9;
          filterActive = true;

          var dsaVars = new DSAVARS();
          ProcessDSAFilter(obj, timer, soundLocr, null, dsaVars);
          LoadLevel(currentLevel);
          break;
        }
      }
      obj = GetDBRecordLink(obj);
    }
  }

  if (filterActive) {
    filterActive = false;
    return 0;
  }
  return 1;
};

CSB.CheckSoundQueue = function() {
  return CSB.sounder.CheckQueue();
};

CSB.PlayCustomSound = function(soundNum, volume) {
  if (soundNum < 0) {
    soundNum = -soundNum - 1;
    if (soundNum > 21) return;
    var pSound = d.sound1772[soundNum];
    CSB.StartSound(GetBasicGraphicAddress(pSound.word0 | 0x8000), pSound.byte3, volume);
  } else {
    if (!CSB.currentSound.ReadSound(soundNum)) return;
    if (gameVolume === VOLUME_OFF) return;
    if (NoSound) return;
    var wav = CSB.currentSound.Decode(volume ? volume : 1);
    CSB.sounder.Sound(wav, volume + volumeTable[gameVolume].attenuation, CSB.currentSound.m_size);
  }
};

// ========================================
// Sound Init - Initialize sound system
// ========================================

function SoundInit() {
  console.log('SoundInit: Initializing sound system');
  
  // Initialize volume table
  if (typeof CSB.volumeTable === 'undefined' || CSB.volumeTable.length === 0) {
    CSB.volumeTable = [
      { divisor: 32, attenuation: 0 },    // VOLUME_OFF
      { divisor: 4, attenuation: 8 },     // VOLUME_1
      { divisor: 2, attenuation: 4 },     // VOLUME_2
      { divisor: 1, attenuation: 0 }      // VOLUME_FULL
    ];
    CSB.gameVolume = 3; // VOLUME_FULL
  }
  
  // Initialize volTable for decoding
  CSB.volTable = new Uint8Array(256);
  for (var i = 0; i < 256; i++) {
    CSB.volTable[i] = i;
  }
  
  curVol = -1;
  
  // Initialize sounder
  if (typeof CSB.sounder === 'undefined') {
    CSB.sounder = new SOUNDER();
  }
  
  if (typeof CSB.currentSound === 'undefined') {
    CSB.currentSound = new SOUNDDATA();
  }
  
  console.log('SoundInit: Sound system initialized');
}

// Export SoundInit to CSB namespace
CSB.SoundInit = SoundInit;

// ========================================
// Sound Cleanup
// ========================================

function SoundCleanup() {
  console.log('SoundCleanup: Cleaning up sound system');
  
  if (typeof CSB.sounder !== 'undefined' && CSB.sounder !== null) {
    CSB.sounder.Cleanup();
  }
  
  if (typeof CSB.currentSound !== 'undefined' && CSB.currentSound !== null) {
    CSB.currentSound.Cleanup();
  }
  
  console.log('SoundCleanup: Sound system cleaned up');
}

function QueueSound(soundNumber, highVolume, soundLocr) {
  // Queue a sound to play
  if (!CSB.d || CSB.d.gameState !== 2) {
    return;
  }
  
  if (CSB.NoSound) {
    return;
  }
  
  if (CSB.gameVolume === 0) {
    return; // VOLUME_OFF
  }
  
  if (typeof CSB.SoundFilter === 'function') {
    if (!CSB.SoundFilter(soundNumber, highVolume, soundLocr)) {
      return;
    }
  }
  
  if (typeof CSB.PlayCustomSound === 'function') {
    CSB.PlayCustomSound(soundNumber, highVolume);
  }
}

function SetGameVolume(volume) {
  // Set game volume level
  if (volume >= 0 && volume <= 3) {
    CSB.gameVolume = volume;
    console.log('SetGameVolume: Volume set to ' + volume);
  }
}

function GetGameVolume() {
  // Get current game volume
  return CSB.gameVolume || 3;
}

function ToggleMute() {
  // Toggle mute/unmute
  if (CSB.gameVolume === 0) {
    SetGameVolume(3); // Unmute to full
    return false;
  } else {
    SetGameVolume(0); // Mute
    return true;
  }
}

function StopAllSounds() {
  // Stop all currently playing sounds
  if (typeof CSB.sounder !== 'undefined' && CSB.sounder !== null) {
    CSB.sounder.Cleanup();
    CSB.sounder = new SOUNDER();
  }
}

// Export additional sound functions to CSB namespace
CSB.SoundCleanup = SoundCleanup;
CSB.QueueSound = QueueSound;
CSB.SetGameVolume = SetGameVolume;
CSB.GetGameVolume = GetGameVolume;
CSB.ToggleMute = ToggleMute;
CSB.StopAllSounds = StopAllSounds;

// ========================================
// UI Helpers for Sound (stubs)
// ========================================

function UI_StopSound() {
  // Stop currently playing sound
  if (typeof CSB.sounder !== 'undefined' && CSB.sounder !== null) {
    CSB.sounder.Cleanup();
    CSB.sounder = new SOUNDER();
  }
}

function UI_PlaySound(wave, flags, attenuation) {
  // Play sound wave
  console.log('UI_PlaySound: flags=' + flags + ', attenuation=' + attenuation);
  return true;
}

function UI_MessageBox(message, title, buttons) {
  // Show message box
  console.log('UI_MessageBox: ' + title + ' - ' + message);
  alert(title + '\n' + message);
}

function UI_free(pointer) {
  // Free memory (no-op in JavaScript with GC)
  if (pointer !== null && pointer !== undefined) {
    pointer = null;
  }
}

// UI function constants
var SOUND_ASYNC = 0x01;
var SOUND_MEMORY = 0x02;
var MESSAGE_OK = 1;

// Export UI helper functions to CSB namespace
CSB.UI_StopSound = UI_StopSound;
CSB.UI_PlaySound = UI_PlaySound;
CSB.UI_MessageBox = UI_MessageBox;
CSB.UI_free = UI_free;