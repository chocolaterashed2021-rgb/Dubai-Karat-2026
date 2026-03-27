
import React, { useState, useMemo, useEffect } from 'react';
import { 
  TrendingUp, TrendingDown, Zap, Globe, ShieldAlert, Coins, 
  Diamond, Briefcase, Play, RotateCcw, Sparkles, MessageSquare,
  ArrowUpRight, ArrowDownRight, Info, Target, BarChart3, Brain, Loader2
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, LineChart, Line 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenAI } from '@google/genai';
import { useAppContext } from '../src/context/AppContext';

interface MarketSimulatorProps {
  language: 'ar' | 'en';
  currency: string;
  marketData: any;
}

const SCENARIOS = [
  {
    id: 'rate_hike',
    label: { ar: 'ارتفاع الفائدة الأمريكية', en: 'US Interest Rate Hike' },
    icon: <TrendingUp className="text-red-400" />,
    impact: { gold: -0.05, silver: -0.04, diamond: -0.02, crypto: -0.15 },
    desc: { 
      ar: 'رفع الفائدة يقوي الدولار ويقلل جاذبية الذهب والعملات الرقمية.', 
      en: 'Higher rates strengthen the dollar, reducing the appeal of gold and crypto.' 
    }
  },
  {
    id: 'economic_crisis',
    label: { ar: 'أزمة اقتصادية عالمية', en: 'Global Economic Crisis' },
    icon: <Globe className="text-amber-400" />,
    impact: { gold: 0.12, silver: 0.08, diamond: -0.05, crypto: -0.25 },
    desc: { 
      ar: 'في الأزمات، يلجأ المستثمرون للذهب كملاذ آمن بينما تنهار الأصول الخطرة.', 
      en: 'In crises, investors flee to gold as a safe haven while risky assets crash.' 
    }
  },
  {
    id: 'geopolitical_tension',
    label: { ar: 'توترات جيوسياسية', en: 'Geopolitical Tensions' },
    icon: <ShieldAlert className="text-orange-400" />,
    impact: { gold: 0.08, silver: 0.05, diamond: 0.03, crypto: 0.02 },
    desc: { 
      ar: 'الحروب والتوترات تزيد من قيمة الذهب والسلع الأساسية.', 
      en: 'Wars and tensions increase the value of gold and essential commodities.' 
    }
  },
  {
    id: 'dollar_crash',
    label: { ar: 'انخفاض الدولار', en: 'Dollar Depreciation' },
    icon: <Coins className="text-emerald-400" />,
    impact: { gold: 0.07, silver: 0.09, diamond: 0.02, crypto: 0.12 },
    desc: { 
      ar: 'ضعف الدولار يجعل الذهب والعملات الأخرى أرخص للمشترين العالميين.', 
      en: 'A weak dollar makes gold and other currencies cheaper for global buyers.' 
    }
  }
];

const ASSETS = [
  { id: 'gold', label: { ar: 'الذهب', en: 'Gold' }, icon: '🪙', color: '#D4AF37' },
  { id: 'silver', label: { ar: 'الفضة', en: 'Silver' }, icon: '🥈', color: '#C0C0C0' },
  { id: 'diamond', label: { ar: 'الألماس', en: 'Diamond' }, icon: '💍', color: '#B9F2FF' },
  { id: 'crypto', label: { ar: 'كريبتو', en: 'Crypto' }, icon: '₿', color: '#F7931A' }
];

const MarketSimulatorUI: React.FC<MarketSimulatorProps> = ({ language, currency, marketData }) => {
  const isAr = language === 'ar';
  const { userProfile } = useAppContext();
  const dna = userProfile.investorDNA;
  
  const [selectedScenario, setSelectedScenario] = useState(SCENARIOS[0]);
  const [selectedAsset, setSelectedAsset] = useState(ASSETS[0]);
  const [amount, setAmount] = useState<number>(10000);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<any>(null);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  const runSimulation = () => {
    setIsSimulating(true);
    setSimulationResult(null);
    
    // Simulate a 3-second "processing" time
    setTimeout(() => {
      const impact = selectedScenario.impact[selectedAsset.id as keyof typeof selectedScenario.impact];
      const variance = (Math.random() * 0.04) - 0.02; // +/- 2% variance
      const totalChange = impact + variance;
      const profitLoss = amount * totalChange;
      const finalValue = amount + profitLoss;
      
      // Generate mock chart data
      const chartData = Array.from({ length: 10 }, (_, i) => ({
        time: i,
        price: amount * (1 + (totalChange * (i / 9)) + ((Math.random() * 0.02) - 0.01))
      }));

      setSimulationResult({
        changePercent: (totalChange * 100).toFixed(2),
        profitLoss: profitLoss.toFixed(2),
        finalValue: finalValue.toFixed(2),
        chartData,
        recommendation: totalChange > 0 
          ? (isAr ? 'استثمار تدريجي - الفرصة مواتية' : 'Gradual Investment - Opportunity is favorable')
          : (isAr ? 'انتظر أو استثمر بحذر شديد' : 'Wait or invest with extreme caution')
      });
      setIsSimulating(false);
    }, 2000);
  };

  const handleAiPredict = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiLoading(true);
    setAiResponse(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are a professional financial market simulator for the Dubai Karat app. 
        The user is asking a "What if" scenario: "${aiPrompt}".
        User Investor Profile: ${dna ? dna.type : 'Unknown'} (Risk Score: ${dna ? dna.riskScore : 'N/A'}/10).
        Simulate the impact on Gold, Silver, and Crypto markets in Dubai.
        Provide a concise response in ${isAr ? 'Arabic' : 'English'}.
        Include:
        1. Estimated percentage change.
        2. Market sentiment.
        3. A brief recommendation tailored to their ${dna ? dna.type : 'current'} profile.
        Keep it professional and data-driven.`
      });
      setAiResponse(response.text);
    } catch (error) {
      console.error('AI Prediction Error:', error);
      setAiResponse(isAr ? 'عذراً، حدث خطأ في محاكاة الذكاء الاصطناعي.' : 'Sorry, an error occurred in the AI simulation.');
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold serif gold-text flex items-center gap-3">
            <Brain className="text-amber-500" />
            {isAr ? 'محاكي الاستثمار التفاعلي' : 'Interactive Market Simulator'}
          </h2>
          <p className="text-slate-400 text-sm">
            {isAr ? 'عش سيناريوهات المستقبل وجرب قراراتك قبل الاستثمار الحقيقي' : 'Live future scenarios and test your decisions before real investing'}
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 rounded-2xl border border-amber-500/20">
          <Zap size={16} className="text-amber-500" />
          <span className="text-xs font-bold text-amber-500 uppercase tracking-widest">AI Powered Simulation</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Configuration Panel */}
        <div className="lg:col-span-1 space-y-6">
          <section className="glass-card p-6 rounded-[2.5rem] border border-white/5">
            <h3 className="text-sm font-bold text-gray-400 mb-6 flex items-center gap-2 uppercase tracking-widest">
              <Target size={18} className="text-amber-500" />
              {isAr ? 'إعداد السيناريو' : 'Scenario Setup'}
            </h3>

            <div className="space-y-6">
              {/* Scenario Selection */}
              <div className="space-y-3">
                <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">
                  {isAr ? '1. اختر السيناريو العالمي' : '1. Select Global Scenario'}
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {SCENARIOS.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSelectedScenario(s)}
                      className={`flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                        selectedScenario.id === s.id 
                          ? 'bg-amber-500/10 border-amber-500/50 text-white' 
                          : 'bg-black/20 border-white/5 text-slate-400 hover:border-white/20'
                      }`}
                    >
                      <div className={`p-2 rounded-xl bg-black/40`}>
                        {s.icon}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-bold">{isAr ? s.label.ar : s.label.en}</div>
                        <div className="text-[10px] opacity-60 line-clamp-1">{isAr ? s.desc.ar : s.desc.en}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Asset Selection */}
              <div className="space-y-3">
                <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">
                  {isAr ? '2. اختر الأصل الاستثماري' : '2. Select Asset'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {ASSETS.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => setSelectedAsset(a)}
                      className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
                        selectedAsset.id === a.id 
                          ? 'bg-amber-500/10 border-amber-500/50 text-white' 
                          : 'bg-black/20 border-white/5 text-slate-400 hover:border-white/20'
                      }`}
                    >
                      <span className="text-xl">{a.icon}</span>
                      <span className="text-xs font-bold">{isAr ? a.label.ar : a.label.en}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount Input */}
              <div className="space-y-3">
                <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">
                  {isAr ? '3. مبلغ الاستثمار المتوقع' : '3. Investment Amount'}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-xl font-bold focus:border-[#D4AF37] outline-none transition-all"
                  />
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-500 font-bold">{currency}</span>
                </div>
              </div>

              <button
                onClick={runSimulation}
                disabled={isSimulating}
                className="w-full py-5 gold-gradient text-slate-950 rounded-2xl font-bold text-sm uppercase tracking-[0.2em] shadow-lg shadow-amber-500/20 flex items-center justify-center gap-3 active:scale-95 transition-all disabled:opacity-50"
              >
                {isSimulating ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    {isAr ? 'جاري المحاكاة...' : 'Simulating...'}
                  </>
                ) : (
                  <>
                    <Play size={20} />
                    {isAr ? 'بدء المحاكاة' : 'Start Simulation'}
                  </>
                )}
              </button>
            </div>
          </section>

          {/* AI Predict Mode */}
          <section className="glass-card p-6 rounded-[2.5rem] border border-amber-500/10 bg-amber-500/5">
            <h3 className="text-sm font-bold text-amber-500 mb-4 flex items-center gap-2 uppercase tracking-widest">
              <Sparkles size={18} />
              {isAr ? 'وضع التنبؤ بالذكاء الاصطناعي' : 'AI Predict Mode'}
            </h3>
            <div className="space-y-4">
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder={isAr ? 'مثال: ماذا لو ارتفع سعر الذهب بنسبة 5% فجأة؟' : 'Example: What if gold price rises by 5% suddenly?'}
                className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm focus:border-amber-500 outline-none transition-all resize-none h-24"
              />
              <button
                onClick={handleAiPredict}
                disabled={isAiLoading || !aiPrompt.trim()}
                className="w-full py-3 bg-amber-500/20 hover:bg-amber-500/30 text-amber-500 rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isAiLoading ? <Loader2 className="animate-spin" size={16} /> : <Brain size={16} />}
                {isAr ? 'تحليل السيناريو المخصص' : 'Analyze Custom Scenario'}
              </button>
              
              <AnimatePresence>
                {aiResponse && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-black/40 rounded-2xl border border-amber-500/20 text-xs text-slate-300 leading-relaxed"
                  >
                    {aiResponse}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>
        </div>

        {/* Results Display */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {!simulationResult && !isSimulating ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full min-h-[400px] glass-card rounded-[2.5rem] border border-white/5 flex flex-col items-center justify-center text-center p-12"
              >
                <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center mb-6 border border-white/10">
                  <BarChart3 size={40} className="text-slate-700" />
                </div>
                <h3 className="text-xl font-bold serif mb-2">{isAr ? 'جاهز للمحاكاة' : 'Ready to Simulate'}</h3>
                <p className="text-slate-500 text-sm max-w-xs">
                  {isAr ? 'اختر السيناريو والأصل لبدء تجربة الاستثمار التفاعلية' : 'Select a scenario and asset to start your interactive investment experience'}
                </p>
              </motion.div>
            ) : isSimulating ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full min-h-[400px] glass-card rounded-[2.5rem] border border-white/5 flex flex-col items-center justify-center text-center p-12"
              >
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mb-8" />
                  <Zap className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-amber-500 animate-pulse" size={32} />
                </div>
                <h3 className="text-xl font-bold serif mb-2">{isAr ? 'جاري معالجة البيانات...' : 'Processing Market Data...'}</h3>
                <p className="text-slate-500 text-sm">{isAr ? 'الذكاء الاصطناعي يحلل المتغيرات الاقتصادية' : 'AI is analyzing economic variables'}</p>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="glass-card p-6 rounded-3xl border border-white/5">
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">{isAr ? 'تغير السعر' : 'Price Change'}</p>
                    <div className={`text-3xl font-bold flex items-center gap-2 ${Number(simulationResult.changePercent) >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      {Number(simulationResult.changePercent) >= 0 ? <ArrowUpRight size={24} /> : <ArrowDownRight size={24} />}
                      {simulationResult.changePercent}%
                    </div>
                  </div>
                  <div className="glass-card p-6 rounded-3xl border border-white/5">
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">{isAr ? 'الربح / الخسارة' : 'Profit / Loss'}</p>
                    <div className={`text-3xl font-bold ${Number(simulationResult.profitLoss) >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      {Number(simulationResult.profitLoss) >= 0 ? '+' : ''}{simulationResult.profitLoss} {currency}
                    </div>
                  </div>
                  <div className="glass-card p-6 rounded-3xl border border-white/5">
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">{isAr ? 'القيمة النهائية' : 'Final Value'}</p>
                    <div className="text-3xl font-bold gold-text">
                      {simulationResult.finalValue} {currency}
                    </div>
                  </div>
                </div>

                {/* Main Chart */}
                <div className="glass-card p-8 rounded-[2.5rem] border border-white/5">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h3 className="font-bold text-xl serif">{isAr ? 'منحنى المحاكاة' : 'Simulation Curve'}</h3>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest">{isAr ? 'تطور السعر المتوقع' : 'Expected price evolution'}</p>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
                      <div className="w-2 h-2 rounded-full bg-amber-500" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase">{selectedAsset.label.en}</span>
                    </div>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={simulationResult.chartData}>
                        <defs>
                          <linearGradient id="simGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={selectedAsset.color} stopOpacity={0.3}/>
                            <stop offset="95%" stopColor={selectedAsset.color} stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis hide dataKey="time" />
                        <YAxis hide domain={['auto', 'auto']} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                          labelStyle={{ display: 'none' }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="price" 
                          stroke={selectedAsset.color} 
                          strokeWidth={3}
                          fillOpacity={1} 
                          fill="url(#simGradient)" 
                          animationDuration={2000}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* AI Recommendation */}
                <div className="glass-card p-8 rounded-[2.5rem] border border-amber-500/20 bg-amber-500/5 flex items-start gap-6">
                  <div className="w-16 h-16 bg-amber-500/20 rounded-2xl flex items-center justify-center shrink-0">
                    <Brain className="text-amber-500" size={32} />
                  </div>
                  <div>
                    <h4 className="text-amber-500 font-bold uppercase tracking-widest text-[10px] mb-2">{isAr ? 'توصية الذكاء الاصطناعي' : 'AI Recommendation'}</h4>
                    <p className="text-xl font-bold serif mb-2">{simulationResult.recommendation}</p>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {isAr 
                        ? `بناءً على سيناريو "${selectedScenario.label.ar}" وملفك الاستثماري (${dna ? (dna.type === 'aggressive' ? 'مغامر' : dna.type === 'balanced' ? 'متوازن' : 'محافظ') : 'غير محدد'})، نلاحظ أن ${selectedAsset.label.ar} يتأثر بشكل ${Number(simulationResult.changePercent) > 0 ? 'إيجابي' : 'سلبي'}. ${dna?.type === 'aggressive' ? 'قد تكون هذه فرصة للمخاطرة المحسوبة.' : 'ننصح بالحذر والالتزام باستراتيجيتك.'}` 
                        : `Based on the "${selectedScenario.label.en}" scenario and your investor profile (${dna ? dna.type : 'Unknown'}), we observe that ${selectedAsset.label.en} is ${Number(simulationResult.changePercent) > 0 ? 'positively' : 'negatively'} impacted. ${dna?.type === 'aggressive' ? 'This could be an opportunity for calculated risk.' : 'We advise caution and sticking to your strategy.'}`}
                    </p>
                  </div>
                </div>

                {/* Reset Button */}
                <button 
                  onClick={() => setSimulationResult(null)}
                  className="w-full py-4 bg-white/5 hover:bg-white/10 text-slate-400 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2 border border-white/10"
                >
                  <RotateCcw size={16} />
                  {isAr ? 'إعادة تعيين المحاكي' : 'Reset Simulator'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Educational Note */}
          <div className="p-6 bg-blue-500/5 border border-blue-500/20 rounded-3xl flex items-start gap-4">
            <Info className="text-blue-400 shrink-0" size={20} />
            <p className="text-xs text-blue-400/80 leading-relaxed">
              {isAr 
                ? 'ملاحظة: هذا المحاكي للأغراض التعليمية فقط. النتائج تعتمد على نماذج رياضية وتاريخية ولا تضمن الأداء المستقبلي للأصول الحقيقية.' 
                : 'Note: This simulator is for educational purposes only. Results are based on mathematical and historical models and do not guarantee future performance of real assets.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketSimulatorUI;
