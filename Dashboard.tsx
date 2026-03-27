
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Video, Loader2, Play, Download, AlertCircle, Key, Sparkles } from 'lucide-react';
import { Language } from '../types';

interface ShowcaseVideoGeneratorProps {
  language: Language;
}

const ShowcaseVideoGenerator: React.FC<ShowcaseVideoGeneratorProps> = ({ language }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('');
  const [hasKey, setHasKey] = useState<boolean>(false);

  const isAr = language === 'ar';

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
      const selected = await window.aistudio.hasSelectedApiKey();
      setHasKey(selected);
    }
  };

  const handleSelectKey = async () => {
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const generateShowcaseVideo = async () => {
    setIsGenerating(true);
    setError(null);
    setVideoUrl(null);
    setStatus(isAr ? 'جاري بدء عملية التوليد...' : 'Starting generation process...');

    try {
      // Create a new instance right before the call to ensure the latest key is used
      const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY || '';
      if (!apiKey) {
        throw new Error(isAr ? 'مفتاح API غير متوفر. يرجى اختيار مفتاح API للبدء.' : 'API key not available. Please select an API key to start.');
      }
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `A high-end, cinematic promotional video for the 'Dubai Karat' app. The video should feature: 
      1. A sleek, golden smartphone interface showing real-time gold price tickers and glowing market charts.
      2. A close-up of a luxurious gold bar being scanned by a futuristic laser overlay, revealing its purity and authenticity details.
      3. A digital vault opening to reveal a collection of shimmering gold coins and bars, representing a secure digital portfolio.
      4. Breathtaking aerial shots of the Dubai skyline at sunset, with the Burj Khalifa reflecting the golden light.
      The overall aesthetic must be ultra-luxurious, using a palette of deep obsidian, rich gold, and amber highlights. The lighting should be dramatic and high-contrast, conveying prestige and cutting-edge technology.`;

      setStatus(isAr ? 'جاري إرسال الطلب إلى Veo (جودة عالية)...' : 'Sending request to Veo (High Quality)...');
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '1080p',
          aspectRatio: '16:9'
        }
      });

      setStatus(isAr ? 'جاري معالجة الفيديو (قد يستغرق ذلك بضع دقائق)...' : 'Processing video (this may take a few minutes)...');

      // Poll for completion
      let attempts = 0;
      const maxAttempts = 60; // 10 minutes max (10s intervals)
      
      while (!operation.done && attempts < maxAttempts) {
        attempts++;
        setStatus(isAr 
          ? `جاري التوليد... (${Math.round((attempts / 10) * 100) / 10} دقيقة)` 
          : `Generating... (${Math.round((attempts / 10) * 100) / 10} min)`);
        
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      if (!operation.done) {
        throw new Error(isAr ? 'انتهت مهلة التوليد. يرجى المحاولة لاحقاً.' : 'Generation timed out. Please try again later.');
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      
      if (!downloadLink) {
        throw new Error(isAr ? 'فشل في الحصول على رابط الفيديو.' : 'Failed to get video link.');
      }

      setStatus(isAr ? 'جاري تحميل الفيديو النهائي...' : 'Downloading final video...');

      // Fetch the video with the API key in the header
      const response = await fetch(downloadLink, {
        method: 'GET',
        headers: {
          'x-goog-api-key': apiKey,
        },
      });

      if (!response.ok) {
        throw new Error(isAr ? 'فشل في تحميل ملف الفيديو.' : 'Failed to download video file.');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
      setIsGenerating(false);
      setStatus('');

    } catch (err: any) {
      console.error('Video generation error:', err);
      let errorMessage = err.message || 'Unknown error';
      
      if (errorMessage.includes('Requested entity was not found')) {
        setHasKey(false);
        errorMessage = isAr 
          ? 'حدث خطأ في مفتاح API. يرجى إعادة اختياره.' 
          : 'API key error. Please select it again.';
      }
      
      setError(errorMessage);
      setIsGenerating(false);
    }
  };

  return (
    <div className="glass-card rounded-[2.5rem] p-8 border border-amber-500/20 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full -mr-32 -mt-32 blur-3xl" />
      
      <div className="flex items-center gap-4 mb-8 relative z-10">
        <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500">
          <Video size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold serif text-white">
            {isAr ? 'عرض فيديو للتطبيق' : 'App Showcase Video'}
          </h3>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
            {isAr ? 'توليد فيديو دعائي بالذكاء الاصطناعي' : 'Generate AI Promotional Video'}
          </p>
        </div>
      </div>

      <div className="space-y-6 relative z-10">
        {!videoUrl && !isGenerating && (
          <div className="p-8 bg-white/5 rounded-3xl border border-white/5 text-center space-y-4">
            <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto text-amber-500">
              <Sparkles size={32} />
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-white">
                {isAr ? 'أنشئ فيديو دعائي احترافي (عالي الجودة)' : 'Create a High-Quality Promo Video'}
              </h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                {isAr 
                  ? 'استخدم قوة Veo 3.1 لتوليد فيديو سينمائي بدقة 1080p يستعرض ميزات عيار دبي: فحص الذهب، تتبع الأسعار، ومحاكاة الاستثمار.'
                  : 'Use the power of Veo 3.1 to generate a cinematic 1080p video showcasing Dubai Karat features: gold inspection, price tracking, and investment simulation.'}
              </p>
            </div>

            {!hasKey ? (
              <button 
                onClick={handleSelectKey}
                className="px-8 py-4 bg-amber-500 text-slate-950 rounded-2xl font-bold text-sm uppercase tracking-widest flex items-center gap-2 mx-auto hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20"
              >
                <Key size={18} />
                {isAr ? 'اختر مفتاح API للبدء' : 'Select API Key to Start'}
              </button>
            ) : (
              <button 
                onClick={generateShowcaseVideo}
                className="px-8 py-4 bg-amber-500 text-slate-950 rounded-2xl font-bold text-sm uppercase tracking-widest flex items-center gap-2 mx-auto hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20"
              >
                <Play size={18} />
                {isAr ? 'توليد الفيديو الآن' : 'Generate Video Now'}
              </button>
            )}
            
            <p className="text-[10px] text-slate-500">
              {isAr 
                ? 'ملاحظة: يتطلب هذا الإجراء مفتاح API مدفوعاً وقد يستغرق عدة دقائق.' 
                : 'Note: This requires a paid API key and may take several minutes.'}
            </p>
          </div>
        )}

        {isGenerating && (
          <div className="p-12 bg-white/5 rounded-3xl border border-amber-500/20 text-center space-y-6 animate-pulse">
            <div className="relative w-20 h-20 mx-auto">
              <Loader2 size={80} className="text-amber-500 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Video size={24} className="text-amber-500" />
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-white text-lg">{isAr ? 'جاري الإبداع...' : 'Creating Magic...'}</h4>
              <p className="text-sm text-amber-500 font-medium">{status}</p>
              <div className="max-w-xs mx-auto text-[10px] text-slate-500 leading-relaxed">
                {isAr 
                  ? 'نقوم الآن بتوليد لقطات سينمائية تستعرض ميزات التطبيق باستخدام أحدث تقنيات توليد الفيديو.' 
                  : 'We are generating cinematic shots showcasing app features using state-of-the-art video generation.'}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-3">
            <AlertCircle size={18} className="text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-rose-500">{isAr ? 'حدث خطأ' : 'An error occurred'}</p>
              <p className="text-[10px] text-rose-400 leading-relaxed">{error}</p>
              {!hasKey && (
                <button 
                  onClick={handleSelectKey}
                  className="mt-2 text-[10px] font-bold text-rose-500 underline uppercase tracking-widest"
                >
                  {isAr ? 'إعادة اختيار المفتاح' : 'Reselect Key'}
                </button>
              )}
            </div>
          </div>
        )}

        {videoUrl && (
          <div className="space-y-4">
            <div className="aspect-video rounded-3xl overflow-hidden border border-white/10 bg-slate-900 relative group">
              <video 
                src={videoUrl} 
                controls 
                autoPlay 
                loop 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => setVideoUrl(null)}
                className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold text-xs uppercase tracking-widest transition-all"
              >
                {isAr ? 'توليد فيديو جديد' : 'Generate New Video'}
              </button>
              <a 
                href={videoUrl} 
                download="dubai-karat-showcase.mp4"
                className="px-6 py-4 bg-amber-500 text-slate-950 rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-amber-400 transition-all"
              >
                <Download size={18} />
                {isAr ? 'تحميل' : 'Download'}
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShowcaseVideoGenerator;
