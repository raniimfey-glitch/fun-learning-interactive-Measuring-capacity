import React, { useState } from 'react';
import { Volume2, Scale, Info, Sparkles } from 'lucide-react';
import { UNITS_DATA } from '../data';
import { VesselSVG } from './VesselSVG';
import { speechEngine } from '../utils/speechEngine';
import { playClick, playWaterDrop } from '../utils/soundEffects';
import { UnitData } from '../types';

export const ExploreTab: React.FC = () => {
  const [selectedUnit, setSelectedUnit] = useState<UnitData>(UNITS_DATA[0]);
  const [isComparing, setIsComparing] = useState(false);

  const handleSelectUnit = (unit: UnitData) => {
    playWaterDrop();
    setSelectedUnit(unit);
    setIsComparing(false);
    speechEngine.speak(
      `${unit.vocalizedName}، سِعَتُهُ ${unit.vocalizedShort}، أَيْ ${unit.ml} مِيلِيلِتْرٍ. ${unit.vocalizedDesc}`
    );
  };

  const handleCompareAll = () => {
    playClick();
    setIsComparing(true);
    speechEngine.speak(
      'مُقَارَنَةُ السِّعَاتِ: اللِّتْرُ الوَاحِدُ يُسَاوِي أَلْفَ مِيلِيلِتْرٍ، وَيُسَاوِي نِصْفَيْنِ، أَوْ أَرْبَعَةَ أَرْبَاعٍ. نِصْفُ اللِّتْرِ يُسَاوِي خَمْسَمِائَةِ مِيلِيلِتْرٍ، وَهُوَ رُبْعَانِ اثْنَانِ. رُبْعُ اللِّتْرِ يُسَاوِي مِائَتَيْنِ وَخَمْسِينَ مِيلِيلِتْرًا.'
    );
  };

  return (
    <div className="space-y-4">
      {/* Introduction Card */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80">
        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-50 border border-sky-100 rounded-full text-sky-700 text-xs font-black mb-1.5">
            <Sparkles size={13} className="text-sky-600" />
            <span>نظام النطق الصوتي الدقيق والمشكول</span>
          </div>
          <h2 className="text-xl font-black text-slate-900">🔍 استكشاف وحدات قياس السعة</h2>
          <p className="text-xs text-slate-500 font-bold mt-0.5">
            اضغط على أي وحدة للاستماع إلى نطقها السليم ومشاهدة حجمها في الإناء
          </p>
        </div>

        {/* Units Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {UNITS_DATA.map((unit) => {
            const isSelected = !isComparing && selectedUnit.id === unit.id;
            return (
              <button
                key={unit.id}
                type="button"
                onClick={() => handleSelectUnit(unit)}
                className={`p-3.5 rounded-2xl text-center border-2 transition-all duration-200 flex flex-col items-center justify-between gap-1 shadow-xs active:scale-95 ${
                  isSelected
                    ? 'border-sky-500 bg-sky-50/80 shadow-md ring-2 ring-sky-300'
                    : 'border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                <span className="text-3xl filter drop-shadow-sm">{unit.emoji}</span>
                <div className="font-black text-slate-800 text-sm mt-1">{unit.name}</div>
                <div 
                  className="text-xs font-black px-2 py-0.5 rounded-lg text-white shadow-xs"
                  style={{ backgroundColor: unit.color }}
                >
                  {unit.short} = {unit.ml} مل
                </div>
              </button>
            );
          })}
        </div>

        {/* Compare All Button */}
        <div className="flex justify-center mb-2">
          <button
            type="button"
            onClick={handleCompareAll}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 border-2 transition-all shadow-xs active:scale-95 ${
              isComparing
                ? 'bg-sky-600 border-sky-600 text-white shadow-md shadow-sky-200'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
            }`}
          >
            <Scale size={16} />
            <span>⚖️ مقارنة جميع الأواني والأحجام معاً</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 text-center">
        {!isComparing ? (
          <div className="space-y-4 animate-fade-in">
            {/* Unit Title and Speak Button */}
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">{selectedUnit.emoji}</span>
              <h3 className="text-lg font-black text-slate-800">
                {selectedUnit.name} ({selectedUnit.short}) = {selectedUnit.ml} مليلتر
              </h3>
              <button
                onClick={() =>
                  speechEngine.speak(
                    `${selectedUnit.vocalizedName}، سِعَتُهُ ${selectedUnit.ml} مِيلِيلِتْرٍ. ${selectedUnit.vocalizedDesc}`
                  )
                }
                className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center hover:bg-sky-100 transition-colors"
                title="استمع للشرح"
              >
                <Volume2 size={16} />
              </button>
            </div>

            {/* Central Bottle Display */}
            <div className="py-2 flex justify-center">
              <VesselSVG
                ml={selectedUnit.ml}
                maxMl={1000}
                width={100}
                height={200}
                color={selectedUnit.color}
                lightColor={selectedUnit.light}
                label={`${selectedUnit.name} (${selectedUnit.short})`}
                vocalizedLabel={`${selectedUnit.vocalizedName}، ${selectedUnit.ml} مِيلِيلِتْرٍ`}
                interactive
              />
            </div>

            {/* Educational Description Box */}
            <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-100 max-w-md mx-auto text-center space-y-1.5">
              <div className="flex items-center justify-center gap-1 text-xs font-black text-sky-800">
                <Info size={14} />
                <span>الشرح التعليمي بالتشكيل:</span>
              </div>
              <p className="text-sm font-bold text-slate-800 font-['Tajawal',sans-serif] leading-relaxed">
                {selectedUnit.vocalizedDesc}
              </p>
            </div>
          </div>
        ) : (
          /* Comparison Stage */
          <div className="space-y-5 animate-fade-in">
            <div className="flex items-center justify-center gap-2">
              <h3 className="text-lg font-black text-slate-800">
                ⚖️ المقارنة البصرية بين سعات الأواني
              </h3>
              <button
                onClick={handleCompareAll}
                className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center hover:bg-sky-100 transition-colors"
                title="استمع للمقارنة"
              >
                <Volume2 size={16} />
              </button>
            </div>

            {/* Side-by-side vessels */}
            <div className="flex items-end justify-center gap-4 sm:gap-6 py-2 overflow-x-auto">
              {UNITS_DATA.map((u) => (
                <div key={u.id} className="flex flex-col items-center">
                  <VesselSVG
                    ml={u.ml}
                    maxMl={1000}
                    width={75}
                    height={165}
                    color={u.color}
                    lightColor={u.light}
                    label={u.short}
                    vocalizedLabel={`${u.vocalizedName}، ${u.ml} مِيلِيلِتْرٍ`}
                    interactive
                  />
                  <span className="text-[11px] font-bold text-slate-500 mt-1">{u.ml} مل</span>
                </div>
              ))}
            </div>

            {/* Comparison Insights */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 max-w-lg mx-auto text-right space-y-2">
              <div className="text-xs font-black text-sky-800">قواعد السعات الأساسية:</div>
              <ul className="text-xs font-bold text-slate-600 space-y-1">
                <li className="flex items-center gap-1.5">
                  <span className="text-sky-600 font-black">•</span>
                  <span>1 لتر = 2 × نصف لتر (500 مل + 500 مل)</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-sky-600 font-black">•</span>
                  <span>1 لتر = 4 × ربع لتر (250 مل × 4)</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-sky-600 font-black">•</span>
                  <span>نصف لتر (500 مل) = 2 × ربع لتر (250 مل + 250 مل)</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-sky-600 font-black">•</span>
                  <span>ثلاثة أرباع اللتر (750 مل) = نصف لتر + ربع لتر</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
