const Inspector = {
    init: function() {
        document.addEventListener('cursorMoved', () => this.update());
        document.addEventListener('fileLoaded', () => this.update());
    },

    update: function() {
        const container = document.getElementById('inspector');
        const offset = Display.cursorPosition;

        if (!BufferManager.currentBuffer) {
            container.innerHTML = '<p>No file loaded</p>';
            return;
        }

        const byte = BufferManager.readByte(offset);
        if (byte === null) {
            container.innerHTML = '<p>Invalid position</p>';
            return;
        }

        let html = '';

        html += `
            <div class="inspector-row">
                <span class="inspector-label">Offset:</span>
                <span class="inspector-value">0x${offset.toString(16).toUpperCase().padStart(8, '0')}</span>
            </div>
            <div class="inspector-row">
                <span class="inspector-label">Decimal Offset:</span>
                <span class="inspector-value">${offset}</span>
            </div>
            <hr style="border-color: #1a1a2e; margin: 8px 0;">
            <div class="inspector-row">
                <span class="inspector-label">Hex:</span>
                <span class="inspector-value">0x${byte.toString(16).toUpperCase().padStart(2, '0')}</span>
            </div>
            <div class="inspector-row">
                <span class="inspector-label">Decimal:</span>
                <span class="inspector-value">${byte}</span>
            </div>
            <div class="inspector-row">
                <span class="inspector-label">Binary:</span>
                <span class="inspector-value">${byte.toString(2).padStart(8, '0')}</span>
            </div>
            <div class="inspector-row">
                <span class="inspector-label">Octal:</span>
                <span class="inspector-value">0${byte.toString(8)}</span>
            </div>
            <div class="inspector-row">
                <span class="inspector-label">UTF-8:</span>
                <span class="inspector-value">${this.toUtf8Char(byte)}</span>
            </div>
        `;

        if (offset < BufferManager.getLength() - 1) {
            html += '<hr style="border-color: #1a1a2e; margin: 8px 0;">';
            html += '<div style="color: #e94560; font-size: 11px; margin-bottom: 5px;">Multi-byte values:</div>';

            const uint16LE = this.readUint16LE(offset);
            const uint16BE = this.readUint16BE(offset);
            const uint32LE = this.readUint32LE(offset);
            const uint32BE = this.readUint32BE(offset);
            const float32LE = this.readFloat32LE(offset);

            html += `
                <div class="inspector-row">
                    <span class="inspector-label">Uint16 LE:</span>
                    <span class="inspector-value">${uint16LE}</span>
                </div>
                <div class="inspector-row">
                    <span class="inspector-label">Uint16 BE:</span>
                    <span class="inspector-value">${uint16BE}</span>
                </div>
                <div class="inspector-row">
                    <span class="inspector-label">Uint32 LE:</span>
                    <span class="inspector-value">${uint32LE}</span>
                </div>
                <div class="inspector-row">
                    <span class="inspector-label">Uint32 BE:</span>
                    <span class="inspector-value">${uint32BE}</span>
                </div>
                <div class="inspector-row">
                    <span class="inspector-label">Float32 LE:</span>
                    <span class="inspector-value">${float32LE}</span>
                </div>
            `;
        }

        container.innerHTML = html;
    },

    toUtf8Char: function(byte) {
        if (byte >= 32 && byte <= 126) {
            return `'${String.fromCharCode(byte)}'`;
        } else if (byte === 0) {
            '(null)';
        } else if (byte === 9) {
            '(tab)';
        } else if (byte === 10) {
            '(newline)';
        } else if (byte === 13) {
            '(carriage return)';
        } else {
            '(non-printable)';
        }
    },

    readUint16LE: function(offset) {
        const b1 = BufferManager.readByte(offset);
        const b2 = BufferManager.readByte(offset + 1);
        if (b1 === null || b2 === null) return 'N/A';
        return (b2 << 8) | b1;
    },

    readUint16BE: function(offset) {
        const b1 = BufferManager.readByte(offset);
        const b2 = BufferManager.readByte(offset + 1);
        if (b1 === null || b2 === null) return 'N/A';
        return (b1 << 8) | b2;
    },

    readUint32LE: function(offset) {
        const b1 = BufferManager.readByte(offset);
        const b2 = BufferManager.readByte(offset + 1);
        const b3 = BufferManager.readByte(offset + 2);
        const b4 = BufferManager.readByte(offset + 3);
        if (b1 === null || b2 === null || b3 === null || b4 === null) return 'N/A';
        return (b4 << 24) | (b3 << 16) | (b2 << 8) | b1;
    },

    readUint32BE: function(offset) {
        const b1 = BufferManager.readByte(offset);
        const b2 = BufferManager.readByte(offset + 1);
        const b3 = BufferManager.readByte(offset + 2);
        const b4 = BufferManager.readByte(offset + 3);
        if (b1 === null || b2 === null || b3 === null || b4 === null) return 'N/A';
        return (b1 << 24) | (b2 << 16) | (b3 << 8) | b4;
    },

    readFloat32LE: function(offset) {
        const b1 = BufferManager.readByte(offset);
        const b2 = BufferManager.readByte(offset + 1);
        const b3 = BufferManager.readByte(offset + 2);
        const b4 = BufferManager.readByte(offset + 3);
        if (b1 === null || b2 === null || b3 === null || b4 === null) return 'N/A';

        const buffer = new ArrayBuffer(4);
        const view = new DataView(buffer);
        view.setUint8(0, b1);
        view.setUint8(1, b2);
        view.setUint8(2, b3);
        view.setUint8(3, b4);
        return view.getFloat32(0, true).toFixed(6);
    }
};
