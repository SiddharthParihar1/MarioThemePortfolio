import React, { useState, useEffect } from 'react';
import synth from './RetroSynth';
import './StartScreen.css';

// Logo import
import logoImg from './assets/logo.png';

export default function StartScreen({ onStartGame, onOpenProfessional }) {
  const [selectedOption, setSelectedOption] = useState(0); // 0 = Game, 1 = Professional

  // Handle keyboard navigation on start screen
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        setSelectedOption(0);
        synth.playBlockHit();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        setSelectedOption(1);
        synth.playBlockHit();
      } else if (e.key === 'Enter') {
        triggerSelection();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedOption]);

  const triggerSelection = () => {
    // Resume audio context on user gesture
    synth.resume();
    
    if (selectedOption === 0) {
      synth.playPowerUp();
      setTimeout(() => {
        onStartGame();
      }, 300);
    } else {
      synth.playCoin();
      setTimeout(() => {
        onOpenProfessional();
      }, 200);
    }
  };

  const selectOption = (idx) => {
    if (selectedOption !== idx) {
      setSelectedOption(idx);
      synth.playBlockHit();
    }
  };

  return (
    <div className="start-screen-container">
      {/* Scanline CRT overlay */}
      <div className="crt-overlay"></div>

      {/* Retro Arcade Cabin border details */}
      <div className="arcade-header">
        <div className="arcade-logo">MANDAR-ARCADE</div>
        <div className="arcade-badge">INSERT COIN</div>
      </div>

      <div className="clouds-container">
        <div className="cloud cloud-1"></div>
        <div className="cloud cloud-2"></div>
        <div className="cloud cloud-3"></div>
      </div>

      <div className="start-screen-content">
        <div className="retro-brand">
          <span className="brand-badge">NES-EDITION</span>
        </div>

        {/* Dynamic Image Logo Banner */}
        <div className="mario-logo-title-container">
          <img src={logoImg} alt="Mandar Edits 1UP" className="mario-logo-banner" />
        </div>

        <h2 className="title-subtext">VIDEO EDITOR PORTFOLIO</h2>

        <div className="insert-coin-prompt">
          <div className="menu-options">
            <div 
              className={`menu-option ${selectedOption === 0 ? 'active' : ''}`}
              onClick={() => selectOption(0)}
              onDoubleClick={triggerSelection}
            >
              <span className="option-arrow">▶</span>
              <span className="option-text">1 PLAYER GAME</span>
            </div>
            <div 
              className={`menu-option ${selectedOption === 1 ? 'active' : ''}`}
              onClick={() => selectOption(1)}
              onDoubleClick={triggerSelection}
            >
              <span className="option-arrow">▶</span>
              <span className="option-text">PROFESSIONAL GRID</span>
            </div>
          </div>

          <button className="start-press-button animate-pulse" onClick={triggerSelection}>
            PRESS ENTER / CLICK START
          </button>
        </div>

        <div className="controller-legend">
          <div className="legend-title">HOW TO CONTROL</div>
          <div className="legend-row">
            <span className="legend-key">◀ ▶ / A D</span>
            <span className="legend-desc">MOVE LEFT/RIGHT</span>
          </div>
          <div className="legend-row">
            <span className="legend-key">SPACE / W / UP</span>
            <span className="legend-desc">JUMP (HIT BLOCKS!)</span>
          </div>
          <div className="legend-row">
            <span className="legend-key">CLICK WORLD</span>
            <span className="legend-desc">WALK TO POINTER</span>
          </div>
        </div>
      </div>

      {/* Decorative Ground */}
      <div className="retro-ground-decor">
        <div className="ground-mario-sprite animate-walk"></div>
        <div className="ground-shrub"></div>
        <div className="ground-blocks"></div>
      </div>

      <div className="copyright-info">
        © 2026 MANDAR EDIT. ALL SKILLS RESERVED.
      </div>
    </div>
  );
}
