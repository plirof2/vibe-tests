const Bookmarks = {
    bookmarks: [],
    bookmarkInput: null,

    init: function() {
        this.bookmarkInput = document.getElementById('bookmark-input');
        this.setupEventListeners();
    },

    setupEventListeners: function() {
        document.getElementById('btn-add-bookmark').addEventListener('click', () => this.addBookmark());
        document.getElementById('btn-export-bookmarks').addEventListener('click', () => this.exportBookmarks());
        document.getElementById('btn-import-bookmarks').addEventListener('click', () => this.importBookmarks());
        this.bookmarkInput.addEventListener('change', (e) => this.handleImport(e));
    },

    addBookmark: function() {
        const label = prompt('Enter a label for this bookmark:');
        if (!label) return;

        const offset = Display.cursorPosition;
        const value = BufferManager.readByte(offset);

        const bookmark = {
            address: offset,
            hexAddress: '0x' + offset.toString(16).toUpperCase().padStart(8, '0'),
            bytes: value.toString(16).toUpperCase().padStart(2, '0'),
            label: label,
            description: `Byte at offset 0x${offset.toString(16).toUpperCase()}`
        };

        this.bookmarks.push(bookmark);
        this.render();
    },

    removeBookmark: function(offset) {
        this.bookmarks = this.bookmarks.filter(b => b.address !== offset);
        this.render();
    },

    gotoBookmark: function(offset) {
        Display.goToOffset(offset);
    },

    exportBookmarks: function() {
        if (this.bookmarks.length === 0) {
            alert('No bookmarks to export');
            return;
        }

        const data = {
            version: '1.0',
            filename: BufferManager.filename || 'unnamed',
            exportDate: new Date().toISOString(),
            bookmarks: this.bookmarks
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bookmarks_${BufferManager.filename || 'unnamed'}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    importBookmarks: function() {
        this.bookmarkInput.value = '';
        this.bookmarkInput.click();
    },

    handleImport: function(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.bookmarks && Array.isArray(data.bookmarks)) {
                    this.bookmarks = this.bookmarks.concat(data.bookmarks);
                    this.render();
                    alert(`Imported ${data.bookmarks.length} bookmarks`);
                } else {
                    alert('Invalid bookmark file format');
                }
            } catch (err) {
                alert('Error reading bookmark file: ' + err.message);
            }
        };
        reader.readAsText(file);
    },

    render: function() {
        const list = document.getElementById('bookmark-list');
        
        if (this.bookmarks.length === 0) {
            list.innerHTML = '<li style="color: #666; padding: 10px;">No bookmarks</li>';
            return;
        }

        let html = '';
        this.bookmarks.forEach(bookmark => {
            html += `
                <li class="bookmark-item" onclick="Bookmarks.gotoBookmark(${bookmark.address})">
                    <div style="display: flex; justify-content: space-between;">
                        <span class="offset">${bookmark.hexAddress}</span>
                        <span class="label">${bookmark.label}</span>
                    </div>
                    <div style="font-size: 11px; color: #666;">${bookmark.description}</div>
                    <button style="margin-top: 5px; background: #e94560; font-size: 10px;" onclick="event.stopPropagation(); Bookmarks.removeBookmark(${bookmark.address})">Remove</button>
                </li>
            `;
        });

        list.innerHTML = html;
    }
};
