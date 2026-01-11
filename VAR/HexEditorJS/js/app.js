document.addEventListener('DOMContentLoaded', function() {
    FileHandler.init();
    Display.init();
    Compare.init();
    Converter.init();
    Bookmarks.init();
    Inspector.init();
    App.init();
});

const App = {
    init: function() {
        this.setupEventListeners();
        this.setupKeyboardShortcuts();
    },

    setupEventListeners: function() {
        document.getElementById('btn-open').addEventListener('click', () => FileHandler.openFile());
        document.getElementById('btn-save').addEventListener('click', () => FileHandler.saveFile());
        document.getElementById('btn-search-execute').addEventListener('click', () => Search.executeSearch());
        document.getElementById('btn-settings').addEventListener('click', () => this.showSettings());

        document.addEventListener('fileLoaded', (e) => this.onFileLoaded(e));
        document.addEventListener('fileSaved', (e) => this.onFileSaved(e));
    },

    setupKeyboardShortcuts: function() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key.toLowerCase()) {
                    case 'o':
                        e.preventDefault();
                        FileHandler.openFile();
                        break;
                    case 's':
                        e.preventDefault();
                        FileHandler.saveFile();
                        break;
                    case 'f':
                        e.preventDefault();
                        document.getElementById('search-input').focus();
                        break;
                    case 'g':
                        e.preventDefault();
                        this.goToAddress();
                        break;
                    case 'b':
                        e.preventDefault();
                        Bookmarks.addBookmark();
                        break;
                    case 'z':
                        e.preventDefault();
                        BufferManager.undo();
                        Display.render();
                        break;
                    case 'y':
                        e.preventDefault();
                        BufferManager.redo();
                        Display.render();
                        break;
                }
            }

            switch(e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    this.moveCursor(-16);
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.moveCursor(16);
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    this.moveCursor(-1);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.moveCursor(1);
                    break;
                case 'PageUp':
                    e.preventDefault();
                    Display.prevPage();
                    break;
                case 'PageDown':
                    e.preventDefault();
                    Display.nextPage();
                    break;
                case 'Home':
                    e.preventDefault();
                    Display.goToOffset(0);
                    break;
                case 'End':
                    e.preventDefault();
                    if (BufferManager.currentBuffer) {
                        Display.goToOffset(BufferManager.getLength() - 1);
                    }
                    break;
                case 'Enter':
                    e.preventDefault();
                    this.editCurrentCell();
                    break;
            }
        });
    },

    moveCursor: function(delta) {
        const newPos = Display.cursorPosition + delta;
        if (BufferManager.currentBuffer && newPos >= 0 && newPos < BufferManager.getLength()) {
            document.dispatchEvent(new CustomEvent('cursorMoved', {
                detail: { position: newPos }
            }));
        }
    },

    editCurrentCell: function() {
        const offset = Display.cursorPosition;
        const currentByte = BufferManager.readByte(offset);
        const currentValue = Display.viewMode === 'hex' 
            ? currentByte.toString(16).toUpperCase().padStart(2, '0')
            : String(currentByte);

        const newValue = prompt(`Edit byte at 0x${offset.toString(16).toUpperCase()}:`, currentValue);
        if (newValue !== null) {
            if (Display.editCell(offset, newValue)) {
                Display.render();
            }
        }
    },

    goToAddress: function() {
        const address = prompt('Enter address (hex or decimal):');
        if (!address) return;

        let offset;
        if (address.startsWith('0x') || address.startsWith('0X')) {
            offset = parseInt(address, 16);
        } else {
            offset = parseInt(address, 10);
        }

        if (isNaN(offset)) {
            alert('Invalid address');
            return;
        }

        if (BufferManager.currentBuffer && offset >= 0 && offset < BufferManager.getLength()) {
            Display.goToOffset(offset);
        } else {
            alert('Address out of bounds');
        }
    },

    onFileLoaded: function(e) {
        const filename = e.detail.filename;
        document.getElementById('status-filename').textContent = filename;
        document.getElementById('status-size').textContent = this.formatSize(BufferManager.getLength());

        document.getElementById('btn-save').disabled = false;
        document.getElementById('btn-search').disabled = false;
        document.getElementById('search-input').disabled = false;
        document.getElementById('btn-search-execute').disabled = false;
        document.getElementById('btn-add-bookmark').disabled = false;
        document.getElementById('btn-export-bookmarks').disabled = false;
    },

    onFileSaved: function(e) {
        const filename = e.detail.filename;
        document.getElementById('status-filename').textContent = filename;
    },

    formatSize: function(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    },

    showSettings: function() {
        alert(`
Hex Editor Settings

Current Settings:
- View Mode: ${Display.viewMode === 'hex' ? 'Hexadecimal' : 'Decimal'}
- Address Format: ${Display.addressFormat === 'hex' ? 'Hexadecimal' : 'Decimal'}
- Bytes Per Row: ${Display.bytesPerRow}

Keyboard Shortcuts:
Ctrl+O - Open file
Ctrl+S - Save file
Ctrl+F - Search
Ctrl+G - Go to address
Ctrl+B - Add bookmark
Ctrl+Z - Undo
Ctrl+Y - Redo
Arrows - Navigate
Enter - Edit cell
Page Up/Down - Navigate pages
Home/End - Jump to start/end
        `);
    }
};
