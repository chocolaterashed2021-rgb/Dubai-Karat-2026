import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, User, Bell, Shield, Globe, CreditCard, HelpCircle, LogOut, ChevronRight, Moon, Sun, Info, Zap, Smartphone, Fingerprint, MessageSquare, Edit2, X, Check, Phone, Mail, Share2, Palette } from 'lucide-react';
import { useAppContext } from '../../src/context/AppContext';

const SettingsUI: React.FC = () => {
  const { 
    userProfile, language, setLanguage, selectedCurrency, setSelectedCurrency, 
    handleUnlinkPaymentMethod, handleUnlinkSocialAccount, logout, updateProfile,
    theme, toggleTheme, colorTheme, setColorTheme,
    setIsShareModalOpen, addNotification
  } = useAppContext();
  const isAr = language === 'ar';

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: userProfile.name,
    email: userProfile.email,
    phone: userProfile.phone
  });

  const handleSaveProfile = () => {
    updateProfile(editForm);
    setIsEditing(false);
  };

  const handleCycleAvatar = () => {
    const newAvatar = `https://picsum.photos/seed/${Math.random()}/200/200`;
    updateProfile({ avatar: newAvatar });
  };

  const sections = [
    { label: isAr ? 'الحساب والملف الشخصي' : 'Account & Profile', icon: User, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: isAr ? 'التنبيهات والإشعارات' : 'Alerts & Notifications', icon: Bell, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { label: isAr ? 'الأمان والخصوصية' : 'Security & Privacy', icon: Shield, color: 'text-green-500', bg: 'bg-green-500/10' },
    { label: isAr ? 'اللغة والعملة' : 'Language & Currency', icon: Globe, color: 'text-[#D4AF37]', bg: 'bg-[#D4AF37]/10' },
    { label: isAr ? 'طرق الدفع والفوترة' : 'Payment & Billing', icon: CreditCard, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-[#05070A]' : 'bg-[#F8FAFC]'} pb-24 ${theme === 'dark' ? 'text-white' : 'text-[#0F172A]'} p-6 transition-colors duration-300`}>
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold serif gold-text">{isAr ? 'الإعدادات الذكية' : 'Smart Settings'}</h1>
        <div className={`w-10 h-10 rounded-full ${theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-black/5 border-black/10'} border flex items-center justify-center text-gray-500`}>
          <Settings size={22} />
        </div>
      </header>

      {/* Profile Summary Card */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass-card rounded-[2.5rem] p-8 mb-8 border-[#D4AF37]/20 relative overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {!isEditing ? (
            <motion.div 
              key="view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-6 relative z-10"
            >
              <div className="relative w-20 h-20 rounded-2xl gold-gradient p-[1px] group/avatar">
                <div className="w-full h-full bg-black rounded-2xl overflow-hidden relative">
                  <img src={userProfile.avatar} alt="Avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  <button 
                    onClick={handleCycleAvatar}
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center text-white"
                  >
                    <Zap size={20} />
                  </button>
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-xl font-bold serif">{userProfile.name}</h2>
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="p-2 bg-white/5 rounded-full text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                </div>
                <p className="text-xs text-gray-500 mb-1 flex items-center gap-2">
                  <Mail size={12} /> {userProfile.email}
                </p>
                <p className="text-xs text-gray-500 mb-3 flex items-center gap-2">
                  <Phone size={12} /> {userProfile.phone}
                </p>
                <div className="flex flex-wrap gap-2">
                  <div className="px-3 py-1 bg-[#D4AF37]/10 text-[#D4AF37] rounded-full text-[10px] font-bold inline-block">
                    {isAr ? (userProfile.tier === 'pro' || userProfile.tier === 'vip' ? 'عضوية ذهبية' : 'عضوية مجانية') : (userProfile.tier === 'pro' || userProfile.tier === 'vip' ? 'Gold Membership' : 'Free Membership')}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="edit"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 space-y-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold serif gold-text">{isAr ? 'تعديل الملف الشخصي' : 'Edit Profile'}</h3>
                <button 
                  onClick={() => setIsEditing(false)}
                  className="p-2 bg-white/5 rounded-full text-gray-500 hover:text-white transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="relative w-16 h-16 rounded-xl gold-gradient p-[1px] group/avatar">
                  <div className="w-full h-full bg-black rounded-xl overflow-hidden relative">
                    <img src={userProfile.avatar} alt="Avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    <button 
                      onClick={handleCycleAvatar}
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center text-white"
                    >
                      <Zap size={16} />
                    </button>
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-sm">{isAr ? 'تغيير الصورة' : 'Change Avatar'}</h4>
                  <p className="text-[10px] text-gray-500">{isAr ? 'انقر لتغيير الصورة عشوائياً' : 'Click to cycle random avatar'}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="relative">
                  <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input 
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    placeholder={isAr ? 'الاسم الكامل' : 'Full Name'}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-[#D4AF37]/50 outline-none transition-all"
                  />
                </div>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input 
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    placeholder={isAr ? 'البريد الإلكتروني' : 'Email Address'}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-[#D4AF37]/50 outline-none transition-all"
                  />
                </div>
                <div className="relative">
                  <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input 
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                    placeholder={isAr ? 'رقم الهاتف' : 'Phone Number'}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-[#D4AF37]/50 outline-none transition-all"
                  />
                </div>
              </div>

              <button 
                onClick={handleSaveProfile}
                className="w-full py-3 gold-gradient text-black font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF37]/20"
              >
                <Check size={18} />
                {isAr ? 'حفظ التغييرات' : 'Save Changes'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Decorative Glow */}
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#D4AF37]/10 rounded-full blur-[100px]" />
      </motion.div>

      {/* Security Quick Actions */}
      <section className="space-y-4 mb-8">
        <h3 className="font-bold text-sm text-gray-400 flex items-center gap-2">
          <Shield size={16} className="text-green-500" /> {isAr ? 'الأمان البيومتري' : 'Biometric Security'}
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-card rounded-2xl p-4 border-white/5 flex flex-col items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
              <Zap size={20} />
            </div>
            <span className="text-xs font-bold">Face ID</span>
            <div className="w-10 h-5 bg-green-500 rounded-full relative">
              <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
            </div>
          </div>
          <div className="glass-card rounded-2xl p-4 border-white/5 flex flex-col items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
              <Shield size={20} />
            </div>
            <span className="text-xs font-bold">OTP (SMS)</span>
            <div className="w-10 h-5 bg-gray-700 rounded-full relative">
              <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full" />
            </div>
          </div>
        </div>
      </section>

      {/* Zakat & Charity Section */}
      <section className="space-y-4 mb-8">
        <h3 className="font-bold text-sm text-gray-400 flex items-center gap-2">
          <Zap size={16} className="text-amber-500" /> {isAr ? 'الزكاة والصدقات' : 'Zakat & Charity'}
        </h3>
        <div className="glass-card rounded-2xl p-6 border-white/5 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                <Bell size={20} />
              </div>
              <div>
                <h4 className="font-bold text-sm">{isAr ? 'تنبيهات الزكاة' : 'Zakat Reminders'}</h4>
                <p className="text-[10px] text-gray-500">{isAr ? 'تنبيه عند الاقتراب من النصاب وفي رأس السنة الهجرية' : 'Alert when approaching Nisab and on Islamic New Year'}</p>
              </div>
            </div>
            <button 
              onClick={() => updateProfile({ zakatRemindersEnabled: !userProfile.zakatRemindersEnabled })}
              className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${userProfile.zakatRemindersEnabled ? 'bg-amber-500' : 'bg-gray-700'}`}
            >
              <div 
                className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300 ${userProfile.zakatRemindersEnabled ? 'translate-x-6' : 'translate-x-1'}`}
              />
            </button>
          </div>

          {userProfile.zakatRemindersEnabled && (
            <div className="pt-4 border-t border-white/5 flex flex-col gap-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">{isAr ? 'رصيد الذهب الحالي' : 'Current Gold Balance'}</span>
                <span className="font-bold text-amber-500">{userProfile.wallet.gold}g</span>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-amber-500" 
                  style={{ width: `${Math.min((userProfile.wallet.gold / 85) * 100, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-500">
                <span>0g</span>
                <span>{isAr ? 'نصاب الزكاة: 85 جرام' : 'Nisab: 85g'}</span>
              </div>
              
              <button 
                onClick={() => {
                  // Temporarily change gold to trigger notification
                  const originalGold = userProfile.wallet.gold;
                  updateProfile({ wallet: { ...userProfile.wallet, gold: 82 } });
                  setTimeout(() => {
                    updateProfile({ wallet: { ...userProfile.wallet, gold: originalGold } });
                  }, 1000);
                }}
                className="w-full py-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-[10px] font-bold hover:bg-amber-500/20 transition-all"
              >
                {isAr ? 'اختبار تنبيه النصاب' : 'Test Nisab Alert'}
              </button>

              <button 
                onClick={() => {
                  addNotification(
                    isAr 
                      ? 'كل عام وأنتم بخير بمناسبة العام الهجري الجديد. تذكر مراجعة زكاتك.' 
                      : 'Happy Islamic New Year! Remember to review your Zakat.',
                    'info'
                  );
                }}
                className="w-full py-2 bg-blue-500/10 border border-blue-500/20 text-blue-500 rounded-xl text-[10px] font-bold hover:bg-blue-500/20 transition-all"
              >
                {isAr ? 'اختبار تنبيه رأس السنة' : 'Test New Year Alert'}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Linked Accounts Section */}
      <section className="space-y-4 mb-8">
        <h3 className="font-bold text-sm text-gray-400 flex items-center gap-2">
          <CreditCard size={16} className="text-purple-500" /> {isAr ? 'الحسابات المرتبطة' : 'Linked Accounts'}
        </h3>
        <div className="space-y-3">
          {/* Payment Methods */}
          {userProfile.paymentMethods.map((pm) => (
            <div 
              key={pm.id}
              className="glass-card rounded-2xl p-4 border-white/5 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400">
                  {pm.type === 'card' ? <CreditCard size={20} /> : <Smartphone size={20} />}
                </div>
                <div>
                  <h4 className="font-bold text-sm">
                    {pm.type === 'card' ? `${pm.brand} •••• ${pm.last4}` : pm.brand}
                  </h4>
                  {pm.expiry && <p className="text-[10px] text-gray-500">{isAr ? 'تنتهي في' : 'Expires'} {pm.expiry}</p>}
                </div>
              </div>
              <button 
                onClick={() => handleUnlinkPaymentMethod(pm.id)}
                className="text-[10px] font-bold text-red-500 hover:text-red-400 transition-colors uppercase tracking-widest"
              >
                {isAr ? 'إلغاء الربط' : 'Unlink'}
              </button>
            </div>
          ))}

          {/* Social Accounts */}
          {userProfile.socialAccounts?.map((sa) => (
            <div 
              key={sa.id}
              className="glass-card rounded-2xl p-4 border-white/5 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400">
                  <Globe size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-sm">{sa.provider}</h4>
                  <p className="text-[10px] text-gray-500">{sa.username}</p>
                </div>
              </div>
              <button 
                onClick={() => handleUnlinkSocialAccount(sa.id)}
                className="text-[10px] font-bold text-red-500 hover:text-red-400 transition-colors uppercase tracking-widest"
              >
                {isAr ? 'إلغاء الربط' : 'Unlink'}
              </button>
            </div>
          ))}

          {userProfile.paymentMethods.length === 0 && (!userProfile.socialAccounts || userProfile.socialAccounts.length === 0) && (
            <div className="text-center py-6 text-gray-500 text-xs italic">
              {isAr ? 'لا توجد حسابات مرتبطة حالياً' : 'No linked accounts found'}
            </div>
          )}
        </div>
      </section>

      {/* Settings Sections */}
      <section className="space-y-4 mb-8">
        <h3 className="font-bold text-sm text-gray-400">{isAr ? 'الإعدادات العامة' : 'General Settings'}</h3>
        {sections.map((section, i) => (
          <motion.div
            key={i}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card rounded-2xl p-4 flex items-center justify-between border-white/5 hover:border-[#D4AF37]/30 transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl ${section.bg} flex items-center justify-center ${section.color}`}>
                <section.icon size={22} />
              </div>
              <h4 className="font-bold text-sm">{section.label}</h4>
            </div>
            <ChevronRight size={16} className="text-gray-700 group-hover:text-[#D4AF37] transition-colors" />
          </motion.div>
        ))}
      </section>

      {/* Support Section */}
      <section className="space-y-4 mb-8">
        <h3 className="font-bold text-sm text-gray-400 flex items-center gap-2">
          <HelpCircle size={16} className="text-blue-400" /> {isAr ? 'الدعم والمساعدة' : 'Support & Help'}
        </h3>
        <div className="glass-card rounded-2xl p-6 border-white/5 space-y-4">
          <button className="w-full flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <HelpCircle size={18} className="text-gray-500" />
              <span className="text-sm">{isAr ? 'مركز الأسئلة الشائعة' : 'FAQ Center'}</span>
            </div>
            <ChevronRight size={14} className={isAr ? 'text-gray-700 group-hover:text-white' : 'text-gray-700 group-hover:text-white rotate-180'} />
          </button>
          <div className="h-[1px] w-full bg-white/5" />
          <button className="w-full flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <MessageSquare size={18} className="text-gray-500" />
              <span className="text-sm">{isAr ? 'تحدث مع الدعم المباشر' : 'Live Support'}</span>
            </div>
            <ChevronRight size={14} className={isAr ? 'text-gray-700 group-hover:text-white' : 'text-gray-700 group-hover:text-white rotate-180'} />
          </button>
        </div>
      </section>

      {/* Theme Toggle */}
      <section className="mt-8 flex gap-4">
        <button 
          onClick={() => theme !== 'dark' && toggleTheme()}
          className={`flex-1 glass-card rounded-2xl p-4 ${theme === 'dark' ? 'border-[#D4AF37]/30 text-[#D4AF37]' : 'border-black/5 text-gray-400'} flex items-center justify-center gap-3 text-sm font-bold transition-all`}
        >
          <Moon size={20} />
          {isAr ? 'الوضع الليلي' : 'Dark Mode'}
        </button>
        <button 
          onClick={() => theme !== 'light' && toggleTheme()}
          className={`flex-1 glass-card rounded-2xl p-4 ${theme === 'light' ? 'border-[#D4AF37]/30 text-[#D4AF37]' : 'border-white/5 text-gray-500'} flex items-center justify-center gap-3 text-sm font-bold hover:text-white transition-all`}
        >
          <Sun size={20} />
          {isAr ? 'الوضع النهاري' : 'Light Mode'}
        </button>
      </section>

      {/* Color Palette Selection */}
      <section className="mt-8 space-y-4">
        <h3 className="font-bold text-sm text-gray-400 flex items-center gap-2">
          <Zap size={16} className="text-amber-500" /> {isAr ? 'لوحة الألوان المخصصة' : 'Custom Color Palette'}
        </h3>
        <div className="grid grid-cols-4 gap-3">
          {[
            { id: 'gold', name: isAr ? 'ذهبي' : 'Gold', color: 'bg-amber-500' },
            { id: 'silver', name: isAr ? 'فضي' : 'Silver', color: 'bg-slate-400' },
            { id: 'rose', name: isAr ? 'وردي' : 'Rose', color: 'bg-rose-400' },
            { id: 'platinum', name: isAr ? 'بلاتين' : 'Platinum', color: 'bg-cyan-400' },
          ].map((palette) => (
            <button
              key={palette.id}
              onClick={() => setColorTheme(palette.id as any)}
              className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${colorTheme === palette.id ? 'bg-white/10 border-white/20' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
            >
              <div className={`w-8 h-8 rounded-full ${palette.color} shadow-lg`} />
              <span className="text-[10px] font-bold uppercase tracking-wider">{palette.name}</span>
              {colorTheme === palette.id && (
                <div className="w-1 h-1 rounded-full bg-white mt-1" />
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Language & Currency Toggle */}
      <section className="mt-4 flex gap-4">
        <button 
          onClick={() => setLanguage(isAr ? 'en' : 'ar')}
          className="flex-1 glass-card rounded-2xl p-4 border-white/5 flex items-center justify-center gap-3 text-sm font-bold text-gray-300 hover:text-[#D4AF37] transition-all"
        >
          <Globe size={20} />
          {isAr ? 'English' : 'العربية'}
        </button>
        <button 
          onClick={() => setSelectedCurrency(selectedCurrency === 'AED' ? 'USD' : 'AED')}
          className="flex-1 glass-card rounded-2xl p-4 border-white/5 flex items-center justify-center gap-3 text-sm font-bold text-gray-300 hover:text-[#D4AF37] transition-all"
        >
          <CreditCard size={20} />
          {selectedCurrency === 'AED' ? 'USD' : 'AED'}
        </button>
      </section>

      {/* Share App Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="glass-card rounded-[2.5rem] p-8 mb-8 border-[#D4AF37]/20 overflow-hidden relative group"
      >
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
              <Share2 size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold serif">{isAr ? 'شارك عيار دبي' : 'Share Dubai Karat'}</h3>
              <p className="text-xs text-gray-500">{isAr ? 'ادعُ أصدقاءك وانضموا لمجتمع الذهب' : 'Invite your friends and join the gold community'}</p>
            </div>
          </div>
          <button 
            onClick={() => setIsShareModalOpen(true)}
            className="px-6 py-3 theme-bg text-slate-950 rounded-2xl font-bold text-sm hover:scale-105 transition-transform"
          >
            {isAr ? 'مشاركة الآن' : 'Share Now'}
          </button>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-3xl rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
      </motion.div>
      {/* Info Section */}
      <div className="mt-8 p-4 bg-white/5 rounded-2xl border border-white/10 flex gap-3 items-start">
        <Info size={18} className="text-gray-500 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] text-gray-500 leading-relaxed">
          {isAr ? 'إصدار التطبيق: 2.0.4 (بيتا). جميع الحقوق محفوظة لشركة دبي قيراط للاستثمار © 2024.' : 'App Version: 2.0.4 (Beta). All rights reserved to Dubai Karat Investment © 2024.'}
        </p>
      </div>
    </div>
  );
};

export default SettingsUI;
