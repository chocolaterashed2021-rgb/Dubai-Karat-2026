import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, Video, Mic, Sparkles, ShieldCheck, Info, Zap, 
  ChevronRight, TrendingUp, AlertTriangle, BarChart3, Send, X, 
  User, Bot, Loader2 
} from 'lucide-react';
import { useAppContext } from '../../src/context/AppContext';
import { getMunaChatResponse } from '../../services/geminiService';
import Markdown from 'react-markdown';

const AdvisorUI: React.FC = () => {
  const { 
    setIsLiveConsultationOpen: onStartConsultation, 
    language, 
    userProfile,
    marketData,
    marketSentiment
  } = useAppContext();
  
  const isAr = language === 'ar';
  const dna = userProfile.investorDNA;

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', content: string}[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = { role: 'user' as const, content: inputValue };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await getMunaChatResponse(
        newMessages,
        language,
        marketData,
        userProfile,
        marketSentiment
      );
      setMessages([...newMessages, { role: 'model', content: response }]);
    } catch (error) {
      console.error("Chat Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const advisors = [
    { id: 'layla', name: isAr ? 'ليلى' : 'Layla', role: isAr ? 'خبير استثمار ذهب' : 'Gold Investment Expert', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Layla', status: isAr ? 'متصل' : 'Online' },
    { id: 'omar', name: isAr ? 'عمر' : 'Omar', role: isAr ? 'محلل أسواق عالمية' : 'Global Market Analyst', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Omar', status: isAr ? 'في مكالمة' : 'In Call' },
    { id: 'nora', name: isAr ? 'نورا' : 'Nora', role: isAr ? 'متخصصة ألماس وأحجار' : 'Diamond & Gem Specialist', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nora', status: isAr ? 'متصل' : 'Online' },
  ];

  if (isChatOpen) {
    return (
      <div className="fixed inset-0 z-[110] bg-[#05070A] flex flex-col" dir={isAr ? 'rtl' : 'ltr'}>
        <header className="p-6 border-b border-white/10 flex justify-between items-center bg-[#0A0C10]">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl gold-gradient p-[1px]">
              <div className="w-full h-full bg-black rounded-xl overflow-hidden">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Layla" alt="Muna" />
              </div>
            </div>
            <div>
              <h2 className="text-lg font-bold serif gold-text">{isAr ? 'المستشار الذكي (منى)' : 'Smart Advisor (Muna)'}</h2>
              <p className="text-[10px] text-green-500 font-bold uppercase tracking-widest">{isAr ? 'متصل الآن' : 'Online Now'}</p>
            </div>
          </div>
          <button 
            onClick={() => setIsChatOpen(false)}
            className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </header>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide"
        >
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
              <div className="w-16 h-16 rounded-full bg-[#D4AF37]/10 flex items-center justify-center text-[#D4AF37]">
                <Sparkles size={32} />
              </div>
              <div className="max-w-xs">
                <h3 className="font-bold text-lg mb-2">{isAr ? 'كيف يمكنني مساعدتك اليوم؟' : 'How can I help you today?'}</h3>
                <p className="text-xs">{isAr ? 'يمكنك سؤالي عن محفظتك، اتجاهات السوق، أو طلب نصيحة استثمارية مخصصة.' : 'You can ask me about your portfolio, market trends, or request personalized investment advice.'}</p>
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-blue-500' : 'bg-[#D4AF37] text-black'}`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-white/5 border border-white/10 text-gray-200 rounded-tl-none'
                }`}>
                  <div className="markdown-body">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#D4AF37] text-black flex items-center justify-center">
                  <Loader2 size={16} className="animate-spin" />
                </div>
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl rounded-tl-none">
                  <div className="flex gap-1">
                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-gray-500 rounded-full" />
                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-gray-500 rounded-full" />
                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-gray-500 rounded-full" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <footer className="p-6 bg-[#0A0C10] border-t border-white/10">
          <div className="relative">
            <input 
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={isAr ? 'اكتب سؤالك هنا...' : 'Type your question here...'}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 pr-14 text-sm focus:border-[#D4AF37]/50 outline-none transition-all"
            />
            <button 
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className={`absolute ${isAr ? 'left-2' : 'right-2'} top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                inputValue.trim() && !isLoading ? 'bg-[#D4AF37] text-black' : 'bg-white/5 text-gray-500'
              }`}
            >
              <Send size={18} />
            </button>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05070A] pb-24 text-white p-6">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold serif gold-text">{isAr ? 'المستشار الذكي' : 'Smart Advisor'}</h1>
        <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[#D4AF37]">
          <MessageSquare size={22} />
        </div>
      </header>

      {/* AI Advisor Recommendation Card */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass-card rounded-[2.5rem] p-8 mb-8 border-[#D4AF37]/20 relative overflow-hidden"
      >
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl gold-gradient p-[1px]">
                <div className="w-full h-full bg-black rounded-2xl overflow-hidden">
                  <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Layla" alt="AI Advisor" referrerPolicy="no-referrer" />
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold serif">{isAr ? 'توصية ليلى الذكية' : 'Layla\'s AI Advice'}</h3>
                <p className="text-xs text-[#D4AF37] font-bold uppercase tracking-widest">AI Recommendation</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-gray-500 uppercase mb-1">{isAr ? 'نسبة الثقة' : 'Confidence'}</div>
              <div className="text-xl font-bold text-green-500">92%</div>
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl">
              <h4 className="text-xs font-bold text-green-500 mb-2 flex items-center gap-2">
                <TrendingUp size={14} /> {isAr ? 'التوصية الحالية' : 'Current Advice'}
              </h4>
              <p className="text-sm font-bold text-white">
                {dna 
                  ? (dna.type === 'aggressive' 
                      ? (isAr ? 'شراء قوي (Strong Buy) للذهب عيار 24 قيراط وكريبتو' : 'Strong Buy for 24K Gold & Crypto')
                      : dna.type === 'balanced'
                      ? (isAr ? 'تجميع تدريجي للذهب والفضة' : 'Gradual accumulation of Gold & Silver')
                      : (isAr ? 'الاحتفاظ بالذهب (Hold) كملاذ آمن' : 'Hold Gold as a safe haven'))
                  : (isAr ? 'شراء قوي (Strong Buy) للذهب عيار 24 قيراط' : 'Strong Buy for 24K Gold')}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-2">
                  <Info size={12} className="text-[#D4AF37]" /> {isAr ? 'السبب' : 'Reason'}
                </h4>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {dna 
                    ? (dna.type === 'aggressive'
                        ? (isAr ? 'بناءً على ملفك المغامر، السوق الحالي يوفر فرصاً عالية المخاطر مع عوائد مجزية في الذهب والكريبتو.' : 'Based on your aggressive profile, the current market offers high-risk opportunities with rewarding returns in Gold and Crypto.')
                        : dna.type === 'balanced'
                        ? (isAr ? 'بناءً على ملفك المتوازن، ننصح بتنويع المحفظة بين الذهب والفضة للحفاظ على استقرار رأس المال مع نمو معتدل.' : 'Based on your balanced profile, we recommend diversifying between Gold and Silver to maintain capital stability with moderate growth.')
                        : (isAr ? 'بناءً على ملفك المحافظ، الذهب يظل الخيار الأمثل لحماية ثروتك في ظل التقلبات الحالية.' : 'Based on your conservative profile, Gold remains the best choice to protect your wealth amidst current fluctuations.'))
                    : (isAr ? 'توقعات بخفض أسعار الفائدة العالمية وزيادة الطلب في السوق المحلي بدبي مع اقتراب موسم الأعياد.' : 'Expectations of global interest rate cuts and increased local demand in Dubai as holidays approach.')}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-2">
                  <AlertTriangle size={12} className="text-rose-500" /> {isAr ? 'المخاطر' : 'Risks'}
                </h4>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {isAr ? 'تقلبات مفاجئة في مؤشر الدولار الأمريكي قد تؤدي لتصحيح سعري مؤقت.' : 'Sudden fluctuations in the US Dollar index may lead to a temporary price correction.'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onStartConsultation(true)}
              className="flex-1 py-4 gold-gradient text-black font-bold rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(212,175,55,0.4)]"
            >
              <Video size={20} />
              {isAr ? 'استشارة فيديو' : 'Video Call'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsChatOpen(true)}
              className="flex-1 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
            >
              <MessageSquare size={20} />
              {isAr ? 'دردشة AI' : 'AI Chat'}
            </motion.button>
          </div>
        </div>
        
        {/* Decorative Glow */}
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#D4AF37]/10 rounded-full blur-[100px]" />
      </motion.div>

      {/* Market Analysis Section */}
      <section className="space-y-6 mb-8">
        <h3 className="font-bold text-sm text-gray-400 flex items-center gap-2">
          <BarChart3 size={16} className="text-[#D4AF37]" /> {isAr ? 'تحليل السوق الشامل' : 'Full Market Analysis'}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Local Market */}
          <div className="glass-card rounded-3xl p-6 border-white/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                🇦🇪
              </div>
              <h4 className="font-bold text-sm">{isAr ? 'سوق دبي المحلي' : 'Dubai Local Market'}</h4>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">{isAr ? 'الطلب الحالي' : 'Current Demand'}</span>
                <span className="text-green-500 font-bold">{isAr ? 'مرتفع جداً' : 'Very High'}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">{isAr ? 'المخزون المتوفر' : 'Available Stock'}</span>
                <span className="text-amber-500 font-bold">{isAr ? 'متوسط' : 'Medium'}</span>
              </div>
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full w-[80%] bg-emerald-500" />
              </div>
            </div>
          </div>

          {/* Global Market */}
          <div className="glass-card rounded-3xl p-6 border-white/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-500">
                🌍
              </div>
              <h4 className="font-bold text-sm">{isAr ? 'السوق العالمي' : 'Global Market'}</h4>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">{isAr ? 'التضخم العالمي' : 'Global Inflation'}</span>
                <span className="text-rose-500 font-bold">3.4% ({isAr ? 'مرتفع' : 'High'})</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">{isAr ? 'سعر الفائدة' : 'Interest Rate'}</span>
                <span className="text-blue-500 font-bold">5.25% ({isAr ? 'ثابت' : 'Fixed'})</span>
              </div>
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full w-[65%] bg-blue-500" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Capabilities */}
      <section className="grid grid-cols-2 gap-4 mb-8">
        {[
          { label: isAr ? 'تحليل مباشر' : 'Live Analysis', icon: Zap, color: 'text-yellow-500' },
          { label: isAr ? 'دعم صوتي' : 'Voice Support', icon: Mic, color: 'text-blue-500' },
          { label: isAr ? 'ذكاء اصطناعي' : 'AI Intelligence', icon: Sparkles, color: 'text-purple-500' },
          { label: isAr ? 'خصوصية تامة' : 'Full Privacy', icon: ShieldCheck, color: 'text-green-500' },
        ].map((cap, i) => (
          <div key={i} className="glass-card rounded-2xl p-4 border-white/5 flex items-center gap-3">
            <cap.icon size={18} className={cap.color} />
            <span className="text-xs font-bold">{cap.label}</span>
          </div>
        ))}
      </section>

      {/* Available Advisors */}
      <section className="space-y-4">
        <h3 className="font-bold text-sm text-gray-400 mb-4">{isAr ? 'مستشارون متاحون' : 'Available Advisors'}</h3>
        {advisors.map((advisor, i) => (
          <motion.div
            key={advisor.id}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card rounded-2xl p-4 flex items-center justify-between border-white/5 hover:border-[#D4AF37]/30 transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 overflow-hidden relative">
                <img src={advisor.avatar} alt={advisor.name} referrerPolicy="no-referrer" />
                <div className={`absolute bottom-1 right-1 w-2 h-2 rounded-full ${advisor.status === (isAr ? 'متصل' : 'Online') ? 'bg-green-500' : 'bg-orange-500'} border border-black`} />
              </div>
              <div>
                <h4 className="font-bold text-sm">{advisor.name}</h4>
                <p className="text-[10px] text-gray-500">{advisor.role}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] ${advisor.status === (isAr ? 'متصل' : 'Online') ? 'text-green-500' : 'text-orange-500'}`}>{advisor.status}</span>
              <ChevronRight size={16} className={isAr ? 'text-gray-700 group-hover:text-[#D4AF37] transition-colors' : 'text-gray-700 group-hover:text-[#D4AF37] transition-colors rotate-180'} />
            </div>
          </motion.div>
        ))}
      </section>

      {/* Info Section */}
      <div className="mt-8 p-4 bg-white/5 rounded-2xl border border-white/10 flex gap-3 items-start">
        <Info size={18} className="text-gray-500 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] text-gray-500 leading-relaxed">
          {isAr ? 'المستشار الذكي يعمل بتقنيات Gemini المتقدمة. الاستشارات المقدمة هي لأغراض تعليمية وتحليلية. يرجى مراجعة قراراتك الاستثمارية مع خبراء ماليين بشريين عند الضرورة.' : 'Smart Advisor is powered by advanced Gemini technology. Consultations are for educational and analytical purposes. Please review your investment decisions with human financial experts when necessary.'}
        </p>
      </div>
    </div>
  );
};

export default AdvisorUI;
