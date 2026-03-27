
import React from 'react';
import { motion } from 'motion/react';
import { Globe, ArrowRightLeft, TrendingUp, TrendingDown, Info } from 'lucide-react';
import { useAppContext } from '../src/context/AppContext';
import { Currency } from '../types';

const KaratCurrencyComparison: React.FC = () => {
  const { language, marketData, theme } = useAppContext();
  const isAr = language === 'ar';

  const karats = [
    { key: 'gold24K', label: '24K' },
    { key: 'gold22K', label: '22K' },
    { key: 'gold21K', label: '21K' },
    { key: 'gold18K', label: '18K' },
    { key: 'gold14K', label: '14K' }
  ];

  const currencies: Currency[] = ['AED', 'USD', 'SAR', 'EUR', 'INR', 'JPY'];

  const getRate = (to: Currency) => {
    const rates = marketData.exchangeRates;
    if (to === 'AED') return 1;
    if (to === 'JPY') return rates.AED_TO_JPY;
    if (to === 'SAR') return rates.AED_TO_SAR;
    if (to === 'USD') return 1 / rates.USD_TO_AED;
    if (to === 'EUR') return rates.AED_TO_EUR;
    if (to === 'INR') return rates.AED_TO_INR;
    return 1;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 border border-amber-500/20">
            <Globe size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold serif text-white">
              {isAr ? 'مقارنة العيارات والعملات' : 'Karat & Currency Comparison'}
            </h3>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
              {isAr ? 'أسعار الذهب المباشرة عبر العملات العالمية' : 'Live Gold Prices Across Global Currencies'}
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[2.5rem] border border-white/5 glass-card shadow-2xl shadow-black/50">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 bg-white/[0.02]">
              <th className="p-6 text-[10px] text-slate-500 font-bold uppercase tracking-widest bg-white/5 sticky left-0 z-10 backdrop-blur-md">
                {isAr ? 'العيار' : 'Karat'}
              </th>
              {currencies.map(curr => (
                <th key={curr} className="p-6 text-[10px] text-slate-500 font-bold uppercase tracking-widest text-center">
                  {curr}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {karats.map((k, idx) => {
              const data = (marketData as any)[k.key];
              return (
                <motion.tr 
                  key={k.key} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`border-b border-white/5 hover:bg-white/5 transition-colors group ${idx % 2 === 0 ? 'bg-white/[0.01]' : ''}`}
                >
                  <td className="p-6 font-bold text-white bg-white/5 sticky left-0 z-10 backdrop-blur-md border-r border-white/5">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full theme-bg shadow-[0_0_8px_rgba(212,175,55,0.5)]" />
                      {k.label}
                    </div>
                  </td>
                  {currencies.map(curr => {
                    const price = data.price * getRate(curr);
                    return (
                      <td key={curr} className="p-6 text-center group-hover:bg-white/[0.02] transition-colors">
                        <div className="flex flex-col items-center">
                          <span className="text-sm font-bold text-white group-hover:text-amber-500 transition-colors">
                            {price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <span className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">
                            {curr}/g
                          </span>
                        </div>
                      </td>
                    );
                  })}
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-amber-500/5 rounded-2xl border border-amber-500/10 flex items-start gap-4">
          <Info size={20} className="text-amber-500 shrink-0 mt-1" />
          <p className="text-[10px] text-slate-400 leading-relaxed">
            {isAr 
              ? 'يتم تحديث هذه الأسعار بناءً على أسعار الصرف الحالية وأسعار الذهب المباشرة في دبي. يرجى ملاحظة أن أسعار الصرف قد تختلف قليلاً بين البنوك ومحلات الصرافة.'
              : 'These prices are updated based on current exchange rates and live gold prices in Dubai. Please note that exchange rates may vary slightly between banks and exchange houses.'}
          </p>
        </div>
        <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 flex items-start gap-4">
          <ArrowRightLeft size={20} className="text-emerald-500 shrink-0 mt-1" />
          <p className="text-[10px] text-slate-400 leading-relaxed">
            {isAr 
              ? 'يمكنك استخدام هذه الشبكة لمقارنة القيمة الشرائية للذهب في بلدان مختلفة وتحديد أفضل وقت للتحويل أو الشراء.'
              : 'You can use this grid to compare the purchasing value of gold in different countries and determine the best time to convert or buy.'}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default KaratCurrencyComparison;
