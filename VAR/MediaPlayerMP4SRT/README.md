# Media Player with Subtitle Editor

A browser-based media player that supports MP4 videos and allows creating/editing SRT subtitles with video time capture.

## Features

- **Video Playback**: Play MP4 videos with standard HTML5 video controls
- **Subtitle Display**: Real-time subtitle overlay on video
- **Subtitle Editor**: Create, edit, and delete subtitles
- **Timeline View**: Visual timeline showing subtitle positions
- **Import/Export**: Load existing SRT files or export your subtitles
- **Video Time Capture**: Capture start and end times directly from video playback
- **Keyboard Shortcuts**: Quick time capture with 'S' and 'E' keys

## How to Use

1. Open `index.html` in a modern web browser (Chrome, Firefox, Edge)
2. Click "Load Video" and select an MP4 file
3. Click "Load Subtitles" to import an existing SRT file (optional)
4. Create new subtitles:
   - Play the video and pause at desired start time
   - Click "Set Start (S)" button or press 'S' key to capture start time
   - Play to where subtitle should end
   - Click "Set End (E)" button or press 'E' key to capture end time
   - Enter subtitle text
   - Click "Add Subtitle"
5. Edit or delete existing subtitles from the list
6. Click "Export Subtitles" to download your SRT file

## Keyboard Shortcuts

- **S**: Set start time from current video position
- **E**: Set end time from current video position

## File Format

- **index.html**: Main HTML structure
- **styles.css**: CSS styling
- **player.js**: JavaScript functionality

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support

## Notes on Video Formats

- **MP4**: Natively supported by all modern browsers
- **AVI**: Not directly supported by browsers. To play AVI files:
  1. Convert AVI to MP4 using tools like FFmpeg, HandBrake, or online converters
  2. Then play the converted MP4 file in this player

Example FFmpeg conversion:
```bash
ffmpeg -i input.avi -c:v libx264 -c:a aac output.mp4
```

## Subtitle Format

Subtitles use standard SRT format with timestamps in HH:MM:SS,mmm format.