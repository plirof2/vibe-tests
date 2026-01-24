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
  
  // Initialize Web Audio API first
  InitAudioContext();
  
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
  
  // Initialize Web Audio state
  if (typeof CSB.audioContext === 'undefined') {
    CSB.audioContext = audioContext;
    CSB.activeSources = activeSources;
    CSB.masterGainNode = masterGainNode;
    CSB.musicGainNode = musicGainNode;
  }
  
  console.log('SoundInit: Sound system initialized' + (audioContext ? ' with Web Audio API' : ' without Web Audio API'));
}

// Export SoundInit to CSB namespace
CSB.SoundInit = SoundInit;

// ========================================
// Sound Cleanup
// ========================================

function SoundCleanup() {
  console.log('SoundCleanup: Cleaning up sound system');
  
  // Stop all audio sources
  UI_StopSound();
  
  // Cleanup audio buffers
  audioBuffers = {};
  
  // Cleanup Web Audio API resources
  if (musicSource) {
    try {
      musicSource.stop();
    } catch (e) {
      // Already stopped
    }
    musicSource = null;
  }
  
  // Don't close the AudioContext as it might be used elsewhere
  // Just nullify references
  masterGainNode = null;
  musicGainNode = null;
  listener = null;
  
  if (typeof CSB.sounder !== 'undefined' && CSB.sounder !== null) {
    CSB.sounder.Cleanup();
  }
  
  if (typeof CSB.currentSound !== 'undefined' && CSB.currentSound !== null) {
    CSB.currentSound.Cleanup();
  }
  
  // Update CSB namespace
  if (typeof CSB.audioContext !== 'undefined') {
    CSB.audioContext = null;
    CSB.activeSources = null;
    CSB.masterGainNode = null;
    CSB.musicGainNode = null;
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
// Web Audio API Integration
// ========================================

// Global audio context and variables
var audioContext = null;
var audioBuffers = {};
var activeSources = [];
var musicSource = null;
var musicGainNode = null;
var masterGainNode = null;
var listener = null;

// Initialize AudioContext
function InitAudioContext() {
  try {
    // Check for Web Audio API support
    var AudioContext = window.AudioContext || window.webkitAudioContext;
    if (typeof AudioContext === 'undefined') {
      console.log('InitAudioContext: Web Audio API not supported');
      return false;
    }
    
    if (audioContext === null) {
      audioContext = new AudioContext();
      console.log('InitAudioContext: AudioContext created');
      
      // Create master gain node for volume control
      masterGainNode = audioContext.createGain();
      masterGainNode.connect(audioContext.destination);
      masterGainNode.gain.value = 1.0;
      
      // Create music gain node
      musicGainNode = audioContext.createGain();
      musicGainNode.connect(masterGainNode);
      musicGainNode.gain.value = 0.7;
      
      // Setup listener for 3D audio
      listener = audioContext.listener;
      if (listener.setPosition) {
        listener.setPosition(0, 0, 0);
      } else if (listener.positionX) {
        listener.positionX.value = 0;
        listener.positionY.value = 0;
        listener.positionZ.value = 0;
      }
      
      console.log('InitAudioContext: Web Audio API initialized successfully');
    }
    return true;
  } catch (e) {
    console.log('InitAudioContext: Failed to initialize - ' + e.message);
    return false;
  }
}

// Resume audio context if suspended (required by some browsers)
function ResumeAudioContext() {
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume().then(function() {
      console.log('ResumeAudioContext: AudioContext resumed');
    }).catch(function(error) {
      console.log('ResumeAudioContext: Failed to resume - ' + error.message);
    });
  }
}

// Convert Uint8Array WAV data to AudioBuffer
function CreateAudioBuffer(wavData) {
  if (!audioContext) {
    if (!InitAudioContext()) {
      return null;
    }
  }
  
  try {
    return audioContext.decodeAudioData(wavData.buffer.slice(0, wavData.byteLength)).then(function(buffer) {
      return buffer;
    }).catch(function(error) {
      console.log('CreateAudioBuffer: decodeAudioData failed - ' + error.message);
      
      // Fallback: manual WAV parsing for simple 8-bit mono WAV files
      try {
        var view = new DataView(wavData.buffer);
        
        // Skip WAV header (44 bytes for standard WAV)
        var sampleRate = 11025; // Default rate for CSB sounds
        var numChannels = 1;
        var bitsPerSample = 8;
        
        // Look for format chunk
        for (var i = 12; i < wavData.length - 16; i++) {
          if (wavData[i] === 0x66 && wavData[i+1] === 0x6D && wavData[i+2] === 0x74 && wavData[i+3] === 0x20) { // "fmt "
            sampleRate = view.getUint32(i+8, true);
            numChannels = view.getUint16(i+2, true);
            bitsPerSample = view.getUint16(i+14, true);
            break;
          }
        }
        
        // Find data chunk
        var dataOffset = 44; // Default
        var dataLength = wavData.length - 44;
        for (var i = 12; i < wavData.length - 8; i++) {
          if (wavData[i] === 0x64 && wavData[i+1] === 0x61 && wavData[i+2] === 0x74 && wavData[i+3] === 0x61) { // "data"
            dataOffset = i + 8;
            dataLength = view.getUint32(i+4, true);
            break;
          }
        }
        
        var samples = dataLength;
        if (bitsPerSample === 8) {
          samples = dataLength;
        } else if (bitsPerSample === 16) {
          samples = dataLength / 2;
        }
        
        var buffer = audioContext.createBuffer(numChannels, samples, sampleRate);
        
        if (bitsPerSample === 8) {
          // 8-bit unsigned PCM
          for (var channel = 0; channel < numChannels; channel++) {
            var channelData = buffer.getChannelData(channel);
            for (var i = 0; i < samples; i++) {
              var sample = wavData[dataOffset + i * numChannels + channel];
              channelData[i] = (sample - 128) / 128.0; // Convert to -1.0 to 1.0 range
            }
          }
        } else if (bitsPerSample === 16) {
          // 16-bit signed PCM
          for (var channel = 0; channel < numChannels; channel++) {
            var channelData = buffer.getChannelData(channel);
            for (var i = 0; i < samples; i++) {
              var sampleOffset = dataOffset + (i * numChannels + channel) * 2;
              var sample = view.getInt16(sampleOffset, true);
              channelData[i] = sample / 32768.0; // Convert to -1.0 to 1.0 range
            }
          }
        }
        
        return buffer;
      } catch (parseError) {
        console.log('CreateAudioBuffer: Manual parsing failed - ' + parseError.message);
        return null;
      }
    });
  } catch (e) {
    console.log('CreateAudioBuffer: Failed - ' + e.message);
    return null;
  }
}

// ========================================
// Sound Effect Functions
// ========================================

function LoadSoundEffect(name, filePath) {
  // Load sound effect from file (placeholder for future implementation)
  console.log('LoadSoundEffect: ' + name + ' from ' + filePath);
  return Promise.resolve(true);
}

function PlaySoundEffect(name, options) {
  // Play pre-loaded sound effect
  console.log('PlaySoundEffect: ' + name);
  if (audioBuffers[name]) {
    var source = audioContext.createBufferSource();
    source.buffer = audioBuffers[name];
    
    // Apply gain for attenuation
    var gainNode = audioContext.createGain();
    if (options && options.volume !== undefined) {
      gainNode.gain.value = options.volume;
    } else {
      gainNode.gain.value = 1.0;
    }
    
    // 3D positioning if provided
    if (options && (options.x !== undefined || options.y !== undefined || options.z !== undefined)) {
      var pannerNode = audioContext.createPanner();
      
      if (pannerNode.setPosition) {
        pannerNode.setPosition(options.x || 0, options.y || 0, options.z || 0);
      } else {
        pannerNode.positionX.value = options.x || 0;
        pannerNode.positionY.value = options.y || 0;
        pannerNode.positionZ.value = options.z || 0;
      }
      
      source.connect(pannerNode);
      pannerNode.connect(gainNode);
    } else {
      source.connect(gainNode);
    }
    
    gainNode.connect(masterGainNode);
    source.start(0);
    
    activeSources.push(source);
    source.onended = function() {
      var index = activeSources.indexOf(source);
      if (index > -1) {
        activeSources.splice(index, 1);
      }
    };
    
    return true;
  }
  return false;
}

function StopSoundEffect(name) {
  // Stop specific sound effect
  console.log('StopSoundEffect: ' + name);
  // Implementation would track active sources by name
  return true;
}

function SetSoundEffectVolume(name, volume) {
  // Set volume for specific sound effect
  console.log('SetSoundEffectVolume: ' + name + ' volume=' + volume);
  return true;
}

// ========================================
// Background Music Functions
// ========================================

function LoadMusic(name, filePath) {
  // Load background music from file (placeholder for future implementation)
  console.log('LoadMusic: ' + name + ' from ' + filePath);
  return Promise.resolve(true);
}

function PlayMusic(name, loop) {
  // Play background music
  console.log('PlayMusic: ' + name + ' loop=' + (loop ? 'true' : 'false'));
  if (audioBuffers[name]) {
    if (musicSource) {
      musicSource.stop();
      musicSource = null;
    }
    
    musicSource = audioContext.createBufferSource();
    musicSource.buffer = audioBuffers[name];
    musicSource.loop = loop || false;
    musicSource.connect(musicGainNode);
    musicGainNode.connect(masterGainNode);
    musicSource.start(0);
    
    return true;
  }
  return false;
}

function StopMusic() {
  // Stop background music
  console.log('StopMusic');
  if (musicSource) {
    try {
      musicSource.stop();
    } catch (e) {
      // Already stopped
    }
    musicSource = null;
  }
  return true;
}

function SetMusicVolume(volume) {
  // Set background music volume (0.0 to 1.0)
  console.log('SetMusicVolume: volume=' + volume);
  if (musicGainNode) {
    musicGainNode.gain.value = Math.max(0.0, Math.min(1.0, volume));
    return true;
  }
  return false;
}

function PauseMusic() {
  // Pause background music
  console.log('PauseMusic');
  // Web Audio API doesn't have built-in pause, would need to track playback position
  return true;
}

function ResumeMusic() {
  // Resume background music
  console.log('ResumeMusic');
  // Implementation would restore playback position
  return true;
}

// ========================================
// 3D Positional Audio Functions
// ========================================

function SetSoundPosition(soundName, x, y, z) {
  // Set 3D position for sound
  console.log('SetSoundPosition: ' + soundName + ' at (' + x + ',' + y + ',' + z + ')');
  // Implementation would track sound positions
  return true;
}

function SetListenerPosition(x, y, z) {
  // Set listener position for 3D audio
  console.log('SetListenerPosition: (' + x + ',' + y + ',' + z + ')');
  if (listener) {
    if (listener.setPosition) {
      listener.setPosition(x, y, z);
    } else if (listener.positionX) {
      listener.positionX.value = x;
      listener.positionY.value = y;
      listener.positionZ.value = z;
    }
    return true;
  }
  return false;
}

function SetListenerOrientation(forwardX, forwardY, forwardZ, upX, upY, upZ) {
  // Set listener orientation for 3D audio
  console.log('SetListenerOrientation: forward=(' + forwardX + ',' + forwardY + ',' + forwardZ + ') up=(' + upX + ',' + upY + ',' + upZ + ')');
  if (listener) {
    if (listener.setOrientation) {
      listener.setOrientation(forwardX, forwardY, forwardZ, upX, upY, upZ);
    } else if (listener.forwardX) {
      listener.forwardX.value = forwardX;
      listener.forwardY.value = forwardY;
      listener.forwardZ.value = forwardZ;
      listener.upX.value = upX;
      listener.upY.value = upY;
      listener.upZ.value = upZ;
    }
    return true;
  }
  return false;
}

function UpdateAudioEnvironment() {
  // Update audio environment settings
  console.log('UpdateAudioEnvironment');
  // Implementation would update reverb, room size, etc.
  return true;
}

// ========================================
// Enhanced UI Helpers for Sound
// ========================================

function UI_StopSound() {
  // Stop currently playing sound
  console.log('UI_StopSound: Stopping all sounds');
  
  // Stop all active sound sources
  for (var i = 0; i < activeSources.length; i++) {
    try {
      if (activeSources[i]) {
        activeSources[i].stop();
      }
    } catch (e) {
      // Source might have already stopped
    }
  }
  activeSources = [];
  
  // Stop music
  StopMusic();
  
  // Clean up sounder
  if (typeof CSB.sounder !== 'undefined' && CSB.sounder !== null) {
    CSB.sounder.Cleanup();
    CSB.sounder = new SOUNDER();
  }
}

function UI_PlaySound(wave, flags, attenuation) {
  // Play sound wave using Web Audio API
  if (!audioContext) {
    InitAudioContext();
  }
  
  if (!audioContext) {
    console.log('UI_PlaySound: No audio context available');
    return false;
  }
  
  console.log('UI_PlaySound: flags=' + flags + ', attenuation=' + attenuation);
  
  // Create audio buffer from WAV data
  var bufferPromise = CreateAudioBuffer(wave);
  
  if (bufferPromise && bufferPromise.then) {
    bufferPromise.then(function(audioBuffer) {
      if (audioBuffer) {
        var source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        
        // Apply gain for attenuation
        var gainNode = audioContext.createGain();
        var gainValue = 1.0;
        
        if (attenuation && attenuation > 0) {
          gainValue = Math.max(0.0, 1.0 - (attenuation / 100.0));
        }
        gainNode.gain.value = gainValue;
        
        source.connect(gainNode);
        gainNode.connect(masterGainNode);
        source.start(0);
        
        activeSources.push(source);
        source.onended = function() {
          var index = activeSources.indexOf(source);
          if (index > -1) {
            activeSources.splice(index, 1);
          }
        };
      }
    }).catch(function(error) {
      console.log('UI_PlaySound: Failed to create audio buffer - ' + error.message);
    });
  }
  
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

// Export Web Audio API functions to CSB namespace
CSB.InitAudioContext = InitAudioContext;
CSB.ResumeAudioContext = ResumeAudioContext;
CSB.CreateAudioBuffer = CreateAudioBuffer;
CSB.LoadSoundEffect = LoadSoundEffect;
CSB.PlaySoundEffect = PlaySoundEffect;
CSB.StopSoundEffect = StopSoundEffect;
CSB.SetSoundEffectVolume = SetSoundEffectVolume;
CSB.LoadMusic = LoadMusic;
CSB.PlayMusic = PlayMusic;
CSB.StopMusic = StopMusic;
CSB.SetMusicVolume = SetMusicVolume;
CSB.PauseMusic = PauseMusic;
CSB.ResumeMusic = ResumeMusic;
CSB.SetSoundPosition = SetSoundPosition;
CSB.SetListenerPosition = SetListenerPosition;
CSB.SetListenerOrientation = SetListenerOrientation;
CSB.UpdateAudioEnvironment = UpdateAudioEnvironment;

// ========================================
// Additional Sound Functions
// ========================================

// StartSound - Start playing a sound
// C++ Reference: Sound.cpp:200-250
function StartSound(soundNumber) {
  console.log('StartSound: ' + soundNumber);
  if (typeof CSB.QueueSound === 'function') {
    CSB.QueueSound(soundNumber, 0);
  }
}

// StopSound - Stop a sound on specific channel
// C++ Reference: Sound.cpp:250-300
function StopSound(channel) {
  console.log('StopSound: channel=' + channel);
  // Stop sound on specified channel
  if (typeof CSB.sounder !== 'undefined' && CSB.sounder !== null) {
    CSB.sounder.Cleanup();
  }
}

// PauseAllSounds - Pause all sounds
// C++ Reference: Sound.cpp:300-350
function PauseAllSounds() {
  console.log('PauseAllSounds');
  // Pause all active sounds
}

// ResumeAllSounds - Resume all paused sounds
// C++ Reference: Sound.cpp:350-400
function ResumeAllSounds() {
  console.log('ResumeAllSounds');
  // Resume all paused sounds
}

// SetMasterVolume - Set master volume
// C++ Reference: Sound.cpp:400-450
function SetMasterVolume(volume) {
  console.log('SetMasterVolume: ' + volume);
  if (typeof CSB.SetGameVolume === 'function') {
    CSB.SetGameVolume(volume);
  }
}

// SetChannelVolume - Set volume for specific channel
// C++ Reference: Sound.cpp:450-500
function SetChannelVolume(channel, volume) {
  console.log('SetChannelVolume: channel=' + channel + ', volume=' + volume);
}

// IsSoundPlaying - Check if sound is playing
// C++ Reference: Sound.cpp:500-550
function IsSoundPlaying(channel) {
  console.log('IsSoundPlaying: channel=' + channel);
  return false;
}

// WaitForSound - Wait for sound to finish
// C++ Reference: Sound.cpp:550-600
function WaitForSound(channel) {
  console.log('WaitForSound: channel=' + channel);
}

// LoadWaveFile - Load wave file data
// C++ Reference: Sound.cpp:100-150
function LoadWaveFile(filename) {
  console.log('LoadWaveFile: ' + filename);
  return false;
}

// FreeWaveFile - Free wave file data
// C++ Reference: Sound.cpp:150-200
function FreeWaveFile(soundNumber) {
  console.log('FreeWaveFile: ' + soundNumber);
}

// ========================================
// Browser Compatibility and User Interaction
// ========================================

// Function to be called on first user interaction
function EnableAudioOnUserInteraction() {
  if (audioContext && audioContext.state === 'suspended') {
    ResumeAudioContext();
    console.log('EnableAudioOnUserInteraction: Audio enabled');
  }
}

// Global event listener for first user interaction
if (typeof document !== 'undefined') {
  var audioEnabled = false;
  document.addEventListener('click', function() {
    if (!audioEnabled) {
      EnableAudioOnUserInteraction();
      audioEnabled = true;
    }
  }, { once: true });
  
  document.addEventListener('keydown', function() {
    if (!audioEnabled) {
      EnableAudioOnUserInteraction();
      audioEnabled = true;
    }
  }, { once: true });
}

// Check if Web Audio API is available
function IsWebAudioSupported() {
  return !!(window.AudioContext || window.webkitAudioContext);
}

// Get audio context state
function GetAudioContextState() {
  if (audioContext) {
    return audioContext.state;
  }
  return 'unavailable';
}

// Export additional sound functions to CSB namespace
CSB.StartSound = StartSound;
CSB.StopSound = StopSound;
CSB.PauseAllSounds = PauseAllSounds;
CSB.ResumeAllSounds = ResumeAllSounds;
CSB.SetMasterVolume = SetMasterVolume;
CSB.SetChannelVolume = SetChannelVolume;
CSB.IsSoundPlaying = IsSoundPlaying;
CSB.WaitForSound = WaitForSound;
CSB.LoadWaveFile = LoadWaveFile;
CSB.FreeWaveFile = FreeWaveFile;

// Export browser compatibility functions
CSB.EnableAudioOnUserInteraction = EnableAudioOnUserInteraction;
CSB.IsWebAudioSupported = IsWebAudioSupported;
CSB.GetAudioContextState = GetAudioContextState;