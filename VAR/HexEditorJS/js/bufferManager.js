const BufferManager = {
    currentBuffer: null,
    originalBuffer: null,
    filename: null,
    undoStack: [],
    redoStack: [],
    modified: false,

    load: function(data, name) {
        this.currentBuffer = new Uint8Array(data);
        this.originalBuffer = new Uint8Array(data);
        this.filename = name;
        this.undoStack = [];
        this.redoStack = [];
        this.modified = false;
    },

    readByte: function(offset) {
        if (!this.currentBuffer || offset >= this.currentBuffer.length) {
            return null;
        }
        return this.currentBuffer[offset];
    },

    readBytes: function(offset, length) {
        if (!this.currentBuffer) return null;
        const end = Math.min(offset + length, this.currentBuffer.length);
        return this.currentBuffer.slice(offset, end);
    },

    writeByte: function(offset, value) {
        if (!this.currentBuffer || offset >= this.currentBuffer.length) {
            return false;
        }

        const oldValue = this.currentBuffer[offset];
        this.currentBuffer[offset] = value & 0xFF;

        this.undoStack.push({
            offset: offset,
            oldValue: oldValue,
            newValue: value & 0xFF
        });
        this.redoStack = [];
        this.modified = true;

        return true;
    },

    writeBytes: function(offset, values) {
        if (!this.currentBuffer) return false;
        
        for (let i = 0; i < values.length && offset + i < this.currentBuffer.length; i++) {
            const oldValue = this.currentBuffer[offset + i];
            this.currentBuffer[offset + i] = values[i] & 0xFF;
            this.undoStack.push({
                offset: offset + i,
                oldValue: oldValue,
                newValue: values[i] & 0xFF
            });
        }
        
        this.redoStack = [];
        this.modified = true;
        return true;
    },

    undo: function() {
        if (this.undoStack.length === 0) return false;

        const action = this.undoStack.pop();
        this.currentBuffer[action.offset] = action.oldValue;
        this.redoStack.push(action);

        this.modified = this.undoStack.length > 0;
        return true;
    },

    redo: function() {
        if (this.redoStack.length === 0) return false;

        const action = this.redoStack.pop();
        this.currentBuffer[action.offset] = action.newValue;
        this.undoStack.push(action);

        this.modified = true;
        return true;
    },

    isModified: function() {
        return this.modified;
    },

    getLength: function() {
        return this.currentBuffer ? this.currentBuffer.length : 0;
    },

    toBlob: function() {
        return new Blob([this.currentBuffer], { type: 'application/octet-stream' });
    },

    toDataURL: function() {
        const blob = this.toBlob();
        return URL.createObjectURL(blob);
    }
};
