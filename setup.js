
const fs = require('fs');
const path = require('path');

// Helper to create directory
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created folder: ${dir}`);
  }
};

// All project files content
const files = {
  'package.json': `{
  "name": "turtle-soup-ai",
  "version": "1.0.0",
  "description": "AI-powered Lateral Thinking Puzzle Game",
  "main": "electron/main.js",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "electron:dev": "concurrently -k \\"cross-env BROWSER=none npm run dev\\" \\"wait-on http://localhost:5173 && electron .\\"",
    "electron:build": "npm run build && electron-builder"
  },
  "dependencies": {
    "@google/genai": "^0.1.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/node": "^20.11.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "concurrently": "^8.2.0",
    "cross-env": "^7.0.3",
    "electron": "^28.1.0",
    "electron-builder": "^24.9.1",
    "typescript": "^5.2.0",
    "vite": "^5.0.0",
    "wait-on": "^7.2.0"
  },
  "build": {
    "appId": "com.turtlesoup.ai",
    "productName": "海龟汤幻境",
    "directories": {
      "output": "release"
    },
    "files": [
      "dist/**/*",
      "electron/**/*"
    ],
    "win": {
      "target": "nsis"
    },
    "mac": {
      "target": "dmg"
    },
    "linux": {
      "target": "AppImage"
    }
  }
}`,

  'vite.config.ts': `import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, (process as any).cwd(), '');
  return {
    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.VITE_API_KEY || process.env.API_KEY)
    }
  };
});`,

  'metadata.json': `{
  "name": "Turtle Soup AI (海龟汤)",
  "description": "An AI-powered Lateral Thinking Puzzle (Turtle Soup) host that generates mysteries and guides you to the truth through progressive disclosure.",
  "requestFramePermissions": []
}`,

  'index.html': `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <meta name="theme-color" content="#0c0a09" />
    <title>海龟汤幻境</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
      tailwind.config = {
        theme: {
          extend: {
            colors: {
              'oil-dark': '#0c0a09',
              'oil-paper': '#eaddcf',
              'oil-amber': '#78350f',
              'oil-red': '#450a0a',
            },
            fontFamily: {
              serif: ['"Crimson Text"', 'Georgia', 'serif'],
              sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            animation: {
              'fade-in': 'fadeIn 0.8s ease-out',
              'float': 'float 6s ease-in-out infinite',
              'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
              'shine': 'shine 3s infinite',
              'music-bar': 'musicBar 1s ease-in-out infinite',
            },
            keyframes: {
              fadeIn: {
                '0%': { opacity: '0', filter: 'blur(5px)' },
                '100%': { opacity: '1', filter: 'blur(0)' },
              },
              float: {
                '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
                '50%': { transform: 'translateY(-15px) rotate(2deg)' },
              },
              shine: {
                '0%': { transform: 'translateX(-100%) skewX(-12deg)' },
                '20%': { transform: 'translateX(100%) skewX(-12deg)' },
                '100%': { transform: 'translateX(100%) skewX(-12deg)' }
              },
              musicBar: {
                '0%, 100%': { height: '30%' },
                '50%': { height: '100%' },
              }
            }
          },
        },
      }
    </script>
    <link href="https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
    <style>
      html, body {
        height: 100%;
        overflow: hidden;
        background-color: #0c0a09;
        color: #d6d3d1;
        font-family: 'Crimson Text', serif;
      }
      body::before {
        content: "";
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-image: url("https://www.transparenttextures.com/patterns/canvas-orange.png");
        opacity: 0.15;
        pointer-events: none;
        z-index: 9999;
        mix-blend-mode: overlay;
      }
      .scrollbar-thin::-webkit-scrollbar {
        width: 6px;
      }
      .scrollbar-thin::-webkit-scrollbar-track {
        background: #1c1917;
      }
      .scrollbar-thin::-webkit-scrollbar-thumb {
        background-color: #44403c;
        border-radius: 3px;
      }
    </style>
  </head>
  <body>
    <svg width="0" height="0" style="position: absolute; pointer-events: none;">
      <defs>
        <filter id="oil-paint-effect">
          <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
          <feColorMatrix type="saturate" values="1.4" />
        </filter>
        <filter id="paper-texture">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="5" result="noise" />
          <feDiffuseLighting in="noise" lighting-color="#eaddcf" surfaceScale="2">
            <feDistantLight azimuth="45" elevation="60" />
          </feDiffuseLighting>
        </filter>
      </defs>
    </svg>
    <div id="root" class="h-full"></div>
    <script type="module" src="/index.tsx"></script>
  </body>
</html>`,

  'index.tsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,

  'types.ts': `export enum GameStatus {
  IDLE = 'IDLE',
  LOADING_INIT = 'LOADING_INIT',
  SETUP = 'SETUP',
  HISTORY = 'HISTORY',
  PLAYING = 'PLAYING',
  PROCESSING_TURN = 'PROCESSING_TURN',
  WON = 'WON',
  LOST = 'LOST'
}

export type Difficulty = 'EASY' | 'NORMAL' | 'HARD';

export interface GameConfig {
  difficulty: Difficulty;
  keywords: string[];
  maxQuestions?: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  isAnswer?: 'yes' | 'no' | 'irrelevant' | 'info';
}

export interface BgmConfig {
  mood: string;
  baseFreq: number;
  waveform: 'sine' | 'triangle' | 'sawtooth' | 'square';
  wobbleSpeed: number;
  roughness: number;
  tempo: number;
  scale: 'minor' | 'major' | 'diminished' | 'whole-tone';
}

export interface Hint {
  content: string;
  isUnlocked: boolean;
}

export interface SoupData {
  id: string;
  title: string;
  fullStory: string;
  currentSurface: string;
  keywords: string[];
  difficulty: Difficulty;
  hints: Hint[];
  bgmConfig: BgmConfig;
  visualPrompt: string;
  artStyle: string;
  imageUrl?: string;
}

export interface TurnResponse {
  answer: 'Yes' | 'No' | 'Irrelevant' | 'Won';
  updatedSurface: string;
  comment: string;
  isSolved: boolean;
}

export interface SavedGame {
  id: string;
  timestamp: number;
  soupData: SoupData;
  messages: Message[];
  isWon: boolean;
  isLost: boolean;
  questionCount: number;
  maxQuestions?: number;
}

export interface UserState {
  inspiration: number;
}`,

  'services/geminiService.ts': `import { GoogleGenAI, Type } from "@google/genai";
import { SoupData, TurnResponse, GameConfig, BgmConfig, Hint } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const TEXT_MODEL = "gemini-2.5-flash";
const IMAGE_MODEL = "gemini-2.5-flash-image";

export const generateHomepageBackground = async () => {
  try {
    const prompt = \`
      Dark fantasy Oil Painting, Masterpiece.
      Scene: A mysterious stone altar table in a pitch black void.
      Details:
      1. An ancient, weathered yellow parchment paper lies in the center of the altar.
      2. Dark red bloodstains form complex magical array lines and runes on the stone surface around the paper.
      3. A feather quill pen is suspended in mid-air above the paper, as if held by a ghost, writing on it.
      4. Faint ink words are emerging on the parchment.
      5. A single, focused beam of holy or eerie light cuts through the darkness, illuminating only the parchment and the floating pen.
      Atmosphere: Cthulhu, Mystery, Horror, Baroque, Chiaroscuro lighting, heavy oil texture.
    \`;
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: "9:16" } }
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data) {
        return \`data:\${part.inlineData.mimeType};base64,\${part.inlineData.data}\`;
      }
    }
    return undefined;
  } catch (error) {
    console.error("Failed to generate homepage bg:", error);
    return undefined;
  }
};

export const generateThemes = async () => {
  const prompt = \`
    Generate 8 diverse, dark, mysterious keywords for a "Turtle Soup" (Lateral Thinking Mystery).
    Examples: "Revenge", "Mirror", "Elevator", "Mistake", "Sound", "Twin".
    Return ONLY a JSON array of strings. Language: Chinese (Simplified).
  \`;
  const responseSchema = {
    type: Type.ARRAY,
    items: { type: Type.STRING },
  };
  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: { responseMimeType: "application/json", responseSchema, temperature: 1.1 },
    });
    if (response.text) return JSON.parse(response.text);
    return ["复仇", "误会", "声音", "意外", "双胞胎", "镜子"]; 
  } catch (error) {
    return ["迷失", "宝藏", "深夜", "信件"]; 
  }
};

export const generateNewSoup = async (config) => {
  let difficultyPrompt = config.difficulty === 'EASY' ? "Difficulty: Easy. Logic is straightforward." : (config.difficulty === 'HARD' ? "Difficulty: Hard. Obscure lateral thinking required." : "Difficulty: Normal.");
  const keywordPrompt = config.keywords.length > 0 ? \`Required Themes: \${config.keywords.join(" + ")}.\` : "Themes: Pick a random interesting theme.";

  const prompt = \`
    You are an expert Dungeon Master for the game "Turtle Soup".
    Please generate a new mystery puzzle.
    \${difficultyPrompt}
    \${keywordPrompt}
    You must output a JSON object:
    1. "title": A catchy title.
    2. "fullStory": The hidden truth (Soup Bottom).
    3. "currentSurface": The initial vague scenario (Soup Surface).
    4. "hints": A list of 3 strings (Hints).
    5. "visualPrompt": A concise English description for a classical OIL PAINTING representing this story.
    6. "artStyle": A specific art style string.
    7. "bgmConfig": Generative ambient soundtrack config (mood, baseFreq, waveform, wobbleSpeed, roughness, tempo, scale).
    Language: Chinese (Simplified) for story parts, English for visualPrompt.
  \`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      fullStory: { type: Type.STRING },
      currentSurface: { type: Type.STRING },
      hints: { type: Type.ARRAY, items: { type: Type.STRING } },
      visualPrompt: { type: Type.STRING },
      artStyle: { type: Type.STRING },
      bgmConfig: {
        type: Type.OBJECT,
        properties: {
          mood: { type: Type.STRING },
          baseFreq: { type: Type.NUMBER },
          waveform: { type: Type.STRING, enum: ['sine', 'triangle', 'sawtooth', 'square'] },
          wobbleSpeed: { type: Type.NUMBER },
          roughness: { type: Type.NUMBER },
          tempo: { type: Type.NUMBER },
          scale: { type: Type.STRING, enum: ['minor', 'major', 'diminished', 'whole-tone'] }
        },
        required: ["mood", "baseFreq", "waveform", "wobbleSpeed", "roughness", "tempo", "scale"]
      }
    },
    required: ["title", "fullStory", "currentSurface", "hints", "visualPrompt", "artStyle", "bgmConfig"],
  };

  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: { responseMimeType: "application/json", responseSchema, temperature: 1.0 },
    });
    if (response.text) {
      const data = JSON.parse(response.text);
      const hintsWithState = data.hints.map(h => ({ content: h, isUnlocked: false }));
      return {
        ...data,
        hints: hintsWithState,
        id: (Date.now() + Math.random()).toString(),
        keywords: config.keywords,
        difficulty: config.difficulty
      };
    }
    throw new Error("No content generated");
  } catch (error) {
    throw error;
  }
};

export const generateSoupImage = async (visualPrompt, artStyle) => {
  try {
    const prompt = \`Artistic \${artStyle}. \${visualPrompt}. Heavy texture, visible brushstrokes, dramatic lighting, masterpiece.\`;
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: "1:1" } }
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data) {
        return \`data:\${part.inlineData.mimeType};base64,\${part.inlineData.data}\`;
      }
    }
    return undefined;
  } catch (error) {
    return undefined;
  }
};

export const processGameTurn = async (soupData, userQuestion, historySummary) => {
  const prompt = \`
    You are the DM for a Turtle Soup game.
    [The Truth]: \${soupData.fullStory}
    [Current Surface]: \${soupData.currentSurface}
    [History]: \${historySummary}
    [Question]: \${userQuestion}
    Task: Answer "Yes", "No", or "Irrelevant". Update Surface if needed. Set isSolved if mystery solved.
    Output JSON: { "answer": "Yes"|"No"|"Irrelevant"|"Won", "comment": "string", "updatedSurface": "string", "isSolved": boolean }
    Language: Chinese (Simplified).
  \`;
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      answer: { type: Type.STRING, enum: ["Yes", "No", "Irrelevant", "Won"] },
      comment: { type: Type.STRING },
      updatedSurface: { type: Type.STRING },
      isSolved: { type: Type.BOOLEAN },
    },
    required: ["answer", "comment", "updatedSurface", "isSolved"],
  };
  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: { responseMimeType: "application/json", responseSchema, temperature: 0.2 },
    });
    if (response.text) return JSON.parse(response.text);
    throw new Error("No response generated");
  } catch (error) {
    throw error;
  }
};`,

  'components/StartScreen.tsx': `import React, { useEffect, useState } from 'react';
import { generateHomepageBackground } from '../services/geminiService';

interface StartScreenProps {
  onStart: () => void;
  onHistory: () => void;
  isLoading: boolean;
  inspiration: number;
  loadingText?: string;
}

const BG_STORAGE_KEY = 'turtle_soup_home_bg_v2';

const StartScreen: React.FC<StartScreenProps> = ({ onStart, onHistory, isLoading, inspiration, loadingText }) => {
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [isGeneratingBg, setIsGeneratingBg] = useState(false);

  useEffect(() => {
    const initBackground = async () => {
      const cached = localStorage.getItem(BG_STORAGE_KEY);
      if (cached) { setBgImage(cached); return; }
      setIsGeneratingBg(true);
      try {
        const newBg = await generateHomepageBackground();
        if (newBg) {
          setBgImage(newBg);
          try { localStorage.setItem(BG_STORAGE_KEY, newBg); } catch (e) {}
        } else {
           setBgImage("https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?q=80&w=2000&auto=format&fit=crop");
        }
      } catch (e) {
         setBgImage("https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?q=80&w=2000&auto=format&fit=crop");
      } finally { setIsGeneratingBg(false); }
    };
    initBackground();
  }, []);

  const backgroundStyle = bgImage ? { backgroundImage: \`url(\${bgImage})\` } : {};

  return (
    <div className="relative flex flex-col items-center justify-center h-[100dvh] w-full overflow-hidden bg-[#0a0f0d]">
      <div className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000" style={backgroundStyle}>
          <div className="absolute inset-0 bg-black/40 mix-blend-multiply"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60"></div>
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/20 to-black/90"></div>
      </div>
      {isGeneratingBg && !bgImage && (
         <div className="absolute inset-0 z-20 flex items-center justify-center bg-black text-stone-500 font-serif tracking-widest flex-col gap-4">
             <div className="w-12 h-12 border-t-2 border-l-2 border-stone-600 rounded-full animate-spin"></div>
             <p className="animate-pulse">正在构筑祭坛幻境...</p>
         </div>
      )}
      <div className="relative z-10 flex flex-col items-center w-full max-w-md px-8 animate-fade-in">
        <div className="mb-20 text-center relative group cursor-default">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-amber-900/20 blur-[60px] rounded-full"></div>
            <h1 className="relative font-serif font-black text-7xl md:text-8xl text-transparent bg-clip-text tracking-widest"
                style={{ 
                   backgroundImage: 'linear-gradient(to bottom, #fef3c7, #b45309, #451a03)',
                   filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.8))',
                   fontFamily: '"Crimson Text", serif',
                   WebkitTextStroke: '1px rgba(251, 191, 36, 0.2)'
                }}>
               <span className="block mb-2 scale-110">海龟汤</span>
               <span className="block text-5xl md:text-6xl text-amber-700 mix-blend-screen" style={{ textShadow: '0 0 20px rgba(217, 119, 6, 0.6)' }}>幻境</span>
            </h1>
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-32 h-[2px] bg-gradient-to-r from-transparent via-amber-800 to-transparent"></div>
        </div>
        <div className="w-full space-y-6">
          <button
            onClick={onStart}
            disabled={isLoading || isGeneratingBg}
            className={\`
              w-full py-5 text-xl font-bold text-[#fef3c7] transition-all duration-500 font-serif tracking-[0.3em]
              bg-gradient-to-r from-[#1c1917]/90 via-[#292524]/90 to-[#1c1917]/90
              backdrop-blur-sm border-y border-amber-900/50 shadow-[0_10px_30px_rgba(0,0,0,0.5)]
              hover:text-white hover:border-amber-500 hover:shadow-[0_0_30px_rgba(217,119,6,0.2)] hover:scale-[1.02]
              disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden
            \`}
          >
            <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine"></div>
            <span className="relative z-10 flex items-center justify-center gap-3">
               {isLoading && (
                 <svg className="animate-spin h-5 w-5 text-amber-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
               )}
               {isLoading ? (loadingText || "正在通灵...") : "开始仪式"}
            </span>
          </button>
          <button
            onClick={onHistory}
            disabled={isLoading || isGeneratingBg}
            className="w-full py-4 text-stone-500 hover:text-amber-500 transition-colors font-serif tracking-[0.2em] text-sm uppercase group relative"
          >
             <span className="relative z-10 flex items-center justify-center gap-2">
                <span className="w-2 h-2 border border-stone-600 rotate-45 group-hover:border-amber-500 transition-colors"></span>
                读取往期档案
                <span className="w-2 h-2 border border-stone-600 rotate-45 group-hover:border-amber-500 transition-colors"></span>
             </span>
          </button>
        </div>
      </div>
      <div className="absolute bottom-8 flex flex-col items-center gap-2 text-stone-600 font-serif text-[10px] tracking-widest z-10 pointer-events-none mix-blend-screen">
         <span className="text-xl animate-pulse text-amber-900">✦</span>
         <span>INSIGHT: {inspiration}</span>
      </div>
    </div>
  );
};
export default StartScreen;`,

  'components/SoupCard.tsx': `import React, { useEffect, useState } from 'react';
import { BgmConfig, Hint } from '../types';
import AmbientPlayer from './AmbientPlayer';

interface SoupCardProps {
  title: string; content: string; isWon: boolean; hints: Hint[]; bgmConfig?: BgmConfig; imageUrl?: string; artStyle?: string;
  inspiration: number; onSpendInspiration: (amount: number) => boolean; onRevealHint: (index: number) => void;
}

const SoupCard: React.FC<SoupCardProps> = ({ 
    title, content, isWon, hints, bgmConfig, imageUrl, artStyle, 
    inspiration, onSpendInspiration, onRevealHint 
}) => {
  const [displayedContent, setDisplayedContent] = useState(content);
  const [highlight, setHighlight] = useState(false);
  const [showHints, setShowHints] = useState(false);

  useEffect(() => {
    if (content !== displayedContent) {
        setHighlight(true);
        const timer = setTimeout(() => { setDisplayedContent(content); setHighlight(false); }, 500); 
        return () => clearTimeout(timer);
    }
  }, [content, displayedContent]);

  const handleUnlockHint = (index: number) => {
      if (hints[index].isUnlocked) return;
      if (onSpendInspiration(1)) { onRevealHint(index); } else { alert("灵感不足！请通过破解谜题获取更多灵感。"); }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto flex flex-col h-full font-serif text-[#d6d3d1] transition-all duration-700">
      <div className="relative w-full aspect-video md:aspect-[2/1] mb-4 shrink-0 group select-none">
          <div className="absolute -inset-1 border-4 border-[#292524] shadow-2xl z-20 pointer-events-none"></div>
          <div className="relative w-full h-full overflow-hidden bg-[#0c0a09]">
            {imageUrl ? (
               <>
                 <img src={imageUrl} alt="Mystery Scene" className="w-full h-full object-cover transition-transform duration-[40s] ease-linear scale-100 group-hover:scale-110 opacity-75 grayscale-[0.2]" />
                 <div className="absolute inset-0 bg-gradient-to-t from-[#1c1917] via-transparent to-transparent opacity-80 pointer-events-none"></div>
               </>
            ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#1c1917] text-stone-700 italic"><span className="animate-pulse tracking-widest text-xs">VISUALIZING...</span></div>
            )}
          </div>
          <div className="absolute bottom-2 left-4 right-4 z-30">
             <h2 className="text-3xl font-bold text-[#e7e5e4] tracking-tight drop-shadow-md font-serif">{title}</h2>
             {artStyle && <div className="h-0.5 w-10 bg-amber-800 mt-1 mb-1"></div>}
          </div>
          {bgmConfig && <div className="absolute top-3 right-3 z-40"><AmbientPlayer config={bgmConfig} active={true} isClimax={isWon} /></div>}
      </div>
      <div className="flex-1 relative bg-[#1c1917] border-x border-[#292524] shadow-inner overflow-hidden flex flex-col">
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/ag-square.png')] opacity-5 pointer-events-none"></div>
         <div className={\`flex-1 overflow-y-auto scrollbar-thin px-6 py-4 relative z-10 text-lg leading-loose transition-opacity duration-500 \${highlight ? 'opacity-0 blur-sm' : 'opacity-100 blur-0'}\`}>
             <div className="prose prose-invert prose-stone max-w-none">
                {displayedContent.split('\\n').map((line, i) => {
                    if (!line.trim()) return <br key={i}/>;
                    if (i === 0 && !isWon) return <p key={i} className="first-letter:text-5xl first-letter:font-bold first-letter:text-amber-800 first-letter:mr-3 first-letter:float-left text-stone-300">{line}</p>;
                    return <p key={i} className="text-stone-300/90 mb-4">{line}</p>;
                })}
             </div>
             {isWon && <div className="mt-8 text-center animate-fade-in border-t border-amber-900/30 pt-4"><span className="font-serif italic text-amber-600 text-sm tracking-widest">~ FIN ~</span></div>}
         </div>
         {!isWon && (
           <div className="flex-none p-4 border-t border-stone-800/50 relative z-10 bg-[#151413]">
              <div className="flex justify-between items-center text-xs text-stone-500">
                 <button onClick={() => setShowHints(!showHints)} className="flex items-center gap-2 hover:text-amber-500 transition-colors group">
                    <span className="text-lg group-hover:rotate-90 transition-transform">✛</span>
                    <span className="uppercase tracking-widest font-bold">Clues ({hints.filter(h=>!h.isUnlocked).length})</span>
                 </button>
                 <div className="flex items-center gap-2 text-stone-600"><span>INSIGHT:</span><span className="font-bold text-amber-700">{inspiration}</span></div>
              </div>
              {showHints && (
                  <div className="mt-4 space-y-2 animate-fade-in">
                      {hints.map((hint, idx) => (
                          <div key={idx} className="relative group">
                              <div className={\`p-3 border \${hint.isUnlocked ? 'border-amber-900/30 bg-amber-950/10' : 'border-stone-800 bg-stone-900/50'} rounded-sm flex items-center justify-between\`}>
                                  <div className="flex-1 pr-4">
                                      {hint.isUnlocked ? <span className="text-amber-100/90 text-sm font-serif italic">{hint.content}</span> : <span className="text-stone-700 text-xs tracking-widest blur-[1px]">LOCKED MEMORY FRAGMENT</span>}
                                  </div>
                                  {!hint.isUnlocked && (
                                      <button onClick={() => handleUnlockHint(idx)} className="text-[10px] px-2 py-1 bg-[#292524] hover:bg-amber-900 text-stone-400 hover:text-amber-100 transition-colors border border-stone-700">UNLOCK (-1)</button>
                                  )}
                              </div>
                          </div>
                      ))}
                  </div>
              )}
           </div>
         )}
      </div>
    </div>
  );
};
export default SoupCard;`,

  'components/ChatArea.tsx': `import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
interface ChatAreaProps { messages: Message[]; isLoading: boolean; }
const ChatArea: React.FC<ChatAreaProps> = ({ messages, isLoading }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages, isLoading]);
  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin scroll-smooth bg-[#0c0a09] bg-[url('https://www.transparenttextures.com/patterns/black-linen.png')]">
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-stone-700 opacity-40 select-none">
           <div className="text-4xl mb-4 font-serif">?</div>
           <p className="font-serif italic text-lg tracking-widest">等待提问...</p>
        </div>
      )}
      {messages.map((msg) => (
        <div key={msg.id} className={\`flex w-full \${msg.role === 'user' ? 'justify-end' : 'justify-start'}\`}>
          {msg.role === 'assistant' && <div className="w-8 h-8 mr-3 flex-shrink-0 flex items-center justify-center bg-[#1c1917] border border-[#44403c] rounded-sm text-amber-800 font-bold text-xs shadow-md">DM</div>}
          <div className={\`relative max-w-[85%] md:max-w-[75%] p-4 text-sm md:text-base shadow-lg \${msg.role === 'user' ? 'bg-transparent text-stone-300 border-b border-stone-700 text-right font-mono' : 'bg-[#1c1917] text-[#a8a29e] border-l-2 border-amber-900/50'}\`}>
            {msg.role === 'user' && <div className="inline-block"><span className="text-stone-600 mr-2 opacity-50">&gt;</span>{msg.content}</div>}
            {msg.role !== 'user' && <><p className="whitespace-pre-wrap leading-7 font-serif text-justify">{msg.content}</p><div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-amber-900/30"></div></>}
            {msg.isAnswer && msg.isAnswer !== 'info' && (
              <div className="mt-3 pt-2 border-t border-stone-800/30 flex justify-start">
                <span className={\`text-[10px] font-bold px-2 py-0.5 border tracking-[0.2em] uppercase \${msg.isAnswer === 'yes' ? 'border-green-900 text-green-600 bg-green-950/20' : ''} \${msg.isAnswer === 'no' ? 'border-red-900 text-red-600 bg-red-950/20' : ''} \${msg.isAnswer === 'irrelevant' ? 'border-stone-700 text-stone-500' : ''}\`}>
                  {msg.isAnswer === 'yes' && 'YES'}{msg.isAnswer === 'no' && 'NO'}{msg.isAnswer === 'irrelevant' && 'IRRELEVANT'}
                </span>
              </div>
            )}
          </div>
        </div>
      ))}
      {isLoading && (
        <div className="flex w-full justify-start animate-fade-in pl-11">
           <div className="flex items-center gap-1 opacity-50">
             <span className="w-1 h-1 bg-amber-700 rounded-full animate-bounce"></span>
             <span className="w-1 h-1 bg-amber-700 rounded-full animate-bounce delay-75"></span>
             <span className="w-1 h-1 bg-amber-700 rounded-full animate-bounce delay-150"></span>
           </div>
        </div>
      )}
    </div>
  );
};
export default ChatArea;`,

  'components/GameSetup.tsx': `import React, { useState, useEffect } from 'react';
import { Difficulty, GameConfig } from '../types';
import { generateThemes } from '../services/geminiService';
interface GameSetupProps { onStart: (config: GameConfig) => void; onBack: () => void; }
const GameSetup: React.FC<GameSetupProps> = ({ onStart, onBack }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('NORMAL');
  const [availableThemes, setAvailableThemes] = useState<string[]>([]);
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);
  const [isLoadingThemes, setIsLoadingThemes] = useState(false);
  const [customTheme, setCustomTheme] = useState('');
  useEffect(() => { loadThemes(); }, []);
  const loadThemes = async () => {
    setIsLoadingThemes(true);
    try { const themes = await generateThemes(); setAvailableThemes(themes); } catch (e) {} finally { setIsLoadingThemes(false); }
  };
  const toggleTheme = (theme: string) => {
      setSelectedThemes(prev => prev.includes(theme) ? prev.filter(t => t !== theme) : (prev.length >= 3 ? prev : [...prev, theme]));
  };
  const handleStart = () => {
    const keywords = [...selectedThemes];
    if (customTheme.trim()) keywords.push(customTheme.trim());
    const maxQuestions = difficulty === 'HARD' ? 15 : undefined;
    onStart({ difficulty, keywords, maxQuestions });
  };
  return (
    <div className="flex flex-col items-center justify-center min-h-full p-6 animate-fade-in w-full max-w-2xl mx-auto font-serif">
      <div className="bg-[#1c1917] w-full p-8 rounded-sm shadow-2xl border-2 border-[#44403c] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-700"></div>
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-amber-700"></div>
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-amber-700"></div>
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-amber-700"></div>
        <h2 className="text-3xl font-bold text-[#e7e5e4] mb-8 text-center tracking-wide border-b border-stone-800 pb-4">幻境构建</h2>
        <div className="mb-10">
          <label className="block text-sm font-bold text-amber-700/80 mb-4 uppercase tracking-widest text-center">选择难度</label>
          <div className="flex justify-center gap-6">
            {(['EASY', 'NORMAL', 'HARD']).map((diff) => (
              <button key={diff} onClick={() => setDifficulty(diff as any)} className={\`w-24 h-24 rounded-full border-4 transition-all duration-300 flex items-center justify-center font-bold text-lg relative \${difficulty === diff ? 'border-amber-600 bg-[#292524] text-amber-100 shadow-[0_0_20px_rgba(217,119,6,0.2)] scale-110' : 'border-stone-700 bg-transparent text-stone-500 hover:border-stone-500'}\`}>
                {diff === 'EASY' && '简单'}{diff === 'NORMAL' && '普通'}{diff === 'HARD' && '困难'}
                {difficulty === diff && <div className="absolute -bottom-8 w-full text-center text-[10px] text-amber-500/70 whitespace-nowrap">{diff === 'HARD' ? '限制15次提问' : diff === 'EASY' ? '简单逻辑' : '标准体验'}</div>}
              </button>
            ))}
          </div>
        </div>
        <div className="mb-10">
          <div className="flex justify-between items-center mb-4">
             <label className="block text-sm font-bold text-amber-700/80 uppercase tracking-widest">汤底元素 (可选多项)</label>
             <button onClick={loadThemes} disabled={isLoadingThemes} className="text-xs text-amber-600 hover:text-amber-400 flex items-center transition-colors"><svg className={\`w-3 h-3 mr-1 \${isLoadingThemes ? 'animate-spin' : ''}\`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>重置符文</button>
          </div>
          <div className="flex flex-wrap gap-3 mb-5 min-h-[80px]">
            {isLoadingThemes ? <div className="text-stone-600 text-sm w-full text-center py-4 italic">命运正在编织...</div> : availableThemes.map((theme) => (
                <button key={theme} onClick={() => toggleTheme(theme)} className={\`px-4 py-2 rounded-sm text-sm border transition-all duration-300 relative overflow-hidden group \${selectedThemes.includes(theme) ? 'bg-amber-900/40 border-amber-600 text-amber-100' : 'bg-[#292524] border-stone-700 text-stone-400 hover:border-stone-500'}\`}><span className="relative z-10">{theme}</span>{selectedThemes.includes(theme) && <div className="absolute inset-0 bg-amber-600/10 z-0"></div>}</button>
            ))}
          </div>
          <input type="text" placeholder="或者铭刻你的自定义元素..." value={customTheme} onChange={(e) => setCustomTheme(e.target.value)} className="w-full bg-[#0c0a09] border border-stone-700 rounded-sm px-4 py-3 text-stone-200 focus:outline-none focus:border-amber-700 transition-colors text-sm placeholder-stone-700 font-serif" />
        </div>
        <div className="flex gap-4">
          <button onClick={onBack} className="flex-1 py-3 text-stone-500 hover:text-stone-300 transition-colors font-serif">离开</button>
          <button onClick={handleStart} className="flex-1 py-4 bg-[#451a03] text-amber-100 font-bold border border-amber-900/50 hover:bg-[#78350f] hover:border-amber-500 transition-all shadow-lg">开始仪式</button>
        </div>
      </div>
    </div>
  );
};
export default GameSetup;`,

  'components/HistoryScreen.tsx': `import React from 'react';
import { SavedGame } from '../types';
interface HistoryScreenProps { saves: SavedGame[]; onLoadGame: (save: SavedGame) => void; onDeleteGame: (id: string) => void; onBack: () => void; }
const HistoryScreen: React.FC<HistoryScreenProps> = ({ saves, onLoadGame, onDeleteGame, onBack }) => {
  const sortedSaves = [...saves].sort((a, b) => b.timestamp - a.timestamp);
  const formatDate = (ts: number) => new Date(ts).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  return (
    <div className="flex flex-col h-full bg-[#0a0f0d] animate-fade-in p-4 md:p-8 overflow-hidden font-serif">
      <div className="flex-none flex items-center justify-between mb-8 max-w-4xl mx-auto w-full border-b border-emerald-900/30 pb-4">
        <h2 className="text-3xl font-bold text-[#d1d5db] flex items-center tracking-wider text-shadow"><span className="text-emerald-800 mr-3 text-2xl">✦</span>档案记录</h2>
        <button onClick={onBack} className="text-stone-600 hover:text-stone-300 transition-colors text-lg font-bold">[ 返回 ]</button>
      </div>
      <div className="flex-1 overflow-y-auto w-full max-w-4xl mx-auto space-y-4 pr-2 scrollbar-thin">
        {sortedSaves.length === 0 ? (
          <div className="text-center text-stone-700 mt-20 flex flex-col items-center"><div className="text-6xl mb-6 opacity-20">📜</div><p className="text-2xl mb-2 font-bold text-stone-600">空无一物</p><p className="text-sm italic">这里只有深渊的回响...</p></div>
        ) : (
          sortedSaves.map((save) => (
            <div key={save.id} className="flex items-stretch bg-[#111814] rounded-sm overflow-hidden border border-emerald-900/20 transition-all duration-300 shadow-lg hover:shadow-[0_0_15px_rgba(6,78,59,0.3)] hover:border-emerald-800/50 group">
              <div onClick={() => onLoadGame(save)} className="flex-1 p-5 cursor-pointer relative hover:bg-[#15201b] transition-colors select-none">
                 <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-stone-300 group-hover:text-emerald-100 transition-colors">{save.soupData.title || "无名篇章"}</h3>
                    <div className="flex flex-col items-end gap-1">
                        <span className={\`text-[10px] px-2 py-0.5 border font-bold uppercase tracking-wider \${save.isWon ? 'border-emerald-800 text-emerald-600' : save.isLost ? 'border-red-900 text-red-800' : 'border-stone-800 text-stone-600'}\`}>{save.isWon ? '已破解' : save.isLost ? '迷失' : '进行中'}</span>
                    </div>
                 </div>
                 <p className="text-stone-600 text-sm line-clamp-1 mb-3 italic font-serif opacity-80">"{save.soupData.currentSurface.substring(0, 50)}..."</p>
                 <div className="flex items-center gap-4 text-xs text-stone-700 font-mono"><span>{formatDate(save.timestamp)}</span><span>Steps: {save.questionCount}</span><span className="text-stone-800">|</span><span className={\`\${save.soupData.difficulty === 'HARD' ? 'text-red-900' : save.soupData.difficulty === 'EASY' ? 'text-emerald-900' : 'text-stone-600'}\`}>{save.soupData.difficulty}</span></div>
              </div>
              <button type="button" className="w-20 bg-[#0c0f0d] border-l border-emerald-900/20 flex flex-col items-center justify-center text-stone-700 hover:text-red-400 hover:bg-red-950/20 transition-colors cursor-pointer active:bg-red-950/40 z-10" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDeleteGame(save.id); }} title="销毁档案">
                  <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  <span className="text-[9px] uppercase tracking-wider font-bold opacity-0 group-hover:opacity-100 transition-opacity">DELETE</span>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
export default HistoryScreen;`,

  'components/AmbientPlayer.tsx': `import React, { useEffect, useRef, useState, useCallback } from 'react';
import { BgmConfig } from '../types';
interface AmbientPlayerProps { config: BgmConfig; active: boolean; isClimax?: boolean; }
const AmbientPlayer: React.FC<AmbientPlayerProps> = ({ config, active, isClimax }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const schedulerRef = useRef<number | null>(null);
  const nodesRef = useRef<any[]>([]);
  useEffect(() => { return () => stopSound(); }, []);
  useEffect(() => { if (active) { if (!isPlaying) startSound(); } else { stopSound(); } }, [active]);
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
    for (let i = 0; i < length; i++) { const decay = Math.pow(1 - i / length, 4); left[i] = (Math.random() * 2 - 1) * decay; right[i] = (Math.random() * 2 - 1) * decay; }
    convolver.buffer = impulse; return convolver;
  };
  const createNoiseBuffer = (ctx: AudioContext) => {
      const bufferSize = ctx.sampleRate * 2; const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate); const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) { data[i] = Math.random() * 2 - 1; } return buffer;
  };
  const playPianoNote = (ctx: AudioContext, dest: AudioNode, freq: number, duration: number, vol: number = 1) => {
    const t = ctx.currentTime; const osc = ctx.createOscillator(); osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, t);
    const attackOsc = ctx.createOscillator(); attackOsc.type = 'sine'; attackOsc.frequency.setValueAtTime(freq * 3, t);
    const gain = ctx.createGain(); const attackGain = ctx.createGain();
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(vol * 0.5, t + 0.02); gain.gain.exponentialRampToValueAtTime(0.01, t + duration); 
    attackGain.gain.setValueAtTime(0, t); attackGain.gain.linearRampToValueAtTime(vol * 0.2, t + 0.01); attackGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(gain); attackOsc.connect(attackGain); gain.connect(dest); attackGain.connect(dest);
    osc.start(t); attackOsc.start(t); osc.stop(t + duration); attackOsc.stop(t + duration);
    setTimeout(() => { osc.disconnect(); attackOsc.disconnect(); gain.disconnect(); attackGain.disconnect(); }, duration * 1000 + 200);
  };
  const playChoirPad = (ctx: AudioContext, dest: AudioNode, freq: number, duration: number) => {
      const t = ctx.currentTime; const gain = ctx.createGain(); gain.connect(dest);
      gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(0.15, t + duration * 0.4); gain.gain.linearRampToValueAtTime(0, t + duration);
      [0.99, 1.01, 2.0].forEach(mult => { const osc = ctx.createOscillator(); osc.type = 'triangle'; osc.frequency.value = freq * mult; osc.connect(gain); osc.start(t); osc.stop(t + duration); });
      setTimeout(() => gain.disconnect(), duration * 1000 + 200);
  };
  const playBassNote = (ctx: AudioContext, dest: AudioNode, freq: number, duration: number) => {
    const t = ctx.currentTime; const osc = ctx.createOscillator(); osc.type = 'square'; osc.frequency.setValueAtTime(freq, t);
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.setValueAtTime(200, t); filter.frequency.linearRampToValueAtTime(100, t + 0.2);
    const gain = ctx.createGain(); gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(0.6, t + 0.05); gain.gain.linearRampToValueAtTime(0, t + duration);
    osc.connect(filter); filter.connect(gain); gain.connect(dest); osc.start(t); osc.stop(t + duration);
    setTimeout(() => { osc.disconnect(); filter.disconnect(); gain.disconnect(); }, duration * 1000 + 100);
  };
  const startSound = useCallback(() => {
    if (audioCtxRef.current) stopSound();
    const Ctx = window.AudioContext || (window as any).webkitAudioContext; const ctx = new Ctx(); audioCtxRef.current = ctx;
    const masterComp = ctx.createDynamicsCompressor(); masterComp.threshold.value = -24; masterComp.ratio.value = 12; masterComp.connect(ctx.destination);
    const masterVol = ctx.createGain(); masterVol.gain.value = 0.5; masterVol.connect(masterComp);
    const reverb = createReverb(ctx, 4); const reverbGain = ctx.createGain(); reverbGain.gain.value = 0.4; reverb.connect(reverbGain); reverbGain.connect(masterVol);
    const dryGain = ctx.createGain(); dryGain.gain.value = 0.7; dryGain.connect(masterVol);
    const noiseBuffer = createNoiseBuffer(ctx); const noiseSrc = ctx.createBufferSource(); noiseSrc.buffer = noiseBuffer; noiseSrc.loop = true;
    const noiseFilter = ctx.createBiquadFilter(); noiseFilter.type = 'lowpass'; noiseFilter.frequency.value = 400;
    const noiseGain = ctx.createGain(); noiseGain.gain.value = 0.02; 
    noiseSrc.connect(noiseFilter); noiseFilter.connect(noiseGain); noiseGain.connect(reverb); noiseSrc.start();
    const pianoBus = ctx.createGain(); pianoBus.connect(dryGain); pianoBus.connect(reverb);
    const choirBus = ctx.createGain(); choirBus.connect(reverb); 
    const bassBus = ctx.createGain(); bassBus.connect(dryGain); 
    const intervals = getScaleIntervals(config.scale || 'minor'); const root = config.baseFreq || 110;
    let beat = 0; const baseTempo = config.tempo || 60;
    const scheduleNext = () => {
        if (!audioCtxRef.current) return;
        const currentIsClimax = isClimax; const currentTempo = currentIsClimax ? baseTempo * 1.3 : baseTempo; const beatTime = 60 / currentTempo;
        if (beat % 4 === 0) { const bassNote = root / 2; playBassNote(ctx, bassBus, bassNote, beatTime * 2); if (currentIsClimax) setTimeout(() => playBassNote(ctx, bassBus, bassNote * 1.5, beatTime), beatTime * 1000 * 2.5); }
        if (beat % 8 === 0) { const chordRoot = root * intervals[0]; const chordFifth = root * intervals[4]; playChoirPad(ctx, choirBus, chordRoot, beatTime * 7); if (currentIsClimax) playChoirPad(ctx, choirBus, chordFifth, beatTime * 7); }
        const density = currentIsClimax ? 0.8 : 0.4;
        if (Math.random() < density) { const int = intervals[Math.floor(Math.random() * intervals.length)]; const octave = Math.random() > 0.8 ? 2 : 1; const note = root * int * octave; playPianoNote(ctx, pianoBus, note, beatTime * 2, currentIsClimax ? 1.0 : 0.6); if (currentIsClimax && Math.random() > 0.5) setTimeout(() => playPianoNote(ctx, pianoBus, note * 1.5, beatTime), beatTime * 500); }
        beat++; schedulerRef.current = window.setTimeout(scheduleNext, beatTime * 1000);
    };
    scheduleNext(); setIsPlaying(true); nodesRef.current = [masterVol, masterComp, reverb, pianoBus, choirBus, bassBus, noiseSrc, noiseGain];
  }, [config, isClimax]); 
  const stopSound = () => { if (schedulerRef.current) clearTimeout(schedulerRef.current); if (audioCtxRef.current) { audioCtxRef.current.close().catch(e => {}); audioCtxRef.current = null; } nodesRef.current = []; setIsPlaying(false); };
  const togglePlay = () => { if (isPlaying) stopSound(); else startSound(); };
  if (!active) return null;
  return (
    <div className={\`flex items-center gap-3 px-4 py-2 rounded-sm border backdrop-blur-md shadow-lg transition-all duration-500 z-20 font-serif \${isClimax ? 'bg-[#451a03]/80 border-amber-600' : 'bg-[#1c1917]/80 border-stone-600'}\`}>
      <button onClick={togglePlay} className={\`flex items-center gap-2 text-xs font-medium transition-all duration-300 \${isPlaying ? 'text-amber-500' : 'text-stone-400 hover:text-stone-200'}\`}>
        {isPlaying ? <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> : <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
      </button>
      <div className="flex flex-col items-start min-w-[60px]"><span className={\`text-[10px] uppercase tracking-widest leading-none mb-0.5 \${isClimax ? 'text-amber-300' : 'text-stone-400'}\`}>{isClimax ? 'CLIMAX' : 'MUSIC'}</span><span className="text-xs font-bold text-stone-200 uppercase tracking-wider max-w-[80px] truncate leading-none">{config.mood || 'Ambient'}</span></div>
      {isPlaying && (
        <div className="flex gap-0.5 items-end h-4 ml-1">
            <div className={\`w-0.5 rounded-t-sm animate-music-bar \${isClimax ? 'bg-amber-500' : 'bg-stone-500'}\`} style={{height: '40%', animationDelay: '0ms'}}></div>
            <div className={\`w-0.5 rounded-t-sm animate-music-bar \${isClimax ? 'bg-amber-500' : 'bg-stone-500'}\`} style={{height: '80%', animationDelay: '150ms'}}></div>
            <div className={\`w-0.5 rounded-t-sm animate-music-bar \${isClimax ? 'bg-amber-500' : 'bg-stone-500'}\`} style={{height: '50%', animationDelay: '300ms'}}></div>
        </div>
      )}
    </div>
  );
};
export default AmbientPlayer;`,

  'App.tsx': `import React, { useState, useEffect } from 'react';
import { GameStatus, Message, SoupData, GameConfig, SavedGame } from './types';
import { generateNewSoup, generateSoupImage, processGameTurn } from './services/geminiService';
import StartScreen from './components/StartScreen';
import SoupCard from './components/SoupCard';
import ChatArea from './components/ChatArea';
import GameSetup from './components/GameSetup';
import HistoryScreen from './components/HistoryScreen';
const STORAGE_KEY = 'turtle_soup_saves';
const INSPIRATION_KEY = 'turtle_soup_inspiration';
const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [soupData, setSoupData] = useState<SoupData | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loadingText, setLoadingText] = useState('');
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);
  const [questionCount, setQuestionCount] = useState(0);
  const [savedGames, setSavedGames] = useState<SavedGame[]>([]);
  const [inspiration, setInspiration] = useState<number>(3); 
  useEffect(() => {
    const storedSaves = localStorage.getItem(STORAGE_KEY);
    const storedInspiration = localStorage.getItem(INSPIRATION_KEY);
    if (storedSaves) { try { setSavedGames(JSON.parse(storedSaves)); } catch (e) { setSavedGames([]); } }
    if (storedInspiration) { const val = parseInt(storedInspiration, 10); if (!isNaN(val)) setInspiration(val); }
  }, []);
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(savedGames)); }, [savedGames]);
  useEffect(() => { localStorage.setItem(INSPIRATION_KEY, inspiration.toString()); }, [inspiration]);
  const handleSpendInspiration = (amount: number): boolean => { if (inspiration >= amount) { setInspiration(prev => prev - amount); return true; } return false; };
  const handleRevealHint = (index: number) => { if (soupData) { const newHints = [...soupData.hints]; newHints[index].isUnlocked = true; setSoupData({ ...soupData, hints: newHints }); } };
  const handleGoToSetup = () => { setStatus(GameStatus.SETUP); };
  const handleGoToHistory = () => { setStatus(GameStatus.HISTORY); };
  const handleDeleteGame = (id: string) => { if (window.confirm("确认销毁此份记忆档案吗？（不可逆）")) { setSavedGames(prev => { const updated = prev.filter(g => g.id !== id); return updated; }); } };
  const handleLoadGame = (save: SavedGame) => { setSoupData(save.soupData); setMessages(save.messages); setQuestionCount(save.questionCount); setGameConfig({ difficulty: save.soupData.difficulty, keywords: save.soupData.keywords, maxQuestions: save.maxQuestions }); if (save.isWon) setStatus(GameStatus.WON); else if (save.isLost) setStatus(GameStatus.LOST); else setStatus(GameStatus.PLAYING); };
  const saveCurrentGame = (currentSoup: SoupData, currentMessages: Message[], count: number, isWon: boolean, isLost: boolean) => {
    const save: SavedGame = { id: currentSoup.id, timestamp: Date.now(), soupData: currentSoup, messages: currentMessages, isWon, isLost, questionCount: count, maxQuestions: gameConfig?.maxQuestions };
    setSavedGames(prev => { const existingIndex = prev.findIndex(g => g.id === save.id); if (existingIndex >= 0) { const newSaves = [...prev]; newSaves[existingIndex] = save; return newSaves; } else { return [save, ...prev]; } });
  };
  const handleStartGame = async (config: GameConfig) => {
    setStatus(GameStatus.LOADING_INIT); setGameConfig(config); setLoadingText("正在构筑谜题骨架...");
    try {
      const newSoup = await generateNewSoup(config);
      if (newSoup.visualPrompt && newSoup.artStyle) {
          setLoadingText("正在绘制油画幻境...");
          try { const base64Image = await generateSoupImage(newSoup.visualPrompt, newSoup.artStyle); if (base64Image) { newSoup.imageUrl = base64Image; } } catch (imgError) {}
      }
      setSoupData(newSoup); setMessages([]); setQuestionCount(0); setStatus(GameStatus.PLAYING); saveCurrentGame(newSoup, [], 0, false, false);
    } catch (error) { setStatus(GameStatus.IDLE); alert("仪式失败，请检查网络或稍后重试。"); } finally { setLoadingText(""); }
  };
  const handleEndGame = () => { if (status === GameStatus.PLAYING && soupData) { saveCurrentGame(soupData, messages, questionCount, false, false); } setSoupData(null); setStatus(GameStatus.IDLE); };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!inputValue.trim() || status !== GameStatus.PLAYING || !soupData) return;
    const userQ = inputValue.trim(); setInputValue(''); 
    const newMessage: Message = { id: Date.now().toString(), role: 'user', content: userQ };
    const newMessages = [...messages, newMessage]; setMessages(newMessages);
    const newCount = questionCount + 1; setQuestionCount(newCount);
    setStatus(GameStatus.PROCESSING_TURN);
    try {
      const historySummary = newMessages.slice(-10).map(m => \`\${m.role}: \${m.content}\`).join('\\n');
      const result = await processGameTurn(soupData, userQ, historySummary);
      const isLimitReached = gameConfig?.maxQuestions ? newCount >= gameConfig.maxQuestions : false;
      const isLost = isLimitReached && !result.isSolved;
      let currentSoup = soupData;
      if (result.updatedSurface !== soupData.currentSurface || result.isSolved || isLost) { currentSoup = { ...soupData, currentSurface: (result.isSolved || isLost) ? soupData.fullStory : result.updatedSurface }; setSoupData(currentSoup); }
      let answerTag: Message['isAnswer'] = 'info'; if (result.answer === 'Yes') answerTag = 'yes'; else if (result.answer === 'No') answerTag = 'no'; else if (result.answer === 'Irrelevant') answerTag = 'irrelevant';
      let aiComment = result.comment; if (isLost) { aiComment += "\\n\\n[次数耗尽] 真相淹没在迷雾中。"; }
      const aiMessage: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: aiComment, isAnswer: answerTag };
      const updatedMessages = [...newMessages, aiMessage]; setMessages(updatedMessages);
      if (result.isSolved) { setStatus(GameStatus.WON); saveCurrentGame(currentSoup, updatedMessages, newCount, true, false); let reward = 1; if (soupData.difficulty === 'NORMAL') reward = 2; if (soupData.difficulty === 'HARD') reward = 3; setInspiration(prev => prev + reward); } 
      else if (isLost) { setStatus(GameStatus.LOST); saveCurrentGame(currentSoup, updatedMessages, newCount, false, true); } 
      else { setStatus(GameStatus.PLAYING); saveCurrentGame(currentSoup, updatedMessages, newCount, false, false); }
    } catch (error) { setMessages(prev => [...prev, { id: Date.now().toString(), role: 'system', content: "仪式中断（网络错误），请重试。" }]); setStatus(GameStatus.PLAYING); }
  };
  const isGameActive = status === GameStatus.PLAYING || status === GameStatus.WON || status === GameStatus.LOST || status === GameStatus.PROCESSING_TURN;
  return (
    <div className="flex flex-col h-[100dvh] bg-[#0c0a09] text-[#a8a29e] font-serif overflow-hidden">
      <header className="flex-none h-14 flex items-center px-4 justify-between z-20 bg-[#1c1917] border-b border-[#292524] shadow-md">
        <div className="flex items-center space-x-3">
          <button onClick={() => { if (isGameActive) handleEndGame(); else setStatus(GameStatus.IDLE); }} className="text-stone-500 hover:text-amber-500 transition-colors">
             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
          </button>
          <span className="font-bold text-lg tracking-widest text-[#d6d3d1] uppercase opacity-80" style={{ fontFamily: '"Crimson Text", serif' }}>Sea Turtle</span>
        </div>
        {isGameActive && (
          <div className="flex items-center gap-4 text-xs font-mono text-stone-500">
             <div className="flex items-center gap-2"><span>INSIGHT</span><span className="text-amber-600 font-bold">{inspiration}</span></div>
             {gameConfig?.maxQuestions && (<div className={\`\${questionCount >= gameConfig.maxQuestions ? 'text-red-500' : ''}\`}>TURN: {questionCount}/{gameConfig.maxQuestions}</div>)}
            <button onClick={handleEndGame} className="hover:text-stone-300 transition-colors border border-stone-800 px-2 py-1 rounded">SAVE</button>
          </div>
        )}
      </header>
      <main className="flex-1 overflow-hidden relative flex flex-col md:flex-row">
        {status === GameStatus.IDLE && (<div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0c0a09]"><StartScreen onStart={handleGoToSetup} onHistory={handleGoToHistory} isLoading={false} inspiration={inspiration} /></div>)}
        {status === GameStatus.LOADING_INIT && (<div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"><StartScreen onStart={()=>{}} onHistory={()=>{}} isLoading={true} inspiration={inspiration} loadingText={loadingText} /></div>)}
        {status === GameStatus.SETUP && (<div className="absolute inset-0 z-40 overflow-y-auto bg-[#0c0a09] bg-[url('https://www.transparenttextures.com/patterns/black-felt.png')]"><GameSetup onStart={handleStartGame} onBack={() => setStatus(GameStatus.IDLE)} /></div>)}
        {status === GameStatus.HISTORY && (<div className="absolute inset-0 z-40 overflow-hidden bg-[#0c0a09]"><HistoryScreen saves={savedGames} onLoadGame={handleLoadGame} onDeleteGame={handleDeleteGame} onBack={() => setStatus(GameStatus.IDLE)} /></div>)}
        {soupData && (
          <>
            <div className="flex-none h-[40%] md:h-full md:w-5/12 relative overflow-hidden flex flex-col border-b md:border-b-0 md:border-r border-[#292524] bg-[#1c1917] shadow-2xl z-20">
               <div className="flex-1 overflow-y-auto scrollbar-thin">
                   <div className="max-w-xl mx-auto h-full flex flex-col justify-start">
                     <SoupCard title={soupData.title} content={soupData.currentSurface} hints={soupData.hints} bgmConfig={soupData.bgmConfig} imageUrl={soupData.imageUrl} artStyle={soupData.artStyle} inspiration={inspiration} onSpendInspiration={handleSpendInspiration} onRevealHint={handleRevealHint} isWon={status === GameStatus.WON || status === GameStatus.LOST} />
                     {status === GameStatus.LOST && <div className="mt-4 mx-4 p-3 bg-red-950/30 border border-red-900/50 text-red-500 text-sm text-center font-serif tracking-widest">FAILED</div>}
                   </div>
               </div>
            </div>
            <div className="flex-1 flex flex-col h-[60%] md:h-full relative bg-[#0c0a09]">
              <ChatArea messages={messages} isLoading={status === GameStatus.PROCESSING_TURN} />
              <div className="flex-none p-3 md:p-5 border-t border-[#292524] bg-[#151413] pb-safe">
                 <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto flex items-stretch gap-0 border border-stone-700 rounded-sm overflow-hidden shadow-lg">
                    <div className="bg-[#1c1917] flex items-center px-3 text-stone-500 font-mono text-lg border-r border-stone-800 select-none">&gt;</div>
                    <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} disabled={status === GameStatus.WON || status === GameStatus.LOST || status === GameStatus.PROCESSING_TURN} placeholder={status === GameStatus.WON ? "" : status === GameStatus.LOST ? "" : "Type command..."} className="flex-1 bg-[#0c0a09] text-stone-200 px-4 py-4 focus:outline-none placeholder-stone-700 font-serif tracking-wide text-base" autoFocus enterKeyHint="send" autoComplete="off" />
                    <button type="submit" disabled={!inputValue.trim() || status === GameStatus.PROCESSING_TURN || status === GameStatus.WON || status === GameStatus.LOST} className="bg-[#1c1917] text-stone-400 px-5 hover:text-amber-500 hover:bg-[#292524] disabled:opacity-50 disabled:cursor-not-allowed transition-all border-l border-stone-800">ENTER</button>
                 </form>
                 {(status === GameStatus.WON || status === GameStatus.LOST) && (<div className="mt-2 text-center animate-fade-in"><button onClick={() => { setStatus(GameStatus.IDLE); setSoupData(null); }} className="text-stone-500 hover:text-stone-300 text-xs font-mono tracking-widest uppercase hover:underline">[ RETURN TO VOID ]</button></div>)}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};
export default App;`,

  'electron/main.js': `import { app, BrowserWindow } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function createWindow() {
  const win = new BrowserWindow({
    width: 1200, height: 900, title: "海龟汤幻境", backgroundColor: '#0c0a09',
    icon: path.join(__dirname, '../public/icon.png'),
    webPreferences: { nodeIntegration: false, contextIsolation: true },
    autoHideMenuBar: true,
  });
  const isDev = !app.isPackaged;
  if (isDev) { win.loadURL('http://localhost:5173'); } 
  else { win.loadFile(path.join(__dirname, '../dist/index.html')); }
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });`,
  
  '.env': `VITE_API_KEY=AIzaSyAA5TqVkXmKs_E7RzSW74u_I-gLC6fXe6E`
};

// --- Execution ---
console.log("🐢 开始构建海龟汤幻境...");

Object.entries(files).forEach(([filePath, content]) => {
  const fullPath = path.join(__dirname, filePath);
  const dir = path.dirname(fullPath);
  
  ensureDir(dir);
  fs.writeFileSync(fullPath, content);
  console.log(`✅ File created: ${filePath}`);
});

console.log("\\n🎉 构建完成！请依次运行以下命令启动：");
console.log("1. npm install");
console.log("2. npm run dev");
