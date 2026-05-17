import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, Loader2, Plus } from 'lucide-react';
import { GlassCard } from '../components/ui/GlassCard';
import { PageTransition } from '../components/ui/PageTransition';
import { aiService } from '../services/aiService';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';

const INITIAL_MSG = { role: 'assistant', content: 'Hello! I am your Farmora AI Agronomist, powered by Gemini AI. Ask me about crop diseases, fertilizers, irrigation, pest control, market timing, and more.' };

const quickQuestions = [
  "When should I harvest my tomatoes?",
  "Best fertilizer for cassava?",
  "How to treat Northern Corn Leaf Blight?",
  "Crops that grow well in dry season?",
];

export function AIAgronomist() {
  const { currentUser } = useAuth();
  const [messages, setMessages] = useState([INITIAL_MSG]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollContainerRef = useRef(null);

  useEffect(() => { 
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = async (text) => {
    const userMsg = text?.trim() || input.trim();
    if (!userMsg || isTyping) return;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsTyping(true);
    try {
      const history = messages.filter(m => m !== INITIAL_MSG);
      const reply = await aiService.getAgronomistResponse(userMsg, history);
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      const msg = err.message?.includes('API key')
        ? 'Add your VITE_GEMINI_API_KEY to .env to enable AI chat.'
        : 'Failed to get response. Please try again.';
      toast.error(msg);
      setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ ${msg}` }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <PageTransition className="h-[calc(100vh-8rem)] flex flex-col pb-6 max-w-6xl mx-auto">
      <div className="mb-4 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Agronomist</h1>
          <p className="text-white/60">Expert farming advice powered by Gemini AI.</p>
        </div>
        <button onClick={() => setMessages([INITIAL_MSG])} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-white/5 text-sm text-white/70 hover:text-white hover:bg-white/10 transition-colors">
          <Plus size={16} /> New Chat
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
        <GlassCard className="hidden lg:flex flex-col p-4 col-span-1 border-white/5">
          <h3 className="font-bold text-white mb-4 px-2">Quick Topics</h3>
          <div className="flex-1 overflow-y-auto space-y-1">
            {['Crop Disease Diagnosis', 'Fertilizer Recommendations', 'Pest Control', 'Irrigation Planning', 'Harvest Timing', 'Soil Health', 'Market Timing', 'Weather Impact'].map((t, i) => (
              <button key={i} onClick={() => sendMessage(`Tell me about ${t.toLowerCase()}`)} className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 text-sm text-white/60 hover:text-white transition-colors truncate">{t}</button>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-white/10 px-2">
            <div className="flex items-center gap-2 text-xs text-white/40">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" /> Gemini 2.5 Flash
            </div>
          </div>
        </GlassCard>

        <GlassCard className="col-span-1 lg:col-span-3 flex flex-col p-0 overflow-hidden relative border-brand-500/20">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 rounded-full blur-[80px] pointer-events-none" />
          <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-6 space-y-5 relative z-10 scroll-smooth">
            {messages.map((msg, idx) => (
              <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'assistant' ? 'bg-brand-500/20 text-brand-400' : 'bg-blue-500/20 text-blue-400'}`}>
                  {msg.role === 'assistant' ? <Bot size={16} /> : <User size={16} />}
                </div>
                <div className={`max-w-[75%] p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'bg-blue-500/10 text-white rounded-tr-sm border border-blue-500/20' : 'bg-white/5 text-white/90 rounded-tl-sm border border-white/10'}`}>
                  {msg.content}
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center"><Bot size={16} /></div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2">
                  {[0, 0.15, 0.3].map((d, i) => <span key={i} className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: `${d}s` }} />)}
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-black/40 border-t border-white/10 relative z-10">
            {messages.length === 1 && (
              <div className="flex gap-2 overflow-x-auto pb-3 mb-2">
                {quickQuestions.map((q, i) => (
                  <button key={i} onClick={() => sendMessage(q)} className="whitespace-nowrap px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-white/70 hover:bg-white/10 hover:text-white transition-colors">{q}</button>
                ))}
              </div>
            )}
            <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex gap-2">
              <input
                value={input} onChange={e => setInput(e.target.value)} disabled={isTyping}
                placeholder="Ask your AI Agronomist anything..."
                className="flex-1 h-12 bg-white/5 border border-white/10 rounded-2xl pl-5 pr-4 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-500/50 transition-all disabled:opacity-50"
              />
              <button type="submit" disabled={!input.trim() || isTyping} className="h-12 w-12 shrink-0 bg-brand-500 rounded-2xl flex items-center justify-center text-white hover:bg-brand-400 transition-colors disabled:opacity-50">
                {isTyping ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              </button>
            </form>
          </div>
        </GlassCard>
      </div>
    </PageTransition>
  );
}
