const Search = {
    results: [],
    currentResultIndex: 0,

    basicSearch: function(query) {
        if (!BufferManager.currentBuffer) return [];
        this.results = [];

        const buffer = BufferManager.currentBuffer;
        const searchType = this.detectSearchType(query);

        if (searchType === 'hex') {
            const pattern = this.parseHexString(query);
            this.results = this.findPattern(buffer, pattern);
        } else if (searchType === 'decimal') {
            const pattern = this.parseDecimalString(query);
            this.results = this.findPattern(buffer, pattern);
        } else if (searchType === 'string') {
            this.results = this.findString(buffer, query);
        } else if (searchType === 'conditional') {
            const parts = query.split('|');
            if (parts.length === 2) {
                const anchor = parts[0].trim();
                const pattern = this.parseValueArray(parts[1].trim());
                this.results = this.conditionalSearch(anchor, pattern);
            }
        } else if (searchType === 'nearLocation') {
            const pattern = this.parseValueArray(query);
            this.results = this.nearLocationSearch(pattern);
        }

        return this.results;
    },

    detectSearchType: function(query) {
        if (query.includes('|')) return 'conditional';
        if (query.match(/^[0-9A-Fa-f\s]+$/)) return 'hex';
        if (query.match(/^\d+(,\d+)*$/)) return 'nearLocation';
        if (query.match(/^\d+(,\d+)*\s*$/)) return 'decimal';
        return 'string';
    },

    parseHexString: function(hex) {
        hex = hex.replace(/\s/g, '');
        const bytes = [];
        for (let i = 0; i < hex.length; i += 2) {
            bytes.push(parseInt(hex.substr(i, 2), 16));
        }
        return bytes;
    },

    parseDecimalString: function(dec) {
        return dec.split(',').map(v => parseInt(v.trim(), 10));
    },

    parseValueArray: function(query) {
        if (query.includes(',')) {
            return query.split(',').map(v => parseInt(v.trim(), 10));
        }
        return [parseInt(query.trim(), 10)];
    },

    findPattern: function(buffer, pattern) {
        const results = [];
        if (pattern.length === 0) return results;

        for (let offset = 0; offset <= buffer.length - pattern.length; offset++) {
            let match = true;
            for (let i = 0; i < pattern.length; i++) {
                if (buffer[offset + i] !== pattern[i]) {
                    match = false;
                    break;
                }
            }
            if (match) {
                results.push({
                    offset: offset,
                    pattern: pattern,
                    bytes: buffer.slice(offset, offset + pattern.length)
                });
            }
        }
        return results;
    },

    findString: function(buffer, str) {
        const results = [];
        const encoder = new TextEncoder();
        const pattern = Array.from(encoder.encode(str));

        for (let offset = 0; offset <= buffer.length - pattern.length; offset++) {
            let match = true;
            for (let i = 0; i < pattern.length; i++) {
                if (buffer[offset + i] !== pattern[i]) {
                    match = false;
                    break;
                }
            }
            if (match) {
                results.push({
                    offset: offset,
                    pattern: pattern,
                    bytes: buffer.slice(offset, offset + pattern.length)
                });
            }
        }
        return results;
    },

    nearLocationSearch: function(pattern) {
        const results = [];
        const buffer = BufferManager.currentBuffer;

        for (let gap = 0; gap <= 4; gap++) {
            const spacedPattern = this.createSpacedPattern(pattern, gap);
            const matches = this.findPattern(buffer, spacedPattern);

            matches.forEach(match => {
                results.push({
                    ...match,
                    gap: gap,
                    pattern: spacedPattern
                });
            });
        }

        return results;
    },

    createSpacedPattern: function(pattern, gap) {
        const result = [];
        for (let i = 0; i < pattern.length; i++) {
            result.push(pattern[i]);
            if (i < pattern.length - 1) {
                for (let j = 0; j < gap; j++) {
                    result.push(0);
                }
            }
        }
        return result;
    },

    conditionalSearch: function(anchor, pattern, maxDistance = 1000) {
        const results = [];
        const buffer = BufferManager.currentBuffer;

        const anchorPositions = this.findString(buffer, anchor);

        anchorPositions.forEach(anchorPos => {
            const searchStart = anchorPos.offset + anchorPos.pattern.length;
            const searchEnd = Math.min(searchStart + maxDistance, buffer.length);

            for (let gap = 0; gap <= 4; gap++) {
                const spacedPattern = this.createSpacedPattern(pattern, gap);

                for (let pos = searchStart; pos <= searchEnd - spacedPattern.length; pos++) {
                    let match = true;
                    for (let i = 0; i < spacedPattern.length; i++) {
                        if (buffer[pos + i] !== spacedPattern[i]) {
                            match = false;
                            break;
                        }
                    }
                    if (match) {
                        results.push({
                            anchorOffset: anchorPos.offset,
                            patternOffset: pos,
                            gap: gap,
                            anchorBytes: buffer.slice(anchorPos.offset, anchorPos.offset + anchorPos.pattern.length),
                            patternBytes: buffer.slice(pos, pos + spacedPattern.length),
                            distance: pos - (anchorPos.offset + anchorPos.pattern.length)
                        });
                    }
                }
            }
        });

        return results;
    },

    renderResults: function() {
        const resultsContainer = document.getElementById('search-results');
        
        if (this.results.length === 0) {
            resultsContainer.innerHTML = '<p>No results found</p>';
            return;
        }

        let html = `<p style="margin-bottom: 10px;">Found ${this.results.length} result(s)</p>`;

        this.results.forEach((result, index) => {
            const offsetHex = '0x' + result.offset.toString(16).toUpperCase();
            let context = '';

            if (result.gap !== undefined) {
                context = ` (gap: ${result.gap})`;
            } else if (result.anchorOffset !== undefined) {
                context = ` (anchor: 0x${result.anchorOffset.toString(16)}, distance: ${result.distance})`;
            }

            html += `
                <div class="search-result" onclick="Search.goToResult(${index})">
                    <div class="offset">#${index + 1}: ${offsetHex}${context}</div>
                    <div class="context">${this.formatBytes(result.bytes)}</div>
                </div>
            `;
        });

        resultsContainer.innerHTML = html;
    },

    formatBytes: function(bytes) {
        return Array.from(bytes).map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
    },

    goToResult: function(index) {
        if (index >= 0 && index < this.results.length) {
            const result = this.results[index];
            Display.goToOffset(result.offset);
        }
    },

    executeSearch: function() {
        const query = document.getElementById('search-input').value.trim();
        if (!query) return;

        this.basicSearch(query);
        this.renderResults();

        if (this.results.length > 0) {
            this.goToResult(0);
        }
    }
};
