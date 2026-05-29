// 8-bit Retro Sound Synthesizer using Web Audio API
// This avoids needing external MP3 files and creates genuine, authentic chiptune sounds.
import musicFile from './assets/music.mp3';

class RetroSynth {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmInterval = null;
    this.bgmSequence = null;
    this.isMuted = false;
    this.bgmPlaying = false;
    this.bgmAudio = null;
    this.notes = {
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88, 'A#4': 466.16,
      C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77, 'G#5': 830.61, 'A#5': 932.33,
      C6: 1046.50, D6: 1174.66, E6: 1318.51, F6: 1396.91, G6: 1567.98, A6: 1760.00, B6: 1975.53, 'G#6': 1661.22, 'A#6': 1864.66, 'D#6': 1244.51,
      'G#7': 3322.44, 'A#7': 3729.31, 'D#7': 2489.02, 'C7': 2093.00, 'B7': 3951.07
    };
  }

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.15, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);
  }

  resume() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMute(mute) {
    this.isMuted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(mute ? 0 : 0.15, this.ctx.currentTime);
    }
    if (this.bgmAudio) {
      this.bgmAudio.muted = mute;
      if (mute) {
        this.bgmAudio.pause();
      } else if (this.bgmPlaying) {
        this.bgmAudio.play().catch(err => console.log("BGM playback resume error:", err));
      }
    }
  }

  toggleMute() {
    this.setMute(!this.isMuted);
    return this.isMuted;
  }

  createOscillator(type, freq, duration, gainStart) {
    this.resume();
    if (!this.ctx || this.isMuted) return null;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gainNode.gain.setValueAtTime(gainStart, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(this.masterGain);

    return { osc, gainNode };
  }

  playJump() {
    this.resume();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(650, now + 0.15);

    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.linearRampToValueAtTime(0.01, now + 0.15);

    osc.connect(gainNode);
    gainNode.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  playCoin() {
    this.resume();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'square';
    // B5 followed by E6
    osc.frequency.setValueAtTime(this.notes.B5, now);
    osc.frequency.setValueAtTime(this.notes.E6, now + 0.08);

    gainNode.gain.setValueAtTime(0.12, now);
    gainNode.gain.setValueAtTime(0.12, now + 0.08);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gainNode);
    gainNode.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  playPowerUp() {
    this.resume();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const notesToPlay = [this.notes.G4, this.notes.C5, this.notes.E5, this.notes.G5, this.notes.C6, this.notes.E6];
    const duration = 0.07;

    notesToPlay.forEach((note, index) => {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(note, now + index * duration);

      gainNode.gain.setValueAtTime(0.1, now + index * duration);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + index * duration + 0.15);

      osc.connect(gainNode);
      gainNode.connect(this.masterGain);

      osc.start(now + index * duration);
      osc.stop(now + index * duration + 0.15);
    });
  }

  playPowerDown() {
    this.resume();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.35);

    gainNode.gain.setValueAtTime(0.15, now);
    gainNode.gain.linearRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gainNode);
    gainNode.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  playBlockHit() {
    this.resume();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.linearRampToValueAtTime(60, now + 0.08);

    gainNode.gain.setValueAtTime(0.4, now);
    gainNode.gain.linearRampToValueAtTime(0.01, now + 0.08);

    osc.connect(gainNode);
    gainNode.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  playStageClear() {
    this.resume();
    if (!this.ctx || this.isMuted) return;

    // Stop BGM if running
    this.stopBGM();

    const now = this.ctx.currentTime;
    
    // Iconic Mario Stage Clear Melody
    const melody = [
      { note: this.notes.G5, dur: 0.1 },
      { note: this.notes.C6, dur: 0.1 },
      { note: this.notes.E6, dur: 0.1 },
      { note: this.notes.G6, dur: 0.1 },
      { note: this.notes.C7 || 2093.00, dur: 0.1 },
      { note: this.notes.E7 || 2637.02, dur: 0.1 },
      { note: this.notes.G7 || 3135.96, dur: 0.25 },
      { note: this.notes.E7 || 2637.02, dur: 0.25 },

      { note: this.notes['G#5'] || 830.61, dur: 0.1 },
      { note: this.notes.C6, dur: 0.1 },
      { note: this.notes['D#6'] || 1244.51, dur: 0.1 },
      { note: this.notes['G#6'] || 1661.22, dur: 0.1 },
      { note: this.notes.C7 || 2093.00, dur: 0.1 },
      { note: this.notes['D#7'] || 2489.02, dur: 0.1 },
      { note: this.notes['G#7'] || 3322.44, dur: 0.25 },
      { note: this.notes['D#7'] || 2489.02, dur: 0.25 },
 
      { note: this.notes['A#5'] || 932.33, dur: 0.1 },
      { note: this.notes.D6, dur: 0.1 },
      { note: this.notes.F6, dur: 0.1 },
      { note: this.notes['A#6'] || 1864.66, dur: 0.1 },
      { note: this.notes.D7 || 2349.32, dur: 0.1 },
      { note: this.notes.F7 || 2793.83, dur: 0.1 },
      { note: this.notes['A#7'] || 3729.31, dur: 0.25 },
      { note: null, dur: 0.05 }, // Rest
      { note: this.notes['A#7'] || 3729.31, dur: 0.1 },
      { note: this.notes['A#7'] || 3729.31, dur: 0.1 },
      { note: this.notes['A#7'] || 3729.31, dur: 0.1 },
      { note: this.notes.B7 || 3951.07, dur: 0.4 }
    ];

    let timeAcc = 0;
    melody.forEach((item) => {
      if (item.note) {
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(item.note, now + timeAcc);

        gainNode.gain.setValueAtTime(0.08, now + timeAcc);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + timeAcc + item.dur);

        osc.connect(gainNode);
        gainNode.connect(this.masterGain);

        osc.start(now + timeAcc);
        osc.stop(now + timeAcc + item.dur);
      }
      timeAcc += item.dur;
    });
  }

  startBGM() {
    this.resume();
    if (this.bgmPlaying) return;
    this.bgmPlaying = true;

    if (!this.bgmAudio) {
      this.bgmAudio = new Audio(musicFile);
      this.bgmAudio.loop = true;
      this.bgmAudio.volume = 0.18;
      this.bgmAudio.muted = this.isMuted;
    }

    if (!this.isMuted) {
      this.bgmAudio.play().catch(err => console.log("BGM autoplay error:", err));
    }
  }

  stopBGM() {
    this.bgmPlaying = false;
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
  }
}

const synth = new RetroSynth();
export default synth;
