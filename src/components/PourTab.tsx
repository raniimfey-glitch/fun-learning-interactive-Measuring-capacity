import React, { useState } from 'react';
import { Volume2, RotateCcw, ArrowLeft, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { POUR_ACTIVITIES_DATA, UNITS_DATA } from '../data';
import { VesselSVG } from './VesselSVG';
import { speechEngine } from '../utils/speechEngine';
import { playPourSound, playSuccess, playError, playClick } from '../utils/soundEffects';

interface PourTabProps {
  onScoreEarned: () => void;
}

export const PourTab: React.FC<PourTabProps> = ({ onScoreEarned }) => {
  const [activityIdx, setActivityIdx] = useState(0);
  const currentActivity = POUR_ACTIVITIES_DATA[activityIdx % POUR_ACTIVITIES_DATA.length];

  const srcUnit = UNITS_DATA.find((u) => u.id === currentActivity.src) || UNITS_DATA[0];
  const tgtUnit = UNITS_DATA.find((u) => u.id === currentActivity.tgt) || UNITS_DATA[1];

  const [sourceML, setSourceML] = useState(srcUnit.ml);
  const [targetML, setTargetML] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [feedback, setFeedback] = useState<{ msg: string; vocalized: string; ok: boolean } | null>(null);

  const resetCurrentActivity = (newIdx = activityIdx) => {
    const act = POUR_ACTIVITIES_DATA[newIdx % POUR_ACTIVITIES_DATA.length];
    const sU = UNITS_DATA.find((u) => u.id === act.src) || UNITS_DATA[0];
    setSourceML(sU.ml);
    setTargetML(0);
    setIsCompleted(false);
    setFeedback(null);
  };

  const handlePour = () => {
    if (isCompleted) return;

    if (sourceML <= 0) {
      playError();
      const msg = '⚠️ القارورة المصدر فارغة! اضغط على زر الإعادة.';
      const vocalized = 'القَارُورَةُ المَصْدَرُ فَارِغَةٌ! اضْغَطْ عَلَى زِرِّ الإِعَادَةِ.';
      setFeedback({ msg, vocalized, ok: false });
      speechEngine.speak(vocalized);
      return;
    }

    if (targetML >= currentActivity.goalML) {
      return;
    }

    const step = currentActivity.stepML;
    const newSource = Math.max(0, sourceML - step);
    const newTarget = Math.min(1000, targetML + step);

    setSourceML(newSource);
    setTargetML(newTarget);

    // Audio SFX: Realistic procedural pouring sound with rising pitch
    const fillRatio = newTarget / currentActivity.goalML;
    playPourSound(fillRatio);

    // Check if goal reached
    if (newTarget >= currentActivity.goalML) {
      setIsCompleted(true);
      playSuccess();
      onScoreEarned();
      const msg = `🌟 ممتاز! ملأت الإناء المطلوب: ${currentActivity.goalML} مل!`;
      const vocalized = currentActivity.vocalizedSuccess;
      setFeedback({ msg, vocalized, ok: true });
      speechEngine.speak(vocalized);
    } else {
      const remaining = currentActivity.goalML - newTarget;
      const stepText = `صَبَبْتَ رُبْعَ لِتْرٍ! بَقِيَ ${remaining} مِيلِيلِتْرًا لِتَصِلَ إِلَى الهَدَفِ.`;
      speechEngine.speak(stepText);
    }
  };

  const handleNextActivity = () => {
    playClick();
    const nextIdx = (activityIdx + 1) % POUR_ACTIVITIES_DATA.length;
    setActivityIdx(nextIdx);
    resetCurrentActivity(nextIdx);
    const nextAct = POUR_ACTIVITIES_DATA[nextIdx];
    speechEngine.speak(nextAct.vocalizedTask);
  };

  const handleSpeakTask = () => {
    playClick();
    speechEngine.speak(currentActivity.vocalizedTask);
  };

  return (
    <div className="space-y-4">
      {/* Activity Header Card */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="text-xs font-black text-sky-700 bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
            النشاط التفاعلي {activityIdx + 1} من {POUR_ACTIVITIES_DATA.length}
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={handleSpeakTask}
              className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-black flex items-center gap-1 hover:bg-slate-200 transition-colors"
            >
              <Volume2 size={14} />
              <span>استمع للمهمة</span>
            </button>
            <button
              onClick={() => resetCurrentActivity()}
              className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-xs font-black flex items-center gap-1 hover:bg-slate-200 transition-colors"
            >
              <RotateCcw size={14} />
              <span>إعادة</span>
            </button>
          </div>
        </div>

        {/* Task description with prompt */}
        <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-100 text-center">
          <div className="text-sm sm:text-base font-black text-slate-900 leading-relaxed">
            💡 {currentActivity.task}
          </div>
          <div className="text-xs font-bold text-sky-700 mt-1">
            سعة السكبة الواحدة = {currentActivity.stepML} مل (¼ لتر)
          </div>
        </div>
      </div>

      {/* Main Pouring Scene */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80">
        <div className="flex items-end justify-center gap-6 sm:gap-12 py-4">
          {/* Source Vessel */}
          <div className="flex flex-col items-center">
            <div className="text-xs font-black text-slate-500 mb-1">المصدر 🫗</div>
            <VesselSVG
              ml={sourceML}
              maxMl={srcUnit.ml}
              width={85}
              height={180}
              color={srcUnit.color}
              lightColor={srcUnit.light}
              label={sourceML > 0 ? `${sourceML} مل` : 'فارغ'}
              vocalizedLabel={`البَاقِي فِي المَصْدَرِ: ${sourceML} مِيلِيلِتْرٍ`}
              onClick={handlePour}
              interactive={!isCompleted && sourceML > 0}
            />
            <span className="text-[11px] font-bold text-slate-400 mt-1">
              (سعة القارورة: {srcUnit.ml} مل)
            </span>
          </div>

          {/* Pouring Flow Arrow / Action */}
          <div className="flex flex-col items-center justify-center pb-8 gap-2">
            <div className="text-2xl text-sky-600 animate-pulse">⬅️</div>
            <button
              onClick={handlePour}
              disabled={isCompleted || sourceML <= 0}
              className={`px-5 py-3 rounded-2xl text-sm font-black text-white shadow-md flex items-center gap-1.5 transition-all active:scale-95 ${
                isCompleted || sourceML <= 0
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                  : 'bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-600 hover:to-cyan-600 text-white shadow-lg shadow-sky-500/20 hover:scale-105 border border-white/20'
              }`}
            >
              <span>🫗 اسكب ربع لتر</span>
            </button>
          </div>

          {/* Target Vessel */}
          <div className="flex flex-col items-center">
            <div className="text-xs font-black text-amber-600 mb-1">🎯 الهدف المطلوب</div>
            <VesselSVG
              ml={targetML}
              maxMl={1000}
              width={85}
              height={180}
              color={tgtUnit.color}
              lightColor={tgtUnit.light}
              label={targetML > 0 ? `${targetML} مل` : 'فارغ'}
              vocalizedLabel={`المَسْكُوبُ فِي الهَدَفِ: ${targetML} مِيلِيلِتْرٍ`}
              interactive
            />
            <span className="text-[11px] font-bold text-slate-500 mt-1">
              (الهدف: {currentActivity.goalML} مل)
            </span>
          </div>
        </div>

        {/* Feedback Area */}
        {feedback && (
          <div
            className={`p-4 rounded-2xl text-center border mb-3 flex items-center justify-center gap-2 animate-fade-in ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="text-emerald-600 shrink-0" size={20} />
            ) : (
              <AlertCircle className="text-rose-600 shrink-0" size={20} />
            )}
            <span className="text-sm font-black">{feedback.msg}</span>
          </div>
        )}

        {/* Next Activity Button */}
        {isCompleted && (
          <button
            type="button"
            onClick={handleNextActivity}
            className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black rounded-2xl text-base shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-transform active:scale-98 animate-bounce-subtle border border-white/20"
          >
            <span>النشاط التالي</span>
            <ArrowLeft size={18} />
          </button>
        )}
      </div>
    </div>
  );
};
