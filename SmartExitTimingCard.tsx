import React, { useState, useEffect } from 'react';
import { 
  Scale, Calculator, Info, AlertCircle, CheckCircle2, 
  ArrowRight, Coins, Landmark, HelpCircle, BookOpen,
  Wallet, PieChart, TrendingUp, History, Sparkles,
  Moon, Star, Heart, DollarSign, Bitcoin, Brain, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, GoldMarketData, Currency, UserProfile } from '../../types';
import { useAppContext } from '../../src/context/AppContext';

interface SmartZakatCalculatorProps {
  language: Language;
  marketData: GoldMarketData;
  currency: Currency;
  userProfile: UserProfile;
}

const SmartZakatCalculatorUI: React.FC<SmartZakatCalculatorProps> = ({ 
  language, 
  marketData, 
  currency,
  userProfile
}) => {
  const { addNotification, handleAIAdvisorConsultation } = useAppContext();
  const isAr = language === 'ar';
  const [isRamadanMode, setIsRamadanMode] = useState(true); // Default to true for the vibe
  const [loading, setLoading] = useState(false);
  
  const [values, setValues] = useState({
    gold: 0,
    silver: 0,
    cash: 0,
    investments: 0,
    crypto: 0
  });

  const [autoSync, setAutoSync] = useState(false);

  const [result, setResult] = useState<{
    total: number;
    zakat: number;
    nisabGold: number;
    nisabSilver: number;
    isEligible: boolean;
  } | null>(null);

  // Constants
  const GOLD_NISAB_GRAMS = 85;
  const SILVER_NISAB_GRAMS = 595;

  const syncFromWallet = () => {
    if (!userProfile.wallet) return;
    
    const goldValue = userProfile.purchases
      .filter(p => p.assetType === 'gold')
      .reduce((acc, p) => acc + (p.totalPrice || 0), 0);
    
    const silverValue = userProfile.purchases
      .filter(p => p.assetType === 'silver')
      .reduce((acc, p) => acc + (p.totalPrice || 0), 0);

    setValues({
      gold: goldValue || userProfile.wallet.gold || 0,
      silver: silverValue || userProfile.wallet.silver || 0,
      cash: userProfile.balance || userProfile.wallet.cash || 0,
      investments: userProfile.wallet.investments || 0,
      crypto: userProfile.wallet.crypto || 0
    });
    
    addNotification(
      isAr ? 'تم مزامنة البيانات من المحفظة بنجاح' : 'Data synced from wallet successfully',
      'success'
    );
  };

  useEffect(() => {
    if (autoSync) {
      syncFromWallet();
    }
  }, [autoSync, userProfile]);

  const calculateZakat = () => {
    const goldPrice24K = marketData?.gold24K?.price || marketData?.['24K']?.price || 0;
    const silverPrice = marketData?.silver?.price || marketData?.['SILVER']?.price || 0;

    const nisabGold = GOLD_NISAB_GRAMS * goldPrice24K;
    const nisabSilver = SILVER_NISAB_GRAMS * silverPrice;

    const total = values.gold + values.silver + values.cash + values.investments + values.crypto;
    
    // Zakat is due if total wealth >= Nisab (usually gold nisab is used for cash/investments)
    const isEligible = total >= nisabGold;
    const zakat = isEligible ? total * 0.025 : 0;

    setResult({
      total,
      zakat,
      nisabGold,
      nisabSilver,
      isEligible
    });
  };

  useEffect(() => {
    calculateZakat();
  }, [values, marketData]);

  const handleCalculate = async () => {
    setLoading(true);
    // Simulate AI analysis delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    calculateZakat();
    setLoading(false);
    addNotification(
      isAr ? 'تم تحديث حساب الزكاة' : 'Zakat calculation updated',
      'info'
    );
  };

  return (
    <div className={`space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700 ${isRamadanMode ? 'ramadan-theme' : ''}`}>
      {/* Ramadan Header */}
      {isRamadanMode && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden p-8 rounded-[3rem] bg-gradient-to-br from-indigo-950 via-slate-900 to-emerald-950 border border-emerald-500/20 shadow-2xl"
        >
          <div className="absolute top-0 right-0 p-6 opacity-20">
            <Moon size={120} className="text-emerald-400" />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 text-emerald-400">
                <Sparkles size={16} />
                <span className="text-[10px] font-bold uppercase tracking-[0.3em]">
                  {isAr ? 'موسم الخير والبركة' : 'Season of Blessings'}
                </span>
              </div>
              <h2 className="text-4xl font-bold serif text-white">
                {isAr ? 'رمضان كريم' : 'Ramadan Kareem'}
              </h2>
              <p className="text-emerald-400/60 text-sm Tajawal">
                {isAr ? 'حان وقت العطاء والتقرب إلى الله بزكاتك' : 'Time for giving and drawing closer to Allah through Zakat'}
              </p>
            </div>
            <div className="flex gap-4">
              <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-center min-w-[100px]">
                <div className="text-2xl font-bold text-white">14</div>
                <div className="text-[8px] text-emerald-400 uppercase font-bold tracking-widest">{isAr ? 'يوم مضى' : 'Days Passed'}</div>
              </div>
              <div className="p-4 bg-emerald-500 text-slate-950 rounded-2xl text-center min-w-[100px] shadow-lg shadow-emerald-500/20">
                <div className="text-2xl font-bold">16</div>
                <div className="text-[8px] uppercase font-bold tracking-widest">{isAr ? 'يوم متبقي' : 'Days Left'}</div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Main Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-8 rounded-[2.5rem] border border-white/5 space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-emerald-500/20 rounded-xl text-emerald-500">
                <Calculator size={20} />
              </div>
              <h3 className="text-xl font-bold serif">{isAr ? 'حاسبة الزكاة الذكية' : 'Smart Zakat Calculator'}</h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Coins size={12} className="text-amber-500" />
                  {isAr ? 'قيمة الذهب' : 'Gold Value'}
                </label>
                <div className="relative">
                  <input 
                    type="number"
                    value={values.gold || ''}
                    onChange={(e) => setValues({...values, gold: parseFloat(e.target.value) || 0})}
                    className="w-full bg-slate-950/50 border border-white/10 rounded-2xl p-4 pl-12 font-bold focus:border-emerald-500/50 transition-all"
                    placeholder="0.00"
                  />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-bold">{currency}</div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Landmark size={12} className="text-slate-400" />
                  {isAr ? 'قيمة الفضة' : 'Silver Value'}
                </label>
                <div className="relative">
                  <input 
                    type="number"
                    value={values.silver || ''}
                    onChange={(e) => setValues({...values, silver: parseFloat(e.target.value) || 0})}
                    className="w-full bg-slate-950/50 border border-white/10 rounded-2xl p-4 pl-12 font-bold focus:border-emerald-500/50 transition-all"
                    placeholder="0.00"
                  />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-bold">{currency}</div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Wallet size={12} className="text-emerald-500" />
                  {isAr ? 'النقد (كاش)' : 'Cash'}
                </label>
                <div className="relative">
                  <input 
                    type="number"
                    value={values.cash || ''}
                    onChange={(e) => setValues({...values, cash: parseFloat(e.target.value) || 0})}
                    className="w-full bg-slate-950/50 border border-white/10 rounded-2xl p-4 pl-12 font-bold focus:border-emerald-500/50 transition-all"
                    placeholder="0.00"
                  />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-bold">{currency}</div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                   <Bitcoin size={12} className="text-orange-500" />
                   {isAr ? 'العملات الرقمية' : 'Crypto Assets'}
                 </label>
                 <div className="relative">
                   <input 
                     type="number"
                     value={values.crypto || ''}
                     onChange={(e) => setValues({...values, crypto: parseFloat(e.target.value) || 0})}
                     className="w-full bg-slate-950/50 border border-white/10 rounded-2xl p-4 pl-12 font-bold focus:border-emerald-500/50 transition-all"
                     placeholder="0.00"
                   />
                   <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-bold">{currency}</div>
                 </div>
               </div>

               <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <TrendingUp size={12} className="text-blue-500" />
                  {isAr ? 'الاستثمارات الأخرى' : 'Other Investments'}
                </label>
                <div className="relative">
                  <input 
                    type="number"
                    value={values.investments || ''}
                    onChange={(e) => setValues({...values, investments: parseFloat(e.target.value) || 0})}
                    className="w-full bg-slate-950/50 border border-white/10 rounded-2xl p-4 pl-12 font-bold focus:border-emerald-500/50 transition-all"
                    placeholder="0.00"
                  />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-bold">{currency}</div>
                </div>
              </div>
            </div>

            <button 
              onClick={handleCalculate}
              disabled={loading}
              className="w-full py-5 bg-emerald-500 text-slate-950 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20 hover:scale-[1.02] transition-all disabled:opacity-50"
            >
              {loading ? <Sparkles className="animate-spin" size={20} /> : <Calculator size={20} />}
              {isAr ? 'احسب الزكاة' : 'Calculate Zakat'}
            </button>

            <div className="pt-4 border-t border-white/5">
              <div className="flex items-center justify-between p-4 bg-slate-950/50 rounded-2xl border border-white/5">
                <div className="flex items-center gap-3">
                  <RefreshCw size={18} className={`text-emerald-500 ${autoSync ? 'animate-spin-slow' : ''}`} />
                  <div>
                    <span className="text-xs font-bold block">{isAr ? 'مزامنة تلقائية' : 'Auto-Sync'}</span>
                    <span className="text-[10px] text-slate-500">{isAr ? 'تحديث من المحفظة' : 'Sync from wallet'}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setAutoSync(!autoSync)}
                  className={`w-12 h-6 rounded-full transition-all relative ${autoSync ? 'bg-emerald-500' : 'bg-slate-800'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${autoSync ? 'left-7' : 'left-1'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* AI Advisor Card */}
          <div 
            onClick={handleAIAdvisorConsultation}
            className="glass-card p-6 rounded-[2rem] border border-emerald-500/10 bg-emerald-500/5 relative overflow-hidden cursor-pointer hover:bg-emerald-500/10 transition-all group"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Sparkles size={40} className="text-emerald-500" />
            </div>
            <div className="flex items-start gap-4">
              <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-500 group-hover:scale-110 transition-transform">
                <Brain size={18} />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold">{isAr ? 'نصيحة المستشار الذكي' : 'AI Advisor Tip'}</h4>
                  <span className="text-[10px] bg-emerald-500 text-slate-950 px-1.5 py-0.5 rounded-full font-bold animate-pulse">
                    {isAr ? 'مباشر' : 'LIVE'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {result 
                    ? (isAr 
                        ? `زكاتك لهذا العام هي ${result.zakat.toLocaleString()} درهم. انقر هنا للحصول على استشارة مالية كاملة.` 
                        : `Your Zakat for this year is ${result.zakat.toLocaleString()} AED. Click here for a full financial consultation.`)
                    : (isAr 
                        ? 'قم بإدخال بياناتك المالية وسيقوم المستشار بتحليلها وتقديم أفضل النصائح الشرعية والمالية لك.' 
                        : 'Enter your financial data and the advisor will analyze it and provide the best Sharia and financial advice for you.')}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div 
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card rounded-[2.5rem] overflow-hidden border border-white/5 flex flex-col h-full"
              >
                <div className="p-10 bg-emerald-500/10 border-b border-white/5 relative">
                  <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Moon size={120} className="text-emerald-500" />
                  </div>
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-slate-950 shadow-lg ${result.isEligible ? 'bg-emerald-500 shadow-emerald-500/20' : 'bg-amber-500 shadow-amber-500/20'}`}>
                        {result.isEligible ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold serif">
                          {result.isEligible ? (isAr ? 'تجب الزكاة' : 'Zakat is Due') : (isAr ? 'لم يبلغ النصاب' : 'Below Nisab')}
                        </h3>
                        <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">
                          {result.isEligible ? (isAr ? 'بلغ مالك النصاب الشرعي' : 'Your wealth reached Nisab') : (isAr ? 'ثروتك أقل من حد النصاب' : 'Wealth is below Nisab threshold')}
                        </p>
                        <div className="flex flex-wrap gap-3 mt-3">
                          <div className="text-[10px] font-bold px-3 py-1.5 bg-white/5 rounded-xl border border-white/5 flex items-center gap-2">
                            <span className="text-slate-500">{isAr ? 'نصاب الذهب:' : 'Gold Nisab:'}</span>
                            <span className="text-amber-500">{Math.round(result.nisabGold).toLocaleString()} {currency}</span>
                          </div>
                          <div className="text-[10px] font-bold px-3 py-1.5 bg-white/5 rounded-xl border border-white/5 flex items-center gap-2">
                            <span className="text-slate-500">{isAr ? 'نصاب الفضة:' : 'Silver Nisab:'}</span>
                            <span className="text-slate-300">{Math.round(result.nisabSilver).toLocaleString()} {currency}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-2">
                      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-[0.2em]">{isAr ? 'إجمالي المال الخاضع للزكاة' : 'Total Zakatable Wealth'}</div>
                      <div className="text-5xl font-bold gold-text tracking-tighter">
                        {result.total.toLocaleString()} <span className="text-xl font-medium opacity-40">{currency}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="text-[10px] text-emerald-500 uppercase font-bold tracking-[0.2em]">{isAr ? 'الزكاة المستحقة (2.5%)' : 'Zakat Due (2.5%)'}</div>
                      <div className="text-5xl font-bold text-emerald-500 tracking-tighter">
                        {result.zakat.toLocaleString()} <span className="text-xl font-medium opacity-40">{currency}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-10 flex-1 space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <PieChart size={14} className="text-emerald-500" />
                        {isAr ? 'تحليل التوزيع' : 'Distribution Analysis'}
                      </h4>
                      <div className="space-y-3">
                        {[
                          { label: isAr ? 'الذهب والفضة' : 'Gold & Silver', value: values.gold + values.silver, color: 'bg-amber-500' },
                          { label: isAr ? 'النقد' : 'Cash', value: values.cash, color: 'bg-emerald-500' },
                          { label: isAr ? 'العملات الرقمية' : 'Crypto', value: values.crypto, color: 'bg-orange-500' },
                          { label: isAr ? 'الاستثمارات' : 'Investments', value: values.investments, color: 'bg-blue-500' }
                        ].map((item, i) => (
                          <div key={i} className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-bold">
                              <span className="text-slate-400">{item.label}</span>
                              <span className="text-white">{((item.value / result.total) * 100).toFixed(1)}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${(item.value / result.total) * 100}%` }}
                                className={`h-full ${item.color}`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <History size={14} className="text-emerald-500" />
                        {isAr ? 'مقارنة الأعوام' : 'Yearly Comparison'}
                      </h4>
                      <div className="flex items-end gap-3 h-32 pt-4">
                        {[40, 65, 80, 100].map((h, i) => (
                          <div key={i} className="flex-1 flex flex-col items-center gap-2">
                            <motion.div 
                              initial={{ height: 0 }}
                              animate={{ height: `${h}%` }}
                              className={`w-full rounded-t-lg ${i === 3 ? 'bg-emerald-500' : 'bg-white/10'}`}
                            />
                            <span className="text-[8px] text-slate-600 font-bold">202{3+i}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row gap-4">
                    <button 
                      onClick={() => addNotification(isAr ? 'تم تحويل الزكاة بنجاح. تقبل الله طاعتكم.' : 'Zakat transferred successfully. May Allah accept your good deeds.', 'success')}
                      className="flex-1 py-5 bg-emerald-500 text-slate-950 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-emerald-500/20 hover:scale-[1.02] transition-all"
                    >
                      <Heart size={20} />
                      {isAr ? 'ادفع الزكاة الآن' : 'Pay Zakat Now'}
                    </button>
                    <button 
                      onClick={() => addNotification(isAr ? 'تم إرسال طلب التبرع للجمعية الخيرية.' : 'Donation request sent to the charity.', 'info')}
                      className="flex-1 py-5 bg-white/5 border border-white/10 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-white/10 transition-all"
                    >
                      <Landmark size={20} />
                      {isAr ? 'تحويل للجمعيات الخيرية' : 'Transfer to Charities'}
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-card rounded-[2.5rem] border border-dashed border-white/10 flex flex-col items-center justify-center p-20 text-center h-full space-y-6"
              >
                <div className="w-24 h-24 bg-emerald-500/5 rounded-full flex items-center justify-center text-emerald-500/20">
                  <Moon size={48} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-slate-400 serif">{isAr ? 'بانتظار حساب الخير' : 'Waiting for Calculation'}</h3>
                  <p className="text-sm text-slate-500 max-w-xs leading-relaxed Tajawal">
                    {isAr 
                      ? 'أدخل قيم ممتلكاتك المالية وسنقوم بحساب الزكاة المستحقة عليك وتوزيعها حسب المصارف الشرعية.' 
                      : 'Enter your financial asset values and we will calculate your Zakat and distribute it according to Sharia rules.'}
                  </p>
                </div>
                <div className="flex gap-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-2 h-2 rounded-full bg-emerald-500/20 animate-pulse" style={{ animationDelay: `${i * 200}ms` }} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default SmartZakatCalculatorUI;
