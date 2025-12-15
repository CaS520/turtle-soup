import React, { useEffect, useState } from 'react';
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
      // 1. Check local storage
      const cached = localStorage.getItem(BG_STORAGE_KEY);
      if (cached) {
        setBgImage(cached);
        return;
      }

      // 2. Generate if missing
      setIsGeneratingBg(true);
      try {
        const newBg = await generateHomepageBackground();
        if (newBg) {
          setBgImage(newBg);
          try {
            localStorage.setItem(BG_STORAGE_KEY, newBg);
          } catch (e) {
            console.warn("Quota exceeded for local storage, not caching bg.");
          }
        } else {
           // Fallback if API fails
           setBgImage("https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?q=80&w=2000&auto=format&fit=crop");
        }
      } catch (e) {
         setBgImage("https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?q=80&w=2000&auto=format&fit=crop");
      } finally {
        setIsGeneratingBg(false);
      }
    };

    initBackground();
  }, []);

  // Use the fallback/generated image or a solid dark color while loading
  const backgroundStyle = bgImage ? { backgroundImage: `url(${bgImage})` } : {};

  return (
    <div className="relative flex flex-col items-center justify-center h-[100dvh] w-full overflow-hidden bg-[#0a0f0d]">
      
      {/* --- Background Layer --- */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000"
        style={backgroundStyle}
      >
          {/* Overlay for better text legibility & atmosphere */}
          <div className="absolute inset-0 bg-black/40 mix-blend-multiply"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60"></div>
          
          {/* Vignette */}
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/20 to-black/90"></div>
      </div>

      {/* --- Loading State for Background Generation --- */}
      {isGeneratingBg && !bgImage && (
         <div className="absolute inset-0 z-20 flex items-center justify-center bg-black text-stone-500 font-serif tracking-widest flex-col gap-4">
             <div className="w-12 h-12 border-t-2 border-l-2 border-stone-600 rounded-full animate-spin"></div>
             <p className="animate-pulse">正在构筑祭坛幻境...</p>
         </div>
      )}

      {/* --- UI Layer --- */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-md px-8 animate-fade-in">
        
        {/* Title Area: "海龟汤幻境" Art Text */}
        <div className="mb-20 text-center relative group cursor-default">
            {/* Glow behind text */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-amber-900/20 blur-[60px] rounded-full"></div>
            
            <h1 className="relative font-serif font-black text-7xl md:text-8xl text-transparent bg-clip-text tracking-widest"
                style={{ 
                   backgroundImage: 'linear-gradient(to bottom, #fef3c7, #b45309, #451a03)',
                   filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.8))',
                   fontFamily: '"Crimson Text", serif',
                   WebkitTextStroke: '1px rgba(251, 191, 36, 0.2)'
                }}>
               <span className="block mb-2 scale-110">海龟汤</span>
               <span className="block text-5xl md:text-6xl text-amber-700 mix-blend-screen" 
                     style={{ textShadow: '0 0 20px rgba(217, 119, 6, 0.6)' }}>
                  幻境
               </span>
            </h1>
            
            {/* Decorative Lines */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-32 h-[2px] bg-gradient-to-r from-transparent via-amber-800 to-transparent"></div>
        </div>

        {/* Buttons */}
        <div className="w-full space-y-6">
          <button
            onClick={onStart}
            disabled={isLoading || isGeneratingBg}
            className={`
              w-full py-5 text-xl font-bold text-[#fef3c7] transition-all duration-500 font-serif tracking-[0.3em]
              bg-gradient-to-r from-[#1c1917]/90 via-[#292524]/90 to-[#1c1917]/90
              backdrop-blur-sm
              border-y border-amber-900/50
              shadow-[0_10px_30px_rgba(0,0,0,0.5)]
              hover:text-white hover:border-amber-500 hover:shadow-[0_0_30px_rgba(217,119,6,0.2)] hover:scale-[1.02]
              disabled:opacity-50 disabled:cursor-not-allowed
              group relative overflow-hidden
            `}
          >
            {/* Hover Shine */}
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
      
      {/* Footer Info */}
      <div className="absolute bottom-8 flex flex-col items-center gap-2 text-stone-600 font-serif text-[10px] tracking-widest z-10 pointer-events-none mix-blend-screen">
         <span className="text-xl animate-pulse text-amber-900">✦</span>
         <span>INSIGHT: {inspiration}</span>
      </div>
    </div>
  );
};

export default StartScreen;