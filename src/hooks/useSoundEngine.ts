import { useEffect, useRef } from 'react';
import type { MixerState, TrackId } from '../types/soundcraft';

interface EngineNodes {
  ctx: AudioContext;
  masterGain: GainNode;
  trackGains: Record<TrackId, GainNode>;
  timers: number[];
}

export function useSoundEngine(mixer: MixerState, masterVolume: number) {
  const engineRef = useRef<EngineNodes | null>(null);

  // Lazily initialize Web Audio graph on first user play interaction
  const ensureEngine = (): EngineNodes => {
    if (engineRef.current) {
      if (engineRef.current.ctx.state === 'suspended') {
        engineRef.current.ctx.resume();
      }
      return engineRef.current;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();

    const masterGain = ctx.createGain();
    masterGain.gain.value = masterVolume;
    masterGain.connect(ctx.destination);

    // Helper: create a 4-second seamless noise buffer
    const createNoiseBuffer = (type: 'white' | 'pink' | 'brown') => {
      const bufferSize = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);

      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      let lastOut = 0;

      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'white') {
          output[i] = white * 0.5;
        } else if (type === 'pink') {
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
          b6 = white * 0.115926;
        } else {
          // Brown noise
          lastOut = (lastOut + 0.02 * white) / 1.02;
          output[i] = lastOut * 2.8;
        }
      }
      return buffer;
    };

    const startLoop = (buffer: AudioBuffer, filterType: BiquadFilterType, freq: number, q = 1): GainNode => {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = freq;
      filter.Q.value = q;

      const gain = ctx.createGain();
      gain.gain.value = 0;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      source.start();
      return gain;
    };

    const whiteBuf = createNoiseBuffer('white');
    const pinkBuf = createNoiseBuffer('pink');
    const brownBuf = createNoiseBuffer('brown');

    const timers: number[] = [];

    // 1. Soft Rain (band-passed pink noise)
    const rainGain = startLoop(pinkBuf, 'bandpass', 1100, 0.6);

    // 2. Distant Thunder (deep low-pass brown rumble + periodic swells)
    const thunderGain = startLoop(brownBuf, 'lowpass', 110, 0.8);
    const thunderMod = ctx.createGain();
    thunderMod.gain.value = 0.35;
    // Re-route thunder through swell node
    thunderGain.disconnect();
    thunderGain.connect(thunderMod);
    thunderMod.connect(masterGain);

    timers.push(
      window.setInterval(() => {
        const now = ctx.currentTime;
        thunderMod.gain.cancelScheduledValues(now);
        thunderMod.gain.setValueAtTime(0.25, now);
        thunderMod.gain.linearRampToValueAtTime(1.1, now + 1.8);
        thunderMod.gain.exponentialRampToValueAtTime(0.25, now + 6.5);
      }, 9500)
    );

    // 3. Crackling Fire (warm base + random sharp pops)
    const fireGain = startLoop(brownBuf, 'lowpass', 320, 0.7);
    timers.push(
      window.setInterval(() => {
        if (fireGain.gain.value <= 0.01) return;
        const now = ctx.currentTime;
        const pop = ctx.createBufferSource();
        pop.buffer = whiteBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1800 + Math.random() * 1400;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.35, now);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

        pop.connect(hp);
        hp.connect(env);
        env.connect(fireGain);
        pop.start(now, Math.random() * 2, 0.05);
      }, 240)
    );

    // 4. Café Ambience (warm mid-range murmur)
    const cafeGain = startLoop(pinkBuf, 'bandpass', 480, 1.4);

    // 5. Mechanical Keys (tactile burst clicks)
    const keyboardGain = ctx.createGain();
    keyboardGain.gain.value = 0;
    keyboardGain.connect(masterGain);

    timers.push(
      window.setInterval(() => {
        if (keyboardGain.gain.value <= 0.01 || Math.random() < 0.35) return;
        const now = ctx.currentTime;
        const click = ctx.createBufferSource();
        click.buffer = whiteBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2200 + Math.random() * 900;
        bp.Q.value = 2.5;

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.55, now);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

        click.connect(bp);
        bp.connect(env);
        env.connect(keyboardGain);
        click.start(now, Math.random() * 2, 0.04);
      }, 145)
    );

    // 6. Deep Brown Noise
    const brownGain = startLoop(brownBuf, 'lowpass', 240, 0.5);

    const trackGains: Record<TrackId, GainNode> = {
      rain: rainGain,
      thunder: thunderGain,
      fireplace: fireGain,
      'coffee-shop': cafeGain,
      keyboard: keyboardGain,
      'brown-noise': brownGain,
    };

    engineRef.current = { ctx, masterGain, trackGains, timers };
    return engineRef.current;
  };

  // Sync individual track volumes and play states smoothly
  useEffect(() => {
    const anyPlaying = (Object.keys(mixer) as TrackId[]).some(
      (id) => mixer[id].isPlaying && mixer[id].volume > 0
    );

    // Wait for first play gesture before creating AudioContext (browser autoplay policy)
    if (!anyPlaying && !engineRef.current) return;

    const engine = ensureEngine();
    const now = engine.ctx.currentTime;

    (Object.keys(mixer) as TrackId[]).forEach((id) => {
      const { isPlaying, volume } = mixer[id];
      const target = isPlaying ? volume : 0;
      engine.trackGains[id].gain.setTargetAtTime(target, now, 0.08);
    });
  }, [mixer]);

  // Sync master volume
  useEffect(() => {
    if (!engineRef.current) return;
    const { ctx, masterGain } = engineRef.current;
    masterGain.gain.setTargetAtTime(masterVolume, ctx.currentTime, 0.06);
  }, [masterVolume]);

  // Cleanup audio context & intervals on unmount
  useEffect(() => {
    return () => {
      if (!engineRef.current) return;
      engineRef.current.timers.forEach((id) => window.clearInterval(id));
      engineRef.current.ctx.close();
      engineRef.current = null;
    };
  }, []);
}