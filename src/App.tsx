import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { ExploreTab } from './components/ExploreTab';
import { PourTab } from './components/PourTab';
import { ExerciseTab } from './components/ExerciseTab';
import { ComplementTab } from './components/ComplementTab';
import { AudioSettingsModal } from './components/AudioSettingsModal';
import { ScratchpadModal } from './components/ScratchpadModal';
import { CelebrationModal } from './components/CelebrationModal';
import { SpeechBanner } from './components/SpeechBanner';
import { speechEngine } from './utils/speechEngine';
import { playClick, playStarEarned } from './utils/soundEffects';
import { PenTool } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<number>(1);
  const [stars, setStars] = useState<number>(0);
  const [isAudioSettingsOpen, setIsAudioSettingsOpen] = useState<boolean>(false);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState<boolean>(false);
  const [isCelebrationOpen, setIsCelebrationOpen] = useState<boolean>(false);
  const [celebrationScore, setCelebrationScore] = useState<{ score: number; total: number }>({
    score: 0,
    total: 0,
  });

  const handleTabChange = (tabId: number) => {
    playClick();
    speechEngine.stop();
    setActiveTab(tabId);
  };

  const addStar = () => {
    setStars((prev) => {
      const next = Math.min(3, prev + 1);
      if (next > prev) playStarEarned();
      return next;
    });
  };

  const handleFinishQuiz = (score: number, total: number) => {
    setCelebrationScore({ score, total });
    setIsCelebrationOpen(true);
    if (score >= total * 0.7) {
      setStars(3);
    } else if (score >= total * 0.4) {
      setStars(2);
    } else {
      setStars(1);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-['Tajawal',sans-serif] selection:bg-sky-500/20">
      {/* Top Navbar */}
      <Navbar
        stars={stars}
        maxStars={3}
        onOpenSettings={() => setIsAudioSettingsOpen(true)}
        onOpenScratch={() => setIsScratchpadOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-3 sm:p-5 space-y-4 pb-24">
        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-2 rounded-3xl border border-slate-200/80 shadow-md shadow-slate-100">
          {[
            { id: 1, title: '🔵 استكشاف', subtitle: 'تعرّف على الوحدات', color: 'from-sky-500 to-cyan-500' },
            { id: 2, title: '🟦 صبّ واملأ', subtitle: 'تفاعل مع الأواني', color: 'from-cyan-500 to-teal-500' },
            { id: 3, title: '🟣 تمارين', subtitle: 'اختبر معلوماتك', color: 'from-blue-600 to-indigo-600' },
            { id: 4, title: '🟠 مكمّل السعة', subtitle: 'جمع وطرح 1000مل', color: 'from-orange-500 to-amber-500' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`py-2.5 px-3 rounded-2xl text-center transition-all duration-200 font-black flex flex-col items-center justify-center ${
                  isActive
                    ? `bg-gradient-to-r ${tab.color} text-white shadow-lg shadow-sky-500/20 scale-[1.02] border border-white/30`
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200/60'
                }`}
              >
                <span className="text-xs sm:text-sm">{tab.title}</span>
                <span className={`text-[10px] font-bold ${isActive ? 'text-white/90' : 'text-slate-400'}`}>
                  {tab.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panels */}
        <div className="transition-all duration-300">
          {activeTab === 1 && <ExploreTab />}
          {activeTab === 2 && <PourTab onScoreEarned={addStar} />}
          {activeTab === 3 && (
            <ExerciseTab
              onFinish={handleFinishQuiz}
              onCorrectAnswer={addStar}
            />
          )}
          {activeTab === 4 && (
            <ComplementTab
              onScoreEarned={addStar}
              onOpenScratch={() => setIsScratchpadOpen(true)}
            />
          )}
        </div>
      </main>

      {/* Floating Scratchpad Quick Action Button */}
      <button
        type="button"
        onClick={() => {
          playClick();
          setIsScratchpadOpen(true);
        }}
        title="افتح لوح الحساب والرسم"
        className="fixed bottom-6 left-6 z-30 w-13 h-13 rounded-full bg-gradient-to-r from-sky-600 to-cyan-500 text-white shadow-xl shadow-sky-600/30 flex items-center justify-center hover:scale-110 active:scale-95 transition-transform border-2 border-white"
      >
        <PenTool size={22} />
      </button>

      {/* Live Speaking Visualizer Waveform Banner */}
      <SpeechBanner />

      {/* Modals */}
      <AudioSettingsModal
        isOpen={isAudioSettingsOpen}
        onClose={() => setIsAudioSettingsOpen(false)}
      />

      <ScratchpadModal
        isOpen={isScratchpadOpen}
        onClose={() => setIsScratchpadOpen(false)}
      />

      <CelebrationModal
        isOpen={isCelebrationOpen}
        score={celebrationScore.score}
        total={celebrationScore.total}
        onRetry={() => {
          setIsCelebrationOpen(false);
          setActiveTab(3);
        }}
        onClose={() => setIsCelebrationOpen(false)}
      />
    </div>
  );
}
