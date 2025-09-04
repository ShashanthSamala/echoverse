// EchoVerse App JavaScript
class EchoVerseApp {
    constructor() {
        this.currentAudio = null;
        this.audioHistory = [];
        this.isPlaying = false;
        this.currentText = '';
        this.rewrittenText = '';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateCharCount();
        this.updateActivityCount();
        this.setupWaveformCanvas();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Text input
        const textInput = document.getElementById('main-text-input');
        if (textInput) {
            textInput.addEventListener('input', (e) => this.updateCharCount());
            textInput.addEventListener('keyup', (e) => this.updateCharCount());
            textInput.addEventListener('paste', (e) => {
                setTimeout(() => this.updateCharCount(), 100);
            });
        }

        // Action buttons
        const rewriteBtn = document.getElementById('rewrite-btn');
        const synthesizeBtn = document.getElementById('synthesize-btn');
        const playBtn = document.getElementById('play-btn');
        const downloadBtn = document.getElementById('download-btn');

        if (rewriteBtn) rewriteBtn.addEventListener('click', () => this.handleRewrite());
        if (synthesizeBtn) synthesizeBtn.addEventListener('click', () => this.handleSynthesize());
        if (playBtn) playBtn.addEventListener('click', () => this.handlePlay());
        if (downloadBtn) downloadBtn.addEventListener('click', () => this.handleDownload());

        // Rewritten text actions
        const useRewrittenBtn = document.getElementById('use-rewritten');
        if (useRewrittenBtn) {
            useRewrittenBtn.addEventListener('click', () => this.useRewrittenText());
        }

        // Modal controls
        const modal = document.getElementById('audio-player-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target.classList.contains('modal-overlay') || e.target.classList.contains('modal-close')) {
                    this.closeModal();
                }
            });
        }

        // Audio player controls
        const playerPlayBtn = document.getElementById('player-play-btn');
        const playerDownloadBtn = document.getElementById('player-download-btn');
        
        if (playerPlayBtn) playerPlayBtn.addEventListener('click', () => this.toggleAudioPlayback());
        if (playerDownloadBtn) playerDownloadBtn.addEventListener('click', () => this.downloadCurrentAudio());
    }

    handleNavigation(e) {
        e.preventDefault();
        const targetSection = e.currentTarget.dataset.section;
        
        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        e.currentTarget.classList.add('active');
        
        // Show target section
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        
        const targetElement = document.getElementById(`${targetSection}-section`);
        if (targetElement) {
            targetElement.classList.add('active');
        }
        
        // For sections other than home, show the feature page
        if (targetSection !== 'home') {
            this.updateFeaturePage(targetSection);
        }
    }

    updateFeaturePage(section) {
        const featurePages = {
            'rewrite': {
                title: 'Text Rewriting',
                description: 'Transform your text with AI-powered rewriting capabilities. Our advanced algorithms help you improve clarity, tone, and style.',
                features: [
                    '✨ Professional tone enhancement',
                    '📝 Grammar and style improvements', 
                    '🔄 Multiple variation options',
                    '⚡ Instant processing'
                ]
            },
            'synthesize': {
                title: 'Speech Synthesis',
                description: 'Convert your text to natural-sounding speech using advanced AI voice technology.',
                features: [
                    '🎵 High-quality voice synthesis',
                    '🗣️ Multiple voice options',
                    '⚙️ Customizable speech parameters',
                    '📱 Cross-platform compatibility'
                ]
            },
            'play': {
                title: 'Audio Playback',
                description: 'Listen to your generated audio with our beautiful waveform visualization and intuitive controls.',
                features: [
                    '▶️ Advanced audio player',
                    '📊 Real-time waveform visualization',
                    '🎛️ Playback controls',
                    '📱 Responsive design'
                ]
            },
            'download': {
                title: 'Download Audio',
                description: 'Save your generated audio files in high-quality formats for offline use and sharing.',
                features: [
                    '⬇️ Multiple format options',
                    '💾 High-quality audio files',
                    '📁 Organized file naming',
                    '🔄 Batch download support'
                ]
            },
            'about': {
                title: 'About EchoVerse',
                description: 'EchoVerse combines cutting-edge AI technology with beautiful design to revolutionize how you work with text and audio.',
                features: [
                    '✨ AI-powered text rewriting',
                    '🎵 Natural speech synthesis',
                    '📱 Beautiful glassmorphism design',
                    '🌈 Vibrant neon aesthetics'
                ]
            }
        };

        const pageData = featurePages[section];
        if (pageData) {
            const sectionElement = document.getElementById(`${section}-section`);
            if (sectionElement) {
                sectionElement.innerHTML = `
                    <div class="feature-page">
                        <h2>${pageData.title}</h2>
                        <p>${pageData.description}</p>
                        <div class="features-list">
                            ${pageData.features.map(feature => `<div class="feature-item">${feature}</div>`).join('')}
                        </div>
                    </div>
                `;
            }
        }
    }

    updateCharCount() {
        const textInput = document.getElementById('main-text-input');
        if (!textInput) return;
        
        const text = textInput.value || '';
        const charCount = text.length;
        const maxChars = 3000;
        
        // Update character count
        const charCountElement = document.querySelector('.char-count');
        if (charCountElement) {
            charCountElement.textContent = `${charCount}/${maxChars}`;
        }
        
        // Estimate audio duration (approximately 150 words per minute, average 5 characters per word)
        const words = text.split(/\s+/).filter(word => word.length > 0).length;
        const estimatedSeconds = Math.ceil((words / 150) * 60);
        const minutes = Math.floor(estimatedSeconds / 60);
        const seconds = estimatedSeconds % 60;
        
        const durationElement = document.querySelector('.duration-estimate');
        if (durationElement) {
            durationElement.textContent = `~${minutes}:${seconds.toString().padStart(2, '0')} audio`;
        }

        // Update current text
        this.currentText = text;
        
        // Enable/disable buttons based on text length
        const hasText = text.trim().length > 0;
        const rewriteBtn = document.getElementById('rewrite-btn');
        const synthesizeBtn = document.getElementById('synthesize-btn');
        
        if (rewriteBtn) rewriteBtn.disabled = !hasText;
        if (synthesizeBtn) synthesizeBtn.disabled = !hasText;
    }

    async handleRewrite() {
        const text = this.currentText.trim();
        if (!text) return;

        this.showLoading('Rewriting text...');
        
        try {
            // Simulate API delay
            await this.delay(1500);
            
            // Mock rewrite functionality - create variations
            const rewrittenText = this.generateRewrittenText(text);
            this.rewrittenText = rewrittenText;
            
            // Show rewritten text
            const rewrittenTextElement = document.getElementById('rewritten-text');
            const container = document.getElementById('rewritten-text-container');
            
            if (rewrittenTextElement && container) {
                rewrittenTextElement.textContent = rewrittenText;
                container.classList.remove('hidden');
                
                // Animate the container appearance
                container.style.opacity = '0';
                container.style.transform = 'translateY(20px)';
                
                setTimeout(() => {
                    container.style.transition = 'all 0.4s ease-out';
                    container.style.opacity = '1';
                    container.style.transform = 'translateY(0)';
                }, 50);
            }
            
        } catch (error) {
            console.error('Rewrite error:', error);
            this.showError('Failed to rewrite text. Please try again.');
        } finally {
            this.hideLoading();
        }
    }

    generateRewrittenText(originalText) {
        // Simple mock rewriting - add variations, improve grammar, etc.
        const variations = [
            // Add professional tone
            originalText.replace(/\bi\b/gi, 'I').replace(/\bim\b/gi, 'I am').replace(/\bdont\b/gi, 'do not'),
            
            // Add transitional phrases
            originalText.replace(/\. /g, '. Furthermore, ').replace(/Additionally, Additionally, /g, 'Additionally, '),
            
            // Enhance with descriptive words
            originalText.replace(/\bgood\b/gi, 'excellent').replace(/\bbad\b/gi, 'problematic').replace(/\bnice\b/gi, 'remarkable'),
            
            // Add context and clarity
            `In essence, ${originalText.replace(/\.$/, '')}. This approach ensures comprehensive understanding and effective implementation.`
        ];
        
        // Return a random variation or the enhanced version
        return variations[Math.floor(Math.random() * variations.length)];
    }

    async handleSynthesize() {
        const textToSynthesize = this.rewrittenText || this.currentText.trim();
        if (!textToSynthesize) return;

        this.showLoading('Generating audio...');
        
        try {
            // Simulate TTS API delay
            await this.delay(2000);
            
            // Mock audio generation
            const audioData = await this.generateMockAudio(textToSynthesize);
            
            // Add to history
            this.addToAudioHistory(audioData);
            
            // Enable play and download buttons
            const playBtn = document.getElementById('play-btn');
            const downloadBtn = document.getElementById('download-btn');
            
            if (playBtn) playBtn.disabled = false;
            if (downloadBtn) downloadBtn.disabled = false;
            
            // Auto-show the generated audio
            this.currentAudio = audioData;
            
        } catch (error) {
            console.error('Synthesis error:', error);
            this.showError('Failed to generate audio. Please try again.');
        } finally {
            this.hideLoading();
        }
    }

    async generateMockAudio(text) {
        // Create a mock audio object with metadata
        const words = text.split(/\s+/).filter(word => word.length > 0).length;
        const duration = Math.ceil((words / 150) * 60); // 150 words per minute
        
        // For demonstration, we'll create a simple audio URL
        const audioUrl = this.createSilentAudio(duration);
        
        return {
            id: Date.now(),
            title: text.length > 50 ? text.substring(0, 50) + '...' : text,
            text: text,
            duration: duration,
            audioUrl: audioUrl,
            createdAt: new Date(),
            size: Math.ceil(duration * 32) // Approximate size in KB
        };
    }

    createSilentAudio(duration) {
        // Create a data URL for a silent audio file
        const sampleRate = 44100;
        const samples = sampleRate * Math.max(1, duration);
        const buffer = new ArrayBuffer(44 + samples * 2);
        const view = new DataView(buffer);
        
        // WAV header
        const writeString = (offset, string) => {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        };
        
        writeString(0, 'RIFF');
        view.setUint32(4, 36 + samples * 2, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, samples * 2, true);
        
        // Silent audio data
        for (let i = 0; i < samples; i++) {
            view.setInt16(44 + i * 2, 0, true);
        }
        
        const blob = new Blob([buffer], { type: 'audio/wav' });
        return URL.createObjectURL(blob);
    }

    handlePlay() {
        if (this.currentAudio) {
            this.openAudioModal(this.currentAudio);
        }
    }

    handleDownload() {
        if (this.currentAudio) {
            this.downloadAudio(this.currentAudio);
        }
    }

    useRewrittenText() {
        if (this.rewrittenText) {
            const textInput = document.getElementById('main-text-input');
            if (textInput) {
                textInput.value = this.rewrittenText;
                this.updateCharCount();
                
                const container = document.getElementById('rewritten-text-container');
                if (container) {
                    container.classList.add('hidden');
                }
            }
        }
    }

    addToAudioHistory(audioData) {
        this.audioHistory.unshift(audioData);
        
        // Keep only the latest 5 items
        if (this.audioHistory.length > 5) {
            this.audioHistory = this.audioHistory.slice(0, 5);
        }
        
        this.updateActivityFeed();
        this.updateActivityCount();
    }

    updateActivityFeed() {
        const feed = document.getElementById('activity-feed');
        if (!feed) return;
        
        if (this.audioHistory.length === 0) {
            feed.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🎵</div>
                    <p>No audio generated yet</p>
                    <span>Generate your first audio to see it here</span>
                </div>
            `;
            return;
        }
        
        const items = this.audioHistory.map(audio => `
            <div class="activity-item" data-audio-id="${audio.id}">
                <div class="activity-header">
                    <span class="activity-title-text">${audio.title}</span>
                    <span class="activity-duration">${this.formatDuration(audio.duration)}</span>
                </div>
                <div class="activity-preview">${audio.text}</div>
                <div class="activity-meta">
                    <span>${this.formatDate(audio.createdAt)}</span>
                    <span>${audio.size} KB</span>
                </div>
            </div>
        `).join('');
        
        feed.innerHTML = items;
        
        // Add click listeners to activity items
        feed.querySelectorAll('.activity-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const audioId = parseInt(e.currentTarget.dataset.audioId);
                const audio = this.audioHistory.find(a => a.id === audioId);
                if (audio) {
                    this.openAudioModal(audio);
                }
            });
        });
    }

    updateActivityCount() {
        const countElement = document.querySelector('.activity-count');
        if (countElement) {
            countElement.textContent = `${this.audioHistory.length} item${this.audioHistory.length !== 1 ? 's' : ''}`;
        }
    }

    openAudioModal(audioData) {
        const modal = document.getElementById('audio-player-modal');
        const audioElement = document.getElementById('audio-element');
        const titleElement = document.getElementById('audio-title');
        
        if (!modal || !audioElement || !titleElement) return;
        
        titleElement.textContent = audioData.title;
        audioElement.src = audioData.audioUrl;
        
        modal.classList.remove('hidden');
        
        // Set up audio event listeners
        audioElement.onloadedmetadata = () => {
            const totalTimeElement = document.getElementById('total-time');
            if (totalTimeElement) {
                totalTimeElement.textContent = this.formatTime(audioElement.duration);
            }
            this.drawWaveform();
        };
        
        audioElement.ontimeupdate = () => {
            const progress = (audioElement.currentTime / audioElement.duration) * 100;
            const progressFill = document.querySelector('.progress-fill');
            const currentTimeElement = document.getElementById('current-time');
            
            if (progressFill) {
                progressFill.style.width = `${progress}%`;
            }
            if (currentTimeElement) {
                currentTimeElement.textContent = this.formatTime(audioElement.currentTime);
            }
        };
        
        // Store current audio for download
        this.currentModalAudio = audioData;
    }

    closeModal() {
        const modal = document.getElementById('audio-player-modal');
        const audioElement = document.getElementById('audio-element');
        
        if (modal) modal.classList.add('hidden');
        if (audioElement) {
            audioElement.pause();
            audioElement.currentTime = 0;
        }
    }

    toggleAudioPlayback() {
        const audioElement = document.getElementById('audio-element');
        const playBtn = document.getElementById('player-play-btn');
        
        if (!audioElement || !playBtn) return;
        
        if (audioElement.paused) {
            audioElement.play();
            playBtn.textContent = '⏸️';
            this.startWaveformAnimation();
        } else {
            audioElement.pause();
            playBtn.textContent = '▶️';
            this.stopWaveformAnimation();
        }
    }

    downloadCurrentAudio() {
        if (this.currentModalAudio) {
            this.downloadAudio(this.currentModalAudio);
        }
    }

    downloadAudio(audioData) {
        const link = document.createElement('a');
        link.href = audioData.audioUrl;
        link.download = `echoverse-audio-${audioData.id}.wav`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    setupWaveformCanvas() {
        const canvas = document.getElementById('waveform-canvas');
        if (canvas) {
            this.waveformCtx = canvas.getContext('2d');
            this.animationId = null;
        }
    }

    drawWaveform() {
        const canvas = document.getElementById('waveform-canvas');
        if (!canvas || !this.waveformCtx) return;
        
        const ctx = this.waveformCtx;
        
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw static waveform
        const bars = 50;
        const barWidth = canvas.width / bars;
        
        ctx.fillStyle = 'rgba(0, 255, 255, 0.3)';
        
        for (let i = 0; i < bars; i++) {
            const height = Math.random() * canvas.height * 0.8 + 10;
            const x = i * barWidth;
            const y = (canvas.height - height) / 2;
            
            ctx.fillRect(x, y, barWidth - 2, height);
        }
    }

    startWaveformAnimation() {
        const animate = () => {
            this.drawAnimatedWaveform();
            this.animationId = requestAnimationFrame(animate);
        };
        animate();
    }

    stopWaveformAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.drawWaveform();
    }

    drawAnimatedWaveform() {
        const canvas = document.getElementById('waveform-canvas');
        if (!canvas || !this.waveformCtx) return;
        
        const ctx = this.waveformCtx;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const bars = 50;
        const barWidth = canvas.width / bars;
        const time = Date.now() * 0.003;
        
        for (let i = 0; i < bars; i++) {
            const height = Math.sin(time + i * 0.3) * 30 + Math.random() * 40 + 20;
            const x = i * barWidth;
            const y = (canvas.height - height) / 2;
            
            // Gradient effect
            const gradient = ctx.createLinearGradient(0, y, 0, y + height);
            gradient.addColorStop(0, 'rgba(0, 255, 255, 0.8)');
            gradient.addColorStop(0.5, 'rgba(191, 64, 191, 0.8)');
            gradient.addColorStop(1, 'rgba(0, 255, 255, 0.8)');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth - 2, height);
        }
    }

    // Utility functions
    formatDuration(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    formatDate(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        
        return date.toLocaleDateString();
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    showLoading(text = 'Loading...') {
        const overlay = document.getElementById('loading-overlay');
        const loadingText = document.querySelector('.loading-text');
        
        if (overlay) overlay.classList.remove('hidden');
        if (loadingText) loadingText.textContent = text;
    }

    hideLoading() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) overlay.classList.add('hidden');
    }

    showError(message) {
        // Simple error display - could be enhanced with a proper toast system
        alert(message);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new EchoVerseApp();
});

// Add some extra visual effects
document.addEventListener('DOMContentLoaded', () => {
    // Add parallax effect to background
    let mouseX = 0, mouseY = 0;
    
    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) * 100;
        mouseY = (e.clientY / window.innerHeight) * 100;
        
        const bg = document.querySelector('.background-overlay');
        if (bg) {
            bg.style.transform = `translate(${mouseX * 0.02}px, ${mouseY * 0.02}px)`;
        }
    });
    
    // Add hover effects to glass cards
    document.querySelectorAll('.glass-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px) scale(1.001)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add loading animation to buttons
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            if (!this.disabled) {
                this.style.transform = 'scale(0.98)';
                setTimeout(() => {
                    this.style.transform = '';
                }, 150);
            }
        });
    });
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to synthesize
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        const synthesizeBtn = document.getElementById('synthesize-btn');
        if (synthesizeBtn && !synthesizeBtn.disabled) {
            synthesizeBtn.click();
        }
    }
    
    // Escape to close modal
    if (e.key === 'Escape') {
        const modal = document.getElementById('audio-player-modal');
        if (modal && !modal.classList.contains('hidden')) {
            const closeBtn = modal.querySelector('.modal-close');
            if (closeBtn) closeBtn.click();
        }
    }
});
