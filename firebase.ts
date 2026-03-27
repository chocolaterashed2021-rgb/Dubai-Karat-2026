
import React, { createContext, useContext, useState, useEffect, useRef, useMemo, ReactNode } from 'react';
import { 
  GoldMarketData, ChatMessage, InspectionResult, Language, AssistantCharacterId, 
  UserProfile, PriceAlert, PurchaseRecord, InventoryItem, Currency, GoldPrice,
  ExchangeRates, MarketSentimentData, LifeInvestSettings, Expense, DailyInvestment,
  CustomCharacterSettings, BreakEvenAnalysis, TradeRecommendation,
  SmartExitTiming, TradeDNA
} from '../../types';
import { getGoldAssistantResponse, generateSpeech, decodeBase64, getMarketSentiment, getAIAdvisorAdvice } from '../../services/geminiService';
import { useAppSounds } from '../../hooks/useAppSounds';
import { CHARACTERS } from '../constants/characters';

interface AppContextType {
  // State
  language: Language;
  setLanguage: (lang: Language) => void;
  marketData: GoldMarketData;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, phone: string) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  colorTheme: 'gold' | 'silver' | 'rose' | 'platinum';
  setColorTheme: (theme: 'gold' | 'silver' | 'rose' | 'platinum') => void;
  logout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  inputText: string;
  setInputText: (text: string) => void;
  isTyping: boolean;
  isSpeaking: boolean;
  selectedCharacter: AssistantCharacterId;
  setSelectedCharacter: (id: AssistantCharacterId) => void;
  alerts: PriceAlert[];
  setAlerts: React.Dispatch<React.SetStateAction<PriceAlert[]>>;
  notifications: {id: string, message: string, type: 'success' | 'info'}[];
  inventoryItems: InventoryItem[];
  setInventoryItems: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  savingsGoals: { id: string; title: { ar: string; en: string }; targetWeight: number; currentWeight: number }[];
  setSavingsGoals: React.Dispatch<React.SetStateAction<{ id: string; title: { ar: string; en: string }; targetWeight: number; currentWeight: number }[]>>;
  
  // Filtering & Sorting
  karatFilter: string[];
  setKaratFilter: (filter: string[]) => void;
  sortBy: 'karat' | 'price' | 'change';
  setSortBy: (sort: 'karat' | 'price' | 'change') => void;
  sortOrder: 'asc' | 'desc';
  setSortOrder: (order: 'asc' | 'desc') => void;
  selectedCurrency: Currency;
  setSelectedCurrency: (curr: Currency) => void;
  chartKarat: string;
  setChartKarat: (karat: string) => void;
  filteredGoldPrices: { key: string; karat: number; data: GoldPrice }[];
  triggeredAlerts: PriceAlert[];
  setTriggeredAlerts: React.Dispatch<React.SetStateAction<PriceAlert[]>>;
  isLiveConsultationOpen: boolean;
  setIsLiveConsultationOpen: (open: boolean) => void;
  isAnalysisOpen: boolean;
  setIsAnalysisOpen: (open: boolean) => void;
  isInvestorDNAOpen: boolean;
  setIsInvestorDNAOpen: (open: boolean) => void;
  isShareModalOpen: boolean;
  setIsShareModalOpen: (open: boolean) => void;
  analysisImage: string | null;
  setAnalysisImage: (img: string | null) => void;
  viewingCharacterId: AssistantCharacterId | null;
  setViewingCharacterId: (id: AssistantCharacterId | null) => void;
  setUserTier: (tier: string) => void;
  marketSentiment: MarketSentimentData | null;
  isSentimentLoading: boolean;
  breakEvenAnalysis: BreakEvenAnalysis | null;
  selectedTradeId: string | null;
  setSelectedTradeId: (id: string | null) => void;

  // Actions
  addNotification: (message: string, type?: 'success' | 'info') => void;
  handleSpeak: (text: string) => Promise<void>;
  handleSendMessage: () => Promise<void>;
  handleAddAlert: (alert: Omit<PriceAlert, 'id' | 'createdAt' | 'isActive'>) => void;
  handleEarnPoints: (points: number) => void;
  handleToggleAlert: (id: string) => void;
  handleDeleteAlert: (id: string) => void;
  handleTransactionConfirm: (quantity: number, total: number, type: 'buy' | 'sell') => void;
  handleAddPurchase: (purchase: Omit<PurchaseRecord, 'id'>) => void;
  handleDeletePurchase: (id: string) => void;
  handleAddInventoryItem: (item: InventoryItem) => void;
  handleUpdateInventoryItem: (item: InventoryItem) => void;
  handleDeleteInventoryItem: (id: string) => void;
  handleCallEnd: (duration: number) => void;
  handleUnlinkPaymentMethod: (id: string) => void;
  handleUnlinkSocialAccount: (id: string) => void;
  handleCloseAnalysis: () => void;
  handleImageUpload: () => void;
  handleUpdateInvestorDNA: (risk: number, duration: 'short' | 'medium' | 'long', experience: 'none' | 'basic' | 'advanced') => void;
  handleUpdateLifeInvestSettings: (settings: Partial<LifeInvestSettings>) => void;
  handleAddExpense: (expense: Omit<Expense, 'id' | 'investedAmount'>) => void;
  handleAIAdvisorConsultation: () => Promise<void>;
  handleClearChat: () => void;
  handleUpdateCharacterSettings: (settings: Partial<CustomCharacterSettings>) => void;
  handleViewProfile: (id: AssistantCharacterId) => void;
  handleCloseProfile: () => void;
  handleSelectCharacter: (id: AssistantCharacterId) => void;
  handleAddSavingsGoal: (goal: { title: { ar: string; en: string }; targetWeight: number }) => void;
  handleUpdateSavingsGoalProgress: (id: string, weight: number) => void;
  handleDeleteSavingsGoal: (id: string) => void;
  handleToggleZakatReminders: () => void;
  handleAnalyzeTrade: (purchaseId: string) => Promise<void>;
  guestLogin: () => void;
  refreshMarketData: () => void;
  refreshSentiment: () => Promise<void>;
  smartExitTiming: SmartExitTiming | null;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { playClick, playSuccess, playNotification } = useAppSounds();
  const [language, setLanguage] = useState<Language>('ar');
  const [activeTab, setActiveTab] = useState<string>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: language === 'ar' 
        ? 'مرحباً بك في دبي قيراط. كيف يمكنني مساعدتك اليوم؟ أنصحك باختيار أحد خبرائنا المتخصصين من القائمة أعلاه للحصول على استشارة مالية دقيقة ومخصصة.' 
        : 'Welcome to Dubai Karat. How can I help you today? I suggest selecting one of our specialized experts from the list above to get precise and personalized financial advice.',
      characterId: 'layla'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [colorTheme, setColorTheme] = useState<'gold' | 'silver' | 'rose' | 'platinum'>('gold');
  const currentAudioSource = useRef<AudioBufferSourceNode | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<AssistantCharacterId>('layla');
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [triggeredAlerts, setTriggeredAlerts] = useState<PriceAlert[]>([]);
  const [isLiveConsultationOpen, setIsLiveConsultationOpen] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [isInvestorDNAOpen, setIsInvestorDNAOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [analysisImage, setAnalysisImage] = useState<string | null>(null);
  const [viewingCharacterId, setViewingCharacterId] = useState<AssistantCharacterId | null>(null);
  const [marketSentiment, setMarketSentiment] = useState<MarketSentimentData | null>(null);
  const [isSentimentLoading, setIsSentimentLoading] = useState(false);
  const [breakEvenAnalysis, setBreakEvenAnalysis] = useState<BreakEvenAnalysis | null>(null);
  const [smartExitTiming, setSmartExitTiming] = useState<SmartExitTiming | null>(null);
  const [selectedTradeId, setSelectedTradeId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<{id: string, message: string, type: 'success' | 'info'}[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([
    {
      id: '1',
      name: { ar: 'عقد "شمس دبي" - عيار 24', en: 'Dubai Sun Necklace - 24K' },
      description: { ar: 'تصميم فريد مستوحى من غروب الشمس في دبي، مصنوع من أنقى أنواع الذهب.', en: 'Unique design inspired by Dubai sunset, crafted from the purest gold.' },
      price: 45000,
      image: 'https://picsum.photos/seed/premium1/800/800',
      stock: 12,
      category: 'necklace',
      tag: { ar: 'الأكثر مبيعاً', en: 'Bestseller' }
    },
    {
      id: '2',
      name: { ar: 'سوار "لؤلؤة الخليج" - ذهب وألماس', en: 'Gulf Pearl Bracelet - Gold & Diamond' },
      description: { ar: 'مزيج ساحر بين الذهب الأبيض واللؤلؤ الطبيعي مع لمسات من الألماس.', en: 'Enchanting blend of white gold and natural pearls with diamond accents.' },
      price: 82500,
      image: 'https://picsum.photos/seed/premium2/800/800',
      stock: 5,
      category: 'bracelet',
      tag: { ar: 'حصري', en: 'Exclusive' }
    },
    {
      id: '3',
      name: { ar: 'خاتم "برج العرب" الملكي', en: 'Royal Burj Al Arab Ring' },
      description: { ar: 'خاتم مرصع بالزمرد والذهب الأصفر، يجسد الفخامة في كل تفاصيله.', en: 'Emerald and yellow gold ring, embodying luxury in every detail.' },
      price: 28900,
      image: 'https://picsum.photos/seed/premium3/800/800',
      stock: 8,
      category: 'ring',
      tag: { ar: 'إصدار محدود', en: 'Limited Edition' }
    }
  ]);
  const [savingsGoals, setSavingsGoals] = useState([
    { id: '1', title: { ar: 'سبيكة 10 جرام', en: '10g Gold Bar' }, targetWeight: 10, currentWeight: 4.5 },
    { id: '2', title: { ar: 'خاتم زفاف', en: 'Wedding Ring' }, targetWeight: 5, currentWeight: 5 },
  ]);

  const [karatFilter, setKaratFilter] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'karat' | 'price' | 'change'>('karat');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>('AED');
  const [chartKarat, setChartKarat] = useState<string>('24K');

  const [userProfile, setUserProfile] = useState<UserProfile>({
    id: 'demo_user',
    name: 'Khaled',
    email: 'kalfuna70@gmail.com',
    phone: '+971 50 123 4567',
    avatar: 'https://picsum.photos/seed/khaled/200/200',
    preferredLanguage: 'ar',
    preferredRegion: 'UAE',
    preferredCurrency: 'AED',
    points: 1250,
    tier: 'pro',
    subscriptionEnd: '2026-12-31T23:59:59Z',
    alerts: [],
    characterCustomizations: {},
    voiceEnabled: true,
    paymentMethods: [
      { id: 'pm_1', type: 'card', last4: '4242', brand: 'Visa', expiry: '12/26' },
      { id: 'pm_2', type: 'apple_pay', brand: 'Apple Pay' },
      { id: 'pm_3', type: 'card', last4: '8899', brand: 'Emirates NBD' }
    ],
    socialAccounts: [
      { id: 'sa_1', provider: 'Google', username: 'kalfuna70@gmail.com' },
      { id: 'sa_2', provider: 'Apple', username: 'khaled.gold' }
    ],
    speechRate: 1.0,
    callHistory: [],
    purchases: [
      {
        id: 'p1',
        assetType: 'gold',
        karat: '24K',
        weight: 10,
        pricePerGram: 600,
        laborFee: 50,
        totalPrice: 6050,
        date: '2026-03-20T10:00:00Z',
        notes: 'Initial investment'
      }
    ],
    lifeInvest: {
      isEnabled: false,
      roundUpEnabled: true,
      percentageEnabled: false,
      percentageValue: 2,
      targetAsset: 'gold'
    },
    expenses: [],
    dailyInvestments: [],
    wallet: {
      cash: 125000,
      gold: 82,
      silver: 1200,
      crypto: 45000,
      investments: 85000
    },
    balance: 125000,
    zakatRemindersEnabled: true
  });

  const [token, setToken] = useState<string | null>(null);
  const isAuthenticated = true; // Always authenticated for demo

  const login = async (email: string, password: string) => {
    addNotification(language === 'ar' ? 'تم تسجيل الدخول بنجاح (تجريبي)' : 'Logged in successfully (Demo)', 'success');
  };

  const signup = async (name: string, email: string, password: string, phone: string) => {
    addNotification(language === 'ar' ? 'تم إنشاء الحساب بنجاح (تجريبي)' : 'Account created successfully (Demo)', 'success');
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setUserProfile(prev => ({ ...prev, ...updates }));
    addNotification(language === 'ar' ? 'تم تحديث الملف الشخصي' : 'Profile updated successfully', 'success');
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const logout = () => {
    addNotification(language === 'ar' ? 'تم تسجيل الخروج (تجريبي)' : 'Logged out (Demo)', 'info');
  };

  useEffect(() => {
    // No-op for demo
  }, [token]);

  const [marketData, setMarketData] = useState<GoldMarketData>({
    gold24K: { price: 602.69, buyPrice: 620.77, sellPrice: 602.69, change: 1.57, trend: 'up', lastUpdate: '5:32 PM', history: [
      { time: '09:00', price: 590 }, { time: '11:00', price: 595 }, { time: '13:00', price: 592 }, { time: '15:00', price: 598 }, { time: '17:00', price: 602.69 }
    ] },
    gold22K: { price: 552.46, buyPrice: 569.04, sellPrice: 552.46, change: 1.57, trend: 'up', lastUpdate: '5:32 PM', history: [
      { time: '09:00', price: 540 }, { time: '11:00', price: 545 }, { time: '13:00', price: 542 }, { time: '15:00', price: 548 }, { time: '17:00', price: 552.46 }
    ] },
    gold21K: { price: 527.35, buyPrice: 543.17, sellPrice: 527.35, change: 1.57, trend: 'up', lastUpdate: '5:32 PM', history: [
      { time: '09:00', price: 515 }, { time: '11:00', price: 520 }, { time: '13:00', price: 518 }, { time: '15:00', price: 523 }, { time: '17:00', price: 527.35 }
    ] },
    gold18K: { price: 452.02, buyPrice: 465.58, sellPrice: 452.02, change: 1.57, trend: 'up', lastUpdate: '5:32 PM', history: [
      { time: '09:00', price: 440 }, { time: '11:00', price: 445 }, { time: '13:00', price: 442 }, { time: '15:00', price: 448 }, { time: '17:00', price: 452.02 }
    ] },
    gold14K: { price: 351.57, buyPrice: 362.11, sellPrice: 351.57, change: 1.57, trend: 'up', lastUpdate: '5:32 PM', history: [
      { time: '09:00', price: 340 }, { time: '11:00', price: 345 }, { time: '13:00', price: 342 }, { time: '15:00', price: 348 }, { time: '17:00', price: 351.57 }
    ] },
    gold12K: { price: 301.35, buyPrice: 310.39, sellPrice: 301.35, change: 1.57, trend: 'up', lastUpdate: '5:32 PM', history: [] },
    gold10K: { price: 251.12, buyPrice: 258.65, sellPrice: 251.12, change: 1.57, trend: 'up', lastUpdate: '5:32 PM', history: [] },
    gold9K: { price: 226.01, buyPrice: 232.79, sellPrice: 226.01, change: 1.57, trend: 'up', lastUpdate: '5:32 PM', history: [] },
    gold8K: { price: 200.90, buyPrice: 206.93, sellPrice: 200.90, change: 1.57, trend: 'up', lastUpdate: '5:32 PM', history: [] },
    gold6K: { price: 150.67, buyPrice: 155.19, sellPrice: 150.67, change: 1.57, trend: 'up', lastUpdate: '5:32 PM', history: [] },
    silver: { price: 3.45, change: 1.25, trend: 'up', lastUpdate: '5:32 PM', history: [
      { time: '09:00', price: 3.30 }, { time: '11:00', price: 3.35 }, { time: '13:00', price: 3.32 }, { time: '15:00', price: 3.40 }, { time: '17:00', price: 3.45 }
    ] },
    copper: { price: 0.045, change: -0.5, trend: 'down', lastUpdate: '5:32 PM', history: [] },
    exchangeRates: {
      AED_TO_JPY: 41.2,
      SAR_TO_JPY: 40.5,
      USD_TO_AED: 3.67,
      AED_TO_SAR: 1.02,
      USD_TO_SAR: 3.75,
      AED_TO_EUR: 0.25,
      AED_TO_INR: 22.5
    }
  });

  const filteredGoldPrices = useMemo(() => {
    const rates = marketData.exchangeRates;
    const getRate = (to: Currency) => {
      if (to === 'AED') return 1;
      if (to === 'JPY') return rates.AED_TO_JPY;
      if (to === 'SAR') return rates.AED_TO_SAR;
      if (to === 'USD') return 1 / rates.USD_TO_AED;
      if (to === 'EUR') return rates.AED_TO_EUR;
      if (to === 'INR') return rates.AED_TO_INR;
      return 1;
    };

    const currentRate = getRate(selectedCurrency);

    let entries = Object.entries(marketData)
      .filter(([k]) => k.startsWith('gold'))
      .map(([key, data]) => {
        const d = data as GoldPrice;
        return { 
          key, 
          karat: parseInt(key.replace('gold', '').replace('K', '')), 
          data: {
            ...d,
            price: d.price * currentRate,
            buyPrice: (d.buyPrice || d.price) * currentRate,
            sellPrice: (d.sellPrice || d.price) * currentRate,
          }
        };
      });

    if (karatFilter.length > 0) {
      entries = entries.filter(e => karatFilter.includes(`${e.karat}K`));
    }

    entries.sort((a, b) => {
      let valA, valB;
      if (sortBy === 'karat') {
        valA = a.karat;
        valB = b.karat;
      } else if (sortBy === 'price') {
        valA = a.data.price;
        valB = b.data.price;
      } else {
        valA = Math.abs(a.data.change);
        valB = Math.abs(b.data.change);
      }
      
      return sortOrder === 'asc' ? valA - valB : valB - valA;
    });

    return entries;
  }, [marketData, karatFilter, sortBy, sortOrder, selectedCurrency]);

  const addNotification = (message: string, type: 'success' | 'info' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, message, type }]);
    
    if (type === 'success') {
      playSuccess();
    } else {
      playNotification();
    }
    
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const handleAnalyzeTrade = async (purchaseId: string) => {
    const purchase = userProfile.purchases.find(p => p.id === purchaseId);
    if (!purchase) return;

    const currentPrice = (marketData as any)[`gold${purchase.karat}`]?.price || marketData.gold24K.price;
    const breakEvenPrice = purchase.pricePerGram + (purchase.laborFee / purchase.weight);
    const gap = breakEvenPrice - currentPrice;
    const currentLoss = gap * purchase.weight;

    // Initial basic analysis
    const basicAnalysis: BreakEvenAnalysis = {
      purchaseId,
      purchasePrice: purchase.pricePerGram,
      currentPrice,
      fees: purchase.laborFee,
      breakEvenPrice,
      gap,
      currentLoss,
      estimatedDays: 0, // Will be updated by AI
      recommendation: {
        decision: 'wait',
        label: { ar: 'تحليل جاري...', en: 'Analyzing...' },
        reason: { ar: 'يتم الآن تحليل بيانات السوق والتقلبات...', en: 'Market data and volatility are being analyzed...' },
        riskLevel: 'medium',
        isGoodTrade: true
      }
    };

    setBreakEvenAnalysis(basicAnalysis);
    setIsAnalysisOpen(true);

    try {
      // Simulate AI analysis based on market data and investor DNA
      const trend = marketData.gold24K.trend;
      const change = marketData.gold24K.change;
      const dna = userProfile.investorDNA?.type || 'balanced';
      
      // Calculate estimated days based on volatility and gap
      const volatility = Math.abs(change) || 0.5;
      const dailyMove = (currentPrice * (volatility / 100)) / 2; // Conservative estimate of daily move
      const estDays = gap > 0 ? Math.ceil(gap / (dailyMove || 0.1)) : 0;

      let decision: 'hold' | 'sell' | 'wait' = 'wait';
      let riskLevel: 'low' | 'medium' | 'high' = 'medium';
      let isGoodTrade = true;
      let reason = { ar: '', en: '' };

      if (gap <= 0) {
        decision = 'sell';
        riskLevel = 'low';
        isGoodTrade = true;
        reason = { 
          ar: 'لقد تجاوزت نقطة التعادل. يمكنك البيع الآن لجني الأرباح أو الانتظار لمزيد من الارتفاع.', 
          en: 'You have passed the break-even point. You can sell now to take profit or wait for further gains.' 
        };
      } else {
        if (dna === 'aggressive') {
          decision = 'hold';
          riskLevel = 'high';
          isGoodTrade = true;
          reason = { 
            ar: 'بصفتك مستثمراً جريئاً، ننصحك بالاحتفاظ. التقلبات الحالية طبيعية والهدف البعيد واعد.', 
            en: 'As an aggressive investor, we recommend holding. Current volatility is normal and the long-term target is promising.' 
          };
        } else if (dna === 'conservative') {
          decision = gap / breakEvenPrice > 0.1 ? 'sell' : 'wait';
          riskLevel = 'low';
          isGoodTrade = gap / breakEvenPrice < 0.05;
          reason = { 
            ar: 'بصفتك مستثمراً متحفظاً، نوصي بالحذر. إذا زادت الفجوة عن 10%، فكر في تقليل الخسائر.', 
            en: 'As a conservative investor, we recommend caution. If the gap exceeds 10%, consider cutting losses.' 
          };
        } else {
          decision = trend === 'up' ? 'hold' : 'wait';
          riskLevel = 'medium';
          isGoodTrade = true;
          reason = { 
            ar: 'توازنك الاستثماري يشير إلى الانتظار. السوق يظهر إشارات تعافي تدريجية.', 
            en: 'Your investment balance suggests waiting. The market is showing signs of gradual recovery.' 
          };
        }
      }

      setBreakEvenAnalysis({
        ...basicAnalysis,
        estimatedDays: estDays,
        recommendation: {
          decision,
          label: { 
            ar: decision === 'hold' ? 'احتفاظ' : decision === 'sell' ? 'بيع' : 'انتظار', 
            en: decision.charAt(0).toUpperCase() + decision.slice(1) 
          },
          reason,
          riskLevel,
          isGoodTrade
        }
      });

      // Smart Exit Timing Calculation
      const trendStrength = Math.floor(Math.random() * 40) + 60; // 60-100
      const breakEvenProb = Math.floor(Math.random() * 30) + 60; // 60-90
      const criticalPoint = breakEvenPrice * 0.95; // 5% below break-even
      
      const smartExit: SmartExitTiming = {
        purchaseId,
        marketStatus: { 
          ar: trend === 'up' ? 'صاعد قوي' : 'صاعد ضعيف', 
          en: trend === 'up' ? 'Strong Bullish' : 'Weak Bullish' 
        },
        trend: trend === 'up' ? 'bullish' : 'weak_bullish',
        trendStrength,
        optimalWindow: { 
          ar: `خلال ${estDays - 1} - ${estDays + 1} أيام`, 
          en: `Within ${estDays - 1} - ${estDays + 1} days` 
        },
        breakEvenProbability: breakEvenProb,
        decision: decision as 'sell' | 'wait' | 'hold',
        criticalDecisionPoint: criticalPoint,
        recommendation: reason
      };
      setSmartExitTiming(smartExit);

      // Trade DNA Calculation
      const rating = Math.floor(Math.random() * 40) + 50; // 50-90
      const score = rating > 80 ? 'smart' : rating > 65 ? 'average' : 'weak';
      const tradeDNA: TradeDNA = {
        score,
        rating,
        reason: {
          ar: score === 'smart' ? 'تم الشراء في وقت مثالي' : score === 'average' ? 'سعر الشراء متوسط' : 'تم الشراء في قمة السعر',
          en: score === 'smart' ? 'Bought at an ideal time' : score === 'average' ? 'Average purchase price' : 'Bought at price peak'
        },
        analysis: {
          ar: 'تحليل بناءً على حركة السعر التاريخية وحجم التداول وقت الشراء.',
          en: 'Analysis based on historical price action and trading volume at the time of purchase.'
        }
      };

      // Update the purchase record with Trade DNA
      setUserProfile(prev => ({
        ...prev,
        purchases: prev.purchases.map(p => p.id === purchaseId ? { ...p, tradeDNA } : p)
      }));

      addNotification(
        language === 'ar' ? 'اكتمل تحليل الصفقة الذكي' : 'Smart trade analysis completed',
        'success'
      );
    } catch (error) {
      console.error('Analysis error:', error);
      addNotification(
        language === 'ar' ? 'فشل التحليل الذكي' : 'Smart analysis failed',
        'info'
      );
    }
  };

  const guestLogin = () => {
    setUserProfile(prev => ({
      ...prev,
      name: language === 'ar' ? 'زائر' : 'Guest',
      email: 'guest@dubaikarat.com',
      tier: 'basic'
    }));
    addNotification(
      language === 'ar' ? 'تم الدخول كزائر' : 'Logged in as Guest',
      'success'
    );
  };

  const refreshMarketData = () => {
    setMarketData(prev => {
      const newData = { ...prev };
      const keys = ['gold24K', 'gold22K', 'gold21K', 'gold18K', 'gold14K', 'gold12K', 'gold10K', 'gold9K', 'gold8K', 'gold6K', 'silver'] as const;
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      
      keys.forEach(k => {
        const fluctuation = (Math.random() - 0.5) * 0.4;
        const newPrice = Number((prev[k].price + fluctuation).toFixed(2));
        const newHistory = [...prev[k].history, { time, price: newPrice }].slice(-30);
        
        newData[k] = {
          ...prev[k],
          price: newPrice,
          change: Number((prev[k].change + fluctuation / 10).toFixed(2)),
          trend: fluctuation >= 0 ? 'up' : 'down',
          lastUpdate: time,
          history: newHistory
        };
      });
      return newData;
    });
  };

  useEffect(() => {
    const interval = setInterval(refreshMarketData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Price Drop Alert Logic
  useEffect(() => {
    const checkPriceDrop = () => {
      if (marketData.gold24K.change < -1.0) {
        const msg = language === 'ar' 
          ? `انخفض سعر الذهب اليوم بمقدار ${Math.abs(marketData.gold24K.change)}%. الآن وقت مناسب للشراء!`
          : `Gold price dropped by ${Math.abs(marketData.gold24K.change)}% today. Great time to buy!`;
        
        setNotifications(prev => {
          if (prev.some(n => n.message === msg)) return prev;
          playNotification();
          return [...prev, { id: 'price-drop', message: msg, type: 'info' }];
        });
      }
    };
    checkPriceDrop();
  }, [marketData, language]);

  // Check alerts whenever market data changes
  useEffect(() => {
    alerts.forEach(alert => {
      if (!alert.isActive) return;
      
      const currentPrice = (marketData as any)[`gold${alert.karat}`]?.price;
      if (currentPrice && currentPrice >= alert.targetValue) {
        const msg = language === 'ar'
          ? `تنبيه! وصل سعر الذهب ${alert.karat} إلى ${currentPrice} درهم (هدفك: ${alert.targetValue})`
          : `Alert! ${alert.karat} Gold reached ${currentPrice} AED (Target: ${alert.targetValue})`;
        
        addNotification(msg, 'info');
        setTriggeredAlerts(prev => {
          if (prev.some(a => a.id === alert.id && a.createdAt === alert.createdAt)) return prev;
          return [{...alert, createdAt: new Date().toISOString()}, ...prev].slice(0, 10);
        });
      }
    });
  }, [marketData, alerts, language]);

  const handleSpeak = async (text: string) => {
    if (!userProfile.voiceEnabled) return;

    if (currentAudioSource.current) {
      try {
        currentAudioSource.current.stop();
      } catch (e) {}
      currentAudioSource.current = null;
    }

    const char = CHARACTERS.find(c => c.id === selectedCharacter);
    const voice = userProfile.globalVoice || char?.voice || 'Kore';
    
    setIsSpeaking(true);
    const base64Audio = await generateSpeech(text, voice);
    
    if (base64Audio) {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const arrayBuffer = decodeBase64(base64Audio).buffer;
      const dataInt16 = new Int16Array(arrayBuffer);
      const float32Data = new Float32Array(dataInt16.length);
      for (let i = 0; i < dataInt16.length; i++) {
        float32Data[i] = dataInt16[i] / 32768.0;
      }
      const audioBuffer = audioCtx.createBuffer(1, float32Data.length, 24000);
      audioBuffer.getChannelData(0).set(float32Data);
      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.playbackRate.value = userProfile.speechRate;
      source.connect(audioCtx.destination);
      
      source.onended = () => {
        setIsSpeaking(false);
        currentAudioSource.current = null;
      };
      
      currentAudioSource.current = source;
      source.start(0);
    } else {
      setIsSpeaking(false);
    }
  };

  const saveChat = (charId: AssistantCharacterId, msgs: ChatMessage[]) => {
    localStorage.setItem(`gold_karat_chat_${charId}`, JSON.stringify(msgs));
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    
    const userMsg: ChatMessage = { role: 'user', content: inputText };
    setMessages(prev => {
      const newMsgs = [...prev, userMsg];
      saveChat(selectedCharacter, newMsgs);
      return newMsgs;
    });
    
    setInputText('');
    setIsTyping(true);

    try {
      const history = [...messages, userMsg].map(m => ({ role: m.role, content: m.content }));
      const response = await getGoldAssistantResponse(
        history,
        selectedCharacter,
        language,
        marketData,
        userProfile
      );

      const assistantMsg: ChatMessage = { role: 'assistant', content: response, characterId: selectedCharacter };
      setMessages(prev => {
        const newMsgs = [...prev, assistantMsg];
        saveChat(selectedCharacter, newMsgs);
        return newMsgs;
      });
      
      if (userProfile.voiceEnabled) {
        handleSpeak(response);
      }
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = { role: 'assistant', content: language === 'ar' ? 'عذراً، حدث خطأ' : 'Sorry, an error occurred', characterId: selectedCharacter };
      setMessages(prev => {
        const newMsgs = [...prev, errorMsg];
        saveChat(selectedCharacter, newMsgs);
        return newMsgs;
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleAddAlert = (newAlert: Omit<PriceAlert, 'id' | 'createdAt' | 'isActive'>) => {
    const alert: PriceAlert = {
      ...newAlert,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      isActive: true
    };
    setAlerts(prev => [...prev, alert]);
    
    const msg = language === 'ar' 
      ? `تم ضبط تنبيه لعيار ${alert.karat} عند سعر ${alert.targetValue} درهم`
      : `Alert set for ${alert.karat} at ${alert.targetValue} AED`;
    
    addNotification(msg, 'success');
  };

  const handleEarnPoints = (points: number) => {
    setUserProfile(prev => ({ ...prev, points: prev.points + points }));
    addNotification(language === 'ar' ? `لقد ربحت ${points} نقطة!` : `You earned ${points} points!`, 'success');
  };

  const handleToggleAlert = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
  };

  const handleDeleteAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const handleTransactionConfirm = (quantity: number, total: number, type: 'buy' | 'sell') => {
    const msg = language === 'ar'
      ? `تم تنفيذ العملية بنجاح: ${type === 'buy' ? 'شراء' : 'بيع'} ${quantity} جرام بقيمة ${total.toFixed(2)}`
      : `Transaction successful: ${type === 'buy' ? 'Bought' : 'Sold'} ${quantity}g for ${total.toFixed(2)}`;
    
    setUserProfile(prev => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        gold: type === 'buy' ? prev.wallet.gold + quantity : prev.wallet.gold - quantity,
        cash: type === 'buy' ? prev.wallet.cash - total : prev.wallet.cash + total
      }
    }));

    addNotification(msg, 'success');
  };

  const handleAddPurchase = (purchase: Omit<PurchaseRecord, 'id'>) => {
    const record: PurchaseRecord = {
      ...purchase,
      id: Math.random().toString(36).substr(2, 9)
    };
    setUserProfile(prev => ({
      ...prev,
      purchases: [record, ...prev.purchases],
      wallet: {
        ...prev.wallet,
        gold: purchase.assetType === 'gold' ? prev.wallet.gold + purchase.weight : prev.wallet.gold,
        silver: purchase.assetType === 'silver' ? prev.wallet.silver + purchase.weight : prev.wallet.silver,
      }
    }));
    playSuccess();
    addNotification(language === 'ar' ? 'تمت إضافة العملية بنجاح' : 'Purchase added successfully', 'success');
  };

  const handleDeletePurchase = (id: string) => {
    setUserProfile(prev => ({
      ...prev,
      purchases: prev.purchases.filter(p => p.id !== id)
    }));
    playClick();
  };

  const handleAddInventoryItem = (item: InventoryItem) => {
    setInventoryItems(prev => [item, ...prev]);
    playSuccess();
    addNotification(language === 'ar' ? 'تمت إضافة المنتج بنجاح' : 'Product added successfully', 'success');
  };

  const handleUpdateInventoryItem = (item: InventoryItem) => {
    setInventoryItems(prev => prev.map(i => i.id === item.id ? item : i));
    playSuccess();
    addNotification(language === 'ar' ? 'تم تحديث المنتج بنجاح' : 'Product updated successfully', 'success');
  };

  const handleDeleteInventoryItem = (id: string) => {
    setInventoryItems(prev => prev.filter(i => i.id !== id));
    playClick();
    addNotification(language === 'ar' ? 'تم حذف المنتج' : 'Product deleted', 'info');
  };

  const handleCallEnd = (duration: number) => {
    const newItem: CallHistoryItem = {
      id: Date.now().toString(),
      characterId: selectedCharacter,
      date: new Date().toISOString(),
      durationSeconds: duration
    };
    setUserProfile(prev => ({
      ...prev,
      callHistory: [newItem, ...prev.callHistory]
    }));
    addNotification(language === 'ar' ? 'تم حفظ سجل المكالمة' : 'Call history saved', 'info');
  };

  const handleUnlinkPaymentMethod = (id: string) => {
    setUserProfile(prev => ({
      ...prev,
      paymentMethods: prev.paymentMethods.filter(pm => pm.id !== id)
    }));
    addNotification(language === 'ar' ? 'تم إلغاء ربط وسيلة الدفع' : 'Payment method unlinked', 'info');
  };

  const handleUnlinkSocialAccount = (id: string) => {
    setUserProfile(prev => ({
      ...prev,
      socialAccounts: prev.socialAccounts.filter(sa => sa.id !== id)
    }));
    addNotification(language === 'ar' ? 'تم إلغاء ربط الحساب الاجتماعي' : 'Social account unlinked', 'info');
  };

  const handleCloseAnalysis = () => {
    setIsAnalysisOpen(false);
  };

  const handleImageUpload = () => {
    // In a real app, this would open a file picker
    const mockImage = `https://picsum.photos/seed/${Math.random()}/800/800`;
    setAnalysisImage(mockImage);
    addNotification(language === 'ar' ? 'تم تحميل الصورة بنجاح' : 'Image uploaded successfully', 'success');
  };

  const handleUpdateInvestorDNA = (risk: number, duration: 'short' | 'medium' | 'long', experience: 'none' | 'basic' | 'advanced') => {
    let type: 'aggressive' | 'balanced' | 'conservative' = 'balanced';
    if (risk > 7) type = 'aggressive';
    else if (risk < 4) type = 'conservative';

    let level: 'beginner' | 'professional' | 'expert' = 'beginner';
    if (experience === 'advanced') level = 'expert';
    else if (experience === 'basic') level = 'professional';

    const recommendation = {
      aggressive: { gold: 30, silver: 20, crypto: 40, diamond: 10 },
      balanced: { gold: 50, silver: 20, crypto: 20, diamond: 10 },
      conservative: { gold: 70, silver: 15, crypto: 5, diamond: 10 }
    }[type];

    const newDNA = {
      type,
      level,
      riskScore: risk,
      investmentDuration: duration,
      experience,
      recommendation,
      evolution: [{ year: new Date().getFullYear(), type }],
      lastUpdated: new Date().toISOString()
    };

    setUserProfile(prev => ({ ...prev, investorDNA: newDNA }));
    setIsInvestorDNAOpen(false);
    addNotification(language === 'ar' ? 'تم تحديث هويتك الاستثمارية بنجاح' : 'Investor DNA updated successfully', 'success');
  };

  const handleUpdateLifeInvestSettings = (settings: Partial<LifeInvestSettings>) => {
    setUserProfile(prev => ({
      ...prev,
      lifeInvest: { ...prev.lifeInvest, ...settings }
    }));
    addNotification(language === 'ar' ? 'تم تحديث إعدادات الاستثمار الذكي' : 'Smart investment settings updated', 'success');
  };

  const handleAddExpense = (expenseData: Omit<Expense, 'id' | 'investedAmount'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    let investedAmount = 0;

    if (userProfile.lifeInvest.isEnabled) {
      // Round-up logic
      if (userProfile.lifeInvest.roundUpEnabled) {
        const rounded = Math.ceil(expenseData.amount);
        if (rounded > expenseData.amount) {
          investedAmount += (rounded - expenseData.amount);
        } else if (rounded === expenseData.amount) {
          // If already whole number, round to next 10 or just add 1? 
          // Let's say if 18.00 -> 20.00 as per user example
          const nextTen = Math.ceil((expenseData.amount + 0.1) / 10) * 10;
          investedAmount += (nextTen - expenseData.amount);
        }
      }

      // Percentage logic
      if (userProfile.lifeInvest.percentageEnabled) {
        investedAmount += (expenseData.amount * (userProfile.lifeInvest.percentageValue / 100));
      }

      // Adjust based on DNA
      if (userProfile.investorDNA) {
        if (userProfile.investorDNA.type === 'aggressive') investedAmount *= 1.5;
        if (userProfile.investorDNA.type === 'conservative') investedAmount *= 0.5;
      }
    }

    const newExpense: Expense = {
      ...expenseData,
      id,
      investedAmount
    };

    setUserProfile(prev => {
      const newExpenses = [newExpense, ...prev.expenses];
      
      // Update daily investments
      const today = new Date().toISOString().split('T')[0];
      const existingDaily = prev.dailyInvestments.find(d => d.date === today);
      
      let newDailyInvestments = [...prev.dailyInvestments];
      if (investedAmount > 0) {
        if (existingDaily) {
          newDailyInvestments = newDailyInvestments.map(d => d.date === today ? {
            ...d,
            totalInvested: d.totalInvested + investedAmount,
            breakdown: [...d.breakdown, { source: expenseData.description, amount: investedAmount }]
          } : d);
        } else {
          newDailyInvestments.push({
            date: today,
            totalInvested: investedAmount,
            breakdown: [{ source: expenseData.description, amount: investedAmount }]
          });
        }
      }

      return {
        ...prev,
        expenses: newExpenses,
        dailyInvestments: newDailyInvestments
      };
    });

    if (investedAmount > 0) {
      addNotification(
        language === 'ar' 
          ? `تم استثمار ${investedAmount.toFixed(2)} درهم تلقائياً 😎` 
          : `Invested ${investedAmount.toFixed(2)} AED automatically 😎`, 
        'success'
      );
    }
  };

  const handleAIAdvisorConsultation = async () => {
    setIsTyping(true);
    setActiveTab('chat');
    setSelectedCharacter('muna');
    
    // Add initial user message
    const userMsg: ChatMessage = { 
      role: 'user', 
      content: language === 'ar' ? 'أريد استشارة مالية مخصصة لليوم.' : 'I want a personalized financial consultation for today.' 
    };
    setMessages(prev => {
      const newMsgs = [...prev, userMsg];
      saveChat(selectedCharacter, newMsgs);
      return newMsgs;
    });

    try {
      const advice = await getAIAdvisorAdvice(language, marketData, userProfile, marketSentiment);
      const assistantMsg: ChatMessage = { 
        role: 'assistant', 
        content: advice,
        characterId: 'muna' // Muna is the strategist
      };
      setMessages(prev => {
        const newMsgs = [...prev, assistantMsg];
        saveChat(selectedCharacter, newMsgs);
        return newMsgs;
      });
      handleSpeak(advice);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleUpdateCharacterSettings = (settings: Partial<CustomCharacterSettings>) => {
    if (!viewingCharacterId) return;
    setUserProfile(prev => ({
      ...prev,
      characterCustomizations: {
        ...prev.characterCustomizations,
        [viewingCharacterId]: {
          ...(prev.characterCustomizations[viewingCharacterId] || { style: 'formal', archetypeId: 'default' }),
          ...settings
        }
      }
    }));
    addNotification(language === 'ar' ? 'تم تحديث شخصية المستشار' : 'Advisor personality updated', 'success');
  };

  const handleViewProfile = (id: AssistantCharacterId) => {
    setViewingCharacterId(id);
    playClick();
  };

  const handleCloseProfile = () => {
    setViewingCharacterId(null);
    playClick();
  };

  const handleSelectCharacter = (id: AssistantCharacterId) => {
    setSelectedCharacter(id);
    setViewingCharacterId(null);
    
    // Load chat history for the new character
    const savedHistory = localStorage.getItem(`gold_karat_chat_${id}`);
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          playSuccess();
          addNotification(language === 'ar' ? 'تم استعادة المحادثة السابقة' : 'Previous conversation restored', 'success');
          return;
        }
      } catch (e) {
        console.error("Failed to load chat history", e);
      }
    }

    // Default message if no history
    const char = CHARACTERS.find(c => c.id === id);
    const welcomeMsg = language === 'ar' 
      ? `مرحباً! أنا ${char?.name.ar}، ${char?.role.ar}. كيف يمكنني مساعدتك اليوم؟`
      : `Hello! I am ${char?.name.en}, your ${char?.role.en}. How can I help you today?`;
      
    setMessages([{
      role: 'assistant',
      content: welcomeMsg,
      characterId: id
    }]);

    playSuccess();
    addNotification(language === 'ar' ? 'تم اختيار المستشار الجديد' : 'New advisor selected', 'success');
  };

  const handleAddSavingsGoal = (goal: { title: { ar: string; en: string }; targetWeight: number }) => {
    const newGoal = {
      ...goal,
      id: Math.random().toString(36).substr(2, 9),
      currentWeight: 0
    };
    setSavingsGoals(prev => [...prev, newGoal]);
    addNotification(language === 'ar' ? 'تم إضافة هدف جديد بنجاح' : 'New goal added successfully', 'success');
  };

  const handleUpdateSavingsGoalProgress = (id: string, weight: number) => {
    setSavingsGoals(prev => prev.map(g => g.id === id ? { ...g, currentWeight: g.currentWeight + weight } : g));
    addNotification(language === 'ar' ? 'تم تحديث التقدم في الهدف' : 'Goal progress updated successfully', 'success');
  };

  const handleDeleteSavingsGoal = (id: string) => {
    setSavingsGoals(prev => prev.filter(g => g.id !== id));
    addNotification(language === 'ar' ? 'تم حذف الهدف بنجاح' : 'Goal deleted successfully', 'info');
  };

  const handleToggleZakatReminders = () => {
    setUserProfile(prev => ({ ...prev, zakatRemindersEnabled: !prev.zakatRemindersEnabled }));
    addNotification(
      language === 'ar' 
        ? (userProfile.zakatRemindersEnabled ? 'تم تعطيل تنبيهات الزكاة' : 'تم تفعيل تنبيهات الزكاة') 
        : (userProfile.zakatRemindersEnabled ? 'Zakat reminders disabled' : 'Zakat reminders enabled'),
      'info'
    );
  };

  const setUserTier = (tier: string) => {
    setUserProfile(prev => ({ ...prev, tier: tier as any }));
    addNotification(language === 'ar' ? `تم تحديث باقتك إلى ${tier}` : `Your tier has been updated to ${tier}`, 'success');
  };

  const refreshSentiment = async () => {
    setIsSentimentLoading(true);
    try {
      const data = await getMarketSentiment(language);
      if (data) setMarketSentiment(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSentimentLoading(false);
    }
  };

  useEffect(() => {
    refreshSentiment();
  }, [language]);

  useEffect(() => {
    // Add a notification suggesting an expert
    setTimeout(() => {
      addNotification(
        language === 'ar' 
          ? 'هل تحتاج إلى مساعدة؟ يمكنك استشارة أحد خبرائنا الآن.' 
          : 'Need help? You can consult one of our experts now.', 
        'info'
      );
    }, 2000);
  }, []);

  useEffect(() => {
    // Check for break-even alerts
    if (userProfile.purchases.length > 0) {
      userProfile.purchases.forEach(purchase => {
        const currentMarketPrice = (marketData as any)[`gold${purchase.karat}`]?.price || 0;
        const breakEvenPrice = purchase.pricePerGram + (purchase.laborFee / purchase.weight);
        const gap = breakEvenPrice - currentMarketPrice;
        
        // Approaching break-even (within 1%)
        if (gap > 0 && gap / breakEvenPrice < 0.01) {
          const alertId = `be_approaching_${purchase.id}`;
          if (!notifications.some(n => n.id.toString().includes(alertId))) {
            addNotification(
              language === 'ar' 
                ? `اقتربت من نقطة التعادل لصفقة ${purchase.karat}!` 
                : `Approaching break-even for ${purchase.karat} trade!`,
              'info'
            );
          }
        }
        
        // Reached break-even
        if (gap <= 0) {
          const alertId = `be_reached_${purchase.id}`;
          if (!notifications.some(n => n.id.toString().includes(alertId))) {
            addNotification(
              language === 'ar' 
                ? `مبروك! وصلت لنقطة التعادل في صفقة ${purchase.karat}.` 
                : `Congratulations! Reached break-even for ${purchase.karat} trade.`,
              'success'
            );
          }
        }
      });
    }
  }, [marketData, userProfile.purchases, language]);

  // Smart Exit Timing Alerts
  useEffect(() => {
    if (smartExitTiming) {
      const alertId = `smart_exit_${smartExitTiming.purchaseId}`;
      if (!notifications.some(n => n.id.toString().includes(alertId))) {
        if (smartExitTiming.decision === 'sell') {
          addNotification(
            language === 'ar' ? 'أفضل وقت للبيع الآن! الاتجاه قد يتغير.' : 'Best time to sell now! Trend might change.',
            'info'
          );
        } else if (smartExitTiming.decision === 'hold' && smartExitTiming.trend === 'bullish') {
          addNotification(
            language === 'ar' ? 'الاتجاه إيجابي - استمر في الاحتفاظ.' : 'Trend is positive - keep holding.',
            'success'
          );
        }
      }
    }
  }, [smartExitTiming, language]);

  // Zakat Reminder Logic
  const lastZakatNotifyWeight = useRef<number>(0);
  const lastZakatNotifyYear = useRef<number>(0);

  useEffect(() => {
    if (userProfile.zakatRemindersEnabled) {
      const NISAB_GOLD = 85; // 85 grams of 24K gold
      const currentGold = userProfile.wallet.gold;
      
      // Approach threshold (e.g., within 5 grams)
      if (currentGold < NISAB_GOLD && currentGold >= NISAB_GOLD - 5) {
        // Only notify if weight floor changed to avoid spamming on small fluctuations
        if (Math.floor(currentGold) !== lastZakatNotifyWeight.current) {
          addNotification(
            language === 'ar' 
              ? `أنت تقترب من نصاب الزكاة (${NISAB_GOLD} جرام). رصيدك الحالي: ${currentGold} جرام.` 
              : `You are approaching the Zakat Nisab (${NISAB_GOLD}g). Current balance: ${currentGold}g.`,
            'info'
          );
          lastZakatNotifyWeight.current = Math.floor(currentGold);
        }
      }

      // Check for Islamic New Year (Simulated for demo)
      const today = new Date();
      const isIslamicNewYear = today.getMonth() === 0 && today.getDate() === 1; // Muharram 1st simulation
      
      if (isIslamicNewYear && lastZakatNotifyYear.current !== today.getFullYear()) {
        addNotification(
          language === 'ar' 
            ? 'كل عام وأنتم بخير بمناسبة العام الهجري الجديد. تذكر مراجعة زكاتك.' 
            : 'Happy Islamic New Year! Remember to review your Zakat.',
          'info'
        );
        lastZakatNotifyYear.current = today.getFullYear();
      }
    }
  }, [userProfile.wallet.gold, userProfile.zakatRemindersEnabled, language]);

  useEffect(() => {
    // Initial load for the default character
    const saved = localStorage.getItem(`gold_karat_chat_${selectedCharacter}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      } catch (e) {}
    }
  }, []);

  const handleClearChat = () => {
    localStorage.removeItem(`gold_karat_chat_${selectedCharacter}`);
    
    const char = CHARACTERS.find(c => c.id === selectedCharacter);
    const welcomeMsg = language === 'ar' 
      ? `مرحباً! أنا ${char?.name.ar}، ${char?.role.ar}. كيف يمكنني مساعدتك اليوم؟`
      : `Hello! I am ${char?.name.en}, your ${char?.role.en}. How can I help you today?`;
      
    setMessages([{
      role: 'assistant',
      content: welcomeMsg,
      characterId: selectedCharacter
    }]);
    
    addNotification(language === 'ar' ? 'تم مسح المحادثة' : 'Chat cleared', 'info');
  };

  const value = {
    language, setLanguage,
    marketData,
    userProfile, setUserProfile,
    theme, toggleTheme,
    colorTheme, setColorTheme,
    token, isAuthenticated, login, signup, updateProfile, logout,
    activeTab, setActiveTab,
    messages, setMessages,
    inputText, setInputText,
    isTyping, isSpeaking,
    selectedCharacter, setSelectedCharacter,
    alerts, setAlerts,
    notifications,
    inventoryItems, setInventoryItems,
    savingsGoals, setSavingsGoals,
    karatFilter, setKaratFilter,
    sortBy, setSortBy,
    sortOrder, setSortOrder,
    selectedCurrency, setSelectedCurrency,
    chartKarat, setChartKarat,
    filteredGoldPrices,
    triggeredAlerts, setTriggeredAlerts,
    isLiveConsultationOpen, setIsLiveConsultationOpen,
    isAnalysisOpen, setIsAnalysisOpen,
    isInvestorDNAOpen, setIsInvestorDNAOpen,
    isShareModalOpen, setIsShareModalOpen,
    analysisImage, setAnalysisImage,
    viewingCharacterId, setViewingCharacterId,
    setUserTier,
    marketSentiment,
    isSentimentLoading,
    addNotification,
    handleSpeak,
    handleSendMessage,
    handleAddAlert,
    handleEarnPoints,
    handleToggleAlert,
    handleDeleteAlert,
    handleTransactionConfirm,
    handleAddPurchase,
    handleDeletePurchase,
    handleAddInventoryItem,
    handleUpdateInventoryItem,
    handleDeleteInventoryItem,
    handleCallEnd,
    handleUnlinkPaymentMethod,
    handleUnlinkSocialAccount,
    handleCloseAnalysis,
    handleImageUpload,
    handleUpdateInvestorDNA,
    handleUpdateLifeInvestSettings,
    handleAddExpense,
    handleAIAdvisorConsultation,
    handleClearChat,
    handleUpdateCharacterSettings,
    handleViewProfile,
    handleCloseProfile,
    handleSelectCharacter,
    handleAddSavingsGoal,
    handleUpdateSavingsGoalProgress,
    handleDeleteSavingsGoal,
    handleToggleZakatReminders,
    handleAnalyzeTrade,
    guestLogin,
    refreshMarketData,
    refreshSentiment,
    smartExitTiming
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within an AppProvider');
  return context;
};
