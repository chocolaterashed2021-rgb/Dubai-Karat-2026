import React from 'react';
import { motion } from 'motion/react';
import { LogIn, UserPlus, User, Globe, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useAppContext } from '../src/context/AppContext';

interface WelcomeScreenProps {
  onLogin: () => void;
  onSignup: () => void;
  onGuest: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onLogin, onSignup, onGuest }) => {
  const { language, setLanguage } = useAppContext();
  const isAr = language === 'ar';

  return (
    <div className="min-h-screen bg-[#05070A] relative flex items-center justify-center p-6 overflow-hidden selection:bg-[#D4AF37]/30">
      {/* Background with Blur and Skyline */}
      <div className="absolute inset-0 opacity-40 dubai-skyline" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#05070A]/80 via-transparent to-[#05070A]" />
      
      {/* Animated Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#D4AF37]/5 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#D4AF37]/5 rounded-full blur-[120px] animate-pulse delay-1000" />

      {/* Language Toggle */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="absolute top-8 right-8 z-50"
      >
        <button 
          onClick={() => setLanguage(isAr ? 'en' : 'ar')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full glass-card border-white/10 text-white/80 hover:text-white transition-all hover:border-[#D4AF37]/30 group"
        >
          <Globe size={16} className="text-[#D4AF37] group-hover:rotate-12 transition-transform" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] Tajawal">
            {isAr ? 'English' : 'العربية'}
          </span>
        </button>
      </motion.div>

      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-16 items-center relative z-10">
        {/* Left Side: Branding & Value Proposition */}
        <motion.div
          initial={{ x: -60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="text-left"
        >
          <div className="mb-10">
            <motion.div
              initial={{ scale: 0.8, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ delay: 0.3, duration: 1, type: "spring" }}
              className="w-24 h-24 mb-8 rounded-3xl gold-gradient p-[1px] shadow-[0_0_40px_rgba(212,175,55,0.15)]"
            >
              <div className="w-full h-full bg-[#05070A] rounded-3xl flex flex-col items-center justify-center">
                <span className="text-2xl font-black gold-text tracking-tighter leading-none">DUBAI</span>
                <span className="text-[11px] font-light text-[#D4AF37] tracking-[0.25em] leading-none mt-1.5">KARAT</span>
              </div>
            </motion.div>
            
            <h1 className="text-7xl md:text-9xl font-bold mb-6 text-white serif tracking-tight leading-[0.9] overflow-hidden">
              <motion.span 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="block"
              >
                {isAr ? 'عيار دبي' : 'Dubai Karat'}
              </motion.span>
            </h1>
            
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-[#D4AF37] text-xl md:text-2xl font-medium uppercase tracking-[0.4em] mb-10 Tajawal"
            >
              {isAr ? 'التميز في استثمار الذهب' : 'Excellence in Gold Investment'}
            </motion.p>
            
            <motion.div 
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 1, duration: 1 }}
              className="h-[1px] w-32 gold-gradient origin-left mb-10" 
            />
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="text-slate-400 text-lg md:text-xl leading-relaxed max-w-lg Tajawal font-light"
            >
              {isAr 
                ? 'اكتشف القوة الحقيقية لاستثمار الذهب والماس مع تحليلات الذكاء الاصطناعي المتقدمة. منصة دبي العالمية للمستثمر العصري.' 
                : 'Discover the true power of gold and diamond investment with advanced AI analytics. Dubai\'s global platform for the modern investor.'}
            </motion.p>
          </div>

          {/* Trust Badges */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="flex items-center gap-8"
          >
            <div className="flex items-center gap-2 text-slate-500">
              <ShieldCheck size={18} className="text-[#D4AF37]/60" />
              <span className="text-[10px] uppercase tracking-widest font-bold">{isAr ? 'آمن وموثوق' : 'Secure & Trusted'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-500">
              <Sparkles size={18} className="text-[#D4AF37]/60" />
              <span className="text-[10px] uppercase tracking-widest font-bold">{isAr ? 'مدعوم بالذكاء الاصطناعي' : 'AI Powered'}</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Side: Action Card */}
        <motion.div
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          className="relative"
        >
          <div className="glass-card rounded-[3rem] p-12 md:p-16 border-[#D4AF37]/20 shadow-[0_40px_100px_rgba(0,0,0,0.5)] relative overflow-hidden group">
            <div className="relative z-10">
              <div className="mb-12">
                <h2 className="text-4xl font-bold text-white mb-3 serif">
                  {isAr ? 'ابدأ رحلتك' : 'Begin Your Journey'}
                </h2>
                <p className="text-slate-500 text-sm Tajawal">
                  {isAr ? 'سجل دخولك أو أنشئ حساباً جديداً للوصول إلى أدواتنا المتميزة' : 'Sign in or create an account to access our premium investment tools'}
                </p>
              </div>

              <div className="space-y-6">
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onLogin}
                  className="w-full py-6 gold-gradient text-black font-bold rounded-2xl flex items-center justify-between px-10 transition-all shadow-[0_20px_40px_rgba(212,175,55,0.15)] group/btn"
                >
                  <div className="flex items-center gap-5">
                    <LogIn size={24} />
                    <span className="text-xl Tajawal">{isAr ? 'تسجيل الدخول' : 'Sign In'}</span>
                  </div>
                  <ArrowRight size={22} className="group-hover/btn:translate-x-2 transition-transform" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onSignup}
                  className="w-full py-6 bg-white/5 border border-white/10 text-white font-bold rounded-2xl flex items-center justify-between px-10 transition-all hover:bg-white/10 hover:border-[#D4AF37]/30 group/btn"
                >
                  <div className="flex items-center gap-5">
                    <UserPlus size={24} />
                    <span className="text-xl Tajawal">{isAr ? 'إنشاء حساب' : 'Create Account'}</span>
                  </div>
                  <ArrowRight size={22} className="group-hover/btn:translate-x-2 transition-transform" />
                </motion.button>

                <div className="flex items-center gap-6 my-10">
                  <div className="h-[1px] flex-1 bg-white/5" />
                  <span className="text-[10px] text-slate-600 uppercase tracking-[0.4em] font-black">
                    {isAr ? 'أو' : 'OR'}
                  </span>
                  <div className="h-[1px] flex-1 bg-white/5" />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02, color: '#D4AF37' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onGuest}
                  className="w-full py-4 text-slate-500 text-xs font-bold uppercase tracking-[0.3em] flex items-center justify-center gap-4 transition-all Tajawal"
                >
                  <User size={18} />
                  {isAr ? 'استكشف كزائر' : 'Explore as Guest'}
                </motion.button>
              </div>
            </div>

            {/* Subtle Decorative Elements */}
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-[#D4AF37]/10 rounded-full blur-[100px] group-hover:bg-[#D4AF37]/15 transition-colors" />
            <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-[#D4AF37]/5 rounded-full blur-[100px]" />
          </div>
          
          {/* Floating Accent */}
          <motion.div 
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-6 -right-6 w-12 h-12 glass-card rounded-xl flex items-center justify-center border-[#D4AF37]/30 shadow-xl"
          >
            <Sparkles size={20} className="text-[#D4AF37]" />
          </motion.div>
        </motion.div>
      </div>

      {/* Footer Details */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-10 left-0 right-0 flex flex-col items-center gap-4"
      >
        <div className="flex items-center gap-6 text-[9px] text-slate-600 uppercase tracking-[0.4em] font-bold">
          <span className="hover:text-slate-400 cursor-pointer transition-colors">{isAr ? 'الشروط والأحكام' : 'Terms of Service'}</span>
          <span className="w-1 h-1 bg-slate-800 rounded-full" />
          <span className="hover:text-slate-400 cursor-pointer transition-colors">{isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}</span>
          <span className="w-1 h-1 bg-slate-800 rounded-full" />
          <span className="hover:text-slate-400 cursor-pointer transition-colors">{isAr ? 'اتصل بنا' : 'Contact Us'}</span>
        </div>
        <p className="text-[9px] text-slate-700 uppercase tracking-[0.6em]">
          &copy; 2026 Dubai Karat &bull; The Standard of Excellence
        </p>
      </motion.div>
    </div>
  );
};

export default WelcomeScreen;
