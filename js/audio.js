// Hybrid Audio Engine:
// - Real Lyria 3.5 AI-composed suspense soundtrack (`assets/audio/bgm_ward.mp3`) with smooth fade-in/out & loop
// - Rich object-matched procedural Foley SFX for every hospital hotspot (glass, fabric, metal screws,
//   brass keys, tape rip, ceramic tile pry, steel locker clang, drawer slide, CRT switch, footsteps, etc.)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxGain = null;
    this.bgmGain = null;
    this.bgmRawBuffer = null;
    this.bgmAudioBuffer = null;
    this.bgmSource = null;
    this.bgmFetchPromise = null;
    this.bgmPlaying = false;
    this.bgmDucked = false;
    this.bgmAudioFallback = null;
    this.bgmTargetVol = 0.22;
    this.sfxTargetVol = 1.45;
    this.voiceGain = null;
    this.voiceBuffers = {};
    this.activeVoiceSource = null;
    this.enabled = true;
    this._unlockBound = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -6;
        comp.ratio.value = 3;

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.enabled ? this.sfxTargetVol : 0.0;
        this.sfxGain.connect(comp);
        comp.connect(this.ctx.destination);

        // Dedicated crisp walkie-talkie AI voice bus
        this.voiceGain = this.ctx.createGain();
        this.voiceGain.gain.value = this.enabled ? 1.35 : 0.0;
        this.voiceGain.connect(this.ctx.destination);

        // Dedicated Web Audio BGM gain node (works 100% on iOS Safari, WeChat & Android!)
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.0001;
        this.bgmGain.connect(this.ctx.destination);
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Classic iOS Safari / WeChat WKWebView synchronous unlock pulse inside user gesture
    if (this.ctx) {
      try {
        const silent = this.ctx.createBuffer(1, 1, 22050);
        const s = this.ctx.createBufferSource();
        s.buffer = silent;
        s.connect(this.ctx.destination);
        s.start(0);
      } catch (_) {}
    }

    this._bindGlobalUnlock();
    this.preloadBgm();
  }

  _bindGlobalUnlock() {
    if (this._unlockBound) return;
    this._unlockBound = true;
    const unlock = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().then(() => {
          if (this.enabled && !this.bgmPlaying) this.playBgm();
        }).catch(() => {});
      } else if (this.enabled && !this.bgmPlaying && (this.bgmAudioBuffer || this.bgmRawBuffer)) {
        this.playBgm();
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('click', unlock, { passive: true });
  }

  // Fetch & cache BGM MP3 ArrayBuffer during preloader so mobile playback starts with 0ms stall
  preloadBgm() {
    if (this.bgmAudioBuffer || this.bgmRawBuffer) {
      return Promise.resolve(true);
    }
    if (this.bgmFetchPromise) return this.bgmFetchPromise;

    this.bgmFetchPromise = fetch('assets/audio/bgm_ward.mp3')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arrBuf) => {
        this.bgmRawBuffer = arrBuf;
        return this._decodeBgmIfReady();
      })
      .then(() => true)
      .catch(() => false);

    return this.bgmFetchPromise;
  }

  _decodeBgmIfReady() {
    if (this.bgmAudioBuffer) return Promise.resolve(this.bgmAudioBuffer);
    if (!this.ctx || !this.bgmRawBuffer) return Promise.resolve(null);
    return new Promise((resolve) => {
      const copy = this.bgmRawBuffer.slice(0);
      try {
        const maybePromise = this.ctx.decodeAudioData(
          copy,
          (decoded) => {
            this.bgmAudioBuffer = decoded;
            resolve(decoded);
          },
          () => resolve(null)
        );
        if (maybePromise && typeof maybePromise.then === 'function') {
          maybePromise.then((decoded) => {
            if (decoded) this.bgmAudioBuffer = decoded;
            resolve(decoded || this.bgmAudioBuffer);
          }).catch(() => resolve(null));
        }
      } catch (_) {
        resolve(null);
      }
    });
  }

  async playBgm() {
    if (!this.enabled) return;
    if (!this.ctx) this.init();

    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch (_) {}
    }

    // Primary path: Web Audio AudioBufferSourceNode (gapless loop + true gain fade on iOS/WeChat!)
    if (this.ctx && this.bgmGain) {
      if (!this.bgmAudioBuffer) {
        await this.preloadBgm();
        await this._decodeBgmIfReady();
      }
      if (this.bgmAudioBuffer && this.enabled) {
        if (!this.bgmPlaying) {
          try {
            if (this.bgmSource) {
              try { this.bgmSource.stop(); } catch (_) {}
            }
            const src = this.ctx.createBufferSource();
            src.buffer = this.bgmAudioBuffer;
            src.loop = true;
            src.connect(this.bgmGain);
            const now = this.ctx.currentTime;
            const target = this.bgmDucked ? 0.05 : this.bgmTargetVol;
            this.bgmGain.gain.cancelScheduledValues(now);
            this.bgmGain.gain.setValueAtTime(0.001, now);
            this.bgmGain.gain.setTargetAtTime(target, now, 0.45);
            src.start(0);
            this.bgmSource = src;
            this.bgmPlaying = true;
            return;
          } catch (_) {}
        } else {
          const now = this.ctx.currentTime;
          const target = this.bgmDucked ? 0.05 : this.bgmTargetVol;
          this.bgmGain.gain.cancelScheduledValues(now);
          this.bgmGain.gain.setTargetAtTime(target, now, 0.25);
          return;
        }
      }
    }

    // Fallback path: HTMLAudioElement (never start at volume=0 on iOS!)
    if (!this.bgmAudioFallback) {
      this.bgmAudioFallback = new Audio('assets/audio/bgm_ward.mp3');
      this.bgmAudioFallback.loop = true;
      this.bgmAudioFallback.preload = 'auto';
      this.bgmAudioFallback.volume = this.bgmTargetVol;
    }
    this.bgmAudioFallback.play().then(() => {
      this.bgmPlaying = true;
    }).catch(() => {});
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (this.ctx && this.sfxGain) {
      const now = this.ctx.currentTime;
      this.sfxGain.gain.cancelScheduledValues(now);
      this.sfxGain.gain.setTargetAtTime(flag ? this.sfxTargetVol : 0.0, now, 0.08);
    }
    if (this.ctx && this.voiceGain) {
      const now = this.ctx.currentTime;
      this.voiceGain.gain.cancelScheduledValues(now);
      this.voiceGain.gain.setTargetAtTime(flag ? 1.35 : 0.0, now, 0.08);
    }
    if (this.ctx && this.bgmGain) {
      const now = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      if (flag) {
        if (!this.bgmPlaying) {
          this.playBgm();
        } else {
          const target = this.bgmDucked ? 0.05 : this.bgmTargetVol;
          this.bgmGain.gain.setTargetAtTime(target, now, 0.2);
        }
      } else {
        this.bgmGain.gain.setTargetAtTime(0.0001, now, 0.12);
      }
    }
    if (this.bgmAudioFallback) {
      if (flag) {
        this.bgmAudioFallback.play().catch(() => {});
      } else {
        this.bgmAudioFallback.pause();
      }
    }
  }

  _canPlaySfx() {
    if (!this.enabled) return false;
    if (!this.ctx) this.init();
    return Boolean(this.ctx && this.sfxGain);
  }

  _tone(freq, duration, type = 'sine', vol = 0.12, delay = 0, endFreq = null) {
    if (!this._canPlaySfx()) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.014, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  _noise(duration, filterFreq = 1200, vol = 0.08, delay = 0, q = 1.4, endFilterFreq = null, filterType = 'bandpass') {
    if (!this._canPlaySfx()) return;
    const t = this.ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, t);
    if (endFilterFreq !== null) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFilterFreq), t + duration);
    }
    filter.Q.value = q;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + Math.min(0.018, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t);
  }

  // ===== UI & Subtle Feedback =====
  playClick() {
    this._tone(540, 0.036, 'sine', 0.06);
  }

  playSoftTap() {
    this._tone(160, 0.05, 'sine', 0.045, 0, 95);
    this._noise(0.035, 420, 0.03, 0, 1.0);
  }

  playPickup() {
    this._tone(587.33, 0.08, 'sine', 0.09, 0);
    this._tone(880.0, 0.16, 'sine', 0.1, 0.07);
  }

  playCombine() {
    this._tone(440, 0.07, 'triangle', 0.09, 0);
    this._tone(587.33, 0.08, 'triangle', 0.09, 0.07);
    this._tone(880, 0.22, 'sine', 0.11, 0.14);
  }

  playError() {
    this._tone(175, 0.12, 'triangle', 0.09, 0);
    this._tone(138, 0.18, 'triangle', 0.085, 0.1);
  }

  playKeypad() {
    this._tone(780, 0.048, 'sine', 0.075);
  }

  // ===== Object-Matched Hospital Foley SFX =====

  // 1. Reinforced Barred Glass Window (hollow double knuckle knock + faint iron ping)
  playGlassKnock() {
    this._tone(220, 0.06, 'sine', 0.15, 0, 110);
    this._tone(1820, 0.07, 'sine', 0.065, 0);
    this._tone(2940, 0.05, 'sine', 0.04, 0.005);
    this._tone(210, 0.06, 'sine', 0.13, 0.14, 105);
    this._tone(1760, 0.065, 'sine', 0.055, 0.14);
  }

  // 2. Pillow & Bedding (soft fabric cotton brush + optional subtle metal hanger clink)
  playFabricRustle(withHanger = false) {
    this._noise(0.24, 620, 0.12, 0, 0.85, 360, 'bandpass');
    this._noise(0.16, 1150, 0.055, 0.06, 1.1, 720, 'bandpass');
    if (withHanger) {
      this._tone(1940, 0.14, 'sine', 0.08, 0.12);
      this._tone(2880, 0.12, 'sine', 0.05, 0.16);
    }
  }

  // 3. IV Stand & Blue Glass Bottle (glass bottle clink + rubber tube pull)
  playIvTube(takingTube = false) {
    this._tone(2380, 0.16, 'sine', 0.085, 0);
    this._tone(3620, 0.11, 'sine', 0.045, 0.01);
    if (takingTube) {
      this._noise(0.22, 650, 0.11, 0.07, 1.8, 1650);
      this._tone(520, 0.08, 'sine', 0.07, 0.24, 780);
    } else {
      // Liquid slosh inside glass bottle
      this._noise(0.18, 820, 0.07, 0.08, 2.2, 460);
    }
  }

  // 4. Metal Trash Bin (hollow tin clang + optional crumpled paper rustle)
  playTrashBin(withPaper = false) {
    this._tone(310, 0.18, 'triangle', 0.11, 0, 265);
    this._tone(685, 0.14, 'sine', 0.075, 0);
    this._tone(1240, 0.1, 'sine', 0.05, 0.008);
    if (withPaper) {
      this._noise(0.2, 2300, 0.11, 0.1, 1.3, 1600);
      this._noise(0.14, 2700, 0.08, 0.22, 1.5);
    }
  }

  // 5. Paper / Note / Clipboard Flip
  playPaper() {
    this._noise(0.17, 2100, 0.095, 0, 1.2, 1500);
  }

  playClipboardFlip() {
    // Metallic spring clip snap + crisp paper sheet turn
    this._tone(1680, 0.045, 'triangle', 0.09, 0);
    this._tone(920, 0.05, 'sine', 0.06, 0.015);
    this._noise(0.19, 2200, 0.1, 0.07, 1.1, 1400);
    this._noise(0.14, 1950, 0.075, 0.22, 1.3);
  }

  // 6. Metal Bed Leg Screw / Unscrewing Air Vent
  playScrewUnscrew() {
    // Rhythmic metallic ratchet turns + final loose clink
    this._noise(0.08, 2400, 0.085, 0, 3.0, 1800);
    this._tone(1340, 0.06, 'triangle', 0.065, 0.01);
    this._noise(0.08, 2600, 0.085, 0.13, 3.0, 1950);
    this._tone(1480, 0.06, 'triangle', 0.065, 0.14);
    this._tone(2120, 0.14, 'sine', 0.09, 0.27);
    this._tone(3180, 0.12, 'sine', 0.055, 0.31);
  }

  // 7. Generic Metallic Clink / Wire Bend
  playMetal() {
    this._tone(1140, 0.08, 'triangle', 0.085, 0);
    this._tone(1760, 0.12, 'sine', 0.065, 0.03);
    this._tone(2640, 0.1, 'sine', 0.04, 0.055);
  }

  // 8. Transom / Air Vent Sheet-Metal Louver Rattle
  playVentRattle() {
    this._tone(480, 0.09, 'triangle', 0.09, 0, 420);
    this._tone(960, 0.08, 'sine', 0.06, 0.01);
    this._noise(0.07, 1500, 0.07, 0.01, 2.0);
    this._tone(450, 0.07, 'triangle', 0.065, 0.095);
  }

  // 9. Brass Key Jingle (multi-partial realistic brass chime!)
  playKeyJingle() {
    const hits = [
      [2780, 0.16, 0.085, 0],
      [3520, 0.18, 0.075, 0.045],
      [4380, 0.15, 0.055, 0.095],
      [3140, 0.17, 0.07, 0.15],
      [4960, 0.14, 0.045, 0.19]
    ];
    for (const [f, d, v, dl] of hits) {
      this._tone(f, d, 'sine', v, dl);
    }
  }

  // 10. Heavy Steel Door: Locked Rattle / Key Unlock / Creak Open
  playLockedDoor() {
    // Muffled heavy steel thump + rattling deadbolt
    this._tone(95, 0.11, 'sine', 0.18, 0, 52);
    this._noise(0.09, 340, 0.11, 0, 1.2);
    this._tone(620, 0.05, 'triangle', 0.07, 0.09);
    this._tone(540, 0.06, 'triangle', 0.07, 0.16);
  }

  playKeyUnlock() {
    // Key jingle -> tumbler click -> heavy deadbolt slide
    this._tone(2950, 0.09, 'sine', 0.07, 0);
    this._tone(3640, 0.08, 'sine', 0.06, 0.05);
    this._tone(820, 0.05, 'triangle', 0.09, 0.15);
    this._tone(210, 0.14, 'triangle', 0.14, 0.22, 130);
    this._noise(0.11, 780, 0.09, 0.22, 1.6);
  }

  playDoorOpen() {
    // Latch click + low hollow hospital door swing
    this._tone(740, 0.045, 'triangle', 0.08, 0);
    this._tone(145, 0.22, 'triangle', 0.11, 0.05, 88);
    this._noise(0.22, 360, 0.085, 0.06, 1.3, 210);
  }

  // 11. Electromagnetic Stair Door Denied / Unlocked
  playMagLockDenied() {
    this._tone(110, 0.12, 'sine', 0.16, 0, 70);
    this._tone(220, 0.09, 'sawtooth', 0.065, 0.04);
    this._tone(165, 0.15, 'sawtooth', 0.065, 0.15);
  }

  playUnlock() {
    // Heavy magnetic solenoid clunk + clean authorization chime
    this._tone(160, 0.11, 'triangle', 0.16, 0, 72);
    this._noise(0.07, 680, 0.09, 0);
    this._tone(587.33, 0.13, 'sine', 0.09, 0.11);
    this._tone(880.0, 0.24, 'sine', 0.1, 0.2);
  }

  // 12. Hollow Industrial Metal Locker Door (clang + latch shut)
  playLockerDoor() {
    this._tone(185, 0.22, 'triangle', 0.15, 0, 135);
    this._tone(435, 0.17, 'sine', 0.09, 0.01);
    this._tone(880, 0.11, 'sine', 0.06, 0.015);
    this._noise(0.14, 920, 0.095, 0.02, 1.6);
    this._tone(640, 0.05, 'triangle', 0.08, 0.17);
  }

  // 13. Creaky Metal Cabinet / Office Desk Drawer Slide
  playDrawerSlide() {
    this._noise(0.28, 720, 0.11, 0, 1.6, 1480);
    this._tone(290, 0.2, 'triangle', 0.055, 0.04, 340);
    this._tone(120, 0.08, 'sine', 0.12, 0.27, 68);
  }

  // 14. Loose Ceramic Baseboard Tile (hollow ceramic tap / gritty mortar pry & clatter)
  playTileTap() {
    this._tone(1620, 0.055, 'sine', 0.095, 0);
    this._tone(275, 0.075, 'sine', 0.11, 0, 180);
    this._tone(1540, 0.05, 'sine', 0.075, 0.11);
  }

  playTilePry() {
    // Gritty scraping + ceramic clack + metallic tag ring
    this._noise(0.24, 1550, 0.12, 0, 2.2, 920);
    this._tone(1480, 0.08, 'triangle', 0.1, 0.22);
    this._tone(980, 0.09, 'sine', 0.085, 0.27);
    this._tone(2460, 0.2, 'sine', 0.08, 0.34);
  }

  // 15. Cloth Medical Tape Rip & Stick (unmistakable adhesive tear!)
  playTapeRip() {
    this._noise(0.24, 1600, 0.12, 0, 1.5, 4200);
    this._tone(360, 0.04, 'triangle', 0.08, 0.26); // button pressed down
  }

  // 16. Retro CRT Medical Computer Switch + Mechanical Key Clack
  playComputerWake() {
    this._tone(960, 0.035, 'triangle', 0.08, 0);
    this._tone(125, 0.16, 'sine', 0.09, 0.03, 58);
    this._tone(3400, 0.14, 'sine', 0.025, 0.04, 1800);
  }

  // 17. Soft Rubber-Sole Sneaking Footsteps (entering Nurses' Station)
  playFootstepsSneak() {
    this._noise(0.09, 320, 0.1, 0, 1.0, 180);
    this._tone(85, 0.06, 'sine', 0.1, 0, 48);
    this._noise(0.09, 340, 0.095, 0.24, 1.0, 190);
    this._tone(80, 0.06, 'sine', 0.09, 0.24, 46);
  }

  // 18. Radio Static, Emergency Call Bell, Heartbeat, ECG & Evidence
  playRadioSquelch() {
    this._noise(0.2, 1650, 0.095, 0, 1.6);
    this._tone(1280, 0.055, 'sine', 0.06, 0.18);
  }

  playCallBell() {
    this._tone(880, 0.22, 'sine', 0.095, 0);
    this._tone(659.25, 0.28, 'sine', 0.085, 0.22);
  }

  playHeartbeat() {
    this._tone(60, 0.15, 'sine', 0.24, 0);
    this._tone(48, 0.19, 'sine', 0.18, 0.19);
  }

  playEcgBeep() {
    this._tone(987.77, 0.06, 'sine', 0.04);
  }

  playEvidence() {
    this._tone(440, 0.14, 'sine', 0.1, 0);
    this._tone(587.33, 0.16, 'sine', 0.1, 0.11);
    this._tone(698.46, 0.3, 'sine', 0.12, 0.22);
  }

  // ===== Act 2 Object-Matched Foley SFX =====

  // Heavy industrial high-voltage breaker clunk
  playBreakerSwitch(turningOn = true) {
    this._tone(turningOn ? 140 : 115, 0.09, 'triangle', 0.18, 0, turningOn ? 75 : 60);
    this._noise(0.06, 850, 0.11, 0, 1.5);
    if (turningOn) {
      this._tone(240, 0.16, 'sine', 0.06, 0.06, 120);
    }
  }

  // Electrical overload breaker trip arc buzz
  playPowerTrip() {
    this._noise(0.18, 2200, 0.15, 0, 1.2, 600);
    this._tone(120, 0.24, 'sawtooth', 0.1, 0, 55);
    this._tone(90, 0.14, 'triangle', 0.16, 0.18, 45);
  }

  // Glass bottle pickup / cork pop
  playBottleClink() {
    this._tone(2180, 0.14, 'sine', 0.09, 0);
    this._tone(3320, 0.12, 'sine', 0.055, 0.02);
    this._tone(1840, 0.12, 'sine', 0.07, 0.09);
  }

  // Wet cotton swab rubbing paper
  playAlcoholWipe() {
    this._noise(0.11, 1450, 0.075, 0, 1.4, 2100);
  }

  // Porcelain mortar & pestle grinding crunch
  playMortarGrind() {
    this._noise(0.22, 1750, 0.11, 0, 2.0, 950);
    this._tone(1520, 0.08, 'sine', 0.065, 0.04);
    this._noise(0.2, 1650, 0.1, 0.24, 2.0, 1100);
    this._tone(1680, 0.08, 'sine', 0.065, 0.28);
  }

  // Aerosol UV spray hiss
  playSprayHiss() {
    this._noise(0.38, 4200, 0.12, 0, 0.9, 2800, 'highpass');
    this._tone(920, 0.04, 'triangle', 0.06, 0);
  }

  // Acetate X-ray film slide & snap
  playFilmSlide() {
    this._noise(0.09, 2400, 0.06, 0, 1.8, 1700);
  }

  // Keycard swipe beep
  playCardSwipe(ok = true) {
    this._noise(0.09, 1900, 0.07, 0, 1.5);
    if (ok) {
      this._tone(1180, 0.08, 'sine', 0.09, 0.08);
      this._tone(1560, 0.14, 'sine', 0.09, 0.17);
    } else {
      this._tone(340, 0.11, 'sawtooth', 0.07, 0.08);
      this._tone(260, 0.16, 'sawtooth', 0.07, 0.21);
    }
  }

  // ===== Act 3 Object-Matched Foley SFX =====

  // Soft dry powder pouring into warm coffee
  playPowderPour() {
    this._noise(0.32, 3400, 0.085, 0, 1.6, 2200);
    this._tone(420, 0.14, 'sine', 0.04, 0.24, 620);
  }

  // Crisp brass service counter bell ding
  playServiceBell() {
    this._tone(2180, 0.55, 'sine', 0.12, 0);
    this._tone(4380, 0.35, 'sine', 0.06, 0.005);
    this._tone(6540, 0.2, 'sine', 0.03, 0.01);
  }

  // Guard footsteps -> door -> muffled heavy slump onto desk
  playGuardCollapse() {
    this._tone(90, 0.07, 'sine', 0.14, 0.2, 50);
    this._tone(85, 0.07, 'sine', 0.14, 0.52, 48);
    this._tone(740, 0.05, 'triangle', 0.07, 0.85);
    this._tone(72, 0.24, 'sine', 0.22, 1.45, 36);
    this._noise(0.18, 280, 0.13, 1.45, 1.0);
  }

  // Metallic USB connector unplug
  playUsbPull() {
    this._noise(0.08, 2400, 0.08, 0, 2.2);
    this._tone(1320, 0.05, 'triangle', 0.08, 0.04);
    this._tone(1840, 0.06, 'sine', 0.06, 0.09);
  }

  // Combination safe dial tick (soft ratchet vs resonant stethoscope tumbler CLUNK!)
  playSafeDialTick(isMatch = false) {
    if (isMatch) {
      this._tone(1680, 0.11, 'sine', 0.14, 0);
      this._tone(340, 0.12, 'triangle', 0.16, 0.01, 160);
      this._tone(2520, 0.09, 'sine', 0.08, 0.02);
    } else {
      this._tone(880, 0.028, 'triangle', 0.055, 0);
      this._noise(0.022, 2200, 0.035, 0, 2.5);
    }
  }

  // Heavy iron wall safe bolt retract & swing open
  playSafeOpen() {
    this._tone(220, 0.12, 'triangle', 0.16, 0, 110);
    this._tone(160, 0.14, 'triangle', 0.16, 0.14, 82);
    this._noise(0.32, 480, 0.11, 0.28, 1.4, 240);
    this._tone(640, 0.18, 'sine', 0.09, 0.45);
  }

  // Duck BGM volume cleanly when playing AI CCTV video footage
  duckBgm(ducked) {
    this.bgmDucked = Boolean(ducked);
    if (!this.enabled) return;
    if (this.ctx && this.bgmGain) {
      const now = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(this.bgmDucked ? 0.05 : this.bgmTargetVol, now, 0.16);
    }
    if (this.bgmAudioFallback) {
      this.bgmAudioFallback.volume = this.bgmDucked ? 0.05 : this.bgmTargetVol;
    }
  }

  // Biohazard containment alarm klaxon
  playBiohazardAlarm() {
    this._tone(620, 0.35, 'sawtooth', 0.09, 0, 410);
    this._tone(620, 0.35, 'sawtooth', 0.09, 0.46, 410);
  }

  // Guard sipping hot coffee loudly
  playCoffeeSip() {
    this._noise(0.28, 1200, 0.075, 0, 1.8, 2200);
    this._tone(180, 0.14, 'sine', 0.07, 0.32, 110);
    this._noise(0.22, 1100, 0.065, 0.52, 1.8, 1900);
    this._tone(165, 0.14, 'sine', 0.065, 0.78, 95);
  }

  // Ceramic coffee mug clattering onto wet floor tiles
  playMugDrop() {
    this._tone(1520, 0.09, 'triangle', 0.16, 0, 920);
    this._noise(0.11, 2800, 0.12, 0.01, 2.2);
    this._tone(1180, 0.07, 'triangle', 0.11, 0.14, 780);
    this._tone(1340, 0.05, 'sine', 0.07, 0.25);
  }

  // Pressurized liquid nitrogen freezing hiss & crackling frost
  playNitrogenFreeze() {
    this._noise(0.85, 3600, 0.16, 0, 1.4, 5800);
    this._tone(2400, 0.12, 'sine', 0.05, 0.25, 3200);
    this._tone(3100, 0.08, 'triangle', 0.06, 0.55, 2100);
    this._tone(2750, 0.09, 'triangle', 0.05, 0.72, 1800);
  }

  // Brittle frozen steel padlock shattering cleanly under bolt cutters
  playPadlockSnap() {
    this._tone(2100, 0.07, 'square', 0.13, 0, 720);
    this._noise(0.16, 3200, 0.2, 0.01, 2.0);
    this._tone(960, 0.11, 'triangle', 0.14, 0.08, 380);
    this._tone(1480, 0.08, 'sine', 0.09, 0.17, 640);
  }

  // Heavy industrial roll-up freight shutter rumbling open
  playShutterRoll() {
    this._noise(1.15, 220, 0.15, 0, 0.9, 440);
    this._tone(84, 0.95, 'sawtooth', 0.08, 0.05, 118);
    this._tone(142, 0.6, 'triangle', 0.07, 0.35, 98);
  }

  // Satellite evidence data uplink stream & confirmation chime
  playDataUpload() {
    for (let i = 0; i < 6; i++) {
      this._tone(680 + i * 160, 0.08, 'triangle', 0.08, i * 0.11);
    }
    this._tone(1318, 0.28, 'sine', 0.11, 0.72);
    this._tone(1760, 0.36, 'sine', 0.11, 0.92);
  }

  // Distant police siren echo for True Ending
  playPoliceSiren() {
    this._tone(580, 0.45, 'sine', 0.06, 0, 880);
    this._tone(880, 0.45, 'sine', 0.06, 0.45, 580);
    this._tone(580, 0.45, 'sine', 0.05, 0.9, 880);
    this._tone(880, 0.45, 'sine', 0.04, 1.35, 580);
  }

  // Material-matched inventory tool selection Foley
  playItemSelect(itemId) {
    if (!this.enabled) return;
    if (['prescription_note', 'xray_a', 'xray_b', 'linmo_dossier', 'biohazard_barcode'].includes(itemId)) {
      this._noise(0.11, 2400, 0.075, 0, 1.4, 3400);
      return;
    }
    if (['alcohol_bottle', 'sleeping_pills', 'red_filter'].includes(itemId)) {
      this._tone(1980, 0.07, 'sine', 0.08, 0, 1820);
      this._tone(2740, 0.05, 'sine', 0.045, 0.03);
      return;
    }
    if (['mortar_pestle'].includes(itemId)) {
      this._tone(1120, 0.08, 'triangle', 0.09, 0, 960);
      return;
    }
    if (['low_keycard', 'high_keycard', 'admin_keycard'].includes(itemId)) {
      this._noise(0.06, 3600, 0.08, 0, 2.2);
      this._tone(1420, 0.035, 'triangle', 0.07, 0.02);
      return;
    }
    if (['walkie_talkie'].includes(itemId)) {
      this._tone(960, 0.04, 'square', 0.045, 0);
      this._noise(0.07, 2600, 0.05, 0.03, 2.0);
      return;
    }
    if (['metal_hanger', 'bent_wire', 'metal_washer', 'key_307', 'stethoscope', 'uv_spray', 'liquid_nitrogen', 'bolt_cutters'].includes(itemId)) {
      this._tone(1620, 0.06, 'triangle', 0.085, 0, 1180);
      this._tone(2460, 0.045, 'sine', 0.045, 0.02);
      return;
    }
    // Soft/fabric/tube/tape/powder
    this._noise(0.1, 1300, 0.065, 0, 1.2, 2100);
    this._tone(420, 0.04, 'sine', 0.045, 0.02);
  }

  // Hooked wire pole reaching through metal transom grate & catching brass key
  playHookPoleReach() {
    this._noise(0.22, 2400, 0.09, 0, 2.4, 3400);
    this._tone(920, 0.08, 'triangle', 0.09, 0.08, 1280);
    this._tone(2480, 0.09, 'sine', 0.11, 0.26, 2120);
    this._tone(3120, 0.09, 'sine', 0.09, 0.34, 2860);
  }

  // Cold steel stethoscope chestpiece placed firmly onto iron safe door
  playStethoscopePlace() {
    this._noise(0.14, 950, 0.07, 0, 1.3);
    this._tone(240, 0.09, 'sine', 0.14, 0.1, 120);
    this._tone(840, 0.06, 'triangle', 0.09, 0.12);
  }

  // Brass optical lens ring snapping cleanly into place
  playLensSnap() {
    this._tone(1820, 0.05, 'triangle', 0.1, 0, 2340);
    this._tone(3180, 0.08, 'sine', 0.08, 0.04, 2800);
    this._noise(0.05, 3400, 0.06, 0.02, 2.5);
  }

  // Heavy bolt-cutter jaws clanking fruitlessly against unfrozen hardened padlock
  playCutterClang() {
    this._tone(1180, 0.09, 'square', 0.07, 0, 520);
    this._tone(1740, 0.08, 'triangle', 0.12, 0.02, 1120);
    this._noise(0.1, 2800, 0.11, 0.01, 2.0);
  }

  // Stop any active AI walkie-talkie transmission cleanly
  stopRadioVoice() {
    if (this.activeVoiceSource) {
      try { this.activeVoiceSource.stop(); } catch (_) {}
      this.activeVoiceSource = null;
    }
  }

  // Play AI-synthesized UHF walkie-talkie voice clip through Web Audio API (100% iOS/WeChat compatible!)
  async playRadioVoice(clipId) {
    if (!this.enabled || !clipId) return;
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      try { await this.ctx.resume(); } catch (_) {}
    }

    this.stopRadioVoice();
    this.playRadioSquelch();

    if (!this.ctx || !this.voiceGain) return;
    try {
      let buf = this.voiceBuffers[clipId];
      if (!buf) {
        const res = await fetch(`assets/audio/${clipId}.mp3`);
        if (!res.ok) return;
        const arr = await res.arrayBuffer();
        buf = await new Promise((resolve) => {
          try {
            const p = this.ctx.decodeAudioData(arr.slice(0), resolve, () => resolve(null));
            if (p && typeof p.then === 'function') p.then(resolve).catch(() => resolve(null));
          } catch (_) {
            resolve(null);
          }
        });
        if (!buf) return;
        this.voiceBuffers[clipId] = buf;
      }

      if (!this.enabled) return;
      this.stopRadioVoice();
      this.duckBgm(true);

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.voiceGain);
      src.onended = () => {
        if (this.activeVoiceSource === src) {
          this.activeVoiceSource = null;
          // Crisp handheld walkie-talkie closing roger-squelch!
          this._noise(0.11, 2800, 0.055, 0, 2.6, 1700);
          this._tone(1040, 0.055, 'sine', 0.05, 0.04);
          this.duckBgm(false);
        }
      };
      // Slight 220ms delay so opening PTT squelch finishes cleanly before voice starts
      src.start(this.ctx.currentTime + 0.22);
      this.activeVoiceSource = src;
    } catch (_) {
      this.duckBgm(false);
    }
  }

  // Dramatic ink-brush & metallic blade slash cue for full-screen ending comic panels
  playComicSlash(stepIdx = 0, isDanger = false) {
    if (!this.enabled) return;
    if (!this.ctx) this.init();
    const baseFreq = isDanger ? 190 - stepIdx * 24 : 260 + stepIdx * 55;
    this._noise(0.24, 2400 - stepIdx * 260, 0.14, 0, 1.3, 620);
    this._tone(baseFreq, 0.26, 'triangle', 0.11, 0.02, baseFreq * 0.55);
    this._tone(isDanger ? 540 : 880 + stepIdx * 110, 0.22, 'sine', 0.06, 0.04, isDanger ? 320 : 1240 + stepIdx * 120);
  }

  // Warm resonant cinema chord when the Finale Congratulation curtain arrives
  playFinaleChime(isVictory = true) {
    if (!this.enabled) return;
    if (!this.ctx) this.init();
    const notes = isVictory ? [392.0, 493.88, 587.33, 783.99] : [220.0, 261.63, 311.13];
    notes.forEach((f, i) => {
      this._tone(f, 1.35, 'sine', 0.085, i * 0.11);
      this._tone(f * 2, 0.75, 'triangle', 0.028, i * 0.11 + 0.04);
    });
  }
}

export const sound = new SoundEngine();
