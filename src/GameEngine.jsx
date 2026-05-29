import React, { useState, useEffect, useRef } from 'react';
import synth from './RetroSynth';
import './GameEngine.css';

// Custom graphics imports from user asset inventory
import characterleftstanding from './assets/characterleftstanding.png';
import charcterstandingright from './assets/charcterstandingright.png';
import charcterjumpingleft from './assets/charcterjumpingleft.png';
import charcterjumpingright from './assets/charcterjumpingright.png';
import charcterrunningleft from './assets/charcterrunningleft.png';
import charcterrunningright from './assets/charcterrunningright.png';
import castleImg from './assets/castle.png';
import groundImg from './assets/ground.png';
import coinImg from './assets/coin.png';
import pipeBigImg from './assets/pipebig.png';
import pipeShortImg from './assets/pipeshort.png';
import cloud1 from './assets/cloud1.png';
import cloud2 from './assets/cloud2.png';
import cloud3 from './assets/cloud3.png';
import cloud4 from './assets/cloud4.png';
import cloud5 from './assets/cloud5.png';
import cloud6 from './assets/cloud6.png';
import endCharacter1 from './assets/endchraracter1.png';
import endCharacter2 from './assets/endchraracter2.png';
import handshakeImg from './assets/Handshake.png';

// Direct high-quality royalty-free video clips for editing showcase
const SHOWCASE_VIDEOS = {
  cinematic: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
  action: 'https://assets.mixkit.co/videos/preview/mixkit-skater-performing-tricks-in-a-skatepark-44670-large.mp4',
  colorGrading: 'https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-lit-room-dancing-40543-large.mp4',
  commercial: 'https://assets.mixkit.co/videos/preview/mixkit-woman-working-on-a-laptop-in-a-bright-office-41589-large.mp4',
  nature: 'https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-ocean-near-a-cliff-43026-large.mp4',
  retro: 'https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-writer-typing-on-a-typewriter-41613-large.mp4',
  space: 'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1611-large.mp4',
  lasers: 'https://assets.mixkit.co/videos/preview/mixkit-abstract-laser-lights-background-41753-large.mp4',
  futuristic: 'https://assets.mixkit.co/videos/preview/mixkit-animation-of-futuristic-devices-41775-large.mp4',
  drone: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-thick-snow-covered-forest-41684-large.mp4'
};

const SKILLS_DATA = [
  { id: 1, name: 'Pacing & Rhythm', desc: 'Crafting the emotional heartbeat of films. Mastering cuts that feel seamless, impactful, and drive the story forward with surgical precision.', icon: '⏱️' },
  { id: 2, name: 'Color Grading', desc: 'Transforming raw log footage into rich cinematic masterpieces. Mastering color wheels, custom LUT curves, and shot matching.', icon: '🎨' },
  { id: 3, name: 'Sound Design', desc: 'Enhancing visual immersion with deep ambient tracks, clean foley elements, and impactful audio cues that trigger visceral responses.', icon: '🔊' },
  { id: 4, name: 'Visual Effects (VFX)', desc: 'Integrating high-end CGI, green screens, rotoscoping, chroma-keying, and layered compositions that look 100% natural.', icon: '⚡' },
  { id: 5, name: 'Motion Graphics', desc: 'Designing modern, striking title sequences, callouts, logo animations, and animated UI templates that elevate production value.', icon: '🌀' },
  { id: 6, name: 'Multi-Cam Editing', desc: 'Syncing and cutting high-pressure multi-camera shoots like live shows, interviews, and events while maintaining seamless pacing.', icon: '🎥' },
  { id: 7, name: 'Narrative Flow', desc: 'Structuring raw interviews and footage into gripping, coherent storylines with strong hooks, logical build-ups, and clear conclusions.', icon: '📖' },
  { id: 8, name: 'Transitions', desc: 'Designing customized whipped cuts, zoom transitions, glitch effects, and seamless invisible cuts to move through scenes fluidly.', icon: '🔄' },
  { id: 9, name: 'Typography', desc: 'Using gorgeous custom 2D/3D kinetic typography, subtitles, and captions customized for high retention on social media.', icon: '🔤' },
  { id: 10, name: 'Audio Mixing', desc: 'Perfecting frequency balance, vocal isolation, noise suppression, compression, and loudness compliance for broadcast and web.', icon: '🎛️' },
  { id: 11, name: 'Speed Ramping', desc: 'Manipulating time with beautiful speed curves, adding energy to dynamic action sports, commercial promos, and b-roll.', icon: '⏳' }
];

// Separate component to handle individual video elements, playing only when near/below them
function VideoFrame({ tv, isNear, showcaseVideos }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isNear) {
        videoRef.current.play().catch((err) => {
          console.log("Autoplay interrupted:", err);
        });
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0; // Reset to start
      }
    }
  }, [isNear]);

  return (
    <div 
      className={`world-tv-set ${isNear ? 'near-active' : ''}`}
      style={{ left: `${tv.x}px`, bottom: `${tv.y}px` }}
    >
      <div className="tv-screen-glass">
        <div className="tv-scanlines"></div>
        <div className="tv-glow-light"></div>
        <video 
          ref={videoRef}
          src={showcaseVideos[tv.videoKey]} 
          loop 
          muted 
          playsInline 
          className="tv-screen-mini-video"
        />
      </div>
      <div className="tv-billboard-label">{tv.title}</div>
      {isNear && <div className="tv-action-hint">PLAYING PREVIEW</div>}
    </div>
  );
}

export default function GameEngine({ onToggleView, isMuted, onToggleMute, settings }) {
  // Destructure dynamic physics variables and settings from props
  const { 
    physics: {
      gravity = 0.65,
      jumpForce = 13.5,
      maxSpeed = 4.5,
      accel = 0.45,
      friction = 0.85,
      startTimer = 360,
      startCoins = 0,
      startScore = 0
    } = {},
    videos: SHOWCASE_VIDEOS,
    tvs: tvsInit,
    skills: SKILLS_DATA,
    devCredits
  } = settings;

  // Game state initialized dynamically
  const [score, setScore] = useState(() => startScore);
  const [coins, setCoins] = useState(() => startCoins);
  const [timeLeft, setTimeLeft] = useState(() => startTimer);
  const [isLevelCleared, setIsLevelCleared] = useState(false);
  const [activeSkill, setActiveSkill] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [activeTvNear, setActiveTvNear] = useState(null);
  const [lastTriggeredTvId, setLastTriggeredTvId] = useState(null);
  const [showCredits, setShowCredits] = useState(false);
  const isLevelClearedRef = useRef(false);
  isLevelClearedRef.current = isLevelCleared;
  const showCreditsRef = useRef(false);
  showCreditsRef.current = showCredits;

  const [isWalkingToCastle, setIsWalkingToCastle] = useState(false);
  const isWalkingToCastleRef = useRef(false);
  isWalkingToCastleRef.current = isWalkingToCastle;

  const [currentWorld, setCurrentWorld] = useState('surface'); // 'surface' or 'underground'
  const currentWorldRef = useRef('surface');
  currentWorldRef.current = currentWorld;

  // Player position & physics
  const [player, setPlayer] = useState({
    x: 150,
    y: 53, // physics y: distance from world bottom = top of ground tile (53px grass surface)
    vx: 0,
    vy: 0,
    isGrounded: true,
    facing: 'right',
    state: 'idle'
  });

  // Sync state if settings change (e.g. on Admin Reset)
  useEffect(() => {
    setScore(startScore);
    setCoins(startCoins);
    setTimeLeft(startTimer);
  }, [startScore, startCoins, startTimer]);

  // World constants mapped to dynamic variables
  const WORLD_WIDTH = 4600;
  const GROUND_Y = 53;
  const GROUND_SURFACE = GROUND_Y;
  const CHAR_FOOT_OFFSET = 10;
  const GRAVITY = gravity;
  const FRICTION = friction;
  const ACCEL = accel;
  const MAX_SPEED = maxSpeed;
  const JUMP_FORCE = jumpForce;
  const CHAR_W = 80;
  const CHAR_H = 85;

  // Level Blocks, Pipes, Coins, TV sets
  const [blocks, setBlocks] = useState([
    // Zone 1: Skill blocks (x, y, type, skillId, hit)
    { id: 101, x: 380, y: 163, type: 'question', hit: false, skillId: 1 },
    { id: 102, x: 500, y: 163, type: 'brick', hit: false },
    { id: 103, x: 554, y: 163, type: 'question', hit: false, skillId: 2 },
    { id: 104, x: 608, y: 163, type: 'brick', hit: false },
    { id: 105, x: 1000, y: 163, type: 'question', hit: false, skillId: 3 },
    { id: 106, x: 1180, y: 200, type: 'question', hit: false, skillId: 4 },
    { id: 107, x: 1234, y: 200, type: 'brick', hit: false },
    { id: 108, x: 1288, y: 200, type: 'question', hit: false, skillId: 5 },
    { id: 109, x: 1700, y: 163, type: 'question', hit: false, skillId: 6 },
    { id: 110, x: 1860, y: 163, type: 'brick', hit: false },
    { id: 111, x: 1914, y: 163, type: 'question', hit: false, skillId: 7 },
    { id: 112, x: 1968, y: 163, type: 'question', hit: false, skillId: 8 },
    { id: 113, x: 2022, y: 163, type: 'brick', hit: false },
    { id: 114, x: 2460, y: 200, type: 'question', hit: false, skillId: 9 },
    { id: 115, x: 2600, y: 163, type: 'question', hit: false, skillId: 10 },
    { id: 116, x: 2740, y: 163, type: 'question', hit: false, skillId: 11 },
    // Tall wall at x = 3400 to block surface path
    { id: 150, x: 3400, y: 53, type: 'brick', hit: false },
    { id: 151, x: 3400, y: 107, type: 'brick', hit: false },
    { id: 152, x: 3400, y: 161, type: 'brick', hit: false },
    { id: 153, x: 3400, y: 215, type: 'brick', hit: false },
    { id: 154, x: 3400, y: 269, type: 'brick', hit: false },
    { id: 155, x: 3400, y: 323, type: 'brick', hit: false }
  ]);

  // Surface level pipes
  const [surfacePipes] = useState([
    { id: 201, x: 820,  height: 90,  type: 'normal' }, // first pipe (no longer entrance)
    { id: 202, x: 1100, height: 90,  type: 'normal' }, // second pipe (no longer exit return)
    { id: 203, x: 1520, height: 120, type: 'normal' },
    { id: 204, x: 2280, height: 95,  type: 'normal' },
    { id: 205, x: 2980, height: 95,  type: 'warp_entrance' }, // second-to-last pipe (now warp entrance)
    { id: 206, x: 3890, height: 105, type: 'warp_exit_return' } // last pipe (now warp exit return)
  ]);

  // Underground level pipes
  const [undergroundPipes] = useState([
    { id: 207, x: 150,  height: 95,  type: 'warp_entrance_return' }, // underground entrance return
    { id: 208, x: 2200, height: 95,  type: 'warp_exit' } // underground exit
  ]);

  const [tvs, setTvs] = useState(() => tvsInit);

  useEffect(() => {
    setTvs(tvsInit);
  }, [tvsInit]);

  const [coinsList, setCoinsList] = useState([
    { id: 401, x: 515, y: 233, collected: false },
    { id: 402, x: 554, y: 233, collected: false },
    { id: 403, x: 593, y: 233, collected: false },
    { id: 404, x: 1000, y: 223, collected: false },
    { id: 405, x: 1050, y: 103, collected: false },
    { id: 406, x: 1700, y: 223, collected: false },
    { id: 407, x: 1914, y: 233, collected: false },
    { id: 408, x: 1968, y: 233, collected: false },
    { id: 409, x: 2600, y: 223, collected: false },
    { id: 410, x: 2740, y: 223, collected: false }
  ]);

  // Social Cloud bonus platforms
  const [clouds] = useState([
    { id: 501, x: 4200, y: 260, text: 'LINKEDIN', url: 'https://linkedin.com', logo: '🔗' },
    { id: 502, x: 4330, y: 320, text: 'EMAIL', url: 'mailto:mandareditor@example.com', logo: '📧' },
    { id: 503, x: 4460, y: 240, text: 'YOUTUBE', url: 'https://youtube.com', logo: '📺' }
  ]);

  // Flagpole details
  const FLAGPOLE_X = 4100;
  const [flagY, setFlagY] = useState(300); // From bottom

  const pipes = currentWorld === 'surface' ? surfacePipes : undergroundPipes;
  const activeBlocks = currentWorld === 'surface' ? blocks : [];
  const activeCoins = currentWorld === 'surface' ? coinsList : [];
  const activeTvs = currentWorld === 'underground' ? tvs : [];
  const activeClouds = currentWorld === 'surface' ? clouds : [];

  // Input states
  const keysPressed = useRef({});
  const gameLoopRef = useRef(null);
  const playerRef = useRef(player);
  playerRef.current = player;
  
  // Camera scroll position
  const [cameraX, setCameraX] = useState(0);
  const viewportWidthRef = useRef(800);
  const gameViewportRef = useRef(null);

  // Split-screen color grading slider state
  const [colorGradeSplit, setColorGradeSplit] = useState(50);

  // Detect Touch screen
  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
    if (gameViewportRef.current) {
      viewportWidthRef.current = gameViewportRef.current.offsetWidth;
    }
    
    // Start ambient chiptune track
    synth.stopBGM();
    if (!isMuted) {
      synth.startBGM();
    }
    
    return () => {
      synth.stopBGM();
    };
  }, [isMuted]);

  // Level Countdown timer
  useEffect(() => {
    if (isLevelCleared || activeSkill || activeVideo) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isLevelCleared, activeSkill, activeVideo]);

  // Handle keyboard inputs
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault(); // Stop page scrolling
      }
      keysPressed.current[e.key] = true;
    };

    const handleKeyUp = (e) => {
      keysPressed.current[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    // Start game loop
    gameLoopRef.current = requestAnimationFrame(gameLoop);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(gameLoopRef.current);
    };
  }, [blocks, coinsList, tvs, currentWorld]);

  // Custom click-to-walk feature
  const handleViewportClick = (e) => {
    if (activeSkill || activeVideo || isLevelCleared) return;
    
    const viewportRect = gameViewportRef.current.getBoundingClientRect();
    const clickXRelative = e.clientX - viewportRect.left;
    const clickWorldX = cameraX + (clickXRelative / 2.2);
    
    // Move player towards target
    const currentX = playerRef.current.x;
    const diff = clickWorldX - currentX;
    
    setPlayer((prev) => ({
      ...prev,
      vx: diff > 0 ? MAX_SPEED * 0.8 : -MAX_SPEED * 0.8,
      facing: diff > 0 ? 'right' : 'left',
      state: 'walk'
    }));

    synth.playJump();
    setPlayer((prev) => ({
      ...prev,
      vy: JUMP_FORCE * 0.8,
      isGrounded: false
    }));
  };

  // Main Game Loop physics
  const gameLoop = () => {
    let curr = { ...playerRef.current };
    
    

    if (isLevelClearedRef.current) {
      if (isWalkingToCastleRef.current) {
        // Automatic castle walk sequence (enter the castle door at x: FLAGPOLE_X + 250)
        if (curr.x < FLAGPOLE_X + 250) {
          curr.x += 1.5;
          curr.state = 'walk';
          curr.facing = 'right';
          setPlayer({ ...curr });
        } else {
          curr.state = 'idle';
          setPlayer({ ...curr });
          if (!showCreditsRef.current) {
            setShowCredits(true);
          }
        }
      }
      // Camera locks on castle
      updateCamera(curr.x);
      gameLoopRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    // Horizontal Movement Input
    let moveLeft = keysPressed.current['ArrowLeft'] || keysPressed.current['a'] || keysPressed.current['A'];
    let moveRight = keysPressed.current['ArrowRight'] || keysPressed.current['d'] || keysPressed.current['D'];
    let jump = keysPressed.current['ArrowUp'] || keysPressed.current['w'] || keysPressed.current['W'] || keysPressed.current[' '];

    if (moveLeft) {
      curr.vx -= ACCEL;
      if (curr.vx < -MAX_SPEED) curr.vx = -MAX_SPEED;
      curr.facing = 'left';
      curr.state = curr.isGrounded ? 'walk' : 'jump';
    } else if (moveRight) {
      curr.vx += ACCEL;
      if (curr.vx > MAX_SPEED) curr.vx = MAX_SPEED;
      curr.facing = 'right';
      curr.state = curr.isGrounded ? 'walk' : 'jump';
    } else {
      curr.vx *= FRICTION;
      if (Math.abs(curr.vx) < 0.15) {
        curr.vx = 0;
        curr.state = curr.isGrounded ? 'idle' : 'jump';
      }
    }

    // Vertical Jump Input
    if (jump && curr.isGrounded) {
      curr.vy = JUMP_FORCE;
      curr.isGrounded = false;
      curr.state = 'jump';
      synth.playJump();
    }

    // Apply Gravity
    curr.vy -= GRAVITY;
    
    // Apply velocity
    curr.x += curr.vx;
    curr.y += curr.vy;

    // Reset grounded status for current frame evaluation
    curr.isGrounded = false;

    // Boundary check
    if (curr.x < 15) {
      curr.x = 15;
      curr.vx = 0;
    }
    const limitX = currentWorld === 'surface' ? WORLD_WIDTH - 50 : 2400;
    if (curr.x > limitX) {
      curr.x = limitX;
      curr.vx = 0;
    }

    // Ground collision
    if (curr.y <= GROUND_Y) {
      curr.y = GROUND_Y;
      curr.vy = 0;
      curr.isGrounded = true;
      if (curr.state === 'jump') curr.state = 'idle';
    }

    // Collide with Pipes
    pipes.forEach((pipe) => {
      // Pipe bounds - pipe bottom is at GROUND_Y, top at GROUND_Y + pipe.height
      const pipeLeft = pipe.x;
      const pipeRight = pipe.x + 80;
      const pipeTop = GROUND_Y + pipe.height;

      // Check overlapping X (using 38px half-width tolerance for smooth collisions)
      const playerLeft = curr.x - 38;
      const playerRight = curr.x + 38;

      if (playerRight > pipeLeft && playerLeft < pipeRight) {
        // Falling or standing onto pipe top
        const wasAbove = (curr.y - curr.vy) >= pipeTop - 2;
        const isBelow = curr.y <= pipeTop;

        if (wasAbove && isBelow && curr.vy <= 0) {
          curr.y = pipeTop;
          curr.vy = 0;
          curr.isGrounded = true;
          if (curr.state === 'jump') curr.state = 'idle';
        }
        // Side collisions (if player is below pipe top)
        else if (curr.y < pipeTop) {
          const pipeCenter = pipeLeft + 40;
          if (curr.x < pipeCenter) {
            curr.x = pipeLeft - 38;
            curr.vx = 0;
          } else {
            curr.x = pipeRight + 38;
            curr.vx = 0;
          }
        }
      }
    });

    // Collision with blocks
    activeBlocks.forEach((block) => {
      const bLeft = block.x;
      const bRight = block.x + 54;
      const bBottom = block.y;
      const bTop = block.y + 54;

      // X overlaps (using 36px half-width tolerance)
      const playerLeft = curr.x - 36;
      const playerRight = curr.x + 36;

      if (playerRight > bLeft && playerLeft < bRight) {
        // Hitting block from below
        if (curr.vy > 0 && curr.y + 75 >= bBottom && curr.y < bBottom) {
          curr.y = bBottom - 75;
          curr.vy = -0.5; // bounce back down
          
          if (!block.hit) {
            block.hit = true;
            synth.playBlockHit();
            
            // Pop out coin / skill powerup
            if (block.skillId) {
              setScore((s) => s + 200);
              synth.playPowerUp();
            } else {
              setScore((s) => s + 100);
              setCoins((c) => c + 1);
              synth.playCoin();
            }
            
            // Trigger local state updates
            setBlocks([...blocks]);
          }
        }
        // Landing on top of block
        else if (curr.y - curr.vy >= bTop && curr.y <= bTop && curr.vy <= 0) {
          curr.y = bTop;
          curr.vy = 0;
          curr.isGrounded = true;
          if (curr.state === 'jump') curr.state = 'idle';
        }
        // Side collisions
        else if (curr.y + 70 > bBottom && curr.y < bTop) {
          const blockCenter = bLeft + 27;
          if (curr.x < blockCenter) {
            curr.x = bLeft - 36;
            curr.vx = 0;
          } else {
            curr.x = bRight + 36;
            curr.vx = 0;
          }
        }
      }
    });

    // Coin collection
    activeCoins.forEach((coin) => {
      if (!coin.collected) {
        const dist = Math.hypot((curr.x + 16) - coin.x, (curr.y + 16) - coin.y);
        if (dist < 28) {
          coin.collected = true;
          setCoins((c) => c + 1);
          setScore((s) => s + 100);
          synth.playCoin();
          setCoinsList([...coinsList]);
        }
      }
    });

    // TV / Video Showcase triggers
    let nearTvId = null;
    activeTvs.forEach((tv) => {
      // Check proximity (Frame center is tv.x + 90)
      const dist = Math.abs(curr.x - (tv.x + 90));
      // The player is underneath the frame if they are within its 180px horizontal bounds
      if (dist < 90) {
        nearTvId = tv.id;
      }
    });
    setActiveTvNear(nearTvId);

    // Cloud interactions
    activeClouds.forEach((cloud) => {
      const cLeft = cloud.x;
      const cRight = cloud.x + 100;
      const cTop = cloud.y;

      if (curr.x + 26 >= cLeft && curr.x + 6 <= cRight) {
        // Stand on clouds
        if (curr.y - curr.vy >= cTop && curr.y <= cTop && curr.vy <= 0) {
          curr.y = cTop;
          curr.vy = 0;
          curr.isGrounded = true;
          if (curr.state === 'jump') curr.state = 'idle';

          // Trigger warp to social link if pressing UP
          if (keysPressed.current['ArrowUp'] || keysPressed.current['w'] || keysPressed.current['W']) {
            window.open(cloud.url, '_blank');
            synth.playCoin();
            keysPressed.current['ArrowUp'] = false;
          }
        }
      }
    });

    // Pipe Warp Down Physics Trigger
    let moveDown = keysPressed.current['ArrowDown'] || keysPressed.current['s'] || keysPressed.current['S'];
    if (moveDown && curr.isGrounded) {
      if (currentWorld === 'surface') {
        const distToEntrance = Math.abs(curr.x - 2980);
        if (distToEntrance < 25 && Math.abs(curr.y - 148) < 6) {
          synth.playPowerDown();
          setCurrentWorld('underground');
          curr.x = 150;
          curr.y = 148;
          curr.vx = 0;
          curr.vy = 0;
          keysPressed.current['ArrowDown'] = false;
          keysPressed.current['s'] = false;
          keysPressed.current['S'] = false;
        }
      } else if (currentWorld === 'underground') {
        const distToExit = Math.abs(curr.x - 2200);
        if (distToExit < 25 && Math.abs(curr.y - 148) < 6) {
          synth.playPowerDown();
          setCurrentWorld('surface');
          curr.x = 3890;
          curr.y = 158;
          curr.vx = 0;
          curr.vy = 0;
          keysPressed.current['ArrowDown'] = false;
          keysPressed.current['s'] = false;
          keysPressed.current['S'] = false;
        }
      }
    }

    // Flagpole Cleared logic
    if (curr.x >= FLAGPOLE_X && !isLevelClearedRef.current && currentWorld === 'surface') {
      setIsLevelCleared(true);
      synth.playStageClear();
      curr.x = FLAGPOLE_X;
      curr.vx = 0;
      curr.state = 'jump';
      
      // Pull flag animation
      let pullFlag = setInterval(() => {
        setFlagY((f) => {
          if (f <= 90) {
            clearInterval(pullFlag);
            return 90;
          }
          return f - 8;
        });
      }, 50);

      // Walk to Castle sequence
      setTimeout(() => {
        setIsWalkingToCastle(true);
        setPlayer((prev) => ({
          ...prev,
          x: FLAGPOLE_X + 10,
          y: GROUND_Y,
          vx: 1.5,
          facing: 'right',
          state: 'walk'
        }));
      }, 1000);
    }

    setPlayer({ ...curr });
    updateCamera(curr.x);

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  };

  const triggerTvOpen = (tv) => {
    synth.playPowerUp();
    setActiveVideo({
      title: tv.title,
      url: SHOWCASE_VIDEOS[tv.videoKey],
      key: tv.videoKey
    });
  };

  const updateCamera = (playerX) => {
    const vWidth = viewportWidthRef.current / 2.2;
    const margin = vWidth * 0.4;
    let targetCamX = playerX - margin;
    const limit = currentWorld === 'surface' ? WORLD_WIDTH : 2450;

    // Keep camera in level bounds
    if (targetCamX < 0) targetCamX = 0;
    if (targetCamX > limit - vWidth) targetCamX = limit - vWidth;

    setCameraX(targetCamX);
  };

  // Virtual buttons for mobile controls
  const handleTouchStart = (dir) => {
    keysPressed.current[dir] = true;
  };
  const handleTouchEnd = (dir) => {
    keysPressed.current[dir] = false;
  };
  const handleTouchJump = () => {
    keysPressed.current[' '] = true;
    setTimeout(() => {
      keysPressed.current[' '] = false;
    }, 100);
  };

  return (
    <div className={`game-wrapper ${currentWorld === 'underground' ? 'underground-mode' : ''}`}>
      <div className="crt-overlay"></div>
      
      {/* Game HUD Bar */}
      <div className="hud-container">
        <div className="hud-item">
          <div>PLAYER</div>
          <div className="hud-value">MANDAR</div>
        </div>
        <div className="hud-item">
          <div>SCORE</div>
          <div className="hud-value">{String(score).padStart(6, '0')}</div>
        </div>
        <div className="hud-item">
          <div>COINS</div>
          <div className="hud-value">🪙 x{String(coins).padStart(2, '0')}</div>
        </div>
        <div className="hud-item">
          <div>WORLD</div>
          <div className="hud-value">1-1</div>
        </div>
        <div className="hud-item">
          <div>TIME</div>
          <div className="hud-value">{String(timeLeft).padStart(3, '0')}</div>
        </div>
        <div className="hud-controls">
          <button className="hud-btn sound-toggle" onClick={onToggleMute}>
            {isMuted ? '🔇 MUTED' : '🔊 SOUND'}
          </button>
          <button className="hud-btn layout-toggle" onClick={onToggleView}>
            💼 GRID VIEW
          </button>
        </div>
      </div>

      {/* Main viewport */}
      <div 
        className="game-viewport" 
        ref={gameViewportRef}
        onClick={handleViewportClick}
      >
        <div 
          className="game-world"
          style={{ 
            transform: `scale(2.2) translateX(-${cameraX}px)`,
            transformOrigin: 'left bottom',
            height: '100%'
          }}
        >
          {/* Pixel Clouds / Parallax background */}
          {currentWorld === 'surface' && (
            <div className="world-clouds">
              <img src={cloud1} className="world-cloud-img speed-slow" style={{ left: '200px', top: '50px', position: 'absolute', width: '80px', imageRendering: 'pixelated' }} alt="" />
              <img src={cloud2} className="world-cloud-img speed-medium" style={{ left: '600px', top: '90px', position: 'absolute', width: '110px', imageRendering: 'pixelated' }} alt="" />
              <img src={cloud3} className="world-cloud-img speed-fast" style={{ left: '1100px', top: '40px', position: 'absolute', width: '75px', imageRendering: 'pixelated' }} alt="" />
              <img src={cloud4} className="world-cloud-img speed-slow" style={{ left: '1600px', top: '80px', position: 'absolute', width: '90px', imageRendering: 'pixelated' }} alt="" />
              <img src={cloud5} className="world-cloud-img speed-medium" style={{ left: '2200px', top: '60px', position: 'absolute', width: '100px', imageRendering: 'pixelated' }} alt="" />
              <img src={cloud6} className="world-cloud-img speed-fast" style={{ left: '2800px', top: '100px', position: 'absolute', width: '70px', imageRendering: 'pixelated' }} alt="" />
              <img src={cloud1} className="world-cloud-img speed-slow" style={{ left: '3300px', top: '40px', position: 'absolute', width: '85px', imageRendering: 'pixelated' }} alt="" />
              <img src={cloud2} className="world-cloud-img speed-medium" style={{ left: '3900px', top: '70px', position: 'absolute', width: '110px', imageRendering: 'pixelated' }} alt="" />
            </div>
          )}

          {currentWorld === 'surface' && (
            <div className="instructions-signboard" style={{ left: '120px', bottom: '110px' }}>
              <div className="retro-sign">◀ WELCOME TO MY LEVEL ▶</div>
              <div className="retro-subsign">JUMP HITTING "?" BLOCKS FOR SKILLS!</div>
            </div>
          )}

          {currentWorld === 'underground' && (
            <div className="instructions-signboard" style={{ left: '40px', bottom: '110px' }}>
              <div className="retro-sign neon-theater-sign">◀ MANDAR'S EDITING THEATER ▶</div>
              <div className="retro-subsign">LOOPING PREVIEWS • STAND DIRECTLY UNDER ANY FRAME TO RUN THE VIDEO!</div>
            </div>
          )}

          {/* Render Ground Blocks */}
          <div 
            className="world-ground" 
            style={{ 
              width: `${currentWorld === 'surface' ? WORLD_WIDTH : 2450}px`,
              backgroundImage: currentWorld === 'surface' ? `url(${groundImg})` : 'none',
              backgroundRepeat: 'repeat-x',
              backgroundSize: '80px 80px',
              backgroundColor: 'transparent',
              imageRendering: 'pixelated'
            }}
          ></div>

          {/* Render Pipes — bottom sits on visual grass surface (GROUND_SURFACE) */}
          {(currentWorld === 'surface' ? surfacePipes : undergroundPipes).map((pipe) => (
            <div 
              key={pipe.id} 
              className={`world-pipe-container ${pipe.type}`}
              style={{ 
                left: `${pipe.x}px`, 
                height: `${pipe.height}px`, 
                bottom: `${GROUND_SURFACE}px`,
                width: '80px'
              }}
            >
              <div className="pipe-lip-css"></div>
              <div className="pipe-body-css"></div>
              {pipe.type === 'warp_entrance' && (
                <>
                  <div className="pipe-text-warp">⬇ WARP THEATER</div>
                  <div className="pipe-warp-arrow">▼</div>
                </>
              )}
              {pipe.type === 'warp_exit' && (
                <div className="pipe-text-warp">⬇ EXIT WARP</div>
              )}
            </div>
          ))}

          {/* Render Blocks */}
          {activeBlocks.map((block) => (
            <React.Fragment key={block.id}>
              <div 
                className={`world-block ${block.type} ${block.hit ? 'hit' : ''}`}
                style={{ left: `${block.x}px`, bottom: `${block.y}px` }}
              >
                {!block.hit && block.type === 'question' && <span className="block-q-symbol">?</span>}
                {block.hit && <div className="block-hit-decor"></div>}
              </div>
              
              {/* In-World Retro Skill Speech Bubble (renders if skill block is hit and stays active) */}
              {block.hit && block.skillId && (() => {
                const skill = SKILLS_DATA.find((sk) => sk.id === block.skillId);
                return skill ? (
                  <div 
                    className="in-world-skill-bubble"
                    style={{ left: `${block.x - 50}px`, bottom: `${block.y + 52}px` }}
                  >
                    <div className="skill-bubble-arrow"></div>
                    <div className="skill-bubble-icon">{skill.icon}</div>
                    <div className="skill-bubble-name">{skill.name}</div>
                    <div className="skill-bubble-desc">{skill.desc}</div>
                  </div>
                ) : null;
              })()}
            </React.Fragment>
          ))}

          {/* Render Coins */}
          {activeCoins.map((coin) => !coin.collected && (
            <div 
              key={coin.id} 
              className="world-coin"
              style={{ 
                left: `${coin.x - 10}px`, 
                bottom: `${coin.y - 16}px`
              }}
            >
              <div className="coin-inner"></div>
            </div>
          ))}

          {/* Render Wall-Mounted Video Frames */}
          {activeTvs.map((tv) => {
            const isNear = activeTvNear === tv.id;
            return (
              <VideoFrame 
                key={tv.id} 
                tv={tv} 
                isNear={isNear} 
                showcaseVideos={SHOWCASE_VIDEOS} 
              />
            );
          })}

          {/* Render Cloud Social Platforms */}
          {activeClouds.map((cloud) => (
            <div 
              key={cloud.id} 
              className="world-cloud-platform"
              style={{ left: `${cloud.x}px`, bottom: `${cloud.y}px` }}
            >
              <div className="cloud-logo">{cloud.logo}</div>
              <div className="cloud-text">{cloud.text}</div>
              <div className="cloud-action-hint">UP TO WARP</div>
            </div>
          ))}

          {/* Flagpole & Flag - sits on visual grass surface */}
          {currentWorld === 'surface' && (
            <div className="flagpole-container" style={{ left: `${FLAGPOLE_X}px`, bottom: `${GROUND_SURFACE}px` }}>
              <div className="flagpole-shaft"></div>
              <div className="flagpole-ball"></div>
              <div className="flagpole-flag" style={{ bottom: `${flagY}px` }}>
                <div className="flag-mario-logo">M</div>
              </div>
            </div>
          )}


          {/* Castle at the end - sits on visual grass */}
          {currentWorld === 'surface' && (
            <div 
              className="victory-castle" 
              style={{ 
                left: `${FLAGPOLE_X + 160}px`, 
                bottom: `${GROUND_SURFACE}px`,
                backgroundImage: `url(${castleImg})`,
                backgroundSize: 'contain',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'bottom center',
                border: 'none',
                backgroundColor: 'transparent',
                boxShadow: 'none',
                width: '220px',
                height: '200px',
                imageRendering: 'pixelated'
              }}
            >
              <div className="castle-door" style={{ left: '90px', width: '40px', height: '48px', border: 'none', backgroundColor: 'rgba(0,0,0,0.85)', position: 'absolute', bottom: 0 }}></div>
            </div>
          )}

          {/* Render Player Mandar
               Physics: player.y = distance from world bottom. At GROUND_Y the character is on ground.
               Visual: shift down by CHAR_FOOT_OFFSET so sprite feet land on the grass line.
          */}
          <div 
            className={`world-player`}
            style={{ 
              left: `${player.x - CHAR_W / 2}px`,
              bottom: `${player.y - CHAR_FOOT_OFFSET}px`,
              backgroundImage: `url(${
                player.state === 'jump'
                  ? player.facing === 'left' ? charcterjumpingleft : charcterjumpingright
                  : player.state === 'walk'
                    ? player.facing === 'left' ? charcterrunningleft : charcterrunningright
                    : player.facing === 'left' ? characterleftstanding : charcterstandingright
              })`,
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'bottom center',
              backgroundColor: 'transparent',
              border: 'none',
              width: `${CHAR_W}px`,
              height: `${CHAR_H}px`,
              imageRendering: 'pixelated',
              zIndex: 4,
              opacity: player.x >= FLAGPOLE_X + 240 ? 0 : 1,
              transition: 'opacity 0.25s ease'
            }}
          ></div>

        </div>
      </div>

      {/* On-screen touch buttons for Mobile/Tablet */}
      {isTouchDevice && (
        <div className="touch-controls">
          <div className="dpad-container">
            <button 
              className="touch-btn dpad-left" 
              onTouchStart={() => handleTouchStart('ArrowLeft')}
              onTouchEnd={() => handleTouchEnd('ArrowLeft')}
            >◀</button>
            <button 
              className="touch-btn dpad-right" 
              onTouchStart={() => handleTouchStart('ArrowRight')}
              onTouchEnd={() => handleTouchEnd('ArrowRight')}
            >▶</button>
          </div>
          <div className="action-container">
            <button 
              className="touch-btn btn-jump" 
              onTouchStart={handleTouchJump}
            >JUMP (A)</button>
          </div>
        </div>
      )}

      {/* Skill modals are now rendered inline above hit blocks in-game */}

      {/* VIDEO POPUP MODAL */}
      {activeVideo && (
        <div className="retro-modal-overlay">
          <div className="retro-modal-box video-modal">
            <div className="retro-modal-header theater-header">
              <span>NOW PLAYING: {activeVideo.title}</span>
              <button 
                className="close-header-btn"
                onClick={() => {
                  setActiveVideo(null);
                  synth.playBlockHit();
                }}
              >
                X
              </button>
            </div>
            
            <div className="video-theater-layout">
              {/* Retro Screen Cabinet Frame */}
              <div className="video-screen-cabinet">
                <div className="tv-scanlines"></div>
                
                {activeVideo.key === 'colorGrading' ? (
                  /* INTERACTIVE COLOR GRADING COMPARE SCREEN */
                  <div className="color-grading-comparison">
                    <div className="comparison-wrapper">
                      {/* Graded Layer (Right) */}
                      <video 
                        className="comparison-video graded" 
                        src={activeVideo.url} 
                        autoPlay loop muted playsInline
                      />
                      
                      {/* Raw Layer (Left - clipped) */}
                      <div 
                        className="raw-video-overlay"
                        style={{ width: `${colorGradeSplit}%` }}
                      >
                        <video 
                          className="comparison-video raw" 
                          src={activeVideo.url} 
                          autoPlay loop muted playsInline
                        />
                      </div>

                      {/* Sliding Divider Bar */}
                      <div 
                        className="comparison-divider-bar"
                        style={{ left: `${colorGradeSplit}%` }}
                      >
                        <div className="divider-handler">↔</div>
                      </div>
                    </div>
                    
                    <div className="comparison-controls">
                      <span className="label-raw">RAW LOG (FLAT)</span>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={colorGradeSplit} 
                        onChange={(e) => setColorGradeSplit(Number(e.target.value))}
                        className="slider-grade-control"
                      />
                      <span className="label-graded">FULLY GRADED</span>
                    </div>
                  </div>
                ) : (
                  /* STANDARD VIDEO PLAYER */
                  <video 
                    className="showcase-video-player"
                    src={activeVideo.url}
                    controls
                    autoPlay
                    playsInline
                  />
                )}
              </div>

              {/* Wooden Side Console TV Controls Panel */}
              <div className="tv-arcade-controls">
                <div className="arcade-dial-group">
                  <div className="arcade-dial"></div>
                  <div className="arcade-dial-label">CH SELECT</div>
                  <div className="arcade-dial" style={{ transform: 'rotate(45deg)' }}></div>
                  <div className="arcade-dial-label">VOLUME</div>
                </div>
                <div className="arcade-speaker-grill"></div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <button 
                    className="arcade-power-button" 
                    onClick={() => {
                      setActiveVideo(null);
                      synth.playBlockHit();
                    }}
                  />
                  <div className="arcade-power-label">POWER</div>
                </div>
              </div>
            </div>

            <div className="retro-modal-footer">
              <p className="tv-video-footer-tip">Ready-to-use editor templates. Mandar can swap in actual portfolio videos here.</p>
              <button 
                className="retro-modal-btn"
                onClick={() => {
                  setActiveVideo(null);
                  synth.playBlockHit();
                }}
              >
                CLOSE THEATER
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE CLEAR / LEVEL END OVERLAY */}
      {showCredits && (
        <div className="credits-overlay">
          <div className="credits-box">
            <div className="credits-title-container">
              <h1 className="credits-headline">STAGE CLEAR!</h1>
              <h2 className="credits-subheadline">MANDAR'S PROFESSIONAL CREDITS</h2>
            </div>

            <div className="credits-scroll-box">
              <div className="resume-section">
                <h3 className="resume-section-title">ABOUT MANDAR</h3>
                <p className="resume-text">
                  Story-driven <span className="resume-highlight">Premium Video Editor & VFX Specialist</span> with 6+ years of experience turning raw footage into cinematic masterpieces. A master of pacing, color grade matching, sound design, and custom retention typography.
                </p>
              </div>

              <div className="resume-section">
                <h3 className="resume-section-title">CORE SKILLS</h3>
                <div className="skills-tags">
                  <span className="skills-tag">Pacing & Rhythm</span>
                  <span className="skills-tag">HSL Color Grading</span>
                  <span className="skills-tag">High-End VFX</span>
                  <span className="skills-tag">Foley & Soundscapes</span>
                  <span className="skills-tag">Multi-Cam Editing</span>
                  <span className="skills-tag">Motion Graphics</span>
                  <span className="skills-tag">Speed Ramping</span>
                  <span className="skills-tag">Kinetic Subtitles</span>
                </div>
              </div>

              <div className="resume-section">
                <h3 className="resume-section-title">WORK EXPERIENCE</h3>
                <p className="resume-text">
                  <span className="resume-highlight">Senior Video Editor | Vivid Pixel Studios (2022 - Present)</span>
                </p>
                <div className="resume-bullet">• Created 150+ highly engaging social campaigns and commercial promos, achieving over 5M+ aggregate views.</div>
                <div className="resume-bullet">• Standardized HSL color-grading workflows, transforming raw log profiles into rich Hollywood color spaces.</div>
                
                <p className="resume-text" style={{ marginTop: '12px' }}>
                  <span className="resume-highlight">Lead Video Editor & Motion Designer | Creative Edge (2020 - 2022)</span>
                </p>
                <div className="resume-bullet">• Managed post-production pipelines for multi-cam event streams and dynamic commercial showcases.</div>
                <div className="resume-bullet">• Perfected modern 3D kinetic typography templates, boosting social retention by 40%.</div>
              </div>

              <div className="resume-section">
                <h3 className="resume-section-title">SOFTWARE TOOLBOX</h3>
                <p className="resume-text">
                  Adobe Premiere Pro • After Effects • DaVinci Resolve • Photoshop • Adobe Audition • Blender
                </p>
              </div>

              <div className="resume-section">
                <h3 className="resume-section-title">EDUCATION & CONTACT</h3>
                <p className="resume-text">
                  Bachelor of Fine Arts in Filmmaking & Post-Production
                </p>
                <p className="resume-text">
                  Email: mandareditor@example.com | Portfolio: www.mandaredits.com
                </p>
              </div>

              <div className="credits-handshake-section">
                <div className="handshake-image-frame">
                  <img 
                    src={handshakeImg} 
                    alt="Developer and Artist Handshake" 
                    className="handshake-img-element"
                  />
                </div>
                <div className="handshake-caption">
                  Special Thanks to the Developer: <a href={`https://${devCredits.developerWebsite}`} target="_blank" rel="noopener noreferrer" style={{ color: '#00ffff', textDecoration: 'underline', fontWeight: 'bold' }}>{devCredits.developerWebsite}</a>
                </div>
              </div>
            </div>

            <div className="credits-action-row">
              <button 
                className="credits-btn reset"
                onClick={() => {
                  window.location.reload();
                }}
              >
                PLAY AGAIN
              </button>
              <button 
                className="credits-btn"
                onClick={onToggleView}
              >
                💼 BROWSE GRID
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
