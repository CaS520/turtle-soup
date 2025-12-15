import React, { useEffect, useState } from 'react';
import { BgmConfig, Hint } from '../types';
import AmbientPlayer from './AmbientPlayer';

interface SoupCardProps {
  title: string;
  content: string;
  isWon: boolean;
  hints: Hint[];
  bgmConfig?: BgmConfig;
  imageUrl?: string;
  artStyle?: string;
  inspiration: number;
  onSpendInspiration: (amount: number) => boolean;
  onRevealHint: (index: number) => void;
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
        const timer = setTimeout(() => {
            setDisplayedContent(content);
            setHighlight(false);
        }, 500); 
        return () => clearTimeout(timer);
    }
  }, [content, displayedContent]);

  const handleUnlockHint = (index: number) => {
      if (hints[index].isUnlocked) return;
      if (onSpendInspiration(1)) {
          onRevealHint(index);
      } else {
          alert("灵感不足！请通过破解谜题获取更多灵感。");
      }
  };

  return (
    <div className={`
      relative w-full max-w-2xl mx-auto flex flex-col h-full font-serif text-[#d6d3d1]
      transition-all duration-700
    `}>
      
      {/* --- Image Frame Area --- */}
      <div className="relative w-full aspect-video md:aspect-[2/1] mb-4 shrink-0 group select-none">
          {/* Heavy Frame Border */}
          <div className="absolute -inset-1 border-4 border-[#292524] shadow-2xl z-20 pointer-events-none"></div>
          
          {/* Image */}
          <div className="relative w-full h-full overflow-hidden bg-[#0c0a09]">
            {imageUrl ? (
               <>
                 <img 
                    src={imageUrl} 
                    alt="Mystery Scene" 
                    className="w-full h-full object-cover transition-transform duration-[40s] ease-linear scale-100 group-hover:scale-110 opacity-75 grayscale-[0.2]" 
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-[#1c1917] via-transparent to-transparent opacity-80 pointer-events-none"></div>
               </>
            ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#1c1917] text-stone-700 italic">
                    <span className="animate-pulse tracking-widest text-xs">VISUALIZING...</span>
                </div>
            )}
          </div>

          {/* Title Overlay */}
          <div className="absolute bottom-2 left-4 right-4 z-30">
             <h2 className="text-3xl font-bold text-[#e7e5e4] tracking-tight drop-shadow-md font-serif">
                {title}
             </h2>
             {artStyle && <div className="h-0.5 w-10 bg-amber-800 mt-1 mb-1"></div>}
          </div>

          {/* BGM Player Positioned absolute */}
          {bgmConfig && (
              <div className="absolute top-3 right-3 z-40">
                <AmbientPlayer config={bgmConfig} active={true} isClimax={isWon} />
              </div>
          )}
      </div>

      {/* --- Text Content Area (Scrollable) --- */}
      <div className={`
         flex-1 relative bg-[#1c1917] border-x border-[#292524] shadow-inner overflow-hidden flex flex-col
      `}>
         {/* Texture Overlay for Paper feel */}
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/ag-square.png')] opacity-5 pointer-events-none"></div>

         <div className={`
             flex-1 overflow-y-auto scrollbar-thin px-6 py-4 relative z-10 text-lg leading-loose
             transition-opacity duration-500
             ${highlight ? 'opacity-0 blur-sm' : 'opacity-100 blur-0'}
         `}>
             <div className="prose prose-invert prose-stone max-w-none">
                {/* Drop Cap Logic for first paragraph */}
                {displayedContent.split('\n').map((line, i) => {
                    if (!line.trim()) return <br key={i}/>;
                    if (i === 0 && !isWon) {
                        return (
                            <p key={i} className="first-letter:text-5xl first-letter:font-bold first-letter:text-amber-800 first-letter:mr-3 first-letter:float-left text-stone-300">
                                {line}
                            </p>
                        )
                    }
                    return <p key={i} className="text-stone-300/90 mb-4">{line}</p>
                })}
             </div>
             
             {isWon && (
                <div className="mt-8 text-center animate-fade-in border-t border-amber-900/30 pt-4">
                    <span className="font-serif italic text-amber-600 text-sm tracking-widest">
                        ~ FIN ~
                    </span>
                </div>
             )}
         </div>

         {/* --- Hints Footer --- */}
         {!isWon && (
           <div className="flex-none p-4 border-t border-stone-800/50 relative z-10 bg-[#151413]">
              <div className="flex justify-between items-center text-xs text-stone-500">
                 <button 
                    onClick={() => setShowHints(!showHints)}
                    className="flex items-center gap-2 hover:text-amber-500 transition-colors group"
                 >
                    <span className="text-lg group-hover:rotate-90 transition-transform">✛</span>
                    <span className="uppercase tracking-widest font-bold">Clues ({hints.filter(h=>!h.isUnlocked).length})</span>
                 </button>
                 
                 <div className="flex items-center gap-2 text-stone-600">
                     <span>INSIGHT:</span>
                     <span className="font-bold text-amber-700">{inspiration}</span>
                 </div>
              </div>

              {showHints && (
                  <div className="mt-4 space-y-2 animate-fade-in">
                      {hints.map((hint, idx) => (
                          <div key={idx} className="relative group">
                              <div className={`p-3 border ${hint.isUnlocked ? 'border-amber-900/30 bg-amber-950/10' : 'border-stone-800 bg-stone-900/50'} rounded-sm flex items-center justify-between`}>
                                  <div className="flex-1 pr-4">
                                      {hint.isUnlocked ? (
                                          <span className="text-amber-100/90 text-sm font-serif italic">{hint.content}</span>
                                      ) : (
                                          <span className="text-stone-700 text-xs tracking-widest blur-[1px]">LOCKED MEMORY FRAGMENT</span>
                                      )}
                                  </div>
                                  {!hint.isUnlocked && (
                                      <button 
                                        onClick={() => handleUnlockHint(idx)}
                                        className="text-[10px] px-2 py-1 bg-[#292524] hover:bg-amber-900 text-stone-400 hover:text-amber-100 transition-colors border border-stone-700"
                                      >
                                          UNLOCK (-1)
                                      </button>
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

export default SoupCard;