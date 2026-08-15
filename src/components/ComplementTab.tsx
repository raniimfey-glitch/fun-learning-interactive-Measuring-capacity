import React, { useState, useEffect } from 'react';
import { Volume2, CheckCircle2, XCircle, ArrowLeft, PenTool, Lightbulb } from 'lucide-react';
import { COMPLEMENT_DATA } from '../data';
import { VesselSVG } from './VesselSVG';
import { speechEngine } from '../utils/speechEngine';
import { playSuccess, playError, playClick } from '../utils/soundEffects';
import { ComplementItem } from '../types';

interface ComplementTabProps {
  onScoreEarned: () => void;
  onOpenScratch: () => void;
}

export const ComplementTab: React.FC<ComplementTabProps> = ({ onScoreEarned, onOpenScratch }) => {
  const [compIdx, setCompIdx] = useState(0);
  const [inp1, setInp1] = useState('');
  const [inp2, setInp2] = useState('');
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);

  const currentQ: ComplementItem = COMPLEMENT_DATA[compIdx % COMPLEMENT_DATA.length];
  const total = COMPLEMENT_DATA.length;

  useEffect(() => {
    // Auto narrate complement math question if settings allow
    const settings = speechEngine.getSettings();
    if (!settings.enabled || !settings.autoPlayQuestion) return;

    const timer = setTimeout(() => {
      speechEngine.speak(currentQ.vocalizedQ);
    }, 250);

    return () => {
      clearTimeout(timer);
      speechEngine.stop();
    };
  }, [compIdx]);

  const handleSpeakQuestion = () => {
    playClick();
    speechEngine.speak(currentQ.vocalizedQ);
  };

  const handleSpeakHint = () => {
    playClick();
    setShowHint(true);
    speechEngine.speak(`تَلْمِيحٌ: ${currentQ.vocalizedHint}`);
  };

  const handleCheck = () => {
    if (answered || !inp1.trim()) return;
    if (currentQ.twoAnswers && !inp2.trim()) return;

    setAnswered(true);
    playClick();

    let correct = false;
    if (currentQ.twoAnswers) {
      const [a1, a2] = currentQ.a.split('|');
      correct = inp1.trim() === a1.trim() && inp2.trim() === a2.trim();
    } else {
      correct = inp1.trim() === currentQ.a.trim();
    }

    setIsCorrect(correct);

    if (correct) {
      playSuccess();
      onScoreEarned();
      const praise = 'أَحْسَنْتَ! إِجَابَةٌ صَحِيحَةٌ وَمُمَيَّزَةٌ!';
      speechEngine.speak(praise);
    } else {
      playError();
      const ansFormatted = currentQ.a.replace('|', ' و ');
      const err = `الإِجَابَةُ الصَّحِيحَةُ هِيَ: ${ansFormatted}.`;
      speechEngine.speak(err);
    }
  };

  const handleNext = () => {
    playClick();
    const nextIdx = (compIdx + 1) % total;
    setCompIdx(nextIdx);
    setInp1('');
    setInp2('');
    setAnswered(false);
    setIsCorrect(null);
    setShowHint(false);
  };

  return (
    <div className="space-y-4">
      {/* Header Info */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-black text-sky-700 bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
            تمرين مكمّل ومتمم السعة {compIdx + 1} من {total}
          </span>
          <div className="flex gap-2">
            <button
              onClick={handleSpeakQuestion}
              className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-black flex items-center gap-1 hover:bg-slate-200 transition-colors active:scale-95"
            >
              <Volume2 size={14} />
              <span>استمع للمعادلة</span>
            </button>
            <button
              onClick={onOpenScratch}
              className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-xs font-black flex items-center gap-1 hover:bg-slate-200 transition-colors"
            >
              <PenTool size={14} />
              <span>لوح الحساب</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-cyan-500 rounded-full transition-all duration-300"
            style={{ width: `${((compIdx + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Equation Box */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 text-center">
        {/* Visual Reference Bottle */}
        <div className="flex justify-center mb-4">
          <VesselSVG
            ml={currentQ.refML}
            maxMl={1000}
            width={75}
            height={150}
            color="#0284C7"
            lightColor="#E0F2FE"
            label={`${currentQ.refML} مل`}
            interactive
          />
        </div>

        {/* Math Display with Inputs */}
        <div className="p-5 rounded-2xl bg-sky-50/60 border border-sky-100 max-w-md mx-auto mb-5">
          <div className="flex items-center justify-center flex-wrap gap-2 text-xl sm:text-2xl font-black text-slate-900 direction-rtl">
            {(() => {
              if (currentQ.twoAnswers) {
                const parts = currentQ.q.split('___');
                return (
                  <>
                    <span>{parts[0]}</span>
                    <input
                      type="number"
                      disabled={answered}
                      value={inp1}
                      onChange={(e) => setInp1(e.target.value)}
                      placeholder="؟"
                      className="w-20 p-2 text-center text-xl font-black bg-white border-2 border-slate-200 text-slate-900 rounded-xl outline-none focus:border-sky-500"
                    />
                    <span>{parts[1]}</span>
                    <input
                      type="number"
                      disabled={answered}
                      value={inp2}
                      onChange={(e) => setInp2(e.target.value)}
                      placeholder="؟"
                      className="w-16 p-2 text-center text-xl font-black bg-white border-2 border-slate-200 text-slate-900 rounded-xl outline-none focus:border-sky-500"
                    />
                    <span>{parts[2]}</span>
                  </>
                );
              }

              const parts = currentQ.q.split('___');
              return (
                <>
                  <span>{parts[0]}</span>
                  <input
                    type="number"
                    disabled={answered}
                    value={inp1}
                    onChange={(e) => setInp1(e.target.value)}
                    placeholder="؟"
                    className="w-24 p-2 text-center text-xl font-black bg-white border-2 border-slate-200 text-slate-900 rounded-xl outline-none focus:border-sky-500"
                  />
                  <span>{parts[1]}</span>
                </>
              );
            })()}
          </div>
        </div>

        {/* Hint button & message */}
        <div className="mb-5">
          {!showHint ? (
            <button
              onClick={handleSpeakHint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-colors"
            >
              <Lightbulb size={14} className="text-amber-600" />
              <span>أريد تلميحاً صوتياً</span>
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 max-w-sm mx-auto text-xs font-black text-amber-900 animate-fade-in flex items-center justify-center gap-2">
              <Lightbulb size={16} className="text-amber-600 shrink-0" />
              <span>💡 {currentQ.hint}</span>
            </div>
          )}
        </div>

        {/* Validate Button */}
        {!answered && (
          <button
            type="button"
            onClick={handleCheck}
            className="w-full max-w-sm mx-auto py-3.5 bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-600 hover:to-cyan-600 text-white font-black rounded-2xl text-base shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 transition-transform active:scale-98 border border-white/20"
          >
            <span>✅ تحقق من الإجابة</span>
          </button>
        )}

        {/* Feedback Area */}
        {answered && isCorrect !== null && (
          <div
            className={`p-4 rounded-2xl text-center border mb-4 animate-fade-in flex items-center justify-center gap-2 max-w-sm mx-auto ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="text-emerald-600 shrink-0" size={20} />
            ) : (
              <XCircle className="text-rose-600 shrink-0" size={20} />
            )}
            <span className="font-black text-sm">
              {isCorrect ? '🌟 إجابة صحيحة! أحسنت' : `❌ الإجابة الصحيحة: ${currentQ.a.replace('|', ' و ')}`}
            </span>
          </div>
        )}

        {/* Next Button */}
        {answered && (
          <button
            type="button"
            onClick={handleNext}
            className="w-full max-w-sm mx-auto py-3.5 bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-600 hover:to-cyan-600 text-white font-black rounded-2xl text-base shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 transition-transform active:scale-98 border border-white/20"
          >
            <span>{compIdx + 1 < total ? 'السؤال التالي' : '🏆 تم الانتهاء'}</span>
            <ArrowLeft size={18} />
          </button>
        )}
      </div>
    </div>
  );
};
