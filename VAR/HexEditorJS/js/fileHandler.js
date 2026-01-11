const FileHandler = {
    fileInput: null,

    init: function() {
        this.fileInput = document.getElementById('file-input');
        this.setupEventListeners();
    },

    setupEventListeners: function() {
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
    },

    openFile: function() {
        this.fileInput.value = '';
        this.fileInput.click();
    },

    handleFileSelect: function(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            BufferManager.load(e.target.result, file.name);
            document.dispatchEvent(new CustomEvent('fileLoaded', {
                detail: { filename: file.name }
            }));
        };
        reader.readAsArrayBuffer(file);
    },

    saveFile: function() {
        if (!BufferManager.currentBuffer) return;

        let baseName = BufferManager.filename;
        let counter = 1;
        let newFilename;

        const extIndex = baseName.lastIndexOf('.');
        const name = extIndex !== -1 ? baseName.substring(0, extIndex) : baseName;
        const ext = extIndex !== -1 ? baseName.substring(extIndex) : '';

        do {
            newFilename = `${name}_${String(counter).padStart(2, '0')}${ext}`;
            counter++;
        } while (this.fileExists(newFilename));

        const blob = BufferManager.toBlob();
        const url = BufferManager.toDataURL();

        const a = document.createElement('a');
        a.href = url;
        a.download = newFilename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        BufferManager.filename = newFilename;
        document.dispatchEvent(new CustomEvent('fileSaved', {
            detail: { filename: newFilename }
        }));
    },

    fileExists: function(filename) {
        return false;
    }
};
