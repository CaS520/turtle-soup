import React from 'react';
import { SavedGame } from '../types';

interface HistoryScreenProps {
  saves: SavedGame[];
  onLoadGame: (save: SavedGame) => void;
  onDeleteGame: (id: string) => void;
  onBack: () => void;
}

const HistoryScreen: React.FC<HistoryScreenProps> = ({ saves, onLoadGame, onDeleteGame, onBack }) => {
  
  // Sort by newest first
  const sortedSaves = [...saves].sort((a, b) => b.timestamp - a.timestamp);

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleString('zh-CN', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0f0d] animate-fade-in p-4 md:p-8 overflow-hidden font-serif">
      <div className="flex-none flex items-center justify-between mb-8 max-w-4xl mx-auto w-full border-b border-emerald-900/30 pb-4">
        <h2 className="text-3xl font-bold text-[#d1d5db] flex items-center tracking-wider text-shadow">
          <span className="text-emerald-800 mr-3 text-2xl">✦</span>
          档案记录
        </h2>
        <button onClick={onBack} className="text-stone-600 hover:text-stone-300 transition-colors text-lg font-bold">
          [ 返回 ]
        </button>
      </div>

      <div className="flex-1 overflow-y-auto w-full max-w-4xl mx-auto space-y-4 pr-2 scrollbar-thin">
        {sortedSaves.length === 0 ? (
          <div className="text-center text-stone-700 mt-20 flex flex-col items-center">
            <div className="text-6xl mb-6 opacity-20">📜</div>
            <p className="text-2xl mb-2 font-bold text-stone-600">空无一物</p>
            <p className="text-sm italic">这里只有深渊的回响...</p>
          </div>
        ) : (
          sortedSaves.map((save) => (
            <div 
              key={save.id} 
              className="flex items-stretch bg-[#111814] rounded-sm overflow-hidden border border-emerald-900/20 transition-all duration-300 shadow-lg hover:shadow-[0_0_15px_rgba(6,78,59,0.3)] hover:border-emerald-800/50 group"
            >
              {/* --- Main Clickable Area (Load Game) --- */}
              <div 
                onClick={() => onLoadGame(save)}
                className="flex-1 p-5 cursor-pointer relative hover:bg-[#15201b] transition-colors select-none"
              >
                 <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-stone-300 group-hover:text-emerald-100 transition-colors">
                        {save.soupData.title || "无名篇章"}
                    </h3>
                    <div className="flex flex-col items-end gap-1">
                        <span className={`text-[10px] px-2 py-0.5 border font-bold uppercase tracking-wider ${
                            save.isWon ? 'border-emerald-800 text-emerald-600' : 
                            save.isLost ? 'border-red-900 text-red-800' :
                            'border-stone-800 text-stone-600'
                        }`}>
                            {save.isWon ? '已破解' : save.isLost ? '迷失' : '进行中'}
                        </span>
                    </div>
                 </div>

                 <p className="text-stone-600 text-sm line-clamp-1 mb-3 italic font-serif opacity-80">
                    "{save.soupData.currentSurface.substring(0, 50)}..."
                 </p>

                 <div className="flex items-center gap-4 text-xs text-stone-700 font-mono">
                    <span>{formatDate(save.timestamp)}</span>
                    <span>Steps: {save.questionCount}</span>
                    <span className="text-stone-800">|</span>
                    <span className={`${
                         save.soupData.difficulty === 'HARD' ? 'text-red-900' :
                         save.soupData.difficulty === 'EASY' ? 'text-emerald-900' : 'text-stone-600'
                    }`}>
                        {save.soupData.difficulty}
                    </span>
                 </div>
              </div>

              {/* --- Dedicated Delete Zone --- 
                  Fixed: Using a button with explicit onClick handler and preventDefault/stopPropagation
                  to ensure it works independently of the parent div.
              */}
              <button
                type="button"
                className="w-20 bg-[#0c0f0d] border-l border-emerald-900/20 flex flex-col items-center justify-center text-stone-700 hover:text-red-400 hover:bg-red-950/20 transition-colors cursor-pointer active:bg-red-950/40 z-10"
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log("Deleting:", save.id);
                    onDeleteGame(save.id);
                }}
                title="销毁档案"
              >
                  <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span className="text-[9px] uppercase tracking-wider font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                      DELETE
                  </span>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryScreen;