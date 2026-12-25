// Web Speech API pronunciation + gentle Web Audio API game sound effects

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function playTone(frequency: number, duration = 0.14, type: OscillatorType = 'sine', volume = 0.08, delay = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime + delay);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.02);
  } catch {
    // Ignore audio errors on restricted environments
  }
}

export function playClickSound() {
  playTone(540, 0.07, 'triangle', 0.05, 0);
}

export function playCorrectSound() {
  playTone(523.25, 0.12, 'triangle', 0.09, 0);
  playTone(659.25, 0.14, 'triangle', 0.09, 0.08);
  playTone(783.99, 0.22, 'triangle', 0.1, 0.16);
}

export function playWrongSound() {
  playTone(260, 0.14, 'sawtooth', 0.04, 0);
  playTone(210, 0.22, 'sawtooth', 0.035, 0.1);
}

export function playFanfareSound() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, idx === notes.length - 1 ? 0.36 : 0.14, 'triangle', 0.1, idx * 0.09);
  });
}

export function speakEnglish(text: string, rate = 0.88) {
  playTone(620, 0.05, 'sine', 0.03, 0);
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1.04;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) => v.lang.toLowerCase().startsWith('en-us') && /google|samantha|aria|jenny|natural/i.test(v.name)
    ) || voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
