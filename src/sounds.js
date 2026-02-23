const AudioCtx = window.AudioContext || window.webkitAudioContext;
const SOUND_PREF_KEY = 'quizzox_sound_enabled';

let ctx = null;
let soundEnabled = localStorage.getItem(SOUND_PREF_KEY) !== 'false';
let bgLoop = null;

function canPlay() {
    return soundEnabled;
}

function getContext() {
    if (!AudioCtx) return null;

    if (!ctx) {
        ctx = new AudioCtx();
    }

    if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
    }

    return ctx;
}

function tone(freq, duration, { type = 'sine', volume = 0.2, delay = 0 } = {}) {
    if (!canPlay()) return;

    const audio = getContext();
    if (!audio) return;

    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, audio.currentTime + delay);

    gain.gain.setValueAtTime(volume, audio.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + delay + duration);

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start(audio.currentTime + delay);
    oscillator.stop(audio.currentTime + delay + duration);
}

export function initAudio() {
    getContext();
}

export function isSoundEnabled() {
    return soundEnabled;
}

export function setSoundEnabled(value) {
    soundEnabled = Boolean(value);
    localStorage.setItem(SOUND_PREF_KEY, String(soundEnabled));

    if (!soundEnabled) {
        stopBackgroundMusic();
    }
}

export function toggleSoundEnabled() {
    setSoundEnabled(!soundEnabled);
    return soundEnabled;
}

export function playClickSound() {
    tone(700, 0.05, { type: 'triangle', volume: 0.12 });
}

export function playJoinSound() {
    tone(680, 0.08, { volume: 0.18 });
    tone(980, 0.12, { volume: 0.22, delay: 0.08 });
}

export function playCountdownBeep() {
    tone(640, 0.12, { type: 'square', volume: 0.16 });
}

export function playGoSound() {
    tone(720, 0.1, { volume: 0.2 });
    tone(920, 0.12, { volume: 0.22, delay: 0.08 });
    tone(1180, 0.2, { volume: 0.22, delay: 0.18 });
}

export function playNewQuestionSound() {
    tone(460, 0.08, { volume: 0.16 });
    tone(680, 0.1, { volume: 0.2, delay: 0.07 });
}

export function playTickSound() {
    tone(900, 0.05, { type: 'square', volume: 0.08 });
}

export function playUrgentTickSound() {
    tone(1200, 0.08, { type: 'square', volume: 0.16 });
}

export function playCorrectSound() {
    tone(520, 0.1, { volume: 0.2 });
    tone(650, 0.1, { volume: 0.2, delay: 0.08 });
    tone(840, 0.2, { volume: 0.22, delay: 0.16 });
}

export function playWrongSound() {
    tone(320, 0.1, { type: 'sawtooth', volume: 0.14 });
    tone(220, 0.16, { type: 'sawtooth', volume: 0.14, delay: 0.08 });
}

export function playStreakSound(streak = 2) {
    const boost = Math.min(streak, 6) * 20;
    tone(820 + boost, 0.09, { volume: 0.2 });
    tone(980 + boost, 0.11, { volume: 0.2, delay: 0.08 });
}

export function playVictorySound() {
    [523, 659, 784, 1046].forEach((freq, index) => {
        tone(freq, 0.18, { volume: 0.22, delay: index * 0.12 });
    });
}

export function startBackgroundMusic() {
    stopBackgroundMusic();
    if (!canPlay()) return;

    const notes = [220, 247, 262, 294, 330, 294, 262, 247];
    let idx = 0;

    bgLoop = window.setInterval(() => {
        if (!canPlay()) return;
        tone(notes[idx % notes.length], 0.35, { volume: 0.04 });
        idx += 1;
    }, 420);
}

export function stopBackgroundMusic() {
    if (bgLoop) {
        window.clearInterval(bgLoop);
        bgLoop = null;
    }
}
