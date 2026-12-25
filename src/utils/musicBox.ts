/**
 * Gentle Web Audio API music-box synthesizer for background melodies.
 * Zero external audio assets required; respects user gesture activation.
 */

export type MusicChoice = 'birthday' | 'love' | 'none';

interface Note {
  freq: number;
  dur: number;
}

const HAPPY_BIRTHDAY_NOTES: Note[] = [
  { freq: 261.63, dur: 0.35 }, { freq: 261.63, dur: 0.2 }, { freq: 293.66, dur: 0.55 }, { freq: 261.63, dur: 0.55 }, { freq: 349.23, dur: 0.55 }, { freq: 329.63, dur: 0.95 },
  { freq: 261.63, dur: 0.35 }, { freq: 261.63, dur: 0.2 }, { freq: 293.66, dur: 0.55 }, { freq: 261.63, dur: 0.55 }, { freq: 392.0, dur: 0.55 }, { freq: 349.23, dur: 0.95 },
  { freq: 261.63, dur: 0.35 }, { freq: 261.63, dur: 0.2 }, { freq: 523.25, dur: 0.55 }, { freq: 440.0, dur: 0.55 }, { freq: 349.23, dur: 0.55 }, { freq: 329.63, dur: 0.55 }, { freq: 293.66, dur: 0.8 },
  { freq: 466.16, dur: 0.35 }, { freq: 466.16, dur: 0.2 }, { freq: 440.0, dur: 0.55 }, { freq: 349.23, dur: 0.55 }, { freq: 392.0, dur: 0.55 }, { freq: 349.23, dur: 1.1 },
];

// Romantic gentle arpeggio waltz in F major / D minor
const LOVE_WALTZ_NOTES: Note[] = [
  { freq: 349.23, dur: 0.5 }, { freq: 440.0, dur: 0.5 }, { freq: 523.25, dur: 0.85 }, { freq: 440.0, dur: 0.5 },
  { freq: 329.63, dur: 0.5 }, { freq: 392.0, dur: 0.5 }, { freq: 523.25, dur: 0.85 }, { freq: 392.0, dur: 0.5 },
  { freq: 293.66, dur: 0.5 }, { freq: 349.23, dur: 0.5 }, { freq: 440.0, dur: 0.85 }, { freq: 349.23, dur: 0.5 },
  { freq: 349.23, dur: 0.5 }, { freq: 466.16, dur: 0.5 }, { freq: 587.33, dur: 0.9 }, { freq: 523.25, dur: 0.6 },
  { freq: 440.0, dur: 0.5 }, { freq: 392.0, dur: 0.5 }, { freq: 349.23, dur: 1.1 },
];

class MusicBoxController {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private activeChoice: MusicChoice = 'none';
  private index = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  playCrackChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  start(choice: MusicChoice) {
    this.stop();
    if (choice === 'none') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.activeChoice = choice;
    this.index = 0;

    const scheduleNext = () => {
      if (this.activeChoice === 'none' || !this.ctx) return;
      const melody = this.activeChoice === 'birthday' ? HAPPY_BIRTHDAY_NOTES : LOVE_WALTZ_NOTES;
      const note = melody[this.index % melody.length];
      this.index += 1;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(note.freq * 2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + note.dur * 1.65);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.015, now);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + note.dur * 1.7);
      overtone.stop(now + note.dur * 1.7);

      this.timer = window.setTimeout(scheduleNext, note.dur * 1000);
    };

    scheduleNext();
  }

  stop() {
    this.activeChoice = 'none';
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }
}

export const musicBox = new MusicBoxController();
