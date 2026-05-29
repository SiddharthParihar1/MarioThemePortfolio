import React, { useState } from 'react';
import synth from './RetroSynth';
import './ProfessionalView.css';

// Graphics import
import handshakeImg from './assets/Handshake.png';

export default function ProfessionalView({ onToggleView, isMuted, onToggleMute, settings }) {
  const [colorGradeSplit, setColorGradeSplit] = useState(50);
  const [activeTab, setActiveTab] = useState('skills'); // skills, video, contact
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Destructure customizable items from dynamic settings state
  const { 
    skills: SKILLS, 
    videos: VIDEOS, 
    cinemaDetails, 
    devCredits 
  } = settings;

  const switchTab = (tab) => {
    setActiveTab(tab);
    synth.playBlockHit();
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    synth.playPowerUp();
    setContactSubmitted(true);
  };

  return (
    <div className="prof-layout-container">
      <div className="crt-overlay"></div>

      {/* Retro Navigation Header */}
      <header className="prof-header">
        <div className="prof-title-box">
          <h1 className="prof-brand-title">MANDAR EDIT</h1>
          <p className="prof-brand-subtitle">PREMIUM VIDEO EDITOR & POST-PRODUCTION ARTIST</p>
        </div>
        <div className="prof-header-controls">
          <button className="prof-btn sound-btn" onClick={onToggleMute}>
            {isMuted ? '🔇 MUTED' : '🔊 SOUND'}
          </button>
          <button 
            className="prof-btn play-game-btn" 
            onClick={() => {
              synth.playPowerUp();
              onToggleView();
            }}
          >
            🎮 PLAY RETRO GAME
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="prof-main-card">
        {/* Navigation Tabs */}
        <div className="prof-tabs">
          <button 
            className={`prof-tab-btn ${activeTab === 'skills' ? 'active' : ''}`}
            onClick={() => switchTab('skills')}
          >
            ⭐ 10+ CORE SKILLS
          </button>
          <button 
            className={`prof-tab-btn ${activeTab === 'video' ? 'active' : ''}`}
            onClick={() => switchTab('video')}
          >
            📺 VIDEO CINEMA
          </button>
          <button 
            className={`prof-tab-btn ${activeTab === 'contact' ? 'active' : ''}`}
            onClick={() => switchTab('contact')}
          >
            ✉️ CASTLE / SOCIALS
          </button>
        </div>

        {/* Tab Contents */}
        <div className="prof-tab-content">
          {activeTab === 'skills' && (
            <div className="prof-skills-grid">
              <div className="grid-header-note">
                🌟 Mandar's Skills unlocked from the retro level! Let's build together.
              </div>
              <div className="skills-cards-wrapper">
                {SKILLS.map((skill) => (
                  <div key={skill.id} className="skill-card-item">
                    <div className="skill-card-icon">{skill.icon}</div>
                    <div className="skill-card-body">
                      <h3 className="skill-card-title">{skill.name}</h3>
                      <p className="skill-card-desc">{skill.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'video' && (
            <div className="prof-video-showcases">
              <h2 className="section-title">POST-PRODUCTION CINEMA</h2>
              <p className="section-subtitle">Real-time interactive editor previews</p>

              <div className="video-grid-panels">
                {/* 1. Cinematic Drone video */}
                <div className="video-panel-card">
                  <div className="video-panel-header">🎬 CINEMATIC DRONE EDIT</div>
                  <div className="video-wrapper">
                    <video className="prof-player" src={VIDEOS.cinematic} controls loop muted playsInline />
                  </div>
                  <div className="video-panel-info">{cinemaDetails.cinematicDesc}</div>
                </div>

                {/* 2. Color Grading Interactive slider */}
                <div className="video-panel-card double-width">
                  <div className="video-panel-header">🎨 INTERACTIVE COLOR GRADING comparison</div>
                  <div className="interactive-color-compare">
                    <div className="compare-screen">
                      <video className="compare-video-item fully-graded" src={VIDEOS.colorGrading} autoPlay loop muted playsInline />
                      
                      <div className="compare-raw-clip" style={{ width: `${colorGradeSplit}%` }}>
                        <video className="compare-video-item raw-log" src={VIDEOS.colorGrading} autoPlay loop muted playsInline />
                      </div>

                      <div className="compare-divider" style={{ left: `${colorGradeSplit}%` }}>
                        <div className="compare-handle">↔</div>
                      </div>
                    </div>
                    <div className="compare-slider-bar">
                      <span className="slider-label">RAW FOOTAGE</span>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={colorGradeSplit} 
                        onChange={(e) => setColorGradeSplit(Number(e.target.value))}
                        className="comparison-range-slider"
                      />
                      <span className="slider-label graded">FULLY GRADED</span>
                    </div>
                  </div>
                  <div className="video-panel-info">{cinemaDetails.colorGradingDesc}</div>
                </div>

                {/* 3. Fast-Paced Action montage */}
                <div className="video-panel-card">
                  <div className="video-panel-header">⚡ ACTION & VFX MONTAGE</div>
                  <div className="video-wrapper">
                    <video className="prof-player" src={VIDEOS.action} controls loop muted playsInline />
                  </div>
                  <div className="video-panel-info">{cinemaDetails.actionDesc}</div>
                </div>

                {/* 4. Commercial promo */}
                <div className="video-panel-card">
                  <div className="video-panel-header">💼 COMMERCIAL & AD PROMO</div>
                  <div className="video-wrapper">
                    <video className="prof-player" src={VIDEOS.commercial} controls loop muted playsInline />
                  </div>
                  <div className="video-panel-info">{cinemaDetails.commercialDesc}</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="prof-contact-tab">
              <div className="socials-showcase-panel">
                <h2 className="section-title">CONNECT WITH THE ARTIST</h2>
                <p className="section-subtitle">LinkedIn, YouTube channels, and profiles</p>
                
                <div className="social-links-grid">
                  <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-link-btn lkn" onClick={() => synth.playCoin()}>
                    <span className="btn-logo">🔗</span>
                    <span className="btn-title">LINKEDIN</span>
                    <span className="btn-desc">Professional resume & networking</span>
                  </a>
                  <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="social-link-btn ytb" onClick={() => synth.playCoin()}>
                    <span className="btn-logo">📺</span>
                    <span className="btn-title">YOUTUBE</span>
                    <span className="btn-desc">High-quality editing reels</span>
                  </a>
                  <a href="mailto:mandareditor@example.com" className="social-link-btn eml" onClick={() => synth.playCoin()}>
                    <span className="btn-logo">📧</span>
                    <span className="btn-title">EMAIL</span>
                    <span className="btn-desc">Direct business inquiries</span>
                  </a>
                </div>
              </div>

              <div className="contact-form-panel">
                <h2 className="section-title">SEND A MESSENGER PILL</h2>
                
                {contactSubmitted ? (
                  <div className="success-form-alert">
                    <img src={handshakeImg} style={{ width: '150px', display: 'block', margin: '0 auto 16px', imageRendering: 'pixelated' }} alt="Handshake Collaboration" />
                    <h3>MESSAGE DISPATCHED!</h3>
                    <p>Mandar will get back to you shortly. Thank you!</p>
                    <button className="prof-btn form-reset-btn" onClick={() => setContactSubmitted(false)}>
                      SEND ANOTHER MESSAGE
                    </button>
                  </div>
                ) : (
                  <form className="retro-form-input" onSubmit={handleContactSubmit}>
                    <div className="form-group-item">
                      <label htmlFor="user-name">YOUR NAME:</label>
                      <input type="text" id="user-name" required placeholder="e.g. Mario" />
                    </div>
                    <div className="form-group-item">
                      <label htmlFor="user-email">YOUR EMAIL:</label>
                      <input type="email" id="user-email" required placeholder="e.g. plumber@mushroom.com" />
                    </div>
                    <div className="form-group-item">
                      <label htmlFor="user-msg">MESSAGE CONTENT:</label>
                      <textarea id="user-msg" rows="4" required placeholder="Let's edit an amazing video together!"></textarea>
                    </div>
                    <button type="submit" className="prof-btn submit-form-btn">
                      SUBMIT MESSAGE
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="prof-footer">
        © 2026 MANDAR EDIT. ARTISTIC RETRO POST-PRODUCTION.
      </footer>
    </div>
  );
}
