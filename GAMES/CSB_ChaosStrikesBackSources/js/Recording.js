// Recording.cpp - Recording and Playback System

var CSB = CSB || {};

var firstVersionWarning = true;
var firstGraphicsWarning = true;
var firstCSBgraphicsWarning = true;
var checkDungeonSignature = true;
var firstDungeonWarning = true;

function TABLE(size) {
  this.m_entsize = size;
  this.m_table = null;
  this.m_used = 0;
  this.m_allocated = 3;
  this.MakeRoom();
}

TABLE.prototype.Clear = function() {
  this.m_used = 0;
  this.m_allocated = 3;
};

TABLE.prototype.MakeRoom = function() {
  if (this.m_used < this.m_allocated) return;
  this.m_allocated = Math.floor(this.m_allocated * 5 / 4) + 1;
  this.m_table = new Int32Array(this.m_allocated * this.m_entsize);
};

TABLE.prototype.Add = function(a, b, c) {
  if (this.m_entsize !== 3) {
    throw new Error("Decompressing playfile - Internal Error");
  }
  this.MakeRoom();
  var offset = this.m_entsize * this.m_used;
  this.m_table[offset + 0] = a;
  this.m_table[offset + 1] = b;
  this.m_table[offset + 2] = c;
  this.m_used++;
};

TABLE.prototype.Add2 = function(a, b) {
  if (this.m_entsize !== 2) {
    throw new Error("Decompressing playfile - Internal Error");
  }
  this.MakeRoom();
  var offset = this.m_entsize * this.m_used;
  this.m_table[offset + 0] = a;
  this.m_table[offset + 1] = b;
  this.m_used++;
};

TABLE.prototype.Get = function(index) {
  if (this.m_entsize === 2) {
    return [
      this.m_table[index * this.m_entsize + 0],
      this.m_table[index * this.m_entsize + 1]
    ];
  } else if (this.m_entsize === 3) {
    return [
      this.m_table[index * this.m_entsize + 0],
      this.m_table[index * this.m_entsize + 1],
      this.m_table[index * this.m_entsize + 2]
    ];
  }
};

CSB.tableXYF = new TABLE(3);
CSB.tableTXYF = new TABLE(2);
CSB.tableTXYFR = new TABLE(2);

function PLAYFILE() {
  this.m_file = -1;
  this.m_time = -1;
  this.m_oldTime = 0;
  this.m_oldCallCount = 0;
  this.m_x = 0;
  this.m_y = 0;
  this.m_num = 0;
  this.m_ran = 0;
  this.m_eofEncountered = false;
  this.m_forceClose = false;
}

PLAYFILE.prototype.Open = function() {
  this.m_file = OPEN(PlayfileName, "r");
  if (this.m_file < 0) {
    UI_MessageBox("Cannot open Playfile \"" + PlayfileName + "\"", "", MESSAGE_OK);
    return;
  }
  var versionLine = GETS(200, this.m_file).trimRight();
  if (versionLine.slice(1) !== szCSBVersion) {
    if (szCSBVersion === "CSB for Windows Version 9.03" && versionLine.slice(1) === "CSB for Windows Version 9.0") {
      version90Compatible = true;
    }
  }
  STHideCursor(HC35);
  this.m_eofEncountered = this.m_forceClose = false;
  CSB.tableXYF.Clear();
  CSB.tableTXYF.Clear();
  CSB.tableTXYFR.Clear();
  OnMouseSwitchAction(0);
};

PLAYFILE.prototype.Close = function() {
  if (this.m_file >= 0) {
    CLOSE(this.m_file);
    STShowCursor(HC35);
  }
  this.m_file = -1;
  this.m_time = -1;
};

PLAYFILE.prototype.IsOpen = function() {
  return this.m_file >= 0;
};

PLAYFILE.prototype.ReadEOF = function() {
  this.m_forceClose = true;
};

PLAYFILE.prototype.Play = function(ent) {
  if (this.m_file < 0) return false;
  while ((this.m_time === -1) || this.m_forceClose) {
    var line;
    if (this.m_forceClose || (line = GETS(80, this.m_file)) === null) {
      this.m_eofEncountered = true;
      if (!this.m_forceClose && d.Time <= this.m_oldTime) return false;
      var tent = { x: 0, y: 0, num: 0x5555 };
      d.RandomNumber ^= 0xaa00;
      RecordFile.Record(tent);
      this.Close();
      if (!RepeatGame) {
        UI_MessageBox("End Of PlaybackFile", "Info", MESSAGE_OK);
      }
      if (!RepeatGame) {
        NoSpeedLimit = 0;
        VBLMultiplier = 1;
      }
      return false;
    }

    line = line.trimRight();
    if (line[0] === '#') {
      var i = line.indexOf('/');
      if (i >= 0 || line.indexOf(' ') >= 0) {
        line = line.slice(0, i >= 0 ? i : line.indexOf(' '));
      }

      if (line === "#NeophyteSkills") {
        neophyteSkills = true;
        RecordFile.Record("#NeophyteSkills\n");
        continue;
      }
      if (line === "#DMRules") {
        DM_rules = true;
        RecordFile.Record("#DMRules\n");
        continue;
      }
      if (line === "#NoDMRules") {
        DM_rules = false;
        RecordFile.Record("#NoDMRules\n");
        continue;
      }
      if (line === "#NoSpeedLimit") {
        NoSpeedLimit = 0x20000000;
        continue;
      }
      if (line === "#FastVBL") {
        VBLMultiplier = 4;
        var speedMatch = line.match(/FastVBL(\d+)/);
        if (speedMatch && speedMatch[1]) {
          var speed = parseInt(speedMatch[1]);
          if (speed > 0 && speed < 100) {
            VBLMultiplier = speed;
          }
        }
        continue;
      }
      continue;
    }

    if (line[0] === '+') {
      var parts = line.slice(1).split(/\s+/);
      var deltatime = parseInt(parts[0], 16);
      var m_x = parseInt(parts[1], 16);
      var m_y = parseInt(parts[2], 16);
      var m_num = parseInt(parts[3], 16);
      this.m_time = this.m_oldTime + deltatime;
      this.m_x = m_x;
      this.m_y = m_y;
      this.m_num = m_num;
      CSB.tableXYF.Add(m_x, m_y, m_num);
    } else {
      var parts = line.split(/\s+/);
      var numfield = parts.length;

      switch (numfield) {
        case 1:
          var f5;
          CSB.tableTXYFR.Get(parts[0], f5, this.m_ran);
          var f5_out;
          CSB.tableTXYF.Get(f5, f5_out, f5);
          CSB.tableXYF.Get(f5, this.m_x, this.m_y, this.m_num);
          this.m_time = this.m_oldTime + f5_out;
          break;
        case 2:
          var f5_out2;
          CSB.tableTXYF.Get(parts[0], this.m_time, f5_out2);
          CSB.tableXYF.Get(f5_out2, this.m_x, this.m_y, this.m_num);
          this.m_ran = parts[1];
          CSB.tableTXYFR.Add(parts[0], this.m_ran);
          this.m_time = this.m_oldTime + this.m_time;
          break;
        case 3:
          this.m_time = parts[0];
          this.m_ran = parts[2];
          CSB.tableXYF.Get(parts[1], this.m_x, this.m_y, this.m_num);
          CSB.tableTXYF.Add(this.m_time, parts[1]);
          this.m_time = this.m_oldTime + this.m_time;
          break;
        case 5:
          this.m_time = parts[0];
          this.m_x = parts[1];
          this.m_y = parts[2];
          this.m_num = parts[3];
          this.m_ran = parts[4];
          break;
        default:
          UI_MessageBox("Improper playfile format", "Error", MESSAGE_OK);
          return false;
      }
    }
  }

  if (this.m_time > d.Time) return false;
  if (this.m_time !== 0 && this.m_ran !== d.RandomNumber && this.m_ran !== numRandomCalls - this.m_oldCallCount) {
    var answer = UI_MessageBox("Sequence/timing error\nShould we quit?", "Playback error", MESSAGE_YESNO);
    if (answer === MESSAGE_IDYES) die(0x7dbc);
    d.RandomNumber = this.m_ran;
  }

  ent.x = this.m_x;
  ent.y = this.m_y;
  ent.num = this.m_num;
  this.m_oldTime = this.m_time;
  this.m_oldCallCount = numRandomCalls;
  this.m_time = -1;

  if (this.m_num === 0x3333) {
    d.RandomNumber = (this.m_x << 16) | (this.m_y & 0xffff);
    RecordFile.Record(ent);
    return false;
  }
  if (this.m_num === 0x2222) {
    var count = this.m_ran;
    while (count > 0) {
      STRandom();
      count--;
    }
    this.m_num = 0;
  }
  if (this.m_num === 0x2221) {
    RecordFile.CycleRandom(ent.y);
    return this.Play(ent);
  }

  return true;
};

PLAYFILE.prototype.Backspace = function(ent) {
  if (this.m_file < 0) return;
  this.m_time = d.Time;
};

function RECORDFILE() {
  this.m_fileNum = -1;
  this.m_lineQueue = [];
  this.m_isQueueingLines = false;
  this.m_graphicSignature = false;
  this.m_CSBgraphicSignature = false;
  this.m_dungeonSignature = false;
  this.m_versionSignature = false;
}

RECORDFILE.prototype.PreOpen = function() {
  this.m_isQueueingLines = true;
};

RECORDFILE.prototype.Open = function() {
  if (this.m_fileNum >= 0) return;
  var folder = "logs/";
  for (var i = 0; i < 10000; i++) {
    var filename = folder + "Record" + CSB.padStart(i.toString(), 5, '0') + ".log";
    this.m_fileNum = OPEN(filename, "r");
    if (this.m_fileNum < 0) {
      this.m_fileNum = CREATE(filename, "w", false);
      var fp = GETFILE(this.m_fileNum);
      fprintf(fp, "#%s\n", szCSBVersion);
      fprintf(fp, "#                  0001 --> Turn Left\n");
      fprintf(fp, "#                  0002 --> Turn Right\n");
      fprintf(fp, "#                  0003 --> Move Forward\n");
      fprintf(fp, "#                  0add --> Mouse button up\n");
      fprintf(fp, "#                  3333 --> Start of game.\n");
      fprintf(fp, "#                  5555 --> End-of-file\n");
      fprintf(fp, "#                  6665 --> Version Signature\n");
      fprintf(fp, "#                  6666 --> Graphics Signature\n");
      fprintf(fp, "#                  6667 --> Dungeon Signature\n");
      fprintf(fp, "#                  6668 --> SaveGame Signature\n");

      for (var queuedLineIdx = 0; queuedLineIdx < this.m_lineQueue.length; queuedLineIdx++) {
        var queuedLine = this.m_lineQueue[queuedLineIdx];
        fputs(queuedLine, fp);
      }
      this.m_lineQueue = [];
      this.m_isQueueingLines = false;
      return;
    } else {
      CLOSE(this.m_fileNum);
    }
  }
  UI_MessageBox("Too many Record files", "", MESSAGE_OK);
};

RECORDFILE.prototype.Close = function() {
  if (this.m_fileNum >= 0) CLOSE(this.m_fileNum);
  this.m_fileNum = -1;
  this.m_lineQueue = [];
  this.m_isQueueingLines = false;
};

RECORDFILE.prototype.CycleRandom = function(n) {
  if (this.m_fileNum >= 0) {
    fprintf(GETFILE(this.m_fileNum), "%08x 0000 %04x 2221 %08x\n", d.Time, n, d.RandomNumber);
  }
  for (var i = 0; i <= n; i++) STRandom();
};

RECORDFILE.prototype.Signature = function(sig, type) {
  if (this.m_fileNum >= 0) {
    fprintf(GETFILE(this.m_fileNum), "%08x %04x %04x %04x %08x\n",
      d.Time,
      (sig >> 16) & 0xffff,
      sig & 0xffff,
      type,
      d.RandomNumber);
  }
  STRandom();
};

RECORDFILE.prototype.Record = function(x, y, f) {
  if (arguments.length === 1) {
    this.Record1(x);
  } else {
    var ent = { x: x, y: y, num: f };
    this.Record1(ent);
  }
};

RECORDFILE.prototype.Record1 = function(l) {
  if (typeof l === 'string') {
    if (this.m_fileNum >= 0) {
      fprintf(GETFILE(this.m_fileNum), "%s", l);
      fflush(GETFILE(this.m_fileNum));
    } else if (this.m_isQueueingLines) {
      this.m_lineQueue.push(l);
    }
  } else {
    if ((this.m_fileNum < 0) && !this.m_isQueueingLines) return;
    if (this.m_fileNum >= 0) {
      fprintf(GETFILE(this.m_fileNum), "%08x %04x %04x %04x %08x\n",
        d.Time, l.x, l.y, l.num, d.RandomNumber);
      fflush(GETFILE(this.m_fileNum));
    } else {
      var buf = "%08x %04x %04x %04x %08x\n";
      buf = buf.replace("%08x", d.Time.toString(16).padStart(8, '0'));
      buf = buf.replace("%04x", l.x.toString(16).padStart(4, '0'));
      buf = buf.replace("%04x", l.y.toString(16).padStart(4, '0'));
      buf = buf.replace("%04x", l.num.toString(16).padStart(4, '0'));
      buf = buf.replace("%08x", d.RandomNumber.toString(16).padStart(8, '0'));
      this.m_lineQueue.push(buf);
    }
  }
};

RECORDFILE.prototype.Comment = function(comment) {
  if (this.m_fileNum < 0) return;
  fprintf(GETFILE(this.m_fileNum), "#%s\n", comment);
};

CSB.PlayFile = new PLAYFILE();
CSB.RecordFile = new RECORDFILE();

CSB.PlayfileIsOpen = function() { return CSB.PlayFile.IsOpen(); };
CSB.PlayfileOpen = function(open) {
  if (open) {
    CSB.PlayFile.Open();
    checkDungeonSignature = true;
  } else {
    CSB.PlayFile.Close();
  }
};

CSB.RecordfileIsOpen = function() { return CSB.RecordFile.m_fileNum >= 0; };
CSB.RecordfileOpen = function(open) {
  if (open) CSB.RecordFile.Open();
  else CSB.RecordFile.Close();
};

CSB.RecordfilePreOpen = function() {
  CSB.RecordFile.PreOpen();
};

// ========================================
// OpenTraceFile - Open trace file for debugging
// C++ Reference: Recording.cpp:835
// ========================================

function OpenTraceFile() {
  if (typeof CSB.TraceFile !== 'undefined' && CSB.TraceFile >= 0) {
    return true;
  }
  
  var folder = "logs/";
  for (var i = 0; i < 10000; i++) {
    var filename = folder + "Trace" + padStart(i.toString(), 5, '0') + ".log";
    CSB.TraceFile = OPEN(filename, "w");
    if (CSB.TraceFile >= 0) {
      console.log('Opened trace file: ' + filename);
      return true;
    }
  }
  
  return false;
}

// ========================================
// CloseTraceFile - Close trace file
// C++ Reference: Recording.cpp:14
// ========================================

function CloseTraceFile() {
  if (typeof CSB.TraceFile !== 'undefined' && CSB.TraceFile >= 0) {
    CLOSE(CSB.TraceFile);
    CSB.TraceFile = -1;
    console.log('Closed trace file');
  }
}

// ========================================
// SmartDiscardTrace - Smart discard trace with detection
// C++ Reference: Recording.cpp:366
// ========================================

function SmartDiscardTrace(f) {
  var header = "";
  
  if (typeof READ === 'function') {
    var buf = new Uint8Array(1);
    READ(f, 1, buf);
    if (buf[0] === 0x23) {
      header += "#";
      
      READ(f, 1, buf);
      while (buf[0] === 0x20) {
        header += " ";
        READ(f, 1, buf);
      }
      
      while (buf[0] >= 0x41 && buf[0] <= 0x5a) {
        header += String.fromCharCode(buf[0]);
        READ(f, 1, buf);
      }
      
      READ(f, 1, buf);
      while (buf[0] === 0x20) {
        header += " ";
        READ(f, 1, buf);
      }
      
      while (buf[0] >= 0x30 && buf[0] <= 0x39) {
        header += String.fromCharCode(buf[0]);
        READ(f, 1, buf);
      }
    }
  }
  
  return header;
}

// ========================================
// DSAInstrumentation_Dump - Dump DSA instrumentation data
// C++ Reference: Recording.cpp:15
// ========================================

function DSAInstrumentation_Dump() {
  if (typeof CSB.TraceFile === 'undefined' || CSB.TraceFile < 0) {
    return;
  }
  
  if (typeof CSB.dsaInstrumentationData === 'undefined') {
    CSB.dsaInstrumentationData = [];
  }
  
  var fp = GETFILE(CSB.TraceFile);
  if (fp) {
    fprintf(fp, "# DSA Instrumentation Dump\n");
    
    for (var i = 0; i < CSB.dsaInstrumentationData.length; i++) {
      var item = CSB.dsaInstrumentationData[i];
      fprintf(fp, "%04x %08x\n", item.index, item.data);
    }
    
    fflush(fp);
  }
}

// ========================================
// ReadAnnotationFile - Read annotation file for playback
// C++ Reference: Recording.cpp:505
// ========================================

function ReadAnnotationFile() {
  if (typeof PlayfileName === 'undefined' || !PlayfileName) {
    return;
  }
  
  var annotationFile = PlayfileName.replace(/\.log$/i, '') + ".ann";
  
  var handle = OPEN(annotationFile, "r");
  if (handle < 0) {
    console.log('Annotation file not found: ' + annotationFile);
    return;
  }
  
  CSB.annotations = [];
  
  var lineBuffer = "";
  var ch = "";
  
  while (true) {
    var buf = new Uint8Array(1);
    var bytesRead = READ(handle, 1, buf);
    
    if (bytesRead === 0 || buf[0] === 0) {
      break;
    }
    
    ch = String.fromCharCode(buf[0]);
    
    if (ch === '\n' || ch === '\r') {
      if (lineBuffer.length > 0) {
        CSB.annotations.push(lineBuffer);
      }
      lineBuffer = "";
    } else {
      lineBuffer += ch;
    }
  }
  
  if (lineBuffer.length > 0) {
    CSB.annotations.push(lineBuffer);
  }
  
  CLOSE(handle);
  console.log('Read ' + CSB.annotations.length + ' annotations from ' + annotationFile);
}

// ========================================
// DisplayAnnotation - Display annotation to user
// C++ Reference: Recording.cpp:607
// ========================================

function DisplayAnnotation(text) {
  if (!text || text.length === 0) return;
  
  if (typeof CSB.QuePrintLines === 'function') {
    var color = 14;
    var lines = text.split('\n');
    for (var i = 0; i < lines.length; i++) {
      CSB.QuePrintLines(color, lines[i] + '\n', false);
    }
  } else {
    console.log('Annotation: ' + text);
  }
}

// ========================================
// UnlinkFile - Delete file from filesystem
// C++ Reference: Recording.cpp:17
// ========================================

function UnlinkFile(name) {
  if (typeof name !== 'string' || !name) return;
  
  if (typeof DELETE === 'function') {
    DELETE(name);
    console.log('Deleted file: ' + name);
  } else {
    console.log('UnlinkFile: DELETE not available for ' + name);
  }
}

// Export trace functions
CSB.OpenTraceFile = OpenTraceFile;
CSB.CloseTraceFile = CloseTraceFile;
CSB.SmartDiscardTrace = SmartDiscardTrace;
CSB.DSAInstrumentation_Dump = DSAInstrumentation_Dump;
CSB.ReadAnnotationFile = ReadAnnotationFile;
CSB.DisplayAnnotation = DisplayAnnotation;
CSB.UnlinkFile = UnlinkFile;

// Helper function for padding
function padStart(str, targetLength, padString) {
  str = String(str);
  targetLength = targetLength >> 0;
  padString = String(padString);
  if (str.length >= targetLength) {
    return str;
  }
  targetLength = targetLength - str.length;
  if (targetLength > padString.length) {
    padString += padString.repeat(targetLength / padString.length);
  }
  return padString.slice(0, targetLength) + str;
}
