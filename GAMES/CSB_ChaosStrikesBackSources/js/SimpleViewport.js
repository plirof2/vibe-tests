// Simple, working Viewport Renderer
// This bypasses all complex parsing and directly renders test pattern

console.log('Simple Viewport Renderer loaded');

function CreateViewportBuffers() {
  if (!CSB.d) {
    console.error('CreateViewportBuffers: CSB.d not initialized');
    return;
  }
  
  var width = 112;
  var height = 136;
  var viewportBytes = width * height;  // 15232 bytes (112x136)
  
  if (!CSB.d.pViewportBMP || CSB.d.pViewportBMP.length !== viewportBytes) {
    console.log('Creating viewport buffers: ' + viewportBytes + ' bytes');
    CSB.d.pViewportBMP = new Uint8Array(viewportBytes);
  } else {
    console.log('Viewport buffer already exists: ' + CSB.d.pViewportBMP.length + ' bytes');
  }
  
  if (!CSB.d.viewportPalette || CSB.d.viewportPalette.length !== 16) {
    console.log('Creating viewport palette');
    CSB.d.viewportPalette = [
      0x777, 0x700, 0x070, 0x007, 0x000, 0x111, 0x222, 0x333, 0x444, 0x555, 0x666, 0x777, 0x000, 0x001, 0x010, 0x020, 0x200
    ];
  }
}

// Draw simple test pattern - no parsing, no roomData dependency
function DrawTestPattern() {
  if (!CSB.d.pViewportBMP) {
    console.error('DrawTestPattern: pViewportBMP not initialized');
    return;
  }
  
  var width = 112;
  var height = 136;
  var rowBytes = width;  // 112 bytes per row
  
  // Simple test: alternating 8x8 pixel blocks
  var blockSize = 8; // 8 pixels (4x2)
  var blocksWide = Math.floor(width / blockSize);  // 14 blocks across
  var blocksTall = Math.floor(height / blockSize); // 17 blocks tall
  
  console.log('DrawTestPattern: Drawing ' + (blocksWide * blocksTall) + ' 8x8 pixel blocks');
  
  for (var blockY = 0; blockY < blocksTall; blockY++) {
    for (var blockX = 0; blockX < blocksWide; blockX++) {
      var blockColor = ((blockX + blockY) % 2 === 0) ? 0x00 : 0x88;  // Alternating gray/white
      
      for (var py = 0; py < blockSize; py++) {
        for (var px = 0; px < blockSize * 8; px++) {
          var dataIdx = (blockY * blocksWide * blockSize * 8 + blockX * blockSize * 8 + py * 16) * 8 + px;
          dataIdx = (dataIdx + 1);
          CSB.d.pViewportBMP[dataIdx] = blockColor;
        }
      }
    }
  }
  
  // Force screen update
  if (typeof CSB.vblUpdateScreen === 'function') {
    console.log('DrawTestPattern: Calling vblUpdateScreen');
    CSB.vblUpdateScreen();
  }
  
  console.log('DrawTestPattern: Done, called vblUpdateScreen');
}

console.log('Simple Viewport Renderer: Direct drawing complete');
