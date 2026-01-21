// Music Player Module
class MusicPlayer {
    constructor() {
        this.audio = new Audio();
        this.playlist = [];
        this.currentTrackIndex = -1;
        this.isPlaying = false;
        
        this.initializeElements();
        this.attachEventListeners();
        this.loadPlaylist();
    }
    
    initializeElements() {
        this.playPauseBtn = document.getElementById('play-pause-btn');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.volumeSlider = document.getElementById('volume-slider');
        this.trackNameEl = document.getElementById('track-name');
        this.trackArtistEl = document.getElementById('track-artist');
        this.playlistItemsEl = document.getElementById('playlist-items');
        this.audioFileInput = document.getElementById('audio-file-input');
        this.addMusicBtn = document.getElementById('add-music-btn');
        this.toggleMusicBtn = document.getElementById('toggle-music-btn');
        this.musicContent = document.querySelector('.music-content');
    }
    
    attachEventListeners() {
        this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        this.prevBtn.addEventListener('click', () => this.previousTrack());
        this.nextBtn.addEventListener('click', () => this.nextTrack());
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        this.addMusicBtn.addEventListener('click', () => this.audioFileInput.click());
        this.audioFileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        this.toggleMusicBtn.addEventListener('click', () => this.toggleMusicPanel());
        
        this.audio.addEventListener('ended', () => this.nextTrack());
        this.audio.addEventListener('play', () => this.updatePlayPauseButton(true));
        this.audio.addEventListener('pause', () => this.updatePlayPauseButton(false));
        
        // Set initial volume
        this.audio.volume = this.volumeSlider.value / 100;
    }
    
    toggleMusicPanel() {
        const isVisible = this.musicContent.style.display !== 'none';
        this.musicContent.style.display = isVisible ? 'none' : 'flex';
        this.toggleMusicBtn.textContent = isVisible ? '▼' : '▲';
    }
    
    handleFileSelect(event) {
        const files = Array.from(event.target.files);
        
        files.forEach(file => {
            if (file.type.startsWith('audio/')) {
                const url = URL.createObjectURL(file);
                const track = {
                    name: file.name.replace(/\.[^/.]+$/, ''),
                    artist: 'Local File',
                    url: url,
                    file: file
                };
                
                this.playlist.push(track);
            }
        });
        
        this.savePlaylist();
        this.renderPlaylist();
        
        // Auto-play first track if none is playing
        if (this.currentTrackIndex === -1 && this.playlist.length > 0) {
            this.playTrack(0);
        }
    }
    
    renderPlaylist() {
        this.playlistItemsEl.innerHTML = '';
        
        this.playlist.forEach((track, index) => {
            const item = document.createElement('div');
            item.className = 'playlist-item';
            if (index === this.currentTrackIndex) {
                item.classList.add('active');
            }
            
            item.innerHTML = `
                <div>
                    <div style="font-weight: 600;">${track.name}</div>
                    <div style="font-size: 0.75rem; color: var(--text-secondary);">${track.artist}</div>
                </div>
                <button class="icon-btn-small" onclick="musicPlayer.removeTrack(${index})" style="color: var(--danger);">✕</button>
            `;
            
            item.addEventListener('click', (e) => {
                if (!e.target.closest('button')) {
                    this.playTrack(index);
                }
            });
            
            this.playlistItemsEl.appendChild(item);
        });
    }
    
    playTrack(index) {
        if (index < 0 || index >= this.playlist.length) return;
        
        this.currentTrackIndex = index;
        const track = this.playlist[index];
        
        this.audio.src = track.url;
        this.audio.play();
        
        this.trackNameEl.textContent = track.name;
        this.trackArtistEl.textContent = track.artist;
        
        this.renderPlaylist();
    }
    
    togglePlayPause() {
        if (this.playlist.length === 0) {
            alert('Please add music files first!');
            return;
        }
        
        if (this.currentTrackIndex === -1) {
            this.playTrack(0);
        } else {
            if (this.audio.paused) {
                this.audio.play();
            } else {
                this.audio.pause();
            }
        }
    }
    
    previousTrack() {
        if (this.playlist.length === 0) return;
        
        let newIndex = this.currentTrackIndex - 1;
        if (newIndex < 0) newIndex = this.playlist.length - 1;
        
        this.playTrack(newIndex);
    }
    
    nextTrack() {
        if (this.playlist.length === 0) return;
        
        let newIndex = this.currentTrackIndex + 1;
        if (newIndex >= this.playlist.length) newIndex = 0;
        
        this.playTrack(newIndex);
    }
    
    setVolume(value) {
        this.audio.volume = value / 100;
    }
    
    updatePlayPauseButton(isPlaying) {
        this.isPlaying = isPlaying;
        this.playPauseBtn.textContent = isPlaying ? '⏸️' : '▶️';
    }
    
    removeTrack(index) {
        const wasPlaying = index === this.currentTrackIndex;
        
        this.playlist.splice(index, 1);
        
        if (wasPlaying) {
            this.audio.pause();
            this.currentTrackIndex = -1;
            this.trackNameEl.textContent = 'No track playing';
            this.trackArtistEl.textContent = 'Select a track to begin';
        } else if (index < this.currentTrackIndex) {
            this.currentTrackIndex--;
        }
        
        this.savePlaylist();
        this.renderPlaylist();
    }
    
    savePlaylist() {
        // Note: We can't save file URLs to localStorage as they're temporary
        // This is a limitation of browser-based music players
        const playlistData = this.playlist.map(track => ({
            name: track.name,
            artist: track.artist
        }));
        localStorage.setItem('musicPlaylist', JSON.stringify(playlistData));
    }
    
    loadPlaylist() {
        // Playlist will be empty on reload - users need to re-add files
        // This is a browser security limitation
        const saved = localStorage.getItem('musicPlaylist');
        if (saved) {
            // We can show the names but can't play them without re-uploading
            // For now, we'll start with an empty playlist
            this.playlist = [];
        }
    }
}

// Initialize music player
let musicPlayer;
document.addEventListener('DOMContentLoaded', () => {
    musicPlayer = new MusicPlayer();
});
