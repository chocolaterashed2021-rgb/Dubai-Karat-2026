import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Minus, Info, RefreshCw, ExternalLink, Newspaper, Zap } from 'lucide-react';
import { useAppContext } from '../src/context/AppContext';

export const MarketSentiment: React.FC = () => {
  const { language, marketSentiment, isSentimentLoading, refreshSentiment, theme } = useAppContext();

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish': return <TrendingUp className="w-6 h-6 text-emerald-500" />;
      case 'bearish': return <TrendingDown className="w-6 h-6 text-rose-500" />;
      default: return <Minus className="w-6 h-6 text-amber-500" />;
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish': return 'text-emerald-500';
      case 'bearish': return 'text-rose-500';
      default: return 'text-amber-500';
    }
  };

  const getSentimentBg = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish': return 'bg-emerald-500/10 border-emerald-500/20';
      case 'bearish': return 'bg-rose-500/10 border-rose-500/20';
      default: return 'bg-amber-500/10 border-amber-500/20';
    }
  };

  const t = {
    title: language === 'ar' ? 'نبض السوق' : 'Market Pulse',
    score: language === 'ar' ? 'مؤشر المشاعر' : 'Sentiment Score',
    summary: language === 'ar' ? 'ملخص التحليل' : 'Analysis Summary',
    demand: language === 'ar' ? 'الطلب' : 'Demand',
    supply: language === 'ar' ? 'العرض' : 'Supply',
    liquidity: language === 'ar' ? 'السيولة' : 'Liquidity',
    news: language === 'ar' ? 'أخبار ذات صلة' : 'Related News',
    refresh: language === 'ar' ? 'تحديث' : 'Refresh',
    loading: language === 'ar' ? 'جاري التحليل...' : 'Analyzing...',
    bullish: language === 'ar' ? 'تفاؤل شرائي (Bullish)' : 'Bullish Sentiment',
    bearish: language === 'ar' ? 'حذر بيعي (Bearish)' : 'Bearish Sentiment',
    neutral: language === 'ar' ? 'محايد (Neutral)' : 'Neutral Sentiment',
  };

  if (isSentimentLoading && !marketSentiment) {
    return (
      <div className="glass-card rounded-3xl p-8 border-white/5 flex flex-col items-center justify-center min-h-[400px]">
        <RefreshCw className="w-12 h-12 text-amber-500 animate-spin mb-4" />
        <p className="text-slate-400 font-medium">{t.loading}</p>
      </div>
    );
  }

  if (!marketSentiment) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-3xl p-6 border-white/5 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full -mr-16 -mt-16 blur-2xl" />
      
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className={`p-2 ${theme === 'dark' ? 'bg-amber-500/10' : 'bg-amber-500/5'} rounded-xl text-amber-500`}>
            <Zap size={20} />
          </div>
          <h3 className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-[#0F172A]'} text-sm uppercase tracking-widest`}>
            {t.title}
          </h3>
        </div>
        <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border flex items-center gap-1.5 ${getSentimentBg(marketSentiment.sentiment)} ${getSentimentColor(marketSentiment.sentiment)}`}>
          {getSentimentIcon(marketSentiment.sentiment)}
          {(t as any)[marketSentiment.sentiment]}
        </div>
        <button
          onClick={() => refreshSentiment()}
          disabled={isSentimentLoading}
          className="p-2 hover:bg-white/5 rounded-full transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 text-slate-400 ${isSentimentLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        {/* Sentiment Overview */}
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">{t.score}</p>
              <span className={`text-3xl font-bold ${getSentimentColor(marketSentiment.sentiment)}`}>
                {marketSentiment.score}%
              </span>
            </div>
            <div className="relative h-2 bg-slate-900/50 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${marketSentiment.score}%` }}
                className={`h-full transition-all duration-1000 ${
                  marketSentiment.sentiment === 'bullish' ? 'bg-emerald-500' :
                  marketSentiment.sentiment === 'bearish' ? 'bg-rose-500' :
                  'bg-amber-500'
                }`}
              />
              <div className="absolute top-0 bottom-0 w-0.5 bg-white/30 left-1/2 -translate-x-1/2" />
            </div>
          </div>

          <div className={`p-4 ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'} rounded-2xl flex items-start gap-3 border`}>
            <Info size={16} className="text-amber-500 shrink-0 mt-0.5" />
            <p className={`text-[11px] ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} leading-relaxed`}>
              {marketSentiment.summary}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className={`text-center p-3 ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'} rounded-2xl border`}>
              <div className="text-[10px] text-slate-500 mb-1 uppercase tracking-wider font-bold">{t.demand}</div>
              <div className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-[#0F172A]'}`}>{marketSentiment.demand}%</div>
            </div>
            <div className={`text-center p-3 ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'} rounded-2xl border`}>
              <div className="text-[10px] text-slate-500 mb-1 uppercase tracking-wider font-bold">{t.supply}</div>
              <div className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-[#0F172A]'}`}>{marketSentiment.supply}%</div>
            </div>
            <div className={`text-center p-3 ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'} rounded-2xl border`}>
              <div className="text-[10px] text-slate-500 mb-1 uppercase tracking-wider font-bold">{t.liquidity}</div>
              <div className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-[#0F172A]'}`}>{marketSentiment.liquidity}</div>
            </div>
          </div>
        </div>

        {/* Related News */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Newspaper className="w-4 h-4 text-amber-500" />
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.news}</h3>
          </div>
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {marketSentiment.news.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`p-4 ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'} rounded-2xl hover:border-amber-500/30 transition-all group border`}
              >
                <div className="flex justify-between items-start gap-2 mb-2">
                  <h4 className={`font-bold text-xs ${theme === 'dark' ? 'text-white' : 'text-[#0F172A]'} group-hover:text-amber-500 transition-colors line-clamp-2`}>
                    {item.headline}
                  </h4>
                  {item.url && (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-amber-500">
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 mb-2 line-clamp-2 leading-relaxed">{item.summary}</p>
                <div className="flex items-center justify-between">
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 ${theme === 'dark' ? 'bg-white/5' : 'bg-black/5'} rounded-full text-slate-400`}>
                    {item.source}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default MarketSentiment;
