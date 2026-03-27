import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, Sparkles, Download, Loader2, Play, AlertCircle, CheckCircle2, ExternalLink } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { useAppContext } from '../../src/context/AppContext';

const ShowcaseVideoGenerator: React.FC = () => {
  const { language, theme } = useAppContext();
  const isAr = language === 'ar';
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState<string>('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const statusMessages = isAr ? [
    'جاري تحليل بيانات السوق...',
    'تصميم المشاهد السينمائية لمدينة دبي...',
    'دمج تأثيرات الذهب الرقمي...',
    'جاري إنشاء الفيديو باستخدام Veo 3.1...',
    'اللمسات النهائية للجودة العالية...'
  ] : [
    'Analyzing market data...',
    'Designing cinematic Dubai scenes...',
    'Integrating digital gold effects...',
    'Generating video with Veo 3.1...',
    'Final high-quality touches...'
  ];

  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      let step = 0;
      setStatus(statusMessages[0]);
      interval = setInterval(() => {
        step++;
        if (step < statusMessages.length) {
          setStatus(statusMessages[step]);
          setProgress((step / statusMessages.length) * 100);
        }
      }, 8000);
    }
    return () => clearInterval(interval);
  }, [isGenerating, language]);

  const handleGenerate = async () => {
    setError(null);
    setVideoUrl(null);
    setProgress(0);

    try {
      // 1. Check for API Key
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await window.aistudio.openSelectKey();
      }

      setIsGenerating(true);
      
      // 2. Initialize Gemini
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      // 3. Start Video Generation
      const prompt = `A luxurious, high-end cinematic promotional video for "Dubai Karat" app. 
      Showcasing the stunning Dubai skyline at sunset with golden reflections. 
      Digital gold particles floating in the air, transforming into a sleek mobile interface showing gold prices. 
      The mood is prestigious, futuristic, and wealthy. 4K resolution, professional lighting.`;

      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '1080p',
          aspectRatio: '16:9'
        }
      });

      // 4. Poll for completion
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      
      if (downloadLink) {
        // Fetch with API Key header as required
        const response = await fetch(downloadLink, {
          method: 'GET',
          headers: {
            'x-goog-api-key': process.env.API_KEY || '',
          },
        });
        
        if (!response.ok) throw new Error('Failed to fetch video file');
        
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
      } else {
        throw new Error('Video generation failed: No download link received');
      }

    } catch (err: any) {
      console.error('Video Generation Error:', err);
      if (err.message?.includes('Requested entity was not found')) {
        setError(isAr ? 'يرجى اختيار مفتاح API صالح للمتابعة.' : 'Please select a valid API key to continue.');
        await window.aistudio.openSelectKey();
      } else {
        setError(isAr ? 'حدث خطأ أثناء إنشاء الفيديو. يرجى المحاولة مرة أخرى.' : 'Error generating video. Please try again.');
      }
    } finally {
      setIsGenerating(false);
      setStatus('');
      setProgress(100);
    }
  };

  return (
    <div className={`glass-card rounded-[2.5rem] p-8 border-[#D4AF37]/20 relative overflow-hidden ${theme === 'dark' ? 'bg-black/40' : 'bg-white/40'}`}>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#D4AF37]/10 flex items-center justify-center text-[#D4AF37]">
              <Video size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold serif gold-text">{isAr ? 'صانع العروض السينمائية' : 'Showcase Video Maker'}</h3>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">{isAr ? 'مدعوم بتقنية Veo 3.1' : 'Powered by Veo 3.1'}</p>
            </div>
          </div>
          <Sparkles className="text-[#D4AF37] animate-pulse" size={20} />
        </div>

        {!videoUrl && !isGenerating && (
          <div className="text-center py-12">
            <div className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${theme === 'dark' ? 'bg-white/5' : 'bg-black/5'}`}>
              <Play size={32} className="text-[#D4AF37] ml-1" />
            </div>
            <p className="text-sm text-gray-400 mb-8 max-w-xs mx-auto">
              {isAr 
                ? 'أنشئ فيديو ترويجي احترافي لتطبيق دبي قيراط يعرض جمال دبي وفخامة الذهب الرقمي.' 
                : 'Create a professional promotional video for Dubai Karat showcasing the beauty of Dubai and the luxury of digital gold.'}
            </p>
            <button
              onClick={handleGenerate}
              className="px-8 py-4 bg-[#D4AF37] text-black font-bold rounded-2xl shadow-[0_0_30px_rgba(212,175,55,0.3)] hover:scale-105 transition-all flex items-center gap-2 mx-auto"
            >
              <Sparkles size={18} />
              {isAr ? 'إنشاء العرض الآن' : 'Generate Showcase Now'}
            </button>
          </div>
        )}

        {isGenerating && (
          <div className="py-12 text-center">
            <div className="relative w-24 h-24 mx-auto mb-8">
              <Loader2 className="w-full h-full text-[#D4AF37] animate-spin" size={48} />
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                {Math.round(progress)}%
              </div>
            </div>
            <h4 className="text-lg font-bold mb-2 animate-pulse">{status}</h4>
            <p className="text-xs text-gray-500">{isAr ? 'قد يستغرق هذا بضع دقائق... يرجى عدم إغلاق الصفحة.' : 'This may take a few minutes... Please do not close the page.'}</p>
            
            <div className="mt-8 w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-[#D4AF37]"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        )}

        {videoUrl && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="aspect-video rounded-3xl overflow-hidden border border-[#D4AF37]/30 bg-black relative group">
              <video 
                src={videoUrl} 
                controls 
                className="w-full h-full object-cover"
                autoPlay
                loop
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                <div className="flex items-center gap-2 text-white">
                  <CheckCircle2 size={16} className="text-emerald-500" />
                  <span className="text-xs font-bold">{isAr ? 'تم الإنشاء بنجاح' : 'Generated Successfully'}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <a
                href={videoUrl}
                download="dubai-karat-showcase.mp4"
                className="flex-1 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl border border-white/10 flex items-center justify-center gap-2 transition-all"
              >
                <Download size={18} />
                {isAr ? 'تحميل الفيديو' : 'Download Video'}
              </a>
              <button
                onClick={() => { setVideoUrl(null); setProgress(0); }}
                className="px-6 py-4 bg-[#D4AF37] text-black font-bold rounded-2xl flex items-center justify-center gap-2"
              >
                <Play size={18} />
                {isAr ? 'إنشاء جديد' : 'New Video'}
              </button>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-500"
          >
            <AlertCircle size={20} />
            <p className="text-xs font-bold">{error}</p>
          </motion.div>
        )}

        <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">Veo 3.1 Engine Active</span>
          </div>
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-[10px] text-[#D4AF37] hover:underline flex items-center gap-1"
          >
            {isAr ? 'معلومات الفوترة' : 'Billing Info'}
            <ExternalLink size={10} />
          </a>
        </div>
      </div>

      {/* Background Decorative Elements */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#D4AF37]/5 rounded-full blur-[100px]" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-500/5 rounded-full blur-[100px]" />
    </div>
  );
};

export default ShowcaseVideoGenerator;
