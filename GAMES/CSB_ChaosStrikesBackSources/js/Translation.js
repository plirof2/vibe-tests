// Translation.cpp - Translation System

var CSB = CSB || {};

function XTABL() {
  this.m_numXlate = new Int32Array(32);
  this.m_english = new Array(32);
  this.m_language = new Array(32);
  for (var i = 0; i < 32; i++) {
    this.m_numXlate[i] = 0;
    this.m_english[i] = null;
    this.m_language[i] = null;
  }
}

XTABL.prototype.Clear = function() {
  for (var i = 0; i < 32; i++) {
    for (var j = 0; j < this.m_numXlate[i]; j++) {
      if (this.m_english[i] && this.m_english[i][j] !== null) {
        this.m_english[i][j] = null;
      }
      if (this.m_language[i] && this.m_language[i][j] !== null) {
        this.m_language[i][j] = null;
      }
    }
    this.m_english[i] = null;
    this.m_language[i] = null;
    this.m_numXlate[i] = 0;
  }
};

XTABL.prototype.EscapeCopy = function(dest, src, len) {
  for (var i = 0, j = 0; j < len; i++, j++) {
    dest[j] = src[i];
    if (src[i] === '\\') {
      if (i < len - 1 && src[i + 1] === 'n') {
        dest[j] = 0x0A;
        i++;
        len--;
      }
    }
  }
  return len;
};

XTABL.prototype.AddTranslation = function(s1, len1, s2, len2) {
  var S1 = new Array(len1);
  var S2 = new Array(len2);
  for (var i = 0; i < len1; i++) S1[i] = s1[i];
  for (var i = 0; i < len2; i++) S2[i] = s2[i];

  var newLen1 = this.EscapeCopy(S1, s1, len1);
  var newLen2 = this.EscapeCopy(S2, s2, len2);

  var idx = S1[0];
  if (len1 > 1) idx = (idx + S1[1]);
  idx &= 0x1f;

  if (!this.m_english[idx]) this.m_english[idx] = [];
  if (!this.m_language[idx]) this.m_language[idx] = [];

  this.m_english[idx].push(S1.join(''));
  this.m_language[idx].push(S2.join(''));
  this.m_numXlate[idx]++;
};

XTABL.prototype.Translate = function(text) {
  var idx = text.charCodeAt(0);
  if (text[0] !== 0) idx += text.charCodeAt(1);
  idx &= 0x1f;
  for (var i = 0; i < this.m_numXlate[idx]; i++) {
    if (this.m_english[idx][i] === text) {
      return this.m_language[idx][i];
    }
  }
  return text;
};

CSB.xlate = new XTABL();

CSB.ReadTranslationFile = function() {
  var handle = OPEN("Translation.txt", "r");
  if (handle < 0) return;

  var lineNum = 0;
  var line;
  while ((line = GETS(200000, handle)) !== null) {
    lineNum++;
    var len = line.length;
    if (len === 0) continue;
    if ((line[0] === '/') && (line[1] === '/')) continue;
    if (line[0] === ';') continue;

    var dquote = [-1, -1, -1, -1];
    var numNonblank = 0;
    var i = 0;
    for (var j = 0; j < 4; j++) {
      for (; i < len; i++) {
        if ((line[i] !== ' ') && (line[i] !== '\n')) numNonblank++;
        if (line[i] === '"') {
          dquote[j] = i++;
          break;
        }
      }
    }

    if (numNonblank === 0) continue;
    if (dquote[3] < 0) {
      UI_MessageBox("Translation Error\nLine Number " + lineNum, "Warning", MESSAGE_OK);
    }

    line = line.split('');
    line[dquote[1]] = '\0';
    line[dquote[3]] = '\0';
    var len1 = dquote[1] - dquote[0];
    var len2 = dquote[3] - dquote[2];
    var s1 = line.slice(dquote[0] + 1, dquote[0] + 1 + len1).join('');
    var s2 = line.slice(dquote[2] + 1, dquote[2] + 1 + len2).join('');
    CSB.xlate.AddTranslation(s1, len1, s2, len2);
  }
  CLOSE(handle);
};

CSB.TranslateLanguage = function(text) {
  return CSB.xlate.Translate(text);
};

CSB.TranslateWallLanguage = function(text) {
  var i;
  var xText;

  for (i = 0; text[i] !== 129; i++) {
    if (text[i] === 128) text[i] = '\n';
    else if (text[i] === 26) text[i] = ' ';
    else if (text[i] === 27) text[i] = '.';
    else text[i] = String.fromCharCode(65 + text[i]);
  }
  text[i] = '\0';

  var textStr = text.slice(0, i).join('');
  xText = CSB.xlate.Translate(textStr);

  for (i = 0; xText[i] !== '\0'; i++) {
    if ((xText[i] >= 'A') && (xText[i] <= 'Z')) {
      text[i] = xText.charCodeAt(i) - 65;
    } else if (xText[i] === '\n') {
      text[i] = 128;
    } else if (xText[i] === '.') {
      text[i] = 27;
    } else {
      text[i] = 26;
    }
  }
  text[i] = 129;
};

CSB.CleanupTranslations = function() {
  CSB.xlate.Clear();
};
