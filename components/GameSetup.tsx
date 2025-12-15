import React, { useState, useEffect } from 'react';
import { Difficulty, GameConfig } from '../types';
import { generateThemes } from '../services/geminiService';

interface GameSetupProps {
  onStart: (config: GameConfig) => void;
  onBack: () => void;
}

const GameSetup: React.FC<GameSetupProps> = ({ onStart, onBack }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('NORMAL');
  const [availableThemes, setAvailableThemes] = useState<string[]>([]);
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);
  const [isLoadingThemes, setIsLoadingThemes] = useState(false);
  const [customTheme, setCustomTheme] = useState('');

  useEffect(() => {
    loadThemes();
  }, []);

  const loadThemes = async () => {
    setIsLoadingThemes(true);
    try {
      const themes = await generateThemes();
      setAvailableThemes(themes);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingThemes(false);
    }
  };

  const toggleTheme = (theme: string) => {
      setSelectedThemes(prev => {
          if (prev.includes(theme)) return prev.filter(t => t !== theme);
          if (prev.length >= 3) return prev; // Limit to 3 for sanity
          return [...prev, theme];
      });
  };

  const handleStart = () => {
    const keywords = [...selectedThemes];
    if (customTheme.trim()) keywords.push(customTheme.trim());

    // Hard mode default question limit
    const maxQuestions = difficulty === 'HARD' ? 15 : undefined;

    onStart({
      difficulty,
      keywords,
      maxQuestions
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-full p-6 animate-fade-in w-full max-w-2xl mx-auto font-serif">
      <div className="bg-[#1c1917] w-full p-8 rounded-sm shadow-2xl border-2 border-[#44403c] relative overflow-hidden">
        {/* Decorative corners */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-700"></div>
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-amber-700"></div>
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-amber-700"></div>
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-amber-700"></div>

        <h2 className="text-3xl font-bold text-[#e7e5e4] mb-8 text-center tracking-wide border-b border-stone-800 pb-4">
            幻境构建
        </h2>

        {/* Difficulty Selection */}
        <div className="mb-10">
          <label className="block text-sm font-bold text-amber-700/80 mb-4 uppercase tracking-widest text-center">选择难度</label>
          <div className="flex justify-center gap-6">
            {(['EASY', 'NORMAL', 'HARD'] as Difficulty[]).map((diff) => (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={`
                  w-24 h-24 rounded-full border-4 transition-all duration-300 flex items-center justify-center font-bold text-lg relative
                  ${difficulty === diff 
                    ? 'border-amber-600 bg-[#292524] text-amber-100 shadow-[0_0_20px_rgba(217,119,6,0.2)] scale-110' 
                    : 'border-stone-700 bg-transparent text-stone-500 hover:border-stone-500'
                  }
                `}
              >
                {diff === 'EASY' && '简单'}
                {diff === 'NORMAL' && '普通'}
                {diff === 'HARD' && '困难'}
                {difficulty === diff && (
                    <div className="absolute -bottom-8 w-full text-center text-[10px] text-amber-500/70 whitespace-nowrap">
                        {diff === 'HARD' ? '限制15次提问' : diff === 'EASY' ? '简单逻辑' : '标准体验'}
                    </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Keyword Selection */}
        <div className="mb-10">
          <div className="flex justify-between items-center mb-4">
             <label className="block text-sm font-bold text-amber-700/80 uppercase tracking-widest">
                 汤底元素 (可选多项)
             </label>
             <button 
                onClick={loadThemes} 
                disabled={isLoadingThemes}
                className="text-xs text-amber-600 hover:text-amber-400 flex items-center transition-colors"
             >
               <svg className={`w-3 h-3 mr-1 ${isLoadingThemes ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
               </svg>
               重置符文
             </button>
          </div>
          
          <div className="flex flex-wrap gap-3 mb-5 min-h-[80px]">
            {isLoadingThemes ? (
               <div className="text-stone-600 text-sm w-full text-center py-4 italic">命运正在编织...</div>
            ) : (
              availableThemes.map((theme) => (
                <button
                  key={theme}
                  onClick={() => toggleTheme(theme)}
                  className={`
                    px-4 py-2 rounded-sm text-sm border transition-all duration-300 relative overflow-hidden group
                    ${selectedThemes.includes(theme)
                      ? 'bg-amber-900/40 border-amber-600 text-amber-100' 
                      : 'bg-[#292524] border-stone-700 text-stone-400 hover:border-stone-500'
                    }
                  `}
                >
                  <span className="relative z-10">{theme}</span>
                  {selectedThemes.includes(theme) && <div className="absolute inset-0 bg-amber-600/10 z-0"></div>}
                </button>
              ))
            )}
          </div>

          <input
            type="text"
            placeholder="或者铭刻你的自定义元素..."
            value={customTheme}
            onChange={(e) => setCustomTheme(e.target.value)}
            className="w-full bg-[#0c0a09] border border-stone-700 rounded-sm px-4 py-3 text-stone-200 focus:outline-none focus:border-amber-700 transition-colors text-sm placeholder-stone-700 font-serif"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            onClick={onBack}
            className="flex-1 py-3 text-stone-500 hover:text-stone-300 transition-colors font-serif"
          >
            离开
          </button>
          <button
            onClick={handleStart}
            className="flex-1 py-4 bg-[#451a03] text-amber-100 font-bold border border-amber-900/50 hover:bg-[#78350f] hover:border-amber-500 transition-all shadow-lg"
          >
            开始仪式
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameSetup;