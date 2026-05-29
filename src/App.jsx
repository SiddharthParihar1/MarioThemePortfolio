import React, { useState, useEffect } from 'react';
import StartScreen from './StartScreen';
import GameEngine from './GameEngine';
import ProfessionalView from './ProfessionalView';
import AdminPanel from './AdminPanel';
import synth from './RetroSynth';
import './App.css';

const DEFAULT_SETTINGS = {
  physics: {
    gravity: 0.65,
    jumpForce: 13.5,
    maxSpeed: 4.5,
    accel: 0.45,
    friction: 0.85,
    startTimer: 360,
    startCoins: 0,
    startScore: 0
  },
  videos: {
    cinematic: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
    action: 'https://assets.mixkit.co/videos/preview/mixkit-skater-performing-tricks-in-a-skatepark-44670-large.mp4',
    colorGrading: 'https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-lit-room-dancing-40543-large.mp4',
    commercial: 'https://assets.mixkit.co/videos/preview/mixkit-woman-working-on-a-laptop-in-a-bright-office-41589-large.mp4',
    nature: 'https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-ocean-near-a-cliff-43026-large.mp4',
    retro: 'https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-writer-typing-on-a-typewriter-41613-large.mp4',
    space: 'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1611-large.mp4'
  },
  tvs: [
    { id: 301, x: 300, y: 165, videoKey: 'cinematic', title: 'Cinematic Drone', unlocked: true },
    { id: 302, x: 580, y: 165, videoKey: 'action', title: 'Action Montage', unlocked: true },
    { id: 303, x: 860, y: 165, videoKey: 'colorGrading', title: 'Color Grading', unlocked: true },
    { id: 304, x: 1140, y: 165, videoKey: 'commercial', title: 'Commercials', unlocked: true },
    { id: 305, x: 1420, y: 165, videoKey: 'nature', title: 'Nature Cliffs', unlocked: true },
    { id: 306, x: 1700, y: 165, videoKey: 'retro', title: 'Vintage Writing', unlocked: true },
    { id: 307, x: 1980, y: 165, videoKey: 'space', title: 'Cosmic VFX', unlocked: true }
  ],
  skills: [
    { id: 1, name: 'Pacing & Rhythm', desc: 'Crafting emotional connection. Mastering cuts that feel seamless, impactful, and drive the story forward with surgical precision.', icon: '⏱️' },
    { id: 2, name: 'Color Grading', desc: 'Transforming raw log footage into rich cinematic masterpieces. Mastering color wheels, custom LUT curves, and shot matching.', icon: '🎨' },
    { id: 3, name: 'Sound Design', desc: 'Enhancing visual immersion with deep ambient tracks, clean foley elements, and impactful audio cues.', icon: '🔊' },
    { id: 4, name: 'Visual Effects (VFX)', desc: 'Integrating high-end CGI, green screens, rotoscoping, chroma-keying, and layered compositions naturally.', icon: '⚡' },
    { id: 5, name: 'Motion Graphics', desc: 'Designing modern, striking title sequences, callouts, logo animations, and animated UI templates.', icon: '🌀' },
    { id: 6, name: 'Multi-Cam Editing', desc: 'Syncing and cutting high-pressure multi-camera shoots like live shows, interviews, and events fluidly.', icon: '🎥' },
    { id: 7, name: 'Narrative Flow', desc: 'Structuring raw interviews and footage into gripping, coherent storylines with strong hooks and clear pacing.', icon: '📖' },
    { id: 8, name: 'Transitions', desc: 'Designing customized whipped cuts, zoom transitions, glitch effects, and seamless invisible cuts to move scenes.', icon: '🔄' },
    { id: 9, name: 'Typography', desc: 'Using gorgeous custom 2D/3D kinetic typography, subtitles, and captions customized for high retention.', icon: '🔤' },
    { id: 10, name: 'Audio Mixing', desc: 'Perfecting frequency balance, vocal isolation, noise suppression, compression, and loudness compliance.', icon: '🎛️' },
    { id: 11, name: 'Speed Ramping', desc: 'Manipulating time with beautiful speed curves, adding energy to action sequences and commercial promos.', icon: '⏳' }
  ],
  devCredits: {
    developerName: 'Sid',
    developerWebsite: 'siddev.in',
    specialThanksText: 'Special Thanks to the Developer: siddev.in'
  },
  cinemaDetails: {
    cinematicDesc: 'Template showcasing sweeping transitions, camera smoothing, and landscape mood setting.',
    colorGradingDesc: 'Drag the slider! See how Mandar elevates standard flat LOG clips into rich, vibrant stories using custom LUT curves.',
    actionDesc: 'Dynamic pacing, speed ramping, beat syncing, and sound fx composition.',
    commercialDesc: 'Corporate interviews, graphics sync, lower-thirds typography, and clean multi-cam syncing.'
  }
};

export default function App() {
  const [viewMode, setViewMode] = useState('START'); // START, GAME, PROFESSIONAL, ADMIN
  const [isMuted, setIsMuted] = useState(false);

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('mario_mandar_portfolio_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_SETTINGS, ...parsed };
      } catch (e) {
        console.error("Error reading saved settings, resetting...", e);
      }
    }
    return DEFAULT_SETTINGS;
  });

  // URL Hash Listener for routing to the Admin dashboard
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setViewMode('ADMIN');
      } else {
        // If they navigate away from #admin, return to the start screen
        setViewMode((prev) => prev === 'ADMIN' ? 'START' : prev);
      }
    };

    // Check hash on load
    handleHashChange();

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const startGameMode = () => {
    setViewMode('GAME');
    synth.stopBGM();
    if (!isMuted) {
      synth.startBGM();
    }
  };

  const startProfessionalMode = () => {
    setViewMode('PROFESSIONAL');
    synth.stopBGM();
  };

  const toggleViewMode = () => {
    if (viewMode === 'GAME') {
      setViewMode('PROFESSIONAL');
      synth.stopBGM();
    } else {
      setViewMode('GAME');
      synth.stopBGM();
      if (!isMuted) {
        synth.startBGM();
      }
    }
  };

  const toggleSoundMute = () => {
    const nextMuted = synth.toggleMute();
    setIsMuted(nextMuted);
    
    // Toggle background music on state change
    if (viewMode === 'GAME') {
      if (nextMuted) {
        synth.stopBGM();
      } else {
        synth.startBGM();
      }
    }
  };

  const handleSaveSettings = (newSettings) => {
    setSettings(newSettings);
    localStorage.setItem('mario_mandar_portfolio_settings', JSON.stringify(newSettings));
  };

  const handleResetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.removeItem('mario_mandar_portfolio_settings');
  };

  const handleCloseAdmin = () => {
    // Clear URL hash to route back to normal page
    window.location.hash = '';
    setViewMode('START');
  };

  return (
    <>
      {viewMode === 'ADMIN' ? (
        <AdminPanel 
          isOpen={true}
          onClose={handleCloseAdmin}
          settings={settings}
          onSave={handleSaveSettings}
          onReset={handleResetSettings}
        />
      ) : (
        <>
          {viewMode === 'START' && (
            <StartScreen 
              onStartGame={startGameMode} 
              onOpenProfessional={startProfessionalMode} 
            />
          )}
          
          {viewMode === 'GAME' && (
            <GameEngine 
              onToggleView={toggleViewMode} 
              isMuted={isMuted} 
              onToggleMute={toggleSoundMute} 
              settings={settings}
            />
          )}
          
          {viewMode === 'PROFESSIONAL' && (
            <ProfessionalView 
              onToggleView={toggleViewMode} 
              isMuted={isMuted} 
              onToggleMute={toggleSoundMute} 
              settings={settings}
            />
          )}
        </>
      )}
    </>
  );
}
