const Display = {
    hexGrid: null,
    cursorPosition: 0,
    viewMode: 'hex',
    addressFormat: 'hex',
    bytesPerRow: 16,
    pageSize: 256,
    currentPage: 0,

    init: function() {
        this.hexGrid = document.getElementById('hex-grid');
        this.setupEventListeners();
    },

    setupEventListeners: function() {
        document.addEventListener('fileLoaded', (e) => this.onFileLoaded(e));
        document.addEventListener('cursorMoved', (e) => this.onCursorMoved(e));
        document.addEventListener('byteModified', (e) => this.onByteModified(e));
    },

    onFileLoaded: function(e) {
        this.currentPage = 0;
        this.render();
    },

    onCursorMoved: function(e) {
        this.cursorPosition = e.detail.position;
        this.highlightCursor();
        this.updateStatusBar();
    },

    onByteModified: function(e) {
        const offset = e.detail.offset;
        const value = e.detail.value;
        const row = this.hexGrid.querySelector(`[data-offset="${offset}"]`);
        if (row) {
            row.classList.add('modified');
        }
    },

    render: function() {
        if (!BufferManager.currentBuffer) {
            this.hexGrid.innerHTML = '<p style="padding: 20px; text-align: center; color: #666;">No file loaded</p>';
            return;
        }

        const length = BufferManager.getLength();
        const totalPages = Math.ceil(length / this.pageSize);
        const startOffset = this.currentPage * this.pageSize;
        const endOffset = Math.min(startOffset + this.pageSize, length);

        let html = '';

        for (let offset = startOffset; offset < endOffset; offset += this.bytesPerRow) {
            html += this.renderRow(offset);
        }

        this.hexGrid.innerHTML = html;
        this.highlightCursor();
        this.renderPagination(totalPages);
    },

    renderRow: function(offset) {
        const length = BufferManager.getLength();
        let rowOffset = '';

        if (this.addressFormat === 'hex') {
            rowOffset = '0x' + offset.toString(16).toUpperCase().padStart(8, '0');
        } else {
            rowOffset = String(offset).padStart(10, ' ');
        }

        let hexCells = '';
        let asciiCells = '';

        for (let i = 0; i < this.bytesPerRow; i++) {
            const byteOffset = offset + i;
            const value = byteOffset < length ? BufferManager.readByte(byteOffset) : 0;
            
            const hexValue = this.viewMode === 'hex' 
                ? value.toString(16).toUpperCase().padStart(2, '0')
                : String(value).padStart(3, ' ');
            
            const hexClass = byteOffset === this.cursorPosition ? 'selected' : '';
            hexCells += `<div class="hex-cell ${hexClass}" data-byte="${byteOffset}" title="Offset: ${byteOffset}">${hexValue}</div>`;

            const charValue = byteOffset < length ? this.toChar(value) : ' ';
            asciiCells += charValue;
        }

        return `
            <div class="hex-row" data-offset="${offset}">
                <div class="offset-cell">${rowOffset}</div>
                ${hexCells}
                <div class="ascii-cell">${asciiCells}</div>
            </div>
        `;
    },

    toChar: function(value) {
        if (value >= 32 && value <= 126) {
            return String.fromCharCode(value);
        }
        return '.';
    },

    highlightCursor: function() {
        const cells = this.hexGrid.querySelectorAll('.hex-cell');
        cells.forEach(cell => cell.classList.remove('selected'));

        const selectedCell = this.hexGrid.querySelector(`[data-byte="${this.cursorPosition}"]`);
        if (selectedCell) {
            selectedCell.classList.add('selected');
            selectedCell.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    },

    updateStatusBar: function() {
        const statusCursor = document.getElementById('status-cursor');
        const offsetHex = '0x' + this.cursorPosition.toString(16).toUpperCase().padStart(8, '0');
        const offsetDec = String(this.cursorPosition);
        statusCursor.textContent = `${offsetHex} (${offsetDec})`;
    },

    renderPagination: function(totalPages) {
        const pagination = document.getElementById('pagination');
        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        let html = `<button onclick="Display.prevPage()">← Prev</button>`;
        html += `<span>Page ${this.currentPage + 1} of ${totalPages}</span>`;
        html += `<button onclick="Display.nextPage()">Next →</button>`;

        pagination.innerHTML = html;
    },

    prevPage: function() {
        if (this.currentPage > 0) {
            this.currentPage--;
            this.render();
        }
    },

    nextPage: function() {
        const totalPages = Math.ceil(BufferManager.getLength() / this.pageSize);
        if (this.currentPage < totalPages - 1) {
            this.currentPage++;
            this.render();
        }
    },

    goToOffset: function(offset) {
        this.currentPage = Math.floor(offset / this.pageSize);
        this.cursorPosition = offset;
        this.render();
        document.dispatchEvent(new CustomEvent('cursorMoved', {
            detail: { position: offset }
        }));
    },

    toggleViewMode: function() {
        this.viewMode = this.viewMode === 'hex' ? 'dec' : 'hex';
        this.render();
    },

    toggleAddressFormat: function() {
        this.addressFormat = this.addressFormat === 'hex' ? 'dec' : 'hex';
        this.render();
    },

    editCell: function(offset, newValue) {
        let value;
        
        if (this.viewMode === 'hex') {
            value = parseInt(newValue, 16);
        } else {
            value = parseInt(newValue, 10);
        }

        if (isNaN(value) || value < 0 || value > 255) {
            return false;
        }

        if (BufferManager.writeByte(offset, value)) {
            document.dispatchEvent(new CustomEvent('byteModified', {
                detail: { offset: offset, value: value }
            }));
            return true;
        }
        return false;
    }
};
