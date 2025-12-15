export enum GameStatus {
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
  content: string; // The actual clue text
  isUnlocked: boolean; // UI state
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

// Global User State
export interface UserState {
  inspiration: number; // Currency for hints
}