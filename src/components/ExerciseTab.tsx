import React, { useState, useEffect } from 'react';
import { Volume2, CheckCircle2, XCircle, ArrowLeft, RotateCcw, HelpCircle } from 'lucide-react';
import { EXERCISES_DATA, UNITS_DATA } from '../data';
import { VesselSVG } from './VesselSVG';
import { speechEngine } from '../utils/speechEngine';
import { playSuccess, playError, playClick } from '../utils/soundEffects';
import { ExerciseItem } from '../types';

interface ExerciseTabProps {
  onFinish: (score: number, total: number) => void;
  onCorrectAnswer: () => void;
}

export const ExerciseTab: React.FC<ExerciseTabProps> = ({ onFinish, onCorrectAnswer }) => {
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Double question state
  const [doubleInp1, setDoubleInp1] = useState('');
  const [doubleInp2, setDoubleInp2] = useState('');
  const [doubleStep1Passed, setDoubleStep1Passed] = useState(false);

  const currentQ: ExerciseItem = EXERCISES_DATA[qIdx];
  const total = EXERCISES_DATA.length;

  useEffect(() => {
    // Auto speak question when loaded if settings allow
    const settings = speechEngine.getSettings();
    if (!settings.enabled || !settings.autoPlayQuestion) return;

    const timer = setTimeout(() => {
      speechEngine.speak(currentQ.vocalizedQ);
    }, 250);

    return () => {
      clearTimeout(timer);
      speechEngine.stop();
    };
  }, [qIdx]);

  const handleSpeakQuestion = () => {
    playClick();
    speechEngine.speak(currentQ.vocalizedQ);
  };

  const handleMCQAnswer = (choice: string, vocalizedChoice?: string) => {
    if (answered) return;
    setAnswered(true);
    setSelectedChoice(choice);

    const correct = choice.trim() === currentQ.answer.trim();
    setIsCorrect(correct);

    if (correct) {
      playSuccess();
      setScore((s) => s + 1);
      onCorrectAnswer();
      const praise = 'أَحْسَنْتَ! إِجَابَةٌ صَحِيحَةٌ.';
      speechEngine.speak(
        currentQ.vocalizedExplanation ? `${praise} ${currentQ.vocalizedExplanation}` : praise
      );
    } else {
      playError();
      const err = `إِجَابَةٌ غَيْرُ صَحِيحَةٍ. الإِجَابَةُ الصَّحِيحَةُ هِيَ: ${currentQ.answer}.`;
      speechEngine.speak(
        currentQ.vocalizedExplanation ? `${err} ${currentQ.vocalizedExplanation}` : err
      );
    }
  };

  const handleCompareAnswer = (choiceId: string) => {
    if (answered) return;
    setAnswered(true);
    setSelectedChoice(choiceId);

    const correct = choiceId === currentQ.answer;
    setIsCorrect(correct);

    const chosenUnit = UNITS_DATA.find((u) => u.id === choiceId);
    const correctUnit = UNITS_DATA.find((u) => u.id === currentQ.answer);

    if (correct) {
      playSuccess();
      setScore((s) => s + 1);
      onCorrectAnswer();
      speechEngine.speak(`صَحِيحٌ! ${correctUnit?.vocalizedName || ''} هُوَ الإِجَابَةُ الصَّحِيحَةُ.`);
    } else {
      playError();
      speechEngine.speak(`الصَّحِيحُ هُوَ: ${correctUnit?.vocalizedName || ''}.`);
    }
  };

  const handleCheckDouble1 = () => {
    if (!doubleInp1) return;
    playClick();
    if (doubleInp1.trim() === currentQ.a1?.trim()) {
      setDoubleStep1Passed(true);
      playSuccess();
      speechEngine.speak('صَحِيحٌ! الآنَ أَكْمِلِ الجُزْءَ الثَّانِيَ مِنَ السُّؤَالِ.');
    } else {
      setAnswered(true);
      setIsCorrect(false);
      playError();
      speechEngine.speak(`الإِجَابَةُ الصَّحِيحَةُ هِيَ: ${currentQ.a1}.`);
    }
  };

  const handleCheckDouble2 = () => {
    if (!doubleInp2 || answered) return;
    playClick();
    setAnswered(true);

    if (doubleInp2.trim() === currentQ.a2?.trim()) {
      setIsCorrect(true);
      setScore((s) => s + 1);
      onCorrectAnswer();
      playSuccess();
      speechEngine.speak('مُمْتَازٌ جِدًّا! أَجَبْتَ عَلَى الجُزْأَيْنِ بِشَكْلٍ صَحِيحٍ!');
    } else {
      setIsCorrect(false);
      playError();
      speechEngine.speak(`الإِجَابَةُ الصَّحِيحَةُ لِلْجُزْءِ الثَّانِي هِيَ: ${currentQ.a2}.`);
    }
  };

  const handleNext = () => {
    playClick();
    if (qIdx + 1 < total) {
      setQIdx(qIdx + 1);
      setAnswered(false);
      setSelectedChoice(null);
      setIsCorrect(null);
      setDoubleInp1('');
      setDoubleInp2('');
      setDoubleStep1Passed(false);
    } else {
      onFinish(score + (isCorrect ? 1 : 0), total);
    }
  };

  return (
    <div className="space-y-4">
      {/* Progress Bar & Header */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-sky-700 bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
              السؤال {qIdx + 1} من {total}
            </span>
            <span className="text-xs font-bold text-slate-500">
              النقاط: <strong className="text-sky-600 font-black">{score}</strong>
            </span>
          </div>

          <button
            onClick={handleSpeakQuestion}
            className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-black flex items-center gap-1.5 hover:bg-slate-200 transition-colors active:scale-95"
          >
            <Volume2 size={15} />
            <span>استمع للسؤال</span>
          </button>
        </div>

        {/* Progress bar line */}
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-cyan-500 rounded-full transition-all duration-300"
            style={{ width: `${((qIdx + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80">
        {/* Question Text */}
        <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-100 text-center mb-5">
          <h3 className="text-base sm:text-lg font-black text-slate-900 leading-relaxed font-['Tajawal',sans-serif]">
            {currentQ.q}
          </h3>
        </div>

        {/* Question Type: Visual Hint Bottle if exists */}
        {currentQ.unit && currentQ.type !== 'compare' && (
          <div className="flex justify-center mb-5">
            {(() => {
              const u = UNITS_DATA.find((x) => x.id === currentQ.unit) || UNITS_DATA[0];
              return (
                <VesselSVG
                  ml={u.ml}
                  maxMl={1000}
                  width={75}
                  height={155}
                  color={u.color}
                  lightColor={u.light}
                  label={u.name}
                  vocalizedLabel={`${u.vocalizedName}، ${u.ml} مِيلِيلِتْرٍ`}
                  interactive
                />
              );
            })()}
          </div>
        )}

        {/* MCQ Type */}
        {currentQ.type === 'mcq' && currentQ.choices && (
          <div className="grid grid-cols-2 gap-3 mb-5">
            {currentQ.choices.map((choice, idx) => {
              const isSelected = selectedChoice === choice;
              const isThisCorrect = choice.trim() === currentQ.answer.trim();
              let btnStyle =
                'bg-slate-50 border-slate-200 text-slate-800 hover:border-sky-400 hover:bg-sky-50/50';

              if (answered) {
                if (isThisCorrect) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-800 font-black ring-2 ring-emerald-300';
                } else if (isSelected && !isThisCorrect) {
                  btnStyle = 'bg-rose-50 border-rose-500 text-rose-800 font-black ring-2 ring-rose-300';
                } else {
                  btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-50';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answered}
                  onClick={() =>
                    handleMCQAnswer(
                      choice,
                      currentQ.vocalizedChoices ? currentQ.vocalizedChoices[idx] : undefined
                    )
                  }
                  className={`p-4 rounded-2xl border-2 text-base sm:text-lg font-black transition-all active:scale-95 shadow-xs flex items-center justify-center gap-2 ${btnStyle}`}
                >
                  <span>{choice}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Compare Type */}
        {currentQ.type === 'compare' && currentQ.a && currentQ.b && (
          <div className="flex items-end justify-center gap-8 py-3 mb-5">
            {[currentQ.a, currentQ.b].map((unitId) => {
              const u = UNITS_DATA.find((x) => x.id === unitId) || UNITS_DATA[0];
              const isSelected = selectedChoice === unitId;
              const isThisCorrect = unitId === currentQ.answer;

              let cardBorder = 'border-slate-200 hover:border-sky-400 bg-slate-50';
              if (answered) {
                if (isThisCorrect) cardBorder = 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-300';
                else if (isSelected && !isThisCorrect) cardBorder = 'border-rose-500 bg-rose-50 ring-2 ring-rose-300';
              }

              return (
                <div
                  key={unitId}
                  onClick={() => !answered && handleCompareAnswer(unitId)}
                  className={`p-4 rounded-2xl border-2 flex flex-col items-center cursor-pointer transition-all active:scale-95 ${cardBorder}`}
                >
                  <VesselSVG
                    ml={u.ml}
                    maxMl={1000}
                    width={75}
                    height={160}
                    color={u.color}
                    lightColor={u.light}
                    label={u.name}
                    showMarks
                  />
                  <span className="text-xs font-black text-slate-800 mt-2">{u.short}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Double Question Type */}
        {currentQ.type === 'double' && (
          <div className="space-y-4 mb-5 max-w-sm mx-auto">
            {/* Step 1 */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-black text-slate-800 mb-2">{currentQ.q1}</div>
              <div className="flex gap-2">
                <input
                  type="number"
                  disabled={doubleStep1Passed || answered}
                  value={doubleInp1}
                  onChange={(e) => setDoubleInp1(e.target.value)}
                  placeholder="؟"
                  className="w-24 p-2 text-center text-lg font-black bg-white border-2 border-slate-200 text-slate-900 rounded-xl outline-none focus:border-sky-500"
                />
                {!doubleStep1Passed && !answered && (
                  <button
                    onClick={handleCheckDouble1}
                    className="flex-1 py-2 bg-gradient-to-r from-sky-500 to-cyan-500 text-white font-black rounded-xl text-xs shadow-md"
                  >
                    تحقق
                  </button>
                )}
                {doubleStep1Passed && (
                  <span className="flex items-center gap-1 text-emerald-600 text-xs font-black">
                    <CheckCircle2 size={16} /> صحيح
                  </span>
                )}
              </div>
            </div>

            {/* Step 2 */}
            {doubleStep1Passed && (
              <div className="p-3.5 rounded-2xl bg-sky-50/70 border-2 border-sky-300 animate-fade-in">
                <div className="text-xs font-black text-slate-800 mb-2">{currentQ.q2}</div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    disabled={answered}
                    value={doubleInp2}
                    onChange={(e) => setDoubleInp2(e.target.value)}
                    placeholder="؟"
                    className="w-24 p-2 text-center text-lg font-black bg-white border-2 border-sky-400 text-slate-900 rounded-xl outline-none"
                  />
                  {!answered && (
                    <button
                      onClick={handleCheckDouble2}
                      className="flex-1 py-2 bg-gradient-to-r from-sky-500 to-cyan-500 text-white font-black rounded-xl text-xs shadow-md"
                    >
                      تحقق نهائي
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Visual Recognition Type */}
        {currentQ.type === 'visual' && currentQ.choices && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            {currentQ.choices.map((choice, idx) => {
              const isSelected = selectedChoice === choice;
              const isThisCorrect = choice.trim() === currentQ.answer.trim();
              let btnStyle = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';

              if (answered) {
                if (isThisCorrect) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-800 font-black ring-2 ring-emerald-300';
                } else if (isSelected && !isThisCorrect) {
                  btnStyle = 'bg-rose-50 border-rose-500 text-rose-800 font-black ring-2 ring-rose-300';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answered}
                  onClick={() => handleMCQAnswer(choice)}
                  className={`p-3.5 rounded-2xl border-2 text-sm font-black transition-all active:scale-95 ${btnStyle}`}
                >
                  {choice}
                </button>
              );
            })}
          </div>
        )}

        {/* Feedback Message */}
        {answered && isCorrect !== null && (
          <div
            className={`p-4 rounded-2xl text-center border mb-4 animate-fade-in flex items-center justify-center gap-2 ${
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
            <div>
              <div className="font-black text-sm">
                {isCorrect ? '🌟 ممتاز! إجابة صحيحة' : `❌ الإجابة الصحيحة: ${currentQ.answer}`}
              </div>
              {currentQ.explanation && (
                <div className="text-xs font-bold mt-1 text-slate-500">
                  {currentQ.explanation}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Next Question Button */}
        {answered && (
          <button
            type="button"
            onClick={handleNext}
            className="w-full py-3.5 bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-600 hover:to-cyan-600 text-white font-black rounded-2xl text-base shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 transition-transform active:scale-98 animate-bounce-subtle border border-white/20"
          >
            <span>{qIdx + 1 < total ? 'السؤال التالي' : '🏆 عرض النتيجة والاحتفال'}</span>
            <ArrowLeft size={18} />
          </button>
        )}
      </div>
    </div>
  );
};
