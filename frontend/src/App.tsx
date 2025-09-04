import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Pause, 
  Download, 
  RefreshCw, 
  Mic, 
  Home, 
  Edit3,
  Volume2,
  Info,
  Loader
} from 'lucide-react';
import './index.css';

interface AudioItem {
  id: number;
  title: string;
  audioData: string;
  duration: number;
  fileSize: number;
  createdAt: Date;
  voice: string;
}

function App() {
  const [currentText, setCurrentText] = useState('');
  const [rewrittenText, setRewrittenText] = useState('');
  const [activeSection, setActiveSection] = useState('home');
  const [audioHistory, setAudioHistory] = useState<AudioItem[]>([]);
  const [currentAudio, setCurrentAudio] = useState<AudioItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  const handleRewrite = async () => {
    if (!currentText.trim()) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/rewrite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          text: currentText, 
          style: 'professional' 
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setRewrittenText(data.rewritten_text);
      }
    } catch (error) {
      console.error('Rewrite failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSynthesize = async (text?: string) => {
    const textToSynthesize = text || currentText;
    if (!textToSynthesize.trim()) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          text: textToSynthesize, 
          voice: 'en-US-Wavenet-D',
          language: 'en-US' 
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        const newAudio: AudioItem = {
          id: Date.now(),
          title: textToSynthesize.substring(0, 50) + (textToSynthesize.length > 50 ? '...' : ''),
          audioData: data.audio_base64,
          duration: data.duration,
          fileSize: data.file_size,
          createdAt: new Date(),
          voice: data.voice_used
        };
        
        setAudioHistory(prev => [newAudio, ...prev.slice(0, 4)]);
        setCurrentAudio(newAudio);
      }
    } catch (error) {
      console.error('TTS synthesis failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const downloadAudio = (audio: AudioItem) => {
    const link = document.createElement('a');
    link.href = `data:audio/mp3;base64,${audio.audioData}`;
    link.download = `echoverse-${audio.id}.mp3`;
    link.click();
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes: number) => {
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  const getCharCount = () => currentText.length;
  const getEstimatedDuration = () => {
    const wordCount = currentText.split(' ').filter(word => word.length > 0).length;
    return Math.max(1, Math.round((wordCount / 150) * 60)); // 150 words per minute
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-50 via-dark-100 to-dark-200 text-white">
      {/* Background Effect */}
      <div className="fixed inset-0 bg-gradient-to-r from-neon-purple/5 via-neon-cyan/5 to-neon-green/5 pointer-events-none" />
      
      <div className="relative z-10 flex h-screen">
        {/* Left Sidebar - Navigation */}
        <motion.nav 
          className="w-64 glass-morphism border-r border-white/10 p-6"
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-neon-cyan to-neon-purple bg-clip-text text-transparent">
              EchoVerse
            </h1>
            <p className="text-sm text-gray-400 mt-1">AI Text & Audio</p>
          </div>
          
          <div className="space-y-2">
            {[
              { id: 'home', icon: Home, label: 'Home' },
              { id: 'rewrite', icon: Edit3, label: 'Rewrite' },
              { id: 'synthesize', icon: Mic, label: 'Synthesize' },
              { id: 'play', icon: Volume2, label: 'Play' },
              { id: 'download', icon: Download, label: 'Download' },
              { id: 'about', icon: Info, label: 'About' },
            ].map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeSection === id
                    ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </motion.nav>

        {/* Main Panel */}
        <main className="flex-1 p-8 overflow-y-auto">
          <motion.div
            className="max-w-4xl mx-auto space-y-8"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {/* Text Input Area */}
            <div className="glass-morphism rounded-2xl p-6 border border-white/10">
              <h2 className="text-xl font-semibold mb-4 text-neon-green">Text Input</h2>
              <textarea
                value={currentText}
                onChange={(e) => setCurrentText(e.target.value)}
                placeholder="Enter your text here to rewrite and synthesize..."
                className="w-full h-40 bg-black/20 backdrop-blur-sm border border-white/20 rounded-xl p-4 text-white placeholder-gray-400 resize-none focus:outline-none focus:border-neon-cyan/50 focus:ring-2 focus:ring-neon-cyan/20"
                maxLength={3000}
              />
              
              <div className="flex justify-between items-center mt-4 text-sm text-gray-400">
                <div>
                  <span className="mr-4">Characters: {getCharCount()}/3000</span>
                  <span>Estimated Duration: ~{getEstimatedDuration()}s</span>
                </div>
                <div className="flex space-x-3">
                  <motion.button
                    onClick={handleRewrite}
                    disabled={!currentText.trim() || isLoading}
                    className="flex items-center space-x-2 px-4 py-2 bg-neon-yellow/20 text-neon-yellow border border-neon-yellow/30 rounded-lg hover:bg-neon-yellow/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {isLoading ? <Loader className="animate-spin" size={16} /> : <RefreshCw size={16} />}
                    <span>Rewrite</span>
                  </motion.button>
                  
                  <motion.button
                    onClick={() => handleSynthesize()}
                    disabled={!currentText.trim() || isLoading}
                    className="flex items-center space-x-2 px-4 py-2 bg-neon-purple/20 text-neon-purple border border-neon-purple/30 rounded-lg hover:bg-neon-purple/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {isLoading ? <Loader className="animate-spin" size={16} /> : <Mic size={16} />}
                    <span>Synthesize</span>
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Rewritten Text */}
            <AnimatePresence>
              {rewrittenText && (
                <motion.div
                  className="glass-morphism rounded-2xl p-6 border border-white/10"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="text-xl font-semibold mb-4 text-neon-orange">Rewritten Text</h2>
                  <div className="bg-black/20 backdrop-blur-sm border border-white/20 rounded-xl p-4 mb-4">
                    <p className="text-gray-200">{rewrittenText}</p>
                  </div>
                  <motion.button
                    onClick={() => handleSynthesize(rewrittenText)}
                    className="flex items-center space-x-2 px-4 py-2 bg-neon-green/20 text-neon-green border border-neon-green/30 rounded-lg hover:bg-neon-green/30 transition-all duration-200"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Mic size={16} />
                    <span>Synthesize This</span>
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Audio Player */}
            <AnimatePresence>
              {currentAudio && (
                <motion.div
                  className="glass-morphism rounded-2xl p-6 border border-white/10"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="text-xl font-semibold mb-4 text-neon-cyan">Audio Player</h2>
                  
                  <div className="bg-black/20 backdrop-blur-sm border border-white/20 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-medium text-white truncate">{currentAudio.title}</h3>
                        <p className="text-sm text-gray-400">
                          {formatDuration(currentAudio.duration)} • {formatFileSize(currentAudio.fileSize)} • {currentAudio.voice}
                        </p>
                      </div>
                      
                      <div className="flex space-x-2">
                        <motion.button
                          onClick={togglePlayback}
                          className="p-3 bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30 rounded-full hover:bg-neon-cyan/30 transition-all duration-200"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                        </motion.button>
                        
                        <motion.button
                          onClick={() => downloadAudio(currentAudio)}
                          className="p-3 bg-neon-green/20 text-neon-green border border-neon-green/30 rounded-full hover:bg-neon-green/30 transition-all duration-200"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <Download size={20} />
                        </motion.button>
                      </div>
                    </div>
                    
                    <audio
                      ref={audioRef}
                      src={`data:audio/mp3;base64,${currentAudio.audioData}`}
                      onEnded={() => setIsPlaying(false)}
                      className="w-full"
                      controls
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </main>

        {/* Right Sidebar - Activity Feed */}
        <motion.aside 
          className="w-80 glass-morphism border-l border-white/10 p-6"
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <h2 className="text-xl font-semibold mb-6 text-neon-orange">Recent Audio</h2>
          
          <div className="space-y-4">
            <AnimatePresence>
              {audioHistory.map((audio) => (
                <motion.div
                  key={audio.id}
                  className="glass-dark rounded-xl p-4 border border-white/10 cursor-pointer hover:border-neon-cyan/30 transition-all duration-200"
                  onClick={() => setCurrentAudio(audio)}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <h3 className="font-medium text-white text-sm truncate mb-2">{audio.title}</h3>
                  <div className="flex justify-between items-center text-xs text-gray-400">
                    <span>{formatDuration(audio.duration)}</span>
                    <span>{formatFileSize(audio.fileSize)}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {audio.createdAt.toLocaleTimeString()}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {audioHistory.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <Volume2 className="mx-auto mb-2 opacity-50" size={32} />
                <p>No audio generated yet</p>
                <p className="text-xs mt-1">Start by entering text and clicking Synthesize</p>
              </div>
            )}
          </div>
        </motion.aside>
      </div>
    </div>
  );
}

export default App;
