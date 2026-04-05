import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiMessageSquare, FiX, FiSend, FiMinus, FiZap } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import Markdown from "react-markdown";
import api from "../../utils/api";

const QUICK_CHIPS = [
  "🎁 Help me find a luxury gift",
  "📱 Best tech deals right now",
  "👗 Trending premium fashion",
  "🌿 Sustainable picks",
];

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [minimised, setMinimised] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! I'm Veracity AI 👋\nI am your real-time intelligent premium shopping assistant. How can I elevate your shopping experience today?", ts: Date.now() },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);
  


  // ─── DRAGGABLE FAB STATE ─────────────────────────────
  const [fabPos, setFabPos] = useState(() => {
    try {
      const saved = localStorage.getItem('veracityFabPos');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure it loads within current window bounds
        const btnSize = 64;
        const padding = 75; // Increased to roughly 2cm
        return {
          x: Math.min(Math.max(padding, parsed.x), window.innerWidth - btnSize - padding),
          y: Math.min(Math.max(padding, parsed.y), window.innerHeight - btnSize - padding)
        };
      }
    } catch {}
    return { x: window.innerWidth - 64 - 75, y: window.innerHeight - 64 - 75 };
  });
  const dragging = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const hasMoved = useRef(false);

  const onPointerDown = (e) => {
    dragging.current = true;
    setIsDragging(true);
    hasMoved.current = false;
    dragOffset.current = { x: e.clientX - fabPos.x, y: e.clientY - fabPos.y };
    e.target.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!dragging.current) return;
    hasMoved.current = true;
    const btnSize = 64;
    const padding = 75; // Increased to approx 2cm gap
    const newX = Math.min(Math.max(padding, e.clientX - dragOffset.current.x), window.innerWidth - btnSize - padding);
    const newY = Math.min(Math.max(padding, e.clientY - dragOffset.current.y), window.innerHeight - btnSize - padding);
    setFabPos({ x: newX, y: newY });
  };

  const onPointerUp = (e) => {
    if (!dragging.current) return;
    dragging.current = false;
    setIsDragging(false);
    
    setFabPos((prev) => {
      const btnSize = 64;
      const padding = 75; // Approx 2cm gap
      let finalX;
      // Snap to closest edge
      if (prev.x + btnSize / 2 < window.innerWidth / 2) {
        finalX = padding;
      } else {
        finalX = window.innerWidth - btnSize - padding;
      }
      const newPos = { x: finalX, y: prev.y };
      localStorage.setItem('veracityFabPos', JSON.stringify(newPos));
      return newPos;
    });

    if (e?.target?.releasePointerCapture && e?.pointerId) {
       try { e.target.releasePointerCapture(e.pointerId); } catch(err) {} 
    }
  };

  const handleFabClick = () => {
    if (!hasMoved.current) setOpen(true);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing, minimised]);
  

  const send = async (text) => {
    if (!text.trim()) return;
    const userMsg = { from: "user", text: text.trim(), ts: Date.now() };
    setMessages((p) => [...p, userMsg]);
    setInput("");
    setTyping(true);

    try {
      const history = messages
        .filter(m => m.text !== "Hi! I'm Veracity AI 👋\nI am your real-time intelligent premium shopping assistant. How can I elevate your shopping experience today?")
        .map(m => ({
          role: m.from === "bot" ? "model" : "user",
          parts: [{ text: m.text }]
        }));

      const { data } = await api.post('/chatbot/ask', { message: text, history });

      setTyping(false);
      setMessages((p) => [...p, { from: "bot", text: data.text, ts: Date.now() }]);
    } catch (error) {
      console.error("AI Chat Error:", error);
      setTyping(false);
      const errMsg = error.response?.status === 429
        ? "⏳ I'm a bit busy right now. Please wait a few seconds and try again!"
        : error.response?.data?.message || "Sorry, I'm having trouble connecting to my neural network right now. Please try again later.";
      setMessages((p) => [...p, { from: "bot", text: errMsg, ts: Date.now() }]);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  // Compute chat window position based on FAB ensuring it never overflows viewport
  const chatWidth = Math.min(400, window.innerWidth - 24);
  const chatHeight = minimised ? 76 : Math.min(640, window.innerHeight - 40);

  const isLeft = fabPos.x < window.innerWidth / 2;
  const isTop = fabPos.y < window.innerHeight / 2;

  let computedLeft = isLeft ? fabPos.x : fabPos.x + 64 - chatWidth;
  let computedTop = isTop ? fabPos.y + 64 + 10 : fabPos.y - chatHeight - 10;

  // Final viewport clamps
  computedLeft = Math.max(12, Math.min(computedLeft, window.innerWidth - chatWidth - 12));
  computedTop = Math.max(12, Math.min(computedTop, window.innerHeight - chatHeight - 12));

  const chatStyle = {
    width: chatWidth,
    height: chatHeight,
    left: computedLeft,
    top: computedTop,
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
           <motion.button
             initial={{ scale: 0, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             exit={{ scale: 0, opacity: 0 }}
             onPointerDown={onPointerDown}
             onPointerMove={onPointerMove}
             onPointerUp={onPointerUp}
             onClick={handleFabClick}
             className="fixed z-50 w-16 h-16 rounded-[2rem] text-white shadow-[0_10px_40px_rgba(255,107,53,0.4)] flex items-center justify-center transition-shadow hover:shadow-[0_10px_50px_rgba(255,107,53,0.6)] active:scale-95 bg-gradient-to-tr from-[var(--color-brand-orange)] to-pink-500 border border-white/20 backdrop-blur-md touch-none select-none cursor-grab active:cursor-grabbing"
             style={{ left: fabPos.x, top: fabPos.y, transition: isDragging ? 'none' : 'left 0.4s cubic-bezier(0.25, 1, 0.5, 1), top 0.4s cubic-bezier(0.25, 1, 0.5, 1)' }}
             aria-label="Open chat"
           >
             <FiMessageSquare size={26} />
             <span className="absolute top-0 right-0 w-4 h-4 bg-emerald-400 rounded-full border-2 border-[var(--color-surface-darker)] shadow-[0_0_10px_rgba(52,211,153,0.8)] animate-pulse" />
           </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed z-50 flex flex-col shadow-2xl rounded-3xl overflow-hidden backdrop-blur-2xl border border-white/10 glass-dark"
            style={chatStyle}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 flex-shrink-0 bg-gradient-to-r from-[var(--color-brand-orange)]/80 to-pink-600/80 backdrop-blur-md border-b border-white/10 relative overflow-hidden text-white cursor-pointer" onClick={() => setMinimised(!minimised)}>
               <div className="absolute top-0 right-[-20px] w-32 h-32 bg-white/10 rounded-full blur-[20px] pointer-events-none" />
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center border border-white/20 shadow-inner">
                  <FiZap className="text-white fill-white/80" size={20} />
                </div>
                <div>
                  <p className="text-white font-black text-base tracking-tight drop-shadow-sm">Veracity AI ✨</p>
                  <p className="text-white/80 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)] animate-pulse" /> Online
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 relative z-10">
                <button
                  className="w-8 h-8 rounded-xl glass hover:bg-white/20 flex items-center justify-center text-white transition border border-white/10"
                  onClick={(e) => { e.stopPropagation(); setMinimised(!minimised); }}
                >
                  <FiMinus size={16} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); setOpen(false); }}
                  className="w-8 h-8 rounded-xl glass hover:bg-white/20 flex items-center justify-center text-white transition border border-white/10"
                >
                  <FiX size={16} />
                </button>
              </div>
            </div>

            {!minimised && (
              <>
                <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-black/40 custom-scrollbar relative">
                   <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[var(--color-brand-orange)]/5 rounded-full blur-[100px] pointer-events-none" />
                  
                  {messages.map((m, i) => (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"} relative z-10`}>
                      {m.from === "bot" && (
                        <div className="w-8 h-8 rounded-2xl flex-shrink-0 flex items-center justify-center mr-3 mt-1 bg-gradient-to-tr from-[var(--color-brand-orange)] to-pink-500 shadow-md">
                          <FiZap size={14} className="text-white" />
                        </div>
                      )}
                      <div className={`max-w-[85%]`}>
                        <div
                          className={`rounded-3xl px-5 py-3.5 text-sm leading-relaxed ${m.from === "user"
                              ? "text-white rounded-br-sm bg-gradient-to-br from-[var(--color-brand-orange)] to-pink-600 shadow-[0_5px_15px_rgba(255,107,53,0.2)]"
                              : "text-gray-200 shadow-xl rounded-bl-sm glass border border-white/5"
                            }`}
                        >
                          {m.from === "user" ? (
                            m.text
                          ) : (
                            <div className="space-y-3 [&>p]:my-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ul]:my-2 [&>ol]:list-decimal [&>ol]:ml-4 [&>ol]:my-2 [&_strong]:text-[var(--color-brand-orange)] [&_strong]:font-black [&_a]:text-[var(--color-brand-orange)] [&_a]:underline font-medium tracking-wide">
                              <Markdown>{m.text}</Markdown>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {typing && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 relative z-10">
                      <div className="w-8 h-8 rounded-2xl flex-shrink-0 flex items-center justify-center bg-gradient-to-tr from-[var(--color-brand-orange)] to-pink-500 shadow-md">
                        <FiZap size={14} className="text-white" />
                      </div>
                      <div className="glass rounded-3xl rounded-bl-sm px-5 py-4 shadow-xl border border-white/5 flex gap-1.5 items-center">
                        {[0, 1, 2].map((d) => (
                          <span key={d} className="w-2 h-2 rounded-full bg-white/50 animate-bounce"
                            style={{ animationDelay: `${d * 0.15}s` }} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Quick chips */}
                <div className="px-4 py-3 border-t border-white/5 bg-black/60 backdrop-blur-md flex gap-2 overflow-x-auto scrollbar-hide relative z-10">
                  {QUICK_CHIPS.map((c) => (
                    <button key={c} onClick={() => send(c)}
                      className="flex-shrink-0 text-[11px] font-bold tracking-widest uppercase px-4 py-2.5 rounded-xl glass text-gray-300 hover:text-white hover:bg-white/10 transition-colors border border-white/5 whitespace-nowrap shadow-sm">
                      {c}
                    </button>
                  ))}
                </div>

                {/* Input */}
                <div className="p-4 border-t border-white/5 bg-black/80 backdrop-blur-xl flex gap-3 relative z-10">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKey}
                    placeholder="Ask Veracity AI..."
                    className="flex-1 text-sm px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-[var(--color-brand-orange)] transition-all text-white placeholder-gray-500 font-medium tracking-wide"
                  />
                  <button
                    onClick={() => send(input)}
                    disabled={!input.trim()}
                    className="w-[54px] h-[54px] rounded-2xl text-white flex flex-shrink-0 items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-[0_5px_20px_rgba(255,107,53,0.3)] disabled:opacity-40 disabled:hover:scale-100 bg-gradient-to-br from-[var(--color-brand-orange)] to-pink-600"
                  >
                    <FiSend size={18} />
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
