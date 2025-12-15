import React, { useEffect, useRef, useState, useCallback } from 'react';
import { BgmConfig } from '../types';

interface AmbientPlayerProps {
  config: BgmConfig;
  active: boolean;
  isClimax?: boolean; 
}

const AmbientPlayer: React.FC<AmbientPlayerProps> = ({ config, active, isClimax }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const schedulerRef = useRef<number | null>(null);
  const nodesRef = useRef<any[]>([]);

  useEffect(() => {
    return () => stopSound();
  }, []);

  useEffect(() => {
    if (active) {
      if (!isPlaying) startSound();
    } else {
      stopSound();
    }
  }, [active]);

  const getScaleIntervals = (scale: string) => {
    switch (scale) {
      case 'major': return [1, 1.125, 1.25, 1.33, 1.5, 1.66, 1.875, 2];
      case 'minor': return [1, 1.125, 1.2, 1.33, 1.5, 1.6, 1.8, 2];
      case 'whole-tone': return [1, 1.125, 1.25, 1.4, 1.58, 1.77, 2];
      case 'diminished': return [1, 1.125, 1.2, 1.33, 1.41, 1.5, 1.68, 2];
      default: return [1, 1.5, 2];
    }
  };

  const createReverb = (ctx: AudioContext, duration: number = 3) => {
    const convolver = ctx.createConvolver();
    const rate = ctx.sampleRate;
    const length = rate * duration;
    const impulse = ctx.createBuffer(2, length, rate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);
    for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 4);
        left[i] = (Math.random() * 2 - 1) * decay;
        right[i] = (Math.random() * 2 - 1) * decay;
    }
    convolver.buffer = impulse;
    return convolver;
  };

  const createNoiseBuffer = (ctx: AudioContext) => {
      const bufferSize = ctx.sampleRate * 2; // 2 seconds
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
      }
      return buffer;
  };

  // --- Instrument: Piano ---
  const playPianoNote = (ctx: AudioContext, dest: AudioNode, freq: number, duration: number, vol: number = 1) => {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle'; 
    osc.frequency.setValueAtTime(freq, t);
    
    const attackOsc = ctx.createOscillator();
    attackOsc.type = 'sine';
    attackOsc.frequency.setValueAtTime(freq * 3, t);

    const gain = ctx.createGain();
    const attackGain = ctx.createGain();

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol * 0.5, t + 0.02); 
    gain.gain.exponentialRampToValueAtTime(0.01, t + duration); 
    
    attackGain.gain.setValueAtTime(0, t);
    attackGain.gain.linearRampToValueAtTime(vol * 0.2, t + 0.01);
    attackGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

    osc.connect(gain);
    attackOsc.connect(attackGain);
    
    gain.connect(dest);
    attackGain.connect(dest);
    
    osc.start(t);
    attackOsc.start(t);
    osc.stop(t + duration);
    attackOsc.stop(t + duration);

    setTimeout(() => {
      osc.disconnect(); attackOsc.disconnect(); gain.disconnect(); attackGain.disconnect();
    }, duration * 1000 + 200);
  };

  // --- Instrument: Choir / Pad ---
  const playChoirPad = (ctx: AudioContext, dest: AudioNode, freq: number, duration: number) => {
      const t = ctx.currentTime;
      const gain = ctx.createGain();
      gain.connect(dest);
      
      // Swell in and out
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.15, t + duration * 0.4);
      gain.gain.linearRampToValueAtTime(0, t + duration);

      // Multiple oscillators for vocal quality
      [0.99, 1.01, 2.0].forEach(mult => {
          const osc = ctx.createOscillator();
          osc.type = 'triangle'; // Softer
          osc.frequency.value = freq * mult;
          osc.connect(gain);
          osc.start(t);
          osc.stop(t + duration);
      });

      setTimeout(() => gain.disconnect(), duration * 1000 + 200);
  };

  // --- Instrument: Bass ---
  const playBassNote = (ctx: AudioContext, dest: AudioNode, freq: number, duration: number) => {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square'; 
    osc.frequency.setValueAtTime(freq, t);
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, t);
    filter.frequency.linearRampToValueAtTime(100, t + 0.2);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.6, t + 0.05);
    gain.gain.linearRampToValueAtTime(0, t + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + duration);

    setTimeout(() => { osc.disconnect(); filter.disconnect(); gain.disconnect(); }, duration * 1000 + 100);
  };

  const startSound = useCallback(() => {
    if (audioCtxRef.current) stopSound();

    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new Ctx();
    audioCtxRef.current = ctx;

    const masterComp = ctx.createDynamicsCompressor();
    masterComp.threshold.value = -24;
    masterComp.ratio.value = 12;
    masterComp.connect(ctx.destination);

    const masterVol = ctx.createGain();
    masterVol.gain.value = 0.5;
    masterVol.connect(masterComp);

    // Reverb Bus
    const reverb = createReverb(ctx, 4);
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.4;
    reverb.connect(reverbGain);
    reverbGain.connect(masterVol);

    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.7;
    dryGain.connect(masterVol);

    // Background Noise (Wind/Crackle)
    const noiseBuffer = createNoiseBuffer(ctx);
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 400;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.02; // Very subtle
    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(reverb);
    noiseSrc.start();


    const pianoBus = ctx.createGain();
    pianoBus.connect(dryGain);
    pianoBus.connect(reverb);

    const choirBus = ctx.createGain(); // Very wet for atmospheric choir
    choirBus.connect(reverb); 

    const bassBus = ctx.createGain();
    bassBus.connect(dryGain); 

    const intervals = getScaleIntervals(config.scale || 'minor');
    const root = config.baseFreq || 110;

    let beat = 0;
    const baseTempo = config.tempo || 60;
    
    const scheduleNext = () => {
        if (!audioCtxRef.current) return;
        
        const currentIsClimax = isClimax;
        const currentTempo = currentIsClimax ? baseTempo * 1.3 : baseTempo; 
        const beatTime = 60 / currentTempo;

        // 1. Bass
        if (beat % 4 === 0) {
            const bassNote = root / 2; 
            playBassNote(ctx, bassBus, bassNote, beatTime * 2);
            if (currentIsClimax) {
                 setTimeout(() => playBassNote(ctx, bassBus, bassNote * 1.5, beatTime), beatTime * 1000 * 2.5);
            }
        }

        // 2. Choir / Pad (Slow atmospheric swells)
        if (beat % 8 === 0) {
             const chordRoot = root * intervals[0];
             const chordFifth = root * intervals[4];
             playChoirPad(ctx, choirBus, chordRoot, beatTime * 7);
             if (currentIsClimax) playChoirPad(ctx, choirBus, chordFifth, beatTime * 7);
        }

        // 3. Piano Melody 
        const density = currentIsClimax ? 0.8 : 0.4;
        
        if (Math.random() < density) {
            const int = intervals[Math.floor(Math.random() * intervals.length)];
            const octave = Math.random() > 0.8 ? 2 : 1;
            const note = root * int * octave;
            
            playPianoNote(ctx, pianoBus, note, beatTime * 2, currentIsClimax ? 1.0 : 0.6);
            
            if (currentIsClimax && Math.random() > 0.5) {
                 setTimeout(() => playPianoNote(ctx, pianoBus, note * 1.5, beatTime), beatTime * 500);
            }
        }

        beat++;
        schedulerRef.current = window.setTimeout(scheduleNext, beatTime * 1000);
    };

    scheduleNext();
    setIsPlaying(true);
    nodesRef.current = [masterVol, masterComp, reverb, pianoBus, choirBus, bassBus, noiseSrc, noiseGain];

  }, [config, isClimax]); 

  const stopSound = () => {
    if (schedulerRef.current) clearTimeout(schedulerRef.current);
    if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(e => {});
        audioCtxRef.current = null;
    }
    nodesRef.current = [];
    setIsPlaying(false);
  };

  const togglePlay = () => {
    if (isPlaying) stopSound();
    else startSound();
  };

  if (!active) return null;

  return (
    <div className={`
        flex items-center gap-3 px-4 py-2 rounded-sm border backdrop-blur-md shadow-lg transition-all duration-500 z-20 font-serif
        ${isClimax 
            ? 'bg-[#451a03]/80 border-amber-600' 
            : 'bg-[#1c1917]/80 border-stone-600'}
    `}>
      <button 
        onClick={togglePlay}
        className={`flex items-center gap-2 text-xs font-medium transition-all duration-300 ${isPlaying ? 'text-amber-500' : 'text-stone-400 hover:text-stone-200'}`}
      >
        {isPlaying ? (
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
        ) : (
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
        )}
      </button>

      <div className="flex flex-col items-start min-w-[60px]">
         <span className={`text-[10px] uppercase tracking-widest leading-none mb-0.5 ${isClimax ? 'text-amber-300' : 'text-stone-400'}`}>
            {isClimax ? 'CLIMAX' : 'MUSIC'}
         </span>
         <span className="text-xs font-bold text-stone-200 uppercase tracking-wider max-w-[80px] truncate leading-none">
            {config.mood || 'Ambient'}
         </span>
      </div>
      
      {isPlaying && (
        <div className="flex gap-0.5 items-end h-4 ml-1">
            <div className={`w-0.5 rounded-t-sm animate-music-bar ${isClimax ? 'bg-amber-500' : 'bg-stone-500'}`} style={{height: '40%', animationDelay: '0ms'}}></div>
            <div className={`w-0.5 rounded-t-sm animate-music-bar ${isClimax ? 'bg-amber-500' : 'bg-stone-500'}`} style={{height: '80%', animationDelay: '150ms'}}></div>
            <div className={`w-0.5 rounded-t-sm animate-music-bar ${isClimax ? 'bg-amber-500' : 'bg-stone-500'}`} style={{height: '50%', animationDelay: '300ms'}}></div>
        </div>
      )}
    </div>
  );
};

export default AmbientPlayer;