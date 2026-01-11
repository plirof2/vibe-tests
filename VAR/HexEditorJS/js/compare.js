const Compare = {
    files: [],
    differences: {},

    init: function() {
        this.compareInput = document.getElementById('compare-input');
        this.setupEventListeners();
    },

    setupEventListeners: function() {
        this.compareInput.addEventListener('change', (e) => this.handleCompareFiles(e));
        document.getElementById('btn-compare').addEventListener('click', () => this.openCompareMode());
    },

    openCompareMode: function() {
        this.compareInput.value = '';
        this.compareInput.click();
    },

    handleCompareFiles: function(event) {
        const files = Array.from(event.target.files).slice(0, 3);
        if (files.length < 2) {
            alert('Please select at least 2 files to compare');
            return;
        }

        this.files = files;
        this.loadFilesForComparison();
    },

    loadFilesForComparison: function() {
        const filePromises = this.files.map(file => {
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    resolve({
                        name: file.name,
                        data: new Uint8Array(e.target.result)
                    });
                };
                reader.readAsArrayBuffer(file);
            });
        });

        Promise.all(filePromises).then((loadedFiles) => {
            this.files = loadedFiles;
            this.runComparisons();
            this.showCompareResults();
        });
    },

    runComparisons: function() {
        this.differences = {};

        if (this.files.length === 2) {
            this.differences['0-1'] = this.compareFiles(this.files[0], this.files[1]);
        } else if (this.files.length >= 3) {
            const fileC = this.files[2];
            const fileA = this.files[0];
            const fileB = this.files[1];

            this.differences['C-A'] = this.compareFiles(fileC, fileA);
            this.differences['C-B'] = this.compareFiles(fileC, fileB);
        }
    },

    compareFiles: function(file1, file2) {
        const differences = [];
        const minLength = Math.min(file1.data.length, file2.data.length);

        for (let i = 0; i < minLength; i++) {
            if (file1.data[i] !== file2.data[i]) {
                differences.push({
                    offset: i,
                    value1: file1.data[i],
                    value2: file2.data[i]
                });
            }
        }

        if (file1.data.length !== file2.data.length) {
            const offset = minLength;
            if (file1.data.length > file2.data.length) {
                differences.push({
                    offset: offset,
                    type: 'add',
                    length: file1.data.length - file2.data.length,
                    bytes: file1.data.slice(offset)
                });
            } else {
                differences.push({
                    offset: offset,
                    type: 'remove',
                    length: file2.data.length - file1.data.length,
                    bytes: file2.data.slice(offset)
                });
            }
        }

        return differences;
    },

    showCompareResults: function() {
        const container = document.createElement('div');
        container.className = 'compare-container active';
        container.id = 'compare-modal';

        const comparisons = Object.keys(this.differences);
        let compareInfo = '';

        if (comparisons.includes('C-A')) {
            const ca = this.differences['C-A'];
            const cb = this.differences['C-B'];
            compareInfo += `<p>C vs A: ${ca.length} differences, C vs B: ${cb.length} differences</p>`;
        } else if (comparisons.includes('0-1')) {
            const diff = this.differences['0-1'];
            compareInfo += `<p>Found ${diff.length} differences</p>`;
        }

        container.innerHTML = `
            <div class="compare-header">
                <h2>Compare Mode</h2>
                <button class="compare-close" onclick="Compare.closeCompareMode()">Close</button>
            </div>
            ${compareInfo}
            <div class="compare-controls">
                <button onclick="Compare.exportDifferences()">Export Differences to Bookmarks</button>
            </div>
            <div class="compare-content">
                <div class="compare-panel">
                    <h3>Differences</h3>
                    <div id="compare-diffs"></div>
                </div>
                <div class="compare-panel">
                    <h3>Preview</h3>
                    <div id="compare-preview"></div>
                </div>
            </div>
        `;

        document.body.appendChild(container);
        this.renderDifferences();
    },

    renderDifferences: function() {
        const diffsContainer = document.getElementById('compare-diffs');
        let html = '';

        for (const [key, diffs] of Object.entries(this.differences)) {
            html += `<h4 style="color: #e94560; margin-top: 20px;">Comparison: ${key}</h4>`;

            if (diffs.length === 0) {
                html += '<p>No differences found</p>';
            } else {
                diffs.forEach((diff, index) => {
                    if (diff.type === 'add') {
                        html += `<div class="diff-add" style="padding: 8px; margin: 5px 0;">
                            Offset 0x${diff.offset.toString(16).toUpperCase()}: Added ${diff.length} bytes
                        </div>`;
                    } else if (diff.type === 'remove') {
                        html += `<div class="diff-remove" style="padding: 8px; margin: 5px 0;">
                            Offset 0x${diff.offset.toString(16).toUpperCase()}: Removed ${diff.length} bytes
                        </div>`;
                    } else {
                        html += `<div class="diff-diff" style="padding: 8px; margin: 5px 0;">
                            Offset 0x${diff.offset.toString(16).toUpperCase()}: 
                            <span style="color: #4ecdc4;">${diff.value1.toString(16).toUpperCase().padStart(2, '0')}</span> → 
                            <span style="color: #e94560;">${diff.value2.toString(16).toUpperCase().padStart(2, '0')}</span>
                        </div>`;
                    }
                });
            }
        }

        diffsContainer.innerHTML = html;
    },

    closeCompareMode: function() {
        const modal = document.getElementById('compare-modal');
        if (modal) {
            modal.remove();
        }
    },

    exportDifferences: function() {
        const bookmarks = [];

        for (const [key, diffs] of Object.entries(this.differences)) {
            diffs.forEach(diff => {
                if (diff.type !== 'add' && diff.type !== 'remove') {
                    bookmarks.push({
                        address: diff.offset,
                        hexAddress: '0x' + diff.offset.toString(16).toUpperCase().padStart(8, '0'),
                        bytes: diff.value1.toString(16).toUpperCase().padStart(2, '0'),
                        label: `Diff ${key}`,
                        description: `Changed from ${diff.value1} to ${diff.value2}`
                    });
                }
            });
        }

        if (bookmarks.length === 0) {
            alert('No differences to export');
            return;
        }

        const bookmarkData = {
            version: '1.0',
            filename: BufferManager.filename || 'comparison',
            exportDate: new Date().toISOString(),
            bookmarks: bookmarks
        };

        this.downloadBookmarks(bookmarkData);
    },

    downloadBookmarks: function(data) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'differences_bookmarks.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
};
