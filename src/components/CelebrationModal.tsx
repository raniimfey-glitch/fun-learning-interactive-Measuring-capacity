import React, { useEffect } from 'react';
import { RotateCcw, Award, CheckCircle } from 'lucide-react';
import { speechEngine } from '../utils/speechEngine';
import { playFanfare, playClick } from '../utils/soundEffects';

interface CelebrationModalProps {
  isOpen: boolean;
  score: number;
  total: number;
  onRetry: () => void;
  onClose: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  isOpen,
  score,
  total,
  onRetry,
  onClose,
}) => {
  useEffect(() => {
    if (isOpen) {
      playFanfare();
      const pct = score / total;
      let praise = '';
      if (pct >= 0.8) {
        praise = 'مُمْتَازٌ جِدًّا يَا بَطَل! حَقَّقْتَ نَتِيجَةً كَامِلَةً وَمُمَيَّزَةً فِي قِيَاسِ السَّعَات!';
      } else if (pct >= 0.5) {
        praise = 'عَمَلٌ رَائِعٌ! أَجَبْتَ عَلَى أَغْلَبِ الأَسْئِلَةِ بِشَكْلٍ صَحِيحٍ.';
      } else {
        praise = 'أَحْسَنْتَ المُحَاوَلَةَ! التَّكْرَارُ يُعَلِّمُ الشُّطَّارَ، حَاوِلْ مَرَّةً أُخْرَى لِتَتَمَيَّز!';
      }
      speechEngine.speak(praise);
    }
  }, [isOpen, score, total]);

  if (!isOpen) return null;

  const pct = score / total;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl p-8 w-full max-w-sm text-center shadow-2xl border border-slate-200 relative overflow-hidden animate-pop-in">
        {/* Top color bar */}
        <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-sky-500 to-cyan-500" />

        {/* Emoji Trophy */}
        <div className="text-6xl mb-3 animate-bounce">
          {pct >= 0.8 ? '🏆' : pct >= 0.5 ? '🌟' : '💪'}
        </div>

        <h3 className="text-2xl font-black text-slate-800 mb-1">
          {pct >= 0.8 ? 'ممتاز يا بطل!' : pct >= 0.5 ? 'عمل رائع!' : 'أحسنت المحاولة!'}
        </h3>
        <p className="text-xs text-slate-500 font-bold mb-4">
          {pct >= 0.8
            ? 'لقد أتقنت قياس السعات بالكامل'
            : pct >= 0.5
            ? 'مستوى جيد جداً، واصل التقدم'
            : 'يمكنك مراجعة الأواني وإعادة الاختبار'}
        </p>

        {/* Score Ring */}
        <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100 mb-6 inline-block w-full">
          <div className="text-3xl font-black text-sky-600">
            {score} <span className="text-sm text-slate-400 font-bold">/ {total}</span>
          </div>
          <div className="text-xs font-black text-slate-700 mt-1">
            نسبة النجاح: {Math.round(pct * 100)}%
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              playClick();
              onRetry();
            }}
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-black rounded-2xl text-sm shadow-xs flex items-center justify-center gap-1.5 active:scale-95"
          >
            <RotateCcw size={16} />
            <span>إعادة التحدي</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            className="flex-1 py-3 bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-600 hover:to-cyan-600 text-white font-black rounded-2xl text-sm shadow-lg shadow-sky-500/20 flex items-center justify-center gap-1.5 active:scale-95 border border-white/20"
          >
            <CheckCircle size={16} />
            <span>تم وفهمت</span>
          </button>
        </div>
      </div>
    </div>
  );
};
