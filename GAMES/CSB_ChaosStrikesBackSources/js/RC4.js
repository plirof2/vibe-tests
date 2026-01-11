// RC4.cpp - Pseudo-RC4 Encryption
// NOTE: This is NOT the RC4 encryption algorithm!!!!
// Just the key preparation is from RC4.
// The rest is garbage that was invented and is
// not secure in any way!!!!

var CSB = CSB || {};

CSB.SIZE = 8192;

function RC4_KEY() {
  this.m_state = new Uint8Array(CSB.SIZE);
  this.x = 0;
  this.y = 0;
}

CSB.rc4_key = new RC4_KEY();

CSB.RC4_prepare_key = function(key_data_ptr, key_data_len) {
  var index1;
  var index2;
  var xorIndex;
  var state = CSB.rc4_key.m_state;
  var counter;
  var temp;

  for (counter = 0; counter < CSB.SIZE; counter++) {
    state[counter] = counter & 0xff;
  }
  CSB.rc4_key.x = 0;
  CSB.rc4_key.y = 0;
  index1 = 0;
  index2 = 0;
  for (counter = 0; counter < 256; counter++) {
    index2 = (key_data_ptr[index1] + state[counter] + index2) % 256;
    temp = state[counter];
    state[counter] = state[index2];
    state[index2] = temp;
    index1 = (index1 + 1) % key_data_len;
  }

  for (counter = 256; counter < CSB.SIZE; counter++) {
    CSB.rc4_key.x = (CSB.rc4_key.x + 1) % 256;
    CSB.rc4_key.y = (state[CSB.rc4_key.x] + CSB.rc4_key.y) % 256;
    temp = state[CSB.rc4_key.x];
    state[CSB.rc4_key.x] = state[CSB.rc4_key.y];
    state[CSB.rc4_key.y] = temp;
    xorIndex = (state[CSB.rc4_key.x] + state[CSB.rc4_key.y]) % 256;
    state[counter] ^= state[xorIndex];
  }
};

CSB.RC4_encipher = function(buffer_ptr, buffer_len, position) {
  position = position % CSB.SIZE;

  for (var i = 0; i < buffer_len; i++) {
    buffer_ptr[i] ^= CSB.rc4_key.m_state[position];
    position = (position + 1) % CSB.SIZE;
  }
};
