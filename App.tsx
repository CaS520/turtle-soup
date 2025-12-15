import React, { useState, useEffect } from 'react';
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
  
  // Game Configuration State
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);
  const [questionCount, setQuestionCount] = useState(0);

  // Storage State
  const [savedGames, setSavedGames] = useState<SavedGame[]>([]);
  const [inspiration, setInspiration] = useState<number>(3); 

  // Mobile Tab State: 'soup' (Puzzle/Image) or 'chat' (Interaction)
  const [mobileTab, setMobileTab] = useState<'soup' | 'chat'>('soup');
  const [hasNewSoupUpdate, setHasNewSoupUpdate] = useState(false);

  // Load saves and inspiration on mount
  useEffect(() => {
    const storedSaves = localStorage.getItem(STORAGE_KEY);
    const storedInspiration = localStorage.getItem(INSPIRATION_KEY);
    
    if (storedSaves) {
      try {
        setSavedGames(JSON.parse(storedSaves));
      } catch (e) {
        console.error("Failed to parse saves", e);
        setSavedGames([]);
      }
    }

    if (storedInspiration) {
      const val = parseInt(storedInspiration, 10);
      if (!isNaN(val)) setInspiration(val);
    }
  }, []);

  // Persist State
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedGames));
  }, [savedGames]);

  useEffect(() => {
    localStorage.setItem(INSPIRATION_KEY, inspiration.toString());
  }, [inspiration]);

  // --- Actions ---

  const handleSpendInspiration = (amount: number): boolean => {
      if (inspiration >= amount) {
          setInspiration(prev => prev - amount);
          return true;
      }
      return false;
  };

  const handleRevealHint = (index: number) => {
      if (soupData) {
          const newHints = [...soupData.hints];
          newHints[index].isUnlocked = true;
          setSoupData({ ...soupData, hints: newHints });
      }
  };

  const handleGoToSetup = () => {
    setStatus(GameStatus.SETUP);
  };

  const handleGoToHistory = () => {
    setStatus(GameStatus.HISTORY);
  };

  const handleDeleteGame = (id: string) => {
    // Confirm dialog
    if (window.confirm("确认销毁此份记忆档案吗？（不可逆）")) {
      setSavedGames(prev => {
        const updated = prev.filter(g => g.id !== id);
        return updated;
      });
    }
  };

  const handleLoadGame = (save: SavedGame) => {
    setSoupData(save.soupData);
    setMessages(save.messages);
    setQuestionCount(save.questionCount);
    
    setGameConfig({
      difficulty: save.soupData.difficulty,
      keywords: save.soupData.keywords,
      maxQuestions: save.maxQuestions
    });

    if (save.isWon) setStatus(GameStatus.WON);
    else if (save.isLost) setStatus(GameStatus.LOST);
    else setStatus(GameStatus.PLAYING);
    
    // Reset tabs
    setMobileTab('soup');
  };

  const saveCurrentGame = (currentSoup: SoupData, currentMessages: Message[], count: number, isWon: boolean, isLost: boolean) => {
    const save: SavedGame = {
      id: currentSoup.id,
      timestamp: Date.now(),
      soupData: currentSoup,
      messages: currentMessages,
      isWon,
      isLost,
      questionCount: count,
      maxQuestions: gameConfig?.maxQuestions
    };

    setSavedGames(prev => {
      const existingIndex = prev.findIndex(g => g.id === save.id);
      if (existingIndex >= 0) {
        const newSaves = [...prev];
        newSaves[existingIndex] = save;
        return newSaves;
      } else {
        return [save, ...prev];
      }
    });
  };

  const handleStartGame = async (config: GameConfig) => {
    setStatus(GameStatus.LOADING_INIT);
    setGameConfig(config);
    setLoadingText("正在构筑谜题骨架...");
    
    try {
      // 1. Generate text content
      const newSoup = await generateNewSoup(config);
      
      // 2. Generate Image immediately so it's ready on start
      if (newSoup.visualPrompt && newSoup.artStyle) {
          setLoadingText("正在绘制油画幻境...");
          try {
            const base64Image = await generateSoupImage(newSoup.visualPrompt, newSoup.artStyle);
            if (base64Image) {
                newSoup.imageUrl = base64Image;
            }
          } catch (imgError) {
            console.error("Image generation failed silently", imgError);
          }
      }

      setSoupData(newSoup);
      setMessages([]); 
      setQuestionCount(0);
      setStatus(GameStatus.PLAYING);
      setMobileTab('soup'); // Start on the story tab
      
      // Save initial state
      saveCurrentGame(newSoup, [], 0, false, false);

    } catch (error) {
      console.error("Error starting game", error);
      setStatus(GameStatus.IDLE);
      alert("仪式失败，请检查网络或稍后重试。");
    } finally {
      setLoadingText("");
    }
  };

  const handleEndGame = () => {
    if (status === GameStatus.PLAYING && soupData) {
       saveCurrentGame(soupData, messages, questionCount, false, false);
    }
    setSoupData(null);
    setStatus(GameStatus.IDLE);
  };

  // --- Game Loop ---

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || status !== GameStatus.PLAYING || !soupData) return;

    const userQ = inputValue.trim();
    setInputValue(''); 
    
    // Add user message
    const newMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userQ
    };
    
    const newMessages = [...messages, newMessage];
    setMessages(newMessages);
    const newCount = questionCount + 1;
    setQuestionCount(newCount);

    setStatus(GameStatus.PROCESSING_TURN);

    try {
      const historySummary = newMessages.slice(-10).map(m => `${m.role}: ${m.content}`).join('\n');
      const result = await processGameTurn(soupData, userQ, historySummary);

      // Check if Limit Reached AND Not Solved
      const isLimitReached = gameConfig?.maxQuestions ? newCount >= gameConfig.maxQuestions : false;
      const isLost = isLimitReached && !result.isSolved;

      // Update Soup Surface
      let currentSoup = soupData;
      if (result.updatedSurface !== soupData.currentSurface || result.isSolved || isLost) {
        currentSoup = { 
          ...soupData, 
          currentSurface: (result.isSolved || isLost) ? soupData.fullStory : result.updatedSurface 
        };
        setSoupData(currentSoup);
        
        // Notify mobile user that story updated if they are on chat tab
        if (result.updatedSurface !== soupData.currentSurface) {
             setHasNewSoupUpdate(true);
        }
      }

      // Determine answer tag
      let answerTag: Message['isAnswer'] = 'info';
      if (result.answer === 'Yes') answerTag = 'yes';
      else if (result.answer === 'No') answerTag = 'no';
      else if (result.answer === 'Irrelevant') answerTag = 'irrelevant';

      let aiComment = result.comment;
      if (isLost) {
        aiComment += "\n\n[次数耗尽] 真相淹没在迷雾中。";
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiComment,
        isAnswer: answerTag
      };

      const updatedMessages = [...newMessages, aiMessage];
      setMessages(updatedMessages);

      // Status Update
      if (result.isSolved) {
        setStatus(GameStatus.WON);
        setMobileTab('soup'); // Switch to story to see the full truth
        saveCurrentGame(currentSoup, updatedMessages, newCount, true, false);
        
        // Reward Logic
        let reward = 1;
        if (soupData.difficulty === 'NORMAL') reward = 2;
        if (soupData.difficulty === 'HARD') reward = 3;
        setInspiration(prev => prev + reward);

      } else if (isLost) {
        setStatus(GameStatus.LOST);
        setMobileTab('soup'); // Switch to story to see truth
        saveCurrentGame(currentSoup, updatedMessages, newCount, false, true);
      } else {
        setStatus(GameStatus.PLAYING);
        saveCurrentGame(currentSoup, updatedMessages, newCount, false, false);
      }

    } catch (error) {
      console.error("Turn error", error);
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        role: 'system', 
        content: "仪式中断（网络错误），请重试。" 
      }]);
      setStatus(GameStatus.PLAYING);
    }
  };

  // --- Render ---

  const isGameActive = status === GameStatus.PLAYING || status === GameStatus.WON || status === GameStatus.LOST || status === GameStatus.PROCESSING_TURN;

  return (
    <div className="flex flex-col h-[100dvh] bg-[#0c0a09] text-[#a8a29e] font-serif overflow-hidden">
      
      {/* Header */}
      <header className="flex-none h-14 flex items-center px-4 justify-between z-20 bg-[#1c1917] border-b border-[#292524] shadow-md">
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => {
                if (isGameActive) handleEndGame();
                else setStatus(GameStatus.IDLE);
            }}
            className="text-stone-500 hover:text-amber-500 transition-colors"
          >
             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
             </svg>
          </button>
          
          {/* Mobile Tab Switcher (Replaces Title on Mobile when Game is Active) */}
          {isGameActive ? (
            <div className="flex md:hidden bg-[#0c0a09] border border-stone-800 rounded-md p-1 gap-1">
                <button
                   onClick={() => {
                     setMobileTab('soup');
                     setHasNewSoupUpdate(false);
                   }}
                   className={`px-3 py-1 text-xs font-bold rounded-sm transition-colors relative ${mobileTab === 'soup' ? 'bg-[#292524] text-amber-500 shadow-sm' : 'text-stone-500'}`}
                >
                  汤面
                  {hasNewSoupUpdate && mobileTab !== 'soup' && (
                     <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-600 rounded-full animate-pulse"></span>
                  )}
                </button>
                <button
                   onClick={() => setMobileTab('chat')}
                   className={`px-3 py-1 text-xs font-bold rounded-sm transition-colors ${mobileTab === 'chat' ? 'bg-[#292524] text-amber-500 shadow-sm' : 'text-stone-500'}`}
                >
                  审讯
                </button>
            </div>
          ) : (
            <span className="font-bold text-lg tracking-widest text-[#d6d3d1] uppercase opacity-80 md:block hidden" style={{ fontFamily: '"Crimson Text", serif' }}>
                Sea Turtle
            </span>
          )}

          {/* Desktop Title */}
          <span className="font-bold text-lg tracking-widest text-[#d6d3d1] uppercase opacity-80 md:block hidden" style={{ fontFamily: '"Crimson Text", serif' }}>
            Sea Turtle
          </span>
        </div>
        
        {isGameActive && (
          <div className="flex items-center gap-2 md:gap-4 text-xs font-mono text-stone-500">
             <div className="flex items-center gap-1 md:gap-2">
                 <span className="hidden md:inline">INSIGHT</span>
                 <svg className="w-3 h-3 md:hidden text-amber-600" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" /></svg>
                 <span className="text-amber-600 font-bold">{inspiration}</span>
             </div>
             
             {gameConfig?.maxQuestions && (
               <div className={`${questionCount >= gameConfig.maxQuestions ? 'text-red-500' : ''} border-l border-stone-800 pl-2`}>
                 <span className="hidden md:inline">TURN: </span>
                 {questionCount}/{gameConfig.maxQuestions}
               </div>
             )}
             
            <button 
              onClick={handleEndGame}
              className="hidden md:block hover:text-stone-300 transition-colors border border-stone-800 px-2 py-1 rounded ml-2"
            >
              SAVE
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative flex flex-col md:flex-row">
        
        {/* Navigation / Overlays */}
        {status === GameStatus.IDLE && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0c0a09]">
            <StartScreen 
              onStart={handleGoToSetup} 
              onHistory={handleGoToHistory} 
              isLoading={false}
              inspiration={inspiration}
            />
          </div>
        )}

        {status === GameStatus.LOADING_INIT && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
             <StartScreen 
               onStart={()=>{}} 
               onHistory={()=>{}} 
               isLoading={true} 
               inspiration={inspiration}
               loadingText={loadingText}
             />
          </div>
        )}

        {status === GameStatus.SETUP && (
          <div className="absolute inset-0 z-40 overflow-y-auto bg-[#0c0a09] bg-[url('https://www.transparenttextures.com/patterns/black-felt.png')]">
            <GameSetup onStart={handleStartGame} onBack={() => setStatus(GameStatus.IDLE)} />
          </div>
        )}

        {status === GameStatus.HISTORY && (
          <div className="absolute inset-0 z-40 overflow-hidden bg-[#0c0a09]">
            <HistoryScreen 
              saves={savedGames} 
              onLoadGame={handleLoadGame} 
              onDeleteGame={handleDeleteGame}
              onBack={() => setStatus(GameStatus.IDLE)} 
            />
          </div>
        )}

        {/* Active Game Layout */}
        {soupData && (
          <>
            {/* 
                LEFT/TOP PANEL: Soup Surface (Story & Image) 
                Mobile: Full width/height when tab is 'soup'. Hidden otherwise.
                Desktop: Always visible, 5/12 width.
            */}
            <div className={`
                md:w-5/12 md:flex md:flex-col md:relative md:border-r border-[#292524] bg-[#1c1917] shadow-2xl z-20
                ${mobileTab === 'soup' ? 'flex flex-col w-full h-full absolute inset-0 z-30' : 'hidden'}
            `}>
               <div className="flex-1 overflow-y-auto scrollbar-thin">
                   <div className="max-w-xl mx-auto h-full flex flex-col justify-start pb-20 md:pb-0">
                     <SoupCard 
                        title={soupData.title} 
                        content={soupData.currentSurface} 
                        hints={soupData.hints}
                        bgmConfig={soupData.bgmConfig}
                        imageUrl={soupData.imageUrl}
                        artStyle={soupData.artStyle}
                        inspiration={inspiration}
                        onSpendInspiration={handleSpendInspiration}
                        onRevealHint={handleRevealHint}
                        isWon={status === GameStatus.WON || status === GameStatus.LOST}
                     />
                     {status === GameStatus.LOST && (
                        <div className="mt-4 mx-4 p-3 bg-red-950/30 border border-red-900/50 text-red-500 text-sm text-center font-serif tracking-widest mb-8">
                          FAILED
                        </div>
                     )}
                   </div>
               </div>
            </div>

            {/* 
                RIGHT/BOTTOM PANEL: Chat 
                Mobile: Full width/height when tab is 'chat'. Hidden otherwise.
                Desktop: Always visible, flex-1.
            */}
            <div className={`
                md:flex-1 md:flex md:flex-col md:relative bg-[#0c0a09]
                ${mobileTab === 'chat' ? 'flex flex-col w-full h-full absolute inset-0 z-30' : 'hidden'}
            `}>
              
              <ChatArea 
                messages={messages} 
                isLoading={status === GameStatus.PROCESSING_TURN} 
              />

              <div className="flex-none p-3 md:p-5 border-t border-[#292524] bg-[#151413] pb-safe">
                 <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto flex items-stretch gap-0 border border-stone-700 rounded-sm overflow-hidden shadow-lg">
                    {/* Input Decoration */}
                    <div className="bg-[#1c1917] flex items-center px-3 text-stone-500 font-mono text-lg border-r border-stone-800 select-none">
                        &gt;
                    </div>

                    <input
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      disabled={status === GameStatus.WON || status === GameStatus.LOST || status === GameStatus.PROCESSING_TURN}
                      placeholder={
                        status === GameStatus.WON ? "" : 
                        status === GameStatus.LOST ? "" :
                        "Type command..."
                      }
                      className="flex-1 bg-[#0c0a09] text-stone-200 px-4 py-4 focus:outline-none placeholder-stone-700 font-serif tracking-wide text-base min-w-0"
                      autoFocus
                      enterKeyHint="send"
                      autoComplete="off"
                    />

                    <button
                      type="submit"
                      disabled={!inputValue.trim() || status === GameStatus.PROCESSING_TURN || status === GameStatus.WON || status === GameStatus.LOST}
                      className="bg-[#1c1917] text-stone-400 px-4 md:px-5 hover:text-amber-500 hover:bg-[#292524] disabled:opacity-50 disabled:cursor-not-allowed transition-all border-l border-stone-800 whitespace-nowrap"
                    >
                      ENTER
                    </button>
                 </form>
                 
                 {(status === GameStatus.WON || status === GameStatus.LOST) && (
                   <div className="mt-2 text-center animate-fade-in">
                     <button 
                       onClick={() => {
                         setStatus(GameStatus.IDLE);
                         setSoupData(null);
                       }}
                       className="text-stone-500 hover:text-stone-300 text-xs font-mono tracking-widest uppercase hover:underline"
                     >
                       [ RETURN TO VOID ]
                     </button>
                   </div>
                 )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default App;