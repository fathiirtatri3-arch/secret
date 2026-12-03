// ============================================================================
// BUILT-IN WEB AUDIO SOUND ENGINE (Pure Synthesizer, 0 External MP3)
// ============================================================================

let audioCtx: AudioContext | null = null;
let ringIntervalId: number | null = null;
let activeRingNodes: Array<{ stop: () => void }> = [];
let activeMeowAudio: HTMLAudioElement | null = null;
let isSoundMuted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtxClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtxClass) return null;
    audioCtx = new AudioCtxClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Abaikan jika belum ada user gesture
    });
  }
  return audioCtx;
}

export function setSoundEffectsMuted(muted: boolean): void {
  isSoundMuted = muted;
  if (muted) {
    stopPhoneRing();
    if (activeMeowAudio) {
      try {
        activeMeowAudio.pause();
        activeMeowAudio.currentTime = 0;
      } catch {
        // Abaikan
      }
    }
  }
}

/**
 * Memutar suara mengeong kucing asli dari /assets/meow.mp3.
 * Menggunakan instance baru / reset currentTime agar tidak saling bertabrakan,
 * menghormati status mute, dan menangani pembatasan autoplay dengan aman.
 */
export function playMeow(): void {
  if (isSoundMuted || typeof window === 'undefined' || typeof Audio === 'undefined') {
    return;
  }

  try {
    if (activeMeowAudio) {
      activeMeowAudio.pause();
      activeMeowAudio.currentTime = 0;
    }

    const meow = new Audio('/assets/meow.mp3');
    meow.volume = 0.78;
    meow.currentTime = 0;
    activeMeowAudio = meow;

    const playPromise = meow.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Abaikan error autoplay browser sebelum interaksi pertama user
      });
    }
  } catch {
    // Abaikan error audio agar tidak mengganggu UI
  }
}

/**
 * Efek suara kertas dilipat / amplop dibuka (filtered noise sweep).
 */
export function playPaperFold(): void {
  if (isSoundMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const duration = 0.28;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      // Noise lembut dengan sedikit tekstur kertas
      data[i] = (Math.random() * 2 - 1) * 0.65;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.4, now);
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.12);
    filter.frequency.exponentialRampToValueAtTime(900, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration + 0.02);
  } catch {
    // Abaikan
  }
}

/**
 * Efek suara pop lembut saat tombol diklik atau kotak terisi.
 */
export function playPop(): void {
  if (isSoundMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.07);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.1);
  } catch {
    // Abaikan
  }
}

/**
 * Efek suara chime lembut saat password berhasil dibuka.
 */
export function playSuccessChime(): void {
  if (isSoundMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.085;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.1, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.48);
    });
  } catch {
    // Abaikan
  }
}

function triggerSingleRingBurst(): void {
  if (isSoundMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Getaran HP jika didukung browser
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate([300, 200, 300]);
    } catch {
      // Abaikan jika browser membatasi vibrate
    }
  }

  try {
    const now = ctx.currentTime;

    // Dua denyut dering pendek ("kring-kring") dalam satu siklus
    const bursts = [
      { start: 0, duration: 0.36 },
      { start: 0.48, duration: 0.36 },
    ];

    bursts.forEach(({ start, duration }) => {
      const t0 = now + start;
      const t1 = t0 + duration;

      // Nada dering telepon klasik (dual-tone + modulasi tremolo 20Hz)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const ringGain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(440, t0);
      osc2.frequency.setValueAtTime(480, t0);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(22, t0);
      lfoGain.gain.setValueAtTime(0.045, t0);

      ringGain.gain.setValueAtTime(0.0001, t0);
      ringGain.gain.linearRampToValueAtTime(0.085, t0 + 0.03);
      ringGain.gain.setValueAtTime(0.085, t1 - 0.04);
      ringGain.gain.exponentialRampToValueAtTime(0.0001, t1);

      lfo.connect(lfoGain);
      lfoGain.connect(ringGain.gain);

      osc1.connect(ringGain);
      osc2.connect(ringGain);
      ringGain.connect(ctx.destination);

      // Getaran bass rendah ritmis
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(88, t0);

      bassGain.gain.setValueAtTime(0.0001, t0);
      bassGain.gain.linearRampToValueAtTime(0.07, t0 + 0.04);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, t1);

      bassOsc.connect(bassGain);
      bassGain.connect(ctx.destination);

      osc1.start(t0);
      osc2.start(t0);
      lfo.start(t0);
      bassOsc.start(t0);

      osc1.stop(t1 + 0.02);
      osc2.stop(t1 + 0.02);
      lfo.stop(t1 + 0.02);
      bassOsc.stop(t1 + 0.02);

      activeRingNodes.push(osc1, osc2, lfo, bassOsc);
    });
  } catch {
    // Abaikan
  }
}

/**
 * Memulai suara nada dering panggilan masuk berulang + getaran sampai stopPhoneRing() dipanggil.
 */
export function startPhoneRing(): void {
  if (ringIntervalId !== null) return;
  triggerSingleRingBurst();
  ringIntervalId = window.setInterval(() => {
    activeRingNodes = [];
    triggerSingleRingBurst();
  }, 2100);
}

/**
 * Menghentikan nada dering telepon dan getaran seketika.
 */
export function stopPhoneRing(): void {
  if (ringIntervalId !== null) {
    window.clearInterval(ringIntervalId);
    ringIntervalId = null;
  }

  activeRingNodes.forEach((node) => {
    try {
      node.stop();
    } catch {
      // Node sudah berhenti
    }
  });
  activeRingNodes = [];

  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(0);
    } catch {
      // Abaikan
    }
  }
}
