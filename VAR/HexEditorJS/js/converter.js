const Converter = {
    init: function() {
        this.setupEventListeners();
    },

    setupEventListeners: function() {
        const hexInput = document.getElementById('conv-hex');
        const decInput = document.getElementById('conv-dec');

        hexInput.addEventListener('input', (e) => this.onHexInput(e));
        decInput.addEventListener('input', (e) => this.onDecInput(e));
    },

    onHexInput: function(event) {
        const value = event.target.value;
        const decValue = this.hexToDec(value);

        if (decValue === null) {
            return;
        }

        document.getElementById('conv-dec').value = decValue;
    },

    onDecInput: function(event) {
        const value = event.target.value;
        const hexValue = this.decToHex(value);

        if (hexValue === null) {
            return;
        }

        document.getElementById('conv-hex').value = hexValue;
    },

    hexToDec: function(hex) {
        hex = hex.replace(/\s/g, '');

        if (hex.length === 0) {
            return '';
        }

        if (!/^[0-9A-Fa-f]+$/.test(hex)) {
            return null;
        }

        if (hex.length % 2 !== 0) {
            hex = '0' + hex;
        }

        const bytes = hex.match(/.{1,2}/g);
        const values = bytes.map(byte => parseInt(byte, 16));

        if (values.length === 1) {
            return values[0].toString();
        }

        return values.join(', ');
    },

    decToHex: function(dec) {
        if (dec.length === 0) {
            return '';
        }

        if (dec.includes(',')) {
            const values = dec.split(',').map(n => {
                const num = parseInt(n.trim(), 10);
                if (isNaN(num) || num < 0 || num > 255) return null;
                return num.toString(16).toUpperCase().padStart(2, '0');
            });

            if (values.includes(null)) {
                return null;
            }

            return values.join(' ');
        }

        const num = parseInt(dec, 10);
        if (isNaN(num) || num < 0 || num > 255) return null;
        return num.toString(16).toUpperCase().padStart(2, '0');
    }
};
