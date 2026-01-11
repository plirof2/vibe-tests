# Hex Editor

A powerful web-based hex editor written in vanilla JavaScript for editing game save files and binary data.

## Features

### Core Functionality
- Open and edit binary files up to 2MB
- Hex grid display with 16 bytes per row
- Toggle between hexadecimal and decimal display modes
- UTF-8 character display for printable characters
- Inline editing of individual bytes
- Undo/Redo support
- Save files with auto-numbering (filename_XX.ext)

### Value Inspector
- Multi-format display at cursor position:
  - Hexadecimal
  - Decimal
  - Binary
  - Octal
  - UTF-8 character
- Multi-byte value display:
  - 16-bit integers (little/big endian)
  - 32-bit integers (little/big endian)
  - 32-bit float (little endian)

### Search Capabilities

#### Basic Search
- Hexadecimal search (e.g., "AF 10 3B" or "AF103B")
- Decimal search (e.g., "175, 16, 59")
- String search (e.g., "George")

#### Near Location Search
- Search for patterns with variable gaps (0-4 bytes)
- Example: "10,14,29" will search for:
  - [10, 14, 29] (gap 0)
  - [10, 0, 14, 0, 29] (gap 1)
  - [10, 0, 0, 14, 0, 0, 29] (gap 2)
  - etc.

#### Conditional Search
- Find patterns near specific strings
- Format: "anchor|pattern"
- Example: "George|10,14,29" will find "George" first, then search for the number pattern nearby

### Compare Mode
- Open 2-3 files simultaneously
- Compare C vs A and C vs B (for 3 files)
- Visual diff highlighting:
  - Different values highlighted in red
  - Same values shown normally
  - Added/removed bytes indicated
- Export differences to bookmark JSON file

### Bookmarks
- Add bookmarks at any position with custom labels
- Jump to bookmarked addresses
- Export bookmarks to JSON
- Import bookmarks from JSON files
- Color-coded bookmark markers

### Hex ↔ Decimal Converter
- Bidirectional conversion
- Real-time updates as you type
- Support for multi-byte values (space-separated)

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Ctrl+O` | Open file |
| `Ctrl+S` | Save file |
| `Ctrl+F` | Focus search field |
| `Ctrl+G` | Go to address (hex or decimal) |
| `Ctrl+B` | Add bookmark |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Arrow Keys` | Navigate hex grid |
| `Page Up/Down` | Navigate pages |
| `Home/End` | Jump to start/end of file |
| `Enter` | Edit current cell |

## Usage

### Opening a File
1. Click "📂 Open File" or press `Ctrl+O`
2. Select a binary file from your computer
3. The file will be displayed in the hex grid

### Editing Bytes
1. Navigate to the byte you want to edit
2. Press `Enter` to edit
3. Enter the new value (hex or decimal, depending on view mode)
4. Press `Enter` to save

### Searching
1. Open a file
2. Enter your search query in the search box
3. Click "Search" or press `Enter`
4. Click on results to jump to those positions

#### Search Examples
- Hex: `FF AA 00 10`
- Decimal: `255, 170, 0, 16`
- String: `Hello World`
- Near location: `10,14,29`
- Conditional: `George|10,14,29`

### Using Compare Mode
1. Click "🔄 Compare Mode"
2. Select 2-3 files to compare
3. Review differences highlighted in the comparison
4. Click "Export Differences to Bookmarks" to save as JSON

### Managing Bookmarks
1. Navigate to the position you want to bookmark
2. Click "Add Bookmark" or press `Ctrl+B`
3. Enter a label
4. Jump to bookmarks by clicking on them
5. Export/import bookmarks to share with others

### Value Inspector
- The inspector panel shows all data formats at your cursor position
- Automatically updates as you navigate
- Multi-byte values are shown when possible

## File Structure

```
hex-editor/
├── index.html              # Main HTML structure
├── css/
│   └── styles.css          # All styling
├── js/
│   ├── app.js              # Main controller
│   ├── bufferManager.js    # Data storage & undo/redo
│   ├── fileHandler.js      # File I/O operations
│   ├── display.js          # Hex grid rendering
│   ├── search.js           # Search algorithms
│   ├── compare.js          # Multi-file comparison
│   ├── converter.js        # Hex↔Dec converter
│   ├── bookmarks.js        # Bookmark management
│   └── inspector.js        # Value inspector
└── README.md               # This file
```

## Browser Compatibility

Works in all modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Technical Details

- Written in vanilla JavaScript (no frameworks)
- Uses `Uint8Array` for efficient byte manipulation
- FileReader API for loading files
- Blob API for saving files
- Responsive CSS Grid/Flexbox layout
- Drag-and-drop support (planned feature)

## License

MIT License - Feel free to use and modify as needed.
