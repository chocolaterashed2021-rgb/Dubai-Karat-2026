import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { RefreshCw, ArrowRightLeft, DollarSign, Euro, Coins, Globe } from 'lucide-react';
import { useAppContext } from '../src/context/AppContext';
import { Currency } from '../types';

const CurrencyConverter: React.FC = () => {
  const { marketData, language, theme } = useAppContext();
  const isAr = language === 'ar';
  
  const [amount, setAmount] = useState<number>(100);
  const [fromCurrency, setFromCurrency] = useState<Currency>('AED');
  const [toCurrency, setToCurrency] = useState<Currency>('USD');
  const [result, setResult] = useState<number>(0);

  const currencies: Currency[] = ['AED', 'SAR', 'USD', 'EUR', 'INR', 'JPY'];

  const convert = () => {
    if (!marketData.exchangeRates) return;
    
    const rates = marketData.exchangeRates;
    let baseAmountInAED = amount;

    // Convert from source to AED (base)
    if (fromCurrency === 'USD') baseAmountInAED = amount * rates.USD_TO_AED;
    else if (fromCurrency === 'SAR') baseAmountInAED = amount / rates.AED_TO_SAR;
    else if (fromCurrency === 'EUR') baseAmountInAED = amount / rates.AED_TO_EUR;
    else if (fromCurrency === 'INR') baseAmountInAED = amount / rates.AED_TO_INR;
    else if (fromCurrency === 'JPY') baseAmountInAED = amount / rates.AED_TO_JPY; // Assuming AED_TO_JPY is 1 AED = X JPY

    // Convert from AED to target
    let finalResult = baseAmountInAED;
    if (toCurrency === 'USD') finalResult = baseAmountInAED / rates.USD_TO_AED;
    else if (toCurrency === 'SAR') finalResult = baseAmountInAED * rates.AED_TO_SAR;
    else if (toCurrency === 'EUR') finalResult = baseAmountInAED * rates.AED_TO_EUR;
    else if (toCurrency === 'INR') finalResult = baseAmountInAED * rates.AED_TO_INR;
    else if (toCurrency === 'JPY') finalResult = baseAmountInAED * rates.AED_TO_JPY;

    setResult(finalResult);
  };

  useEffect(() => {
    convert();
  }, [amount, fromCurrency, toCurrency, marketData.exchangeRates]);

  const handleSwap = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-[2.5rem] p-8 border-white/5 overflow-hidden relative"
    >
      <div className="flex items-center justify-between mb-8 relative z-10">
        <h3 className="text-xl font-bold serif flex items-center gap-3">
          <Globe className="text-[#D4AF37]" />
          {isAr ? 'محول العملات الذكي' : 'Smart Currency Converter'}
        </h3>
        <div className="bg-white/5 px-3 py-1 rounded-full text-[10px] font-bold text-gray-500 uppercase">
          {isAr ? 'أسعار حقيقية' : 'Real-time Rates'}
        </div>
      </div>

      <div className="space-y-6 relative z-10">
        {/* Amount Input */}
        <div className="space-y-2">
          <label className="text-xs text-gray-500 font-bold uppercase tracking-wider ml-1">
            {isAr ? 'المبلغ' : 'Amount'}
          </label>
          <div className="relative">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-xl font-bold outline-none focus:border-[#D4AF37]/50 transition-all"
            />
            <div className="absolute right-6 top-1/2 -translate-y-1/2 text-[#D4AF37]">
              <Coins size={20} />
            </div>
          </div>
        </div>

        {/* Currency Selectors */}
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="flex-1 w-full space-y-2">
            <label className="text-xs text-gray-500 font-bold uppercase tracking-wider ml-1">
              {isAr ? 'من' : 'From'}
            </label>
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value as Currency)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 font-bold outline-none focus:border-[#D4AF37]/50 appearance-none cursor-pointer"
            >
              {currencies.map(c => <option key={c} value={c} className="bg-[#05070A]">{c}</option>)}
            </select>
          </div>

          <button
            onClick={handleSwap}
            className="mt-6 p-4 bg-[#D4AF37]/10 rounded-full text-[#D4AF37] hover:bg-[#D4AF37]/20 transition-all"
          >
            <ArrowRightLeft size={20} className="md:rotate-0 rotate-90" />
          </button>

          <div className="flex-1 w-full space-y-2">
            <label className="text-xs text-gray-500 font-bold uppercase tracking-wider ml-1">
              {isAr ? 'إلى' : 'To'}
            </label>
            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value as Currency)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 font-bold outline-none focus:border-[#D4AF37]/50 appearance-none cursor-pointer"
            >
              {currencies.map(c => <option key={c} value={c} className="bg-[#05070A]">{c}</option>)}
            </select>
          </div>
        </div>

        {/* Result Display */}
        <div className="mt-8 p-8 bg-white/5 rounded-[2rem] border border-white/10 text-center relative overflow-hidden group">
          <div className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-2">
            {isAr ? 'النتيجة التقريبية' : 'Estimated Result'}
          </div>
          <div className="text-4xl font-bold gold-text">
            {result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            <span className="text-sm ml-2 text-gray-400 font-serif">{toCurrency}</span>
          </div>
          
          {/* Decorative Elements */}
          <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-[#D4AF37]/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
        </div>
      </div>

      {/* Background Glow */}
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#D4AF37]/5 rounded-full blur-[100px]" />
    </motion.div>
  );
};

export default CurrencyConverter;
