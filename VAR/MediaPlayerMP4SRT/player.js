class MediaSubtitlePlayer {
    constructor() {
        this.videoPlayer = document.getElementById('videoPlayer');
        this.subtitleOverlay = document.getElementById('subtitleOverlay');
        this.subtitles = [];
        this.videoDuration = 0;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupVideoEvents();
    }

    setupEventListeners() {
        document.getElementById('loadVideoBtn').addEventListener('click', () => {
            document.getElementById('videoInput').click();
        });

        document.getElementById('loadSubtitleBtn').addEventListener('click', () => {
            document.getElementById('subtitleInput').click();
        });

        document.getElementById('exportSubtitleBtn').addEventListener('click', () => {
            this.exportSubtitles();
        });

        document.getElementById('videoInput').addEventListener('change', (e) => {
            this.loadVideo(e.target.files[0]);
        });

        document.getElementById('subtitleInput').addEventListener('change', (e) => {
            this.loadSubtitleFile(e.target.files[0]);
        });

        document.getElementById('addSubtitleBtn').addEventListener('click', () => {
            this.addSubtitle();
        });

        document.getElementById('setStartTimeBtn').addEventListener('click', () => {
            this.setStartTime();
        });

        document.getElementById('setEndTimeBtn').addEventListener('click', () => {
            this.setEndTime();
        });

        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }
            
            if (e.key.toLowerCase() === 's') {
                e.preventDefault();
                this.setStartTime();
            } else if (e.key.toLowerCase() === 'e') {
                e.preventDefault();
                this.setEndTime();
            }
        });
    }

    setupVideoEvents() {
        this.videoPlayer.addEventListener('loadedmetadata', () => {
            this.videoDuration = this.videoPlayer.duration;
            this.updateTimeline();
        });

        this.videoPlayer.addEventListener('timeupdate', () => {
            this.displaySubtitle();
        });
    }

    loadVideo(file) {
        if (file) {
            const url = URL.createObjectURL(file);
            this.videoPlayer.src = url;
            this.videoPlayer.load();
        }
    }

    parseSRT(srtContent) {
        const subtitles = [];
        const blocks = srtContent.trim().split(/\n\s*\n/);

        blocks.forEach(block => {
            const lines = block.split('\n');
            if (lines.length >= 3) {
                const id = parseInt(lines[0]);
                const timeMatch = lines[1].match(/(\d{2}):(\d{2}):(\d{2}),(\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2}),(\d{3})/);
                
                if (timeMatch) {
                    const startTime = this.timeToSeconds(
                        parseInt(timeMatch[1]),
                        parseInt(timeMatch[2]),
                        parseInt(timeMatch[3]),
                        parseInt(timeMatch[4])
                    );
                    const endTime = this.timeToSeconds(
                        parseInt(timeMatch[5]),
                        parseInt(timeMatch[6]),
                        parseInt(timeMatch[7]),
                        parseInt(timeMatch[8])
                    );
                    const text = lines.slice(2).join('\n');
                    
                    subtitles.push({
                        id,
                        startTime,
                        endTime,
                        text
                    });
                }
            }
        });

        return subtitles.sort((a, b) => a.startTime - b.startTime);
    }

    timeToSeconds(hours, minutes, seconds, milliseconds) {
        return hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;
    }

    secondsToTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        const milliseconds = Math.floor((seconds % 1) * 1000);
        
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(milliseconds).padStart(3, '0')}`;
    }

    displaySubtitle() {
        const currentTime = this.videoPlayer.currentTime;
        const subtitle = this.subtitles.find(sub => 
            currentTime >= sub.startTime && currentTime <= sub.endTime
        );

        if (subtitle) {
            this.subtitleOverlay.textContent = subtitle.text;
            this.subtitleOverlay.style.display = 'block';
        } else {
            this.subtitleOverlay.style.display = 'none';
        }
    }

    loadSubtitleFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target.result;
            this.subtitles = this.parseSRT(content);
            this.renderSubtitleList();
            this.updateTimeline();
        };
        reader.readAsText(file);
    }

    renderSubtitleList() {
        const listBody = document.getElementById('subtitleListBody');
        listBody.innerHTML = '';

        this.subtitles.forEach((subtitle, index) => {
            const item = document.createElement('div');
            item.className = 'subtitle-item';
            item.innerHTML = `
                <span class="id">${subtitle.id}</span>
                <span class="time">${this.secondsToTime(subtitle.startTime)}</span>
                <span class="time">${this.secondsToTime(subtitle.endTime)}</span>
                <span class="text">${subtitle.text}</span>
                <div class="actions">
                    <button class="edit-btn" onclick="player.editSubtitle(${index})">Edit</button>
                    <button class="delete-btn" onclick="player.deleteSubtitle(${index})">Delete</button>
                </div>
            `;
            listBody.appendChild(item);
        });
    }

    updateTimeline() {
        const timeline = document.getElementById('timelineSubtitles');
        timeline.innerHTML = '';

        if (this.videoDuration === 0) return;

        this.subtitles.forEach(subtitle => {
            const startPercent = (subtitle.startTime / this.videoDuration) * 100;
            const durationPercent = ((subtitle.endTime - subtitle.startTime) / this.videoDuration) * 100;

            const bar = document.createElement('div');
            bar.className = 'timeline-subtitle';
            bar.style.left = `${startPercent}%`;
            bar.style.width = `${durationPercent}%`;
            bar.title = `${subtitle.id}: ${subtitle.text}`;
            
            bar.addEventListener('click', () => {
                this.videoPlayer.currentTime = subtitle.startTime;
            });

            timeline.appendChild(bar);
        });
    }

    addSubtitle() {
        const startTimeStr = document.getElementById('startTime').value;
        const endTimeStr = document.getElementById('endTime').value;
        const text = document.getElementById('subtitleText').value.trim();

        if (!startTimeStr || !endTimeStr || !text) {
            alert('Please fill in all fields');
            return;
        }

        const startTime = this.parseTimeString(startTimeStr);
        const endTime = this.parseTimeString(endTimeStr);

        if (isNaN(startTime) || isNaN(endTime)) {
            alert('Invalid time format. Use HH:MM:SS,mmm');
            return;
        }

        const id = this.subtitles.length > 0 ? Math.max(...this.subtitles.map(s => s.id)) + 1 : 1;
        this.subtitles.push({ id, startTime, endTime, text });
        this.subtitles.sort((a, b) => a.startTime - b.startTime);

        this.renderSubtitleList();
        this.updateTimeline();
        this.clearForm();
    }

    parseTimeString(timeStr) {
        const match = timeStr.match(/(\d{2}):(\d{2}):(\d{2}),?(\d{3})?/);
        if (match) {
            const hours = parseInt(match[1]);
            const minutes = parseInt(match[2]);
            const seconds = parseInt(match[3]);
            const milliseconds = match[4] ? parseInt(match[4]) : 0;
            return this.timeToSeconds(hours, minutes, seconds, milliseconds);
        }
        return NaN;
    }

    setStartTime() {
        const currentTime = this.videoPlayer.currentTime;
        const timeStr = this.secondsToTime(currentTime);
        document.getElementById('startTime').value = timeStr;
        this.highlightField('startTime');
    }

    setEndTime() {
        const currentTime = this.videoPlayer.currentTime;
        const timeStr = this.secondsToTime(currentTime);
        document.getElementById('endTime').value = timeStr;
        this.highlightField('endTime');
    }

    highlightField(fieldId) {
        const field = document.getElementById(fieldId);
        field.style.background = '#00d4ff';
        field.style.color = '#000';
        setTimeout(() => {
            field.style.background = '#333';
            field.style.color = '#fff';
        }, 300);
    }

    editSubtitle(index) {
        const subtitle = this.subtitles[index];
        document.getElementById('startTime').value = this.secondsToTime(subtitle.startTime);
        document.getElementById('endTime').value = this.secondsToTime(subtitle.endTime);
        document.getElementById('subtitleText').value = subtitle.text;
        
        this.subtitles.splice(index, 1);
        this.renderSubtitleList();
        this.updateTimeline();
    }

    deleteSubtitle(index) {
        if (confirm('Are you sure you want to delete this subtitle?')) {
            this.subtitles.splice(index, 1);
            this.renderSubtitleList();
            this.updateTimeline();
        }
    }

    exportSubtitles() {
        if (this.subtitles.length === 0) {
            alert('No subtitles to export');
            return;
        }

        let srtContent = '';
        this.subtitles.forEach((subtitle, index) => {
            srtContent += `${index + 1}\n`;
            srtContent += `${this.secondsToTime(subtitle.startTime)} --> ${this.secondsToTime(subtitle.endTime)}\n`;
            srtContent += `${subtitle.text}\n\n`;
        });

        const blob = new Blob([srtContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'subtitles.srt';
        a.click();
        URL.revokeObjectURL(url);
    }

    clearForm() {
        document.getElementById('startTime').value = '';
        document.getElementById('endTime').value = '';
        document.getElementById('subtitleText').value = '';
    }
}

const player = new MediaSubtitlePlayer();