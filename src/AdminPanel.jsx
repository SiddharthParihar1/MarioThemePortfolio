import React, { useState } from 'react';
import './AdminPanel.css';

export default function AdminPanel({ isOpen, onClose, settings, onSave, onReset }) {
  const [activeTab, setActiveTab] = useState('videos'); // videos, tvs, skills, physics, developer
  const [localSettings, setLocalSettings] = useState(JSON.parse(JSON.stringify(settings)));

  if (!isOpen) return null;

  const handlePhysicsChange = (key, val) => {
    setLocalSettings((prev) => ({
      ...prev,
      physics: {
        ...prev.physics,
        [key]: parseFloat(val) || 0
      }
    }));
  };

  const handleDevChange = (key, val) => {
    setLocalSettings((prev) => ({
      ...prev,
      devCredits: {
        ...prev.devCredits,
        [key]: val
      }
    }));
  };

  const handleTvChange = (index, key, val) => {
    setLocalSettings((prev) => {
      const updatedTvs = [...prev.tvs];
      updatedTvs[index] = {
        ...updatedTvs[index],
        [key]: key === 'x' || key === 'y' ? (parseInt(val) || 0) : val
      };
      return { ...prev, tvs: updatedTvs };
    });
  };

  const handleAddTv = () => {
    setLocalSettings((prev) => {
      const newId = prev.tvs.length > 0 ? Math.max(...prev.tvs.map(t => t.id)) + 1 : 301;
      const lastTvX = prev.tvs.length > 0 ? prev.tvs[prev.tvs.length - 1].x : 200;
      return {
        ...prev,
        tvs: [
          ...prev.tvs,
          {
            id: newId,
            x: lastTvX + 280,
            y: 165,
            videoKey: 'cinematic',
            title: `Showcase Frame ${prev.tvs.length + 1}`,
            unlocked: true
          }
        ]
      };
    });
  };

  const handleRemoveTv = (index) => {
    setLocalSettings((prev) => {
      const updatedTvs = prev.tvs.filter((_, i) => i !== index);
      return { ...prev, tvs: updatedTvs };
    });
  };

  const handleSkillChange = (index, key, val) => {
    setLocalSettings((prev) => {
      const updatedSkills = [...prev.skills];
      updatedSkills[index] = {
        ...updatedSkills[index],
        [key]: val
      };
      return { ...prev, skills: updatedSkills };
    });
  };

  const handleCinemaVideoChange = (key, val) => {
    setLocalSettings((prev) => ({
      ...prev,
      videos: {
        ...prev.videos,
        [key]: val
      }
    }));
  };

  const handleCinemaDetailChange = (key, val) => {
    setLocalSettings((prev) => ({
      ...prev,
      cinemaDetails: {
        ...prev.cinemaDetails,
        [key]: val
      }
    }));
  };

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to restore all portfolio configurations to default? This will clear custom videos, coordinates, and skills data.")) {
      onReset();
      onClose();
    }
  };

  // Coordinates mapping of public skill blocks inside game canvas to visualize on Surface Map
  const skillBlockXCoords = [380, 554, 1000, 1180, 1288, 1700, 1914, 1968, 2460, 2600, 2740];

  return (
    <div className="admin-panel-overlay">
      <div className="admin-panel-container">
        {/* Modern Sidebar and Main Layout */}
        <div className="admin-layout">
          {/* Sidebar */}
          <aside className="admin-sidebar">
            <div className="admin-sidebar-branding">
              <div className="branding-icon">⚡</div>
              <div>
                <h2 className="branding-title">Mandar Admin</h2>
                <p className="branding-subtitle">Content Console</p>
              </div>
            </div>

            <nav className="admin-sidebar-nav">
              <button 
                className={`sidebar-tab-btn ${activeTab === 'videos' ? 'active' : ''}`}
                onClick={() => setActiveTab('videos')}
              >
                🎬 Video Cinema
              </button>
              <button 
                className={`sidebar-tab-btn ${activeTab === 'tvs' ? 'active' : ''}`}
                onClick={() => setActiveTab('tvs')}
              >
                📺 Cavern Frames
              </button>
              <button 
                className={`sidebar-tab-btn ${activeTab === 'skills' ? 'active' : ''}`}
                onClick={() => setActiveTab('skills')}
              >
                ⭐ Portfolio Skills
              </button>
              <button 
                className={`sidebar-tab-btn ${activeTab === 'physics' ? 'active' : ''}`}
                onClick={() => setActiveTab('physics')}
              >
                ⚙️ Level Controls
              </button>
              <button 
                className={`sidebar-tab-btn ${activeTab === 'developer' ? 'active' : ''}`}
                onClick={() => setActiveTab('developer')}
              >
                👤 Developer Tribute
              </button>
            </nav>

            <div className="admin-sidebar-footer">
              <button className="reset-defaults-btn" onClick={handleReset}>
                Reset to Defaults
              </button>
            </div>
          </aside>

          {/* Main Area */}
          <div className="admin-main-viewport">
            {/* Header bar */}
            <header className="admin-topbar">
              <div>
                <h1 className="topbar-page-title">
                  {activeTab === 'videos' && 'Cinema Video Sources'}
                  {activeTab === 'tvs' && 'Cavern Theater Frames'}
                  {activeTab === 'skills' && 'Portfolio Skill Cards'}
                  {activeTab === 'physics' && 'Mario Mechanics & Variables'}
                  {activeTab === 'developer' && 'Developer tributes & Credits'}
                </h1>
                <p className="topbar-page-desc">
                  {activeTab === 'videos' && 'Add, update, or edit video CDN showcase resources.'}
                  {activeTab === 'tvs' && 'Place, customize, and configure coordinates of cavern TV screens.'}
                  {activeTab === 'skills' && 'Edit title headers, icons, and explanations for skill lists.'}
                  {activeTab === 'physics' && 'Adjust level physics, starting scores, and countdown timers.'}
                  {activeTab === 'developer' && 'Set custom handshake tribute references and developer credentials.'}
                </p>
              </div>

              <div className="topbar-actions">
                <button className="topbar-btn secondary" onClick={onClose}>
                  Exit to Portfolio
                </button>
                <button className="topbar-btn primary" onClick={handleSave}>
                  Save & Apply Changes
                </button>
              </div>
            </header>

            {/* Pane Content */}
            <main className="admin-pane-container">
              {/* VIDEO MEDIA TAB */}
              {activeTab === 'videos' && (
                <div className="pane-content-card">
                  <div className="pane-section-header">
                    <h3 className="section-title">Global Video Showcases</h3>
                    <p className="section-desc">Host actual works by providing direct URLs to MP4 video sources. These apply to both the underground video frames and the grid cinema tabs.</p>
                  </div>
                  
                  <div className="form-column-grid">
                    {Object.keys(localSettings.videos).map((key) => (
                      <div key={key} className="form-field-group">
                        <label className="field-label-tag">VIDEO LINK: <span className="key-highlight">{key}</span></label>
                        <input 
                          type="text" className="standard-field-input"
                          value={localSettings.videos[key]} 
                          onChange={(e) => handleCinemaVideoChange(key, e.target.value)}
                          placeholder="Direct URL link to MP4 video file..."
                        />
                      </div>
                    ))}
                  </div>

                  <div className="divider-line"></div>

                  <div className="pane-section-header">
                    <h3 className="section-title">Cinema Tab Detailed Descriptions</h3>
                    <p className="section-desc">Edit explanations loaded inside the professional view grid columns.</p>
                  </div>

                  <div className="form-column-grid double">
                    <div className="form-field-group">
                      <label className="field-label-tag">CINEMATIC DRONE INFO</label>
                      <textarea 
                        rows="3" className="standard-textarea-input"
                        value={localSettings.cinemaDetails.cinematicDesc}
                        onChange={(e) => handleCinemaDetailChange('cinematicDesc', e.target.value)}
                      />
                    </div>
                    <div className="form-field-group">
                      <label className="field-label-tag">COLOR GRADING INFO</label>
                      <textarea 
                        rows="3" className="standard-textarea-input"
                        value={localSettings.cinemaDetails.colorGradingDesc}
                        onChange={(e) => handleCinemaDetailChange('colorGradingDesc', e.target.value)}
                      />
                    </div>
                    <div className="form-field-group">
                      <label className="field-label-tag">ACTION MONTAGE INFO</label>
                      <textarea 
                        rows="3" className="standard-textarea-input"
                        value={localSettings.cinemaDetails.actionDesc}
                        onChange={(e) => handleCinemaDetailChange('actionDesc', e.target.value)}
                      />
                    </div>
                    <div className="form-field-group">
                      <label className="field-label-tag">COMMERCIAL PROMO INFO</label>
                      <textarea 
                        rows="3" className="standard-textarea-input"
                        value={localSettings.cinemaDetails.commercialDesc}
                        onChange={(e) => handleCinemaDetailChange('commercialDesc', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TVS FRAMES TAB */}
              {activeTab === 'tvs' && (
                <div className="pane-content-card">
                  
                  {/* Real-time Interactive Level Visual Map (Cavern World) */}
                  <div className="visual-interactive-map-panel cavern">
                    <div className="map-panel-header">
                      <span className="map-badge-tag">MAP LIVE PREVIEW</span>
                      <h4 className="map-panel-title">🗺️ Cavern Level Warp Theater Visualizer (2400px Cavern Scale)</h4>
                    </div>
                    <div className="visual-map-viewport">
                      <div className="map-horizontal-line"></div>
                      
                      {/* Entry Pipe */}
                      <div className="visual-map-object green-pipe" style={{ left: `${(150 / 2400) * 100}%` }} title="Warp Cavern Entrance Pipe (X=150)">
                        <div className="map-pipe-cap"></div>
                        <div className="map-pipe-stem"></div>
                        <span className="map-pipe-tag">IN</span>
                      </div>

                      {/* Exit Pipe */}
                      <div className="visual-map-object green-pipe" style={{ left: `${(2200 / 2400) * 100}%` }} title="Warp Cavern Exit Pipe (X=2200)">
                        <div className="map-pipe-cap"></div>
                        <div className="map-pipe-stem"></div>
                        <span className="map-pipe-tag">OUT</span>
                      </div>

                      {/* TV Sets Plotted dynamically in real-time */}
                      {localSettings.tvs.map((tv) => {
                        const clampedX = Math.max(10, Math.min(2390, tv.x));
                        const pctLeft = (clampedX / 2400) * 100;
                        const pctHeightY = Math.max(30, Math.min(220, tv.y));
                        const pctBottom = (pctHeightY / 300) * 100;
                        
                        return (
                          <div 
                            key={tv.id}
                            className="visual-map-object tv-screen-node animate-slide"
                            style={{ 
                              left: `${pctLeft}%`,
                              bottom: `calc(${pctBottom}% + 10px)`
                            }}
                            title={`${tv.title} (X: ${tv.x}px, Y: ${tv.y}px)`}
                          >
                            <span className="map-tv-badge">📺 Frame {tv.id}</span>
                            <div className="map-tv-label">{tv.title}</div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="visual-map-legend-bar">
                      <span>Cavern Left Boundary (0px)</span>
                      <span>Cavern Right Boundary (2400px)</span>
                    </div>
                  </div>

                  <div className="pane-section-header row-layout">
                    <div>
                      <h3 className="section-title">Cavern TV Set Allocation</h3>
                      <p className="section-desc">Place screens along the underground cavern and map showcase videos. Coordinates are absolute horizontal pixel limits.</p>
                    </div>
                    <button className="standard-action-btn success" onClick={handleAddTv}>
                      + Add New Frame
                    </button>
                  </div>

                  <div className="cards-vertical-list">
                    {localSettings.tvs.map((tv, idx) => (
                      <div key={tv.id} className="sub-grid-item-card">
                        <div className="item-card-header">
                          <span className="badge-item-id">Frame ID #{tv.id}</span>
                          <button className="delete-badge-btn" onClick={() => handleRemoveTv(idx)}>Delete Frame</button>
                        </div>
                        
                        <div className="form-column-grid double">
                          <div className="form-field-group">
                            <label className="field-label-tag">Screen Header Title</label>
                            <input 
                              type="text" className="standard-field-input"
                              value={tv.title} 
                              onChange={(e) => handleTvChange(idx, 'title', e.target.value)}
                            />
                          </div>

                          <div className="form-field-group">
                            <label className="field-label-tag">Mapped Showcase Video</label>
                            <select 
                              className="standard-select-widget"
                              value={tv.videoKey} 
                              onChange={(e) => handleTvChange(idx, 'videoKey', e.target.value)}
                            >
                              <option value="cinematic">Cinematic Drone</option>
                              <option value="action">Action Montage</option>
                              <option value="colorGrading">Color Grading</option>
                              <option value="commercial">Commercial/Corporate</option>
                              <option value="nature">Nature Scenic</option>
                              <option value="retro">Vintage/Typewriter</option>
                              <option value="space">Cosmic VFX</option>
                            </select>
                          </div>

                          <div className="form-field-group">
                            <label className="field-label-tag">X Position Coordinate (px)</label>
                            <input 
                              type="number" className="standard-field-input"
                              value={tv.x} 
                              onChange={(e) => handleTvChange(idx, 'x', e.target.value)}
                            />
                          </div>

                          <div className="form-field-group">
                            <label className="field-label-tag">Y Height Coordinate (px)</label>
                            <input 
                              type="number" className="standard-field-input"
                              value={tv.y} 
                              onChange={(e) => handleTvChange(idx, 'y', e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PORTFOLIO SKILLS TAB */}
              {activeTab === 'skills' && (
                <div className="pane-content-card">
                  
                  {/* Real-time Interactive Level Visual Map (Surface World Blocks) */}
                  <div className="visual-interactive-map-panel surface">
                    <div className="map-panel-header">
                      <span className="map-badge-tag orange">MAP LIVE PREVIEW</span>
                      <h4 className="map-panel-title">🗺️ Surface Level Skill Block Placements (4600px Scale)</h4>
                    </div>
                    <div className="visual-map-viewport surface-bg">
                      <div className="map-horizontal-line surface-line"></div>
                      
                      {/* Starting point */}
                      <div className="visual-map-object start-pin-node" style={{ left: `${(150 / 4600) * 100}%` }}>
                        🏃‍♂️ Player Start
                      </div>

                      {/* Surface Pipes */}
                      {[820, 1100, 1520, 2280, 2980, 3890].map((pipeX, i) => (
                        <div 
                          key={i} 
                          className="visual-map-object green-pipe tiny" 
                          style={{ left: `${(pipeX / 4600) * 100}%` }}
                          title={`Surface Warp Pipe at X=${pipeX}px`}
                        >
                          <div className="map-pipe-cap mini"></div>
                          <div className="map-pipe-stem mini"></div>
                        </div>
                      ))}

                      {/* Flagpole & Castle */}
                      <div className="visual-map-object flagpole-node" style={{ left: `${(4100 / 4600) * 100}%` }} title="Flagpole Stage Boundary (X=4100px)">
                        🏁
                      </div>
                      <div className="visual-map-object castle-node" style={{ left: `${(4260 / 4600) * 100}%` }} title="Victory Castle Entrance (X=4260px)">
                        🏰
                      </div>

                      {/* Dynamic Skill Block locations mapped dynamically */}
                      {localSettings.skills.map((skill) => {
                        const blockX = skillBlockXCoords[skill.id - 1] || 380;
                        const pctLeft = (blockX / 4600) * 100;
                        return (
                          <div 
                            key={skill.id}
                            className="visual-map-object skill-block-pin animate-float"
                            style={{ left: `${pctLeft}%` }}
                            title={`Skill Block #${skill.id}: ${skill.name} (X: ${blockX}px)`}
                          >
                            <span className="map-block-emoji">{skill.icon}</span>
                            <span className="map-block-label">{skill.name}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="visual-map-legend-bar">
                      <span>Level Start Boundary (0px)</span>
                      <span>Flagpole Clear Line (4100px)</span>
                    </div>
                  </div>

                  <div className="pane-section-header">
                    <h3 className="section-title">Modify the 11 Skill Blocks</h3>
                    <p className="section-desc">Change the header titles, emoji icons, and detailed explanations that display inside both game blocks and public professional layout grids.</p>
                  </div>

                  <div className="cards-vertical-list">
                    {localSettings.skills.map((skill, idx) => (
                      <div key={skill.id} className="sub-grid-item-card bg-lighter">
                        <div className="form-column-grid triple">
                          <div className="form-field-group col-span-2">
                            <label className="field-label-tag">Skill Title Header</label>
                            <input 
                              type="text" className="standard-field-input font-medium"
                              value={skill.name} 
                              onChange={(e) => handleSkillChange(idx, 'name', e.target.value)}
                            />
                          </div>

                          <div className="form-field-group col-span-1">
                            <label className="field-label-tag">Emoji Icon Symbol</label>
                            <input 
                              type="text" className="standard-field-input text-center"
                              value={skill.icon} 
                              onChange={(e) => handleSkillChange(idx, 'icon', e.target.value)}
                            />
                          </div>

                          <div className="form-field-group col-span-3">
                            <label className="field-label-tag">Detailed Explanation Summary</label>
                            <textarea 
                              rows="2" className="standard-textarea-input"
                              value={skill.desc} 
                              onChange={(e) => handleSkillChange(idx, 'desc', e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* LEVEL PHYSICS TAB */}
              {activeTab === 'physics' && (
                <div className="pane-content-card">
                  <div className="pane-section-header">
                    <h3 className="section-title">Game Environment Variables</h3>
                    <p className="section-desc">Directly alter physics coefficients inside the canvas layout. Values apply dynamically inside the keyboard listener loop.</p>
                  </div>

                  <div className="form-column-grid double gap-lg">
                    <div className="form-field-group">
                      <label className="field-label-tag">Gravity Coefficient (Current: {localSettings.physics.gravity})</label>
                      <input 
                        type="range" min="0.2" max="1.5" step="0.05"
                        className="modern-range-input"
                        value={localSettings.physics.gravity} 
                        onChange={(e) => handlePhysicsChange('gravity', e.target.value)}
                      />
                    </div>

                    <div className="form-field-group">
                      <label className="field-label-tag">Mario Jump Velocity (Current: {localSettings.physics.jumpForce})</label>
                      <input 
                        type="range" min="8" max="22" step="0.5"
                        className="modern-range-input"
                        value={localSettings.physics.jumpForce} 
                        onChange={(e) => handlePhysicsChange('jumpForce', e.target.value)}
                      />
                    </div>

                    <div className="form-field-group">
                      <label className="field-label-tag">Max Run Speed Limit (Current: {localSettings.physics.maxSpeed})</label>
                      <input 
                        type="range" min="2" max="10" step="0.2"
                        className="modern-range-input"
                        value={localSettings.physics.maxSpeed} 
                        onChange={(e) => handlePhysicsChange('maxSpeed', e.target.value)}
                      />
                    </div>

                    <div className="form-field-group">
                      <label className="field-label-tag">Run Acceleration Power (Current: {localSettings.physics.accel})</label>
                      <input 
                        type="range" min="0.1" max="1.5" step="0.05"
                        className="modern-range-input"
                        value={localSettings.physics.accel} 
                        onChange={(e) => handlePhysicsChange('accel', e.target.value)}
                      />
                    </div>

                    <div className="form-field-group">
                      <label className="field-label-tag">Braking Slide Friction (Current: {localSettings.physics.friction})</label>
                      <input 
                        type="range" min="0.7" max="0.98" step="0.01"
                        className="modern-range-input"
                        value={localSettings.physics.friction} 
                        onChange={(e) => handlePhysicsChange('friction', e.target.value)}
                      />
                    </div>

                    <div className="form-field-group">
                      <label className="field-label-tag">Gameplay Timer (Seconds)</label>
                      <input 
                        type="number" className="standard-field-input"
                        value={localSettings.physics.startTimer} 
                        onChange={(e) => handlePhysicsChange('startTimer', e.target.value)}
                      />
                    </div>

                    <div className="form-field-group">
                      <label className="field-label-tag">Starting Coins</label>
                      <input 
                        type="number" className="standard-field-input"
                        value={localSettings.physics.startCoins} 
                        onChange={(e) => handlePhysicsChange('startCoins', e.target.value)}
                      />
                    </div>

                    <div className="form-field-group">
                      <label className="field-label-tag">Starting Score</label>
                      <input 
                        type="number" className="standard-field-input"
                        value={localSettings.physics.startScore} 
                        onChange={(e) => handlePhysicsChange('startScore', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* DEVELOPER CREDIT TAB */}
              {activeTab === 'developer' && (
                <div className="pane-content-card">
                  <div className="pane-section-header">
                    <h3 className="section-title">Developer Tribute Variables</h3>
                    <p className="section-desc">Manage credit profiles rendered after clearing the flagpole and entering the castle.</p>
                  </div>

                  <div className="form-column-grid">
                    <div className="form-field-group">
                      <label className="field-label-tag">Lead Developer Name</label>
                      <input 
                        type="text" className="standard-field-input"
                        value={localSettings.devCredits.developerName} 
                        onChange={(e) => handleDevChange('developerName', e.target.value)}
                      />
                    </div>

                    <div className="form-field-group">
                      <label className="field-label-tag">Developer Website URL (No protocol e.g. "siddev.in")</label>
                      <input 
                        type="text" className="standard-field-input"
                        value={localSettings.devCredits.developerWebsite} 
                        onChange={(e) => handleDevChange('developerWebsite', e.target.value)}
                      />
                    </div>

                    <div className="form-field-group">
                      <label className="field-label-tag">Handshake Caption tribute text</label>
                      <textarea 
                        rows="4" className="standard-textarea-input"
                        value={localSettings.devCredits.specialThanksText} 
                        onChange={(e) => handleDevChange('specialThanksText', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
