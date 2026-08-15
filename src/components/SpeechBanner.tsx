import React, { useEffect, useState } from 'react';
import { Volume2, Square, RotateCcw } from 'lucide-react';
import { speechEngine } from '../utils/speechEngine';
import { playClick } from '../utils/soundEffects';

export const SpeechBanner: React.FC = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentText, setCurrentText] = useState('');

  useEffect(() => {
    const unsubscribe = speechEngine.subscribe((speaking, text) => {
      setIsSpeaking(speaking);
      if (text) setCurrentText(text);
    });
    return unsubscribe;
  }, []);

  if (!isSpeaking && !currentText) return null;

  const handleStop = () => {
    playClick();
    speechEngine.stop();
  };

  const handleReplay = () => {
    playClick();
    speechEngine.speak(currentText);
  };

  return (
    <div
      className={`fixed bottom-4 right-4 left-4 md:right-auto md:left-6 md:max-w-md z-40 transition-all duration-300 transform ${
        isSpeaking ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-90'
      }`}
    >
      <div className="bg-white/95 text-slate-800 backdrop-blur-md rounded-2xl p-3.5 shadow-xl border border-slate-200/90 flex items-center gap-3">
        {/* Animated Sound Wave Bars */}
        <div className="flex items-center gap-0.5 h-6 px-1.5 bg-slate-100 rounded-lg border border-slate-200">
          {[40, 90, 60, 100, 70, 30].map((h, i) => (
            <div
              key={i}
              className={`w-1 bg-sky-500 rounded-full transition-all duration-150 ${
                isSpeaking ? 'animate-pulse' : 'h-1 opacity-30'
              }`}
              style={{
                height: isSpeaking ? `${h}%` : '4px',
                animationDelay: `${i * 0.12}s`,
              }}
            />
          ))}
        </div>

        {/* Vocalized Text Display */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 text-[11px] font-bold text-sky-600">
            <Volume2 size={12} className={isSpeaking ? 'animate-bounce' : ''} />
            <span>{isSpeaking ? 'النطق الصوتي السليم:' : 'آخر نص منطوق:'}</span>
          </div>
          <p className="text-xs font-black text-slate-800 truncate leading-tight tracking-wide font-['Tajawal',sans-serif]">
            {currentText}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1">
          {isSpeaking ? (
            <button
              onClick={handleStop}
              title="إيقاف الصوت"
              className="w-8 h-8 rounded-xl bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center transition-colors active:scale-95 shadow-sm"
            >
              <Square size={12} />
            </button>
          ) : (
            <button
              onClick={handleReplay}
              title="إعادة النطق"
              className="w-8 h-8 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-600 border border-sky-200 flex items-center justify-center transition-colors active:scale-95 shadow-sm"
            >
              <RotateCcw size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
