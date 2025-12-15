import React, { useRef, useEffect } from 'react';
import { Message } from '../types';

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean;
}

const ChatArea: React.FC<ChatAreaProps> = ({ messages, isLoading }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <div 
      ref={scrollRef}
      className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin scroll-smooth bg-[#0c0a09] bg-[url('https://www.transparenttextures.com/patterns/black-linen.png')]"
    >
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-stone-700 opacity-40 select-none">
           <div className="text-4xl mb-4 font-serif">?</div>
           <p className="font-serif italic text-lg tracking-widest">等待提问...</p>
        </div>
      )}

      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          {/* --- DM Avatar --- */}
          {msg.role === 'assistant' && (
              <div className="w-8 h-8 mr-3 flex-shrink-0 flex items-center justify-center bg-[#1c1917] border border-[#44403c] rounded-sm text-amber-800 font-bold text-xs shadow-md">
                  DM
              </div>
          )}

          <div
            className={`
              relative max-w-[85%] md:max-w-[75%] p-4 text-sm md:text-base shadow-lg
              ${msg.role === 'user' 
                ? 'bg-transparent text-stone-300 border-b border-stone-700 text-right font-mono' 
                : 'bg-[#1c1917] text-[#a8a29e] border-l-2 border-amber-900/50'
              }
            `}
          >
            {/* User Message Style: "Command Line" */}
            {msg.role === 'user' && (
                <div className="inline-block">
                    <span className="text-stone-600 mr-2 opacity-50">&gt;</span>
                    {msg.content}
                </div>
            )}

            {/* AI Message Style: "Narrative Box" */}
            {msg.role !== 'user' && (
                <>
                    <p className="whitespace-pre-wrap leading-7 font-serif text-justify">{msg.content}</p>
                    {/* Decorative corner */}
                    <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-amber-900/30"></div>
                </>
            )}
            
            {/* Answer Stamp (AI Only) */}
            {msg.isAnswer && msg.isAnswer !== 'info' && (
              <div className="mt-3 pt-2 border-t border-stone-800/30 flex justify-start">
                <span className={`
                  text-[10px] font-bold px-2 py-0.5 border tracking-[0.2em] uppercase
                  ${msg.isAnswer === 'yes' ? 'border-green-900 text-green-600 bg-green-950/20' : ''}
                  ${msg.isAnswer === 'no' ? 'border-red-900 text-red-600 bg-red-950/20' : ''}
                  ${msg.isAnswer === 'irrelevant' ? 'border-stone-700 text-stone-500' : ''}
                `}>
                  {msg.isAnswer === 'yes' && 'YES'}
                  {msg.isAnswer === 'no' && 'NO'}
                  {msg.isAnswer === 'irrelevant' && 'IRRELEVANT'}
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

export default ChatArea;