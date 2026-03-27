
export interface GoldPrice {
  price: number;
  buyPrice?: number;
  sellPrice?: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  lastUpdate: string;
  history: { time: string; price: number }[];
}

export type Region = 'SA' | 'UAE' | 'KW' | 'QA' | 'OM' | 'BH';
export type Language = 'ar' | 'en';
export type Currency = 'AED' | 'SAR' | 'JPY' | 'USD' | 'EUR' | 'INR';
export type AssistantCharacterId = 'layla' | 'omar' | 'khaled' | 'noura' | 'sarah' | 'zaid' | 'farid' | 'muna' | 'hassan' | 'yasmine';
export type AssetType = 'gold' | 'silver' | 'platinum' | 'diamond';
export type DialogueStyle = 'formal' | 'casual' | 'expert';
export type ArchetypeId = 'default' | 'wise_elder' | 'enthusiastic_newbie' | 'sarcastic_expert' | 'minimalist' | 'friendly_guide' | 'sharp_analyst' | 'empathetic_listener';

export interface ExchangeRates {
  AED_TO_JPY: number;
  SAR_TO_JPY: number;
  USD_TO_AED: number;
  AED_TO_SAR: number;
  USD_TO_SAR: number;
  AED_TO_EUR: number;
  AED_TO_INR: number;
}

export interface CustomCharacterSettings {
  customName?: string;
  customAvatar?: string;
  style: DialogueStyle;
  archetypeId?: ArchetypeId | 'custom';
  customArchetype?: {
    name: string;
    description: string;
  };
  customVoice?: string;
  personalityTraits?: {
    sarcasm: number;
    formality: number;
    enthusiasm: number;
    brevity: number;
  };
}

export type SubscriptionTier = 'basic' | 'pro' | 'business';

export interface TierBenefit {
  id: string;
  label: { ar: string; en: string };
  included: boolean;
}

export interface SubscriptionPlan {
  id: SubscriptionTier;
  name: { ar: string; en: string };
  price: { ar: string; en: string };
  benefits: TierBenefit[];
  color: string;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'apple_pay' | 'google_pay';
  last4?: string;
  brand?: string;
  expiry?: string;
}

export type NotificationChannel = 'in-app' | 'push' | 'email';
export type AlertType = 'target_price' | 'percent_change';

export interface PriceAlert {
  id: string;
  karat: string;
  region: Region;
  type: AlertType;
  targetValue: number;
  channels: NotificationChannel[];
  isActive: boolean;
  createdAt: string;
}

export interface CallHistoryItem {
  id: string;
  characterId: AssistantCharacterId;
  date: string;
  durationSeconds: number;
}

export interface PurchaseRecord {
  id: string;
  date: string;
  weight: number;
  karat: string;
  assetType: AssetType;
  pricePerGram: number;
  laborFee: number;
  totalPrice: number;
  notes?: string;
  specs?: {
    diamond?: DiamondSpecs;
    silver?: SilverSpecs;
  };
  tradeDNA?: TradeDNA;
}

export interface TradeDNA {
  score: 'smart' | 'average' | 'weak';
  rating: number; // 0-100
  reason: { ar: string; en: string };
  analysis: { ar: string; en: string };
}

export interface SmartExitTiming {
  purchaseId: string;
  marketStatus: { ar: string; en: string };
  trend: 'bullish' | 'bearish' | 'neutral' | 'weak_bullish' | 'weak_bearish';
  trendStrength: number; // 0-100
  optimalWindow: { ar: string; en: string };
  breakEvenProbability: number; // 0-100
  decision: 'sell' | 'wait' | 'hold';
  criticalDecisionPoint: number;
  recommendation: { ar: string; en: string };
}

export type InvestorType = 'aggressive' | 'balanced' | 'conservative';
export type InvestorLevel = 'beginner' | 'professional' | 'expert';

export interface InvestorDNA {
  type: InvestorType;
  level: InvestorLevel;
  riskScore: number; // 0-10
  investmentDuration: 'short' | 'medium' | 'long';
  experience: 'none' | 'basic' | 'advanced';
  recommendation: {
    gold: number;
    silver: number;
    crypto: number;
    diamond: number;
  };
  evolution: {
    year: number;
    type: InvestorType;
  }[];
  lastUpdated: string;
}

export interface Expense {
  id: string;
  category: 'food' | 'shopping' | 'transport' | 'bills' | 'other';
  amount: number;
  description: string;
  date: string;
  investedAmount: number;
}

export interface LifeInvestSettings {
  isEnabled: boolean;
  roundUpEnabled: boolean;
  percentageEnabled: boolean;
  percentageValue: number; // e.g., 2%
  targetAsset: AssetType;
  linkedCardLast4?: string;
}

export interface DailyInvestment {
  date: string;
  totalInvested: number;
  breakdown: {
    source: string;
    amount: number;
  }[];
}

export interface UserWallet {
  cash: number;
  gold: number;
  silver: number;
  crypto: number;
  investments: number;
}

export interface TradeRecommendation {
  decision: 'hold' | 'sell' | 'wait';
  label: { ar: string; en: string };
  reason: { ar: string; en: string };
  riskLevel: 'low' | 'medium' | 'high';
  isGoodTrade: boolean;
}

export interface BreakEvenAnalysis {
  purchaseId: string;
  purchasePrice: number;
  currentPrice: number;
  fees: number;
  breakEvenPrice: number;
  gap: number;
  currentLoss: number;
  estimatedDays: number;
  recommendation: TradeRecommendation;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  storeName?: string;
  storeLogo?: string;
  avatar: string;
  preferredLanguage: Language;
  preferredRegion: Region;
  preferredCurrency: Currency;
  points: number;
  tier: SubscriptionTier;
  subscriptionEnd?: string;
  alerts: PriceAlert[];
  characterCustomizations: Record<string, CustomCharacterSettings>;
  voiceEnabled: boolean;
  globalVoice?: string;
  paymentMethods: PaymentMethod[];
  socialAccounts: { id: string; provider: string; username: string }[];
  speechRate: number;
  callHistory: CallHistoryItem[];
  purchases: PurchaseRecord[];
  investorDNA?: InvestorDNA;
  lifeInvest: LifeInvestSettings;
  expenses: Expense[];
  dailyInvestments: DailyInvestment[];
  wallet: UserWallet;
  balance: number;
  zakatRemindersEnabled: boolean;
}

export interface ElementalComposition {
  element: string;
  percentage: number;
  symbol: string;
}

export interface Annotation {
  label: string;
  description: string;
  box_2d: [number, number, number, number]; // [ymin, xmin, ymax, xmax] normalized 0-1000
  type: 'authenticity' | 'concern' | 'hallmark' | 'feature';
}

export interface InspectionResult {
  assetType: AssetType;
  purityEstimate: string;
  observations: string[];
  isLikelyGenuine: boolean;
  confidence: number;
  decisionLevel: 'high' | 'medium' | 'risk';
  fraudWarning?: string;
  condition?: string;
  recommendations?: string[];
  composition?: ElementalComposition[];
  annotations?: Annotation[];
  technicalSpecs?: {
    diamond?: DiamondSpecs;
    silver?: SilverSpecs;
    karat?: string;
    weight?: string;
    hallmarkFound?: boolean;
    accuracyLabel?: string;
  };
  estimatedValue?: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  characterId?: AssistantCharacterId;
}

export interface GoldMarketData {
  gold24K: GoldPrice;
  gold22K: GoldPrice;
  gold21K: GoldPrice;
  gold18K: GoldPrice;
  gold14K: GoldPrice;
  gold12K: GoldPrice;
  gold10K: GoldPrice;
  gold9K: GoldPrice;
  gold8K: GoldPrice;
  gold6K: GoldPrice;
  silver: GoldPrice;
  copper: GoldPrice;
  globalSpot?: number;
  exchangeRates: ExchangeRates;
}

export interface DiamondSpecs {
  carat: string;
  color: string;
  clarity: string;
  cut: string;
  stoneType: 'Natural' | 'Lab-Grown' | 'Moissanite' | 'Cubic Zirconia' | 'Other';
  lightPerformance: {
    brilliance: number;
    fire: number;
    scintillation: number;
  };
  inclusionsDetected: string[];
}

export interface SilverSpecs {
  hallmarkDetected: string;
  tarnishLevel: 'None' | 'Light' | 'Heavy';
  lusterScore: number;
  alloyEstimate: string;
}

export interface Character {
  id: AssistantCharacterId;
  name: { ar: string; en: string };
  role: { ar: string; en: string };
  expertise: { ar: string[]; en: string[] };
  bio: { ar: string; en: string };
  icon: string;
  color: string;
  voice: string;
}

export interface InventoryItem {
  id: string;
  name: { ar: string; en: string };
  description: { ar: string; en: string };
  price: number;
  image: string;
  stock: number;
  karat?: string;
  category: 'necklace' | 'bracelet' | 'ring' | 'set' | 'other';
  tag?: { ar: string; en: string };
}

export interface MarketSentimentData {
  sentiment: 'bullish' | 'bearish' | 'neutral';
  score: number;
  summary: string;
  demand: number;
  supply: number;
  liquidity: string;
  news: {
    headline: string;
    source: string;
    summary: string;
    url?: string;
  }[];
}

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}
