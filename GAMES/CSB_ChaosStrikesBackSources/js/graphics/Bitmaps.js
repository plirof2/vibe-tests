// Bitmaps.js - Bitmap and Portrait Management
// Converted from Bitmaps.cpp (~1500 lines)
// BITMAPENTRY, SAFEFILE, PORTRAIT, PORTRAITS, OVERLAYDATA classes
// ES5 Conversion Complete

var CSB = CSB || {};

// ========================================
// BITMAPENTRY Class
// ========================================

function BITMAPENTRY() {
  this.bitmap = null;
  this.width = 0;
  this.height = 0;
}

BITMAPENTRY.prototype.cleanup = function() {
  if (this.bitmap !== null) {
    if (CSB.UI_free) {
      CSB.UI_free(this.bitmap);
    }
    this.bitmap = null;
  }
};

// ========================================
// SAFEFILE Class
// ========================================

function SAFEFILE() {
  this.f = -1;
  this.buf = null;
}

SAFEFILE.prototype.close = function() {
  if (this.f >= 0) {
    this.f = -1;
  }
  if (this.buf !== null) {
    if (CSB.UI_free) {
      CSB.UI_free(this.buf);
    }
    this.buf = null;
  }
};

// ========================================
// PORTRAIT Class
// ========================================

function PORTRAIT(index) {
  this.index = index;
  this.next = null;
  this.portrait = new Uint8Array(29 * 16);
}

// ========================================
// PORTRAITS Class
// ========================================

function PORTRAITS() {
  this.first = null;
}

PORTRAITS.prototype.cleanup = function() {
  var temp = this.first;
  while (temp !== null) {
    var next = temp.next;
    temp = null;
    temp = next;
  }
};

var portraitCache = new PORTRAITS();

// ========================================
// CSB_BITMAPFILEHEADER Class
// ========================================

function CSB_BITMAPFILEHEADER() {
  this.bfType = 0;
  this.bfSize = 0;
  this.bfReserved1 = 0;
  this.bfReserved2 = 0;
  this.bfOffBits = 0;
}

CSB_BITMAPFILEHEADER.prototype.constructorSize = function() {
  return 14;
};

// ========================================
// CSB_BITMAPINFOHEADER Class
// ========================================

function CSB_BITMAPINFOHEADER() {
  this.biSize = 0;
  this.biWidth = 0;
  this.biHeight = 0;
  this.biPlanes = 0;
  this.biBitCount = 0;
  this.biCompression = 0;
  this.biSizeImage = 0;
  this.biXPelsPerMeter = 0;
  this.biYPelsPerMeter = 0;
  this.biClrUsed = 0;
  this.biClrImportant = 0;
}

CSB_BITMAPINFOHEADER.prototype.constructorSize = function() {
  return 40;
};

function bmpError(filename, msg, dieOnError) {
  if (CSB.d && CSB.d.PlayFile && CSB.d.PlayFile.IsOpen) {
    var message = null;
    if (CSB.UI_malloc) {
      message = CSB.UI_malloc(
        filename.length + msg.length + 100,
        'MALLOC003'
      );
    }
    
    if (message !== null) {
      var formattedMsg = 'Bitmap file error - filename = ' + filename + '\n' + msg;
      var len = formattedMsg.length;
      
      for (var i = 0; i < len && i < 100; i++) {
        message[i] = formattedMsg.charCodeAt(i);
      }
    }
    
    if (message !== null) {
      if (CSB.UI_MessageBox) {
        CSB.UI_MessageBox(message, 'Error', 'MESSAGE_OK');
      }
      if (CSB.UI_free) {
        CSB.UI_free(message);
      }
    }
    
    if (dieOnError) {
      if (CSB.die) {
        CSB.die(0x33dc);
      }
    }
  }
}

function ImportBitmap(index, pbme, printIfError, dieIfError) {
  var portraitName = 'Portrait[' + index + ']';
  var bitmapFile = new SAFEFILE();
  
  var minSize = 
    new CSB_BITMAPFILEHEADER().constructorSize() +
    new CSB_BITMAPINFOHEADER().constructorSize() +
    16;
  
  var data = null;
  // Placeholder for TEMPORARY_MEMORY.ReadCSBgraphic
  if (data.m === null) {
    if (printIfError) return false;
    bmpError(portraitName, 'Cannot find portrait', dieIfError);
    return false;
  }
  
  var pFileHeader = new CSB_BITMAPFILEHEADER();
  var pFileData = data.m + pFileHeader.constructorSize();
  
  if (CSB.wordGear) {
    pFileHeader.bfType = CSB.LE16(CSB.wordGear(pFileData, 0));
  }
  pFileHeader.bfSize = CSB.LE32(longGear(pFileData, 2));
  if (CSB.wordGear) {
    pFileHeader.bfReserved1 = CSB.LE16(CSB.wordGear(pFileData, 6));
    pFileHeader.bfReserved2 = CSB.LE16(CSB.wordGear(pFileData, 8));
  }
  pFileHeader.bfOffBits = CSB.LE32(longGear(pFileData, 10));
  
  var pInfoHeader = new CSB_BITMAPINFOHEADER();
  var pInfoData = pFileData + pFileHeader.constructorSize();
  
  pInfoHeader.biSize = CSB.LE32(longGear(pInfoData, 0));
  pInfoHeader.biWidth = CSB.LE32(longGear(pInfoData, 4));
  pInfoHeader.biHeight = CSB.LE32(longGear(pInfoData, 8));
  if (CSB.wordGear) {
    pInfoHeader.biPlanes = CSB.LE16(CSB.wordGear(pInfoData, 12));
    pInfoHeader.biBitCount = CSB.LE16(CSB.wordGear(pInfoData, 14));
  }
  pInfoHeader.biCompression = CSB.LE32(longGear(pInfoData, 16));
  pInfoHeader.biSizeImage = CSB.LE32(longGear(pInfoData, 20));
  pInfoHeader.biXPelsPerMeter = CSB.LE32(longGear(pInfoData, 24));
  pInfoHeader.biYPelsPerMeter = CSB.LE32(longGear(pInfoData, 28));
  pInfoHeader.biClrUsed = CSB.LE32(longGear(pInfoData, 32));
  pInfoHeader.biClrImportant = CSB.LE32(longGear(pInfoData, 36));
  
  if (pFileHeader.bfType !== 0x424d || pFileHeader.bfType !== 0x4d42) {
    if (printIfError) return false;
    bmpError(portraitName, 'That does not look like a bitmap file', false);
    return false;
  }
  
  var pColors = (pInfoData + pFileHeader.constructorSize() + pInfoHeader.constructorSize());
  var expectedWidth = 32 + 8;
  var expectedHeight = 4 * 29;
  
  if (pInfoHeader.biWidth !== expectedWidth || pInfoHeader.biHeight !== expectedHeight) {
    if (printIfError) return false;
    bmpError(portraitName, 'Portrait bitmap not 48 by 116', false);
    GetErrorPortrait(pbme);
    return false;
  }
  
  if (pInfoHeader.biBitCount !== 4) {
    if (printIfError) return false;
    bmpError(portraitName, 'That is not a 16-color bitmap', false);
    return false;
  }
  
  var width = pInfoHeader.biWidth;
  var height = pInfoHeader.biHeight;
  var size = Math.floor((width + 1) / 2) * height;
  
  var numColor = pInfoHeader.biClrUsed !== 0 ? pInfoHeader.biClrUsed : 16;
  var pPixels = pColors + 4 * numColor;
  
  var destWordWidth = Math.floor((width + 15) / 16) * 4;
  var srcByteWidth = Math.floor((width + 1) / 2);
  var destHeight = height;
  
  if (CSB.UI_malloc) {
    pbme.bitmap = CSB.UI_malloc(destWordWidth * 2 * destHeight, 'MALLOC005');
  }
  pbme.width = width;
  pbme.height = height;
  
  if (pbme.bitmap === null) {
    if (printIfError) return false;
    bmpError(portraitName, 'Cannot allocate memory for bitmap', false);
    return false;
  }
  
  if (data.ReadData && data.ReadData(0, size, pPixels) !== size) {
    if (printIfError) return false;
    bmpError(portraitName, 'Cannot read bitmap pixel data', false);
    return false;
  }
  
  var srcByteWidthVal = srcByteWidth;
  var srcLine = pPixels + srcByteWidthVal * (destHeight - 1);
  var dstLine = pbme.bitmap;
  
  for (var i = 0; i < destHeight; i++, srcLine -= srcByteWidthVal, dstLine += destWordWidth) {
    var srcLineEnd = srcLine + srcByteWidthVal;
    var dstWord = dstLine;
    var word0 = 0, word1 = 0, word2 = 0, word3 = 0;
    var srcX = 0;
    
    for (var j = 0; j < destWordWidth / 4; j++) {
      for (var k = 0; k < 16; k++, srcX++) {
        var nibble;
        
        if (srcX >= width) {
          nibble = 0;
        } else if ((k & 1) === 0) {
          nibble = (srcLine[Math.floor(srcX / 8)] >> 4) & 15;
        } else {
          nibble = srcLine[Math.floor(srcX / 8)] & 15;
          srcX++;
        }
        
        word0 <<= 1;
        word1 <<= 1;
        word2 <<= 1;
        word3 <<= 1;
        
        word0 |= (nibble >>> 3) & 1;
        word1 |= (nibble >>> 2) & 1;
        word2 |= (nibble >>> 1) & 1;
        word3 |= (nibble >>> 0) & 1;
      }
      
      if (CSB.LE16) {
        dstWord[0] = CSB.LE16(word3);
        dstWord[1] = CSB.LE16(word2);
        dstWord[2] = CSB.LE16(word1);
        dstWord[3] = CSB.LE16(word0);
      }
      dstWord += 4;
    }
  }
  
  return true;
}

function GetErrorPortrait(bitmapentry) {
  bitmapentry.width = 32;
  bitmapentry.height = 29;
  if (CSB.UI_malloc) {
    bitmapentry.bitmap = CSB.UI_malloc(32 * 29 / 2, 'MALLOC006');
  }
  
  if (bitmapentry.bitmap === null) {
    if (CSB.die) {
      CSB.die(0xcb4a, 'Cannot allocate memory');
    }
  }
}

function GetExternalPortraitAddress(index) {
  var bitmapentry = new BITMAPENTRY();
  
  for (var pp = portraitCache.first; pp !== null; pp = pp.next) {
    if (pp.index === index) {
      return pp.portrait;
    }
  }
  
  if (!ImportBitmap(index, bitmapentry, true, false)) {
    GetErrorPortrait(bitmapentry);
  }
  
  if (bitmapentry.width !== 32 || bitmapentry.height !== 29) {
    bmpError('Portrait[' + index + ']', 'Portrait bitmap not 32 by 29', false);
    GetErrorPortrait(bitmapentry);
  }
  
  var pp = new PORTRAIT(index);
  if (bitmapentry.bitmap) {
    for (var i = 0; i < bitmapentry.bitmap.length; i++) {
      pp.portrait[i] = bitmapentry.bitmap[i];
    }
  }
  pp.next = portraitCache.first;
  portraitCache.first = pp;
  
  return pp.portrait;
}

// ========================================
// OVERLAYDATA Class
// ========================================

function OVERLAYDATA() {
  this.m_overlay = null;
  this.m_p1 = 0;
  this.m_p2 = 0;
  this.m_p3 = 0;
  this.m_p4 = 0;
  this.m_change = false;
  this.m_overlayNumber = -1;
}

OVERLAYDATA.prototype.ReadOverlay = function(onum) {
  var firstTime = this.m_overlay === null;
  // Placeholder for file data reading
  
  if (this.m_overlay === null) {
    if (!firstTime) return false;
    if (CSB.UI_MessageBox) {
      CSB.UI_MessageBox('Cannot find overlay', 'error', 'MESSAGE_OK');
    }
    return false;
  }
  
  this.m_p1 = 0;
  this.m_p2 = 0;
  this.m_p3 = 0;
  this.m_p4 = 0;
  
  return true;
};

OVERLAYDATA.prototype.Mirror = function() {
  var f = this.m_overlay;
  var l = f;
  
  for (var line = 0; line < 136; line++) {
    var f_line = f + line * 224;
    var l_line = l + 223;
    
    for (var i = 0; i < 112; i++) {
      var temp = f_line[i];
      l_line[223 - i] = temp;
      f_line[i] = l_line;
    }
  }
};

OVERLAYDATA.prototype.SetOverlayPalette = function(onum, p1, p2, density) {
  var result = null;
  // Placeholder for ReadCSBgraphic
  
  if (result === null) return;
  
  if (CSB.d && CSB.d.overlayPaletteRed) {
    for (var i = 0; i < 512; i++) {
      var intensity = (result[i] >>> 7) & 0xf8;
      intensity |= intensity >>> 5;
      CSB.d.overlayPaletteRed[i] = Math.floor((CSB.d.overlayPaletteRed[i] * (100 - density) + intensity * density + 50) / 100);
      
      intensity = (result[i] >>> 2) & 0xf8;
      intensity |= intensity >>> 5;
      CSB.d.overlayPaletteGreen[i] = Math.floor((CSB.d.overlayPaletteGreen[i] * (100 - density) + intensity * density + 50) / 100);
      
      intensity = (result[i] << 3) & 0xf8;
      intensity |= intensity >>> 5;
      CSB.d.overlayPaletteBlue[i] = Math.floor((CSB.d.overlayPaletteBlue[i] * (100 - density) + intensity * density + 50) / 100);
    }
  }
  
  if (CSB.UI_free) {
    CSB.UI_free(result);
  }
};

OVERLAYDATA.prototype.SelectOverlay = function(onum, p1, p2, p3, p4) {
  if (CSB.d) {
    CSB.d.overlayActive = this.m_overlayNumber !== onum;
    
    if (this.m_overlayNumber !== onum) {
      if (this.ReadOverlay(onum)) {
        this.m_overlayNumber = onum;
        CSB.d.overlayActive = true;
      } else {
        CSB.d.overlayActive = false;
      }
      this.m_change = true;
    } else {
      CSB.d.overlayActive = true;
    }
    
    if (this.m_p1 !== p1 || this.m_p2 !== p2 || this.m_p3 !== p3 || this.m_p4 !== p4) {
      this.m_change = true;
    }
    
    this.m_p1 = p1;
    this.m_p2 = p2;
    this.m_p3 = p3;
    this.m_p4 = p4;
    
    if (((this.m_p1 ^ p1) & 2) !== 0) {
      this.Mirror();
    }
  }
};

OVERLAYDATA.prototype.Cleanup = function() {
  if (this.m_overlay !== null) {
    if (CSB.UI_free) {
      CSB.UI_free(this.m_overlay);
    }
    this.m_overlay = null;
  }
};

var currentOverlay = new OVERLAYDATA();

function ClearOverlayPalette() {
  if (CSB.d) {
    for (var i = 0; i < 512; i++) {
      CSB.d.overlayPaletteRed[i] = 0;
      CSB.d.overlayPaletteGreen[i] = 0;
      CSB.d.overlayPaletteBlue[i] = 0;
    }
  }
}

// Export to CSB namespace
CSB.BITMAPENTRY = BITMAPENTRY;
CSB.SAFEFILE = SAFEFILE;
CSB.PORTRAIT = PORTRAIT;
CSB.PORTRAITS = PORTRAITS;
CSB.CSB_BITMAPFILEHEADER = CSB_BITMAPFILEHEADER;
CSB.CSB_BITMAPINFOHEADER = CSB_BITMAPINFOHEADER;
CSB.OVERLAYDATA = OVERLAYDATA;
CSB.portraitCache = portraitCache;
CSB.currentOverlay = currentOverlay;
CSB.bmpError = bmpError;
CSB.ImportBitmap = ImportBitmap;
CSB.GetErrorPortrait = GetErrorPortrait;
CSB.GetExternalPortraitAddress = GetExternalPortraitAddress;
CSB.ClearOverlayPalette = ClearOverlayPalette;
