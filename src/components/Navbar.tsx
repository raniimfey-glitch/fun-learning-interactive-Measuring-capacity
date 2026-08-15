import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Sliders, PenTool, Star } from 'lucide-react';
import { speechEngine } from '../utils/speechEngine';
import { playClick, playStarEarned } from '../utils/soundEffects';

interface NavbarProps {
  stars: number;
  maxStars?: number;
  onOpenSettings: () => void;
  onOpenScratch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  stars,
  maxStars = 3,
  onOpenSettings,
  onOpenScratch,
}) => {
  const [audioEnabled, setAudioEnabled] = useState(speechEngine.getSettings().enabled);

  const toggleMute = () => {
    playClick();
    const current = speechEngine.getSettings();
    const updated = !current.enabled;
    speechEngine.updateSettings({ enabled: updated });
    setAudioEnabled(updated);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md text-slate-800 shadow-sm px-4 py-3 border-b border-slate-200">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
        {/* Brand & Title */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center text-xl shadow-inner border border-sky-100">
            💧
          </div>
          <div>
            <div className="text-[11px] font-black text-sky-600 leading-none">
              ✨ التَّعْلِيمُ المُمْتِعُ | رَنِيم فَاي
            </div>
            <h1 className="text-base sm:text-lg font-black tracking-tight leading-snug text-slate-900">
              قِيَاسُ السَّعَاتِ (اللِّتْرُ وَنِصْفُهُ وَرُبْعُهُ)
            </h1>
          </div>
        </div>

        {/* Stars meter & Action buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Stars display */}
          <div className="flex items-center gap-0.5 bg-amber-50/80 px-2.5 py-1 rounded-full border border-amber-200">
            {Array.from({ length: maxStars }).map((_, idx) => {
              const earned = idx < stars;
              return (
                <Star
                  key={idx}
                  size={17}
                  className={`transition-all duration-300 ${
                    earned
                      ? 'text-amber-400 fill-amber-400 scale-110 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)] animate-bounce-subtle'
                      : 'text-slate-300'
                  }`}
                />
              );
            })}
          </div>

          {/* Scratchpad Button */}
          <button
            onClick={() => {
              playClick();
              onOpenScratch();
            }}
            title="لوح الحساب والرسم"
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all border border-slate-200 active:scale-95 shadow-sm"
          >
            <PenTool size={16} />
          </button>

          {/* Quick Mute/Unmute */}
          <button
            onClick={toggleMute}
            title={audioEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all border active:scale-95 shadow-sm ${
              audioEnabled
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                : 'bg-rose-50 text-rose-600 border-rose-200'
            }`}
          >
            {audioEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>

          {/* Audio Settings Dialog */}
          <button
            onClick={() => {
              playClick();
              onOpenSettings();
            }}
            title="إعدادات الصوت والنطق"
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all border border-slate-200 active:scale-95 shadow-sm"
          >
            <Sliders size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};
