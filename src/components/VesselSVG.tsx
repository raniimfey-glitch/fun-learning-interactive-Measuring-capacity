import React from 'react';
import { Volume2 } from 'lucide-react';
import { speechEngine } from '../utils/speechEngine';
import { playClick } from '../utils/soundEffects';

interface VesselSVGProps {
  ml: number;
  maxMl?: number;
  width?: number;
  height?: number;
  color?: string;
  lightColor?: string;
  showLabels?: boolean;
  showMarks?: boolean;
  label?: string;
  vocalizedLabel?: string;
  onClick?: () => void;
  interactive?: boolean;
  className?: string;
}

export const VesselSVG: React.FC<VesselSVGProps> = ({
  ml,
  maxMl = 1000,
  width = 80,
  height = 160,
  color = '#0284c7',
  lightColor = '#e0f2fe',
  showLabels = true,
  showMarks = true,
  label,
  vocalizedLabel,
  onClick,
  interactive = false,
  className = '',
}) => {
  const bw = width - 12;
  const bh = height - 26;
  const bx = 6;
  const by = 22;
  const neckW = bw * 0.44;
  const neckH = 18;
  const neckX = bx + (bw - neckW) / 2;

  const pct = Math.max(0, Math.min(1, ml / maxMl));
  const waterH = Math.round(bh * pct);
  const waterY = by + bh - waterH;

  const formatShort = (val: number) => {
    if (val === 1000) return '1 ل';
    if (val === 750) return '¾ ل';
    if (val === 500) return '½ ل';
    if (val === 250) return '¼ ل';
    return val > 0 ? `${val} مل` : 'فارغ';
  };

  const displayLabel = label || formatShort(ml);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    playClick();
    const textToSpeak = vocalizedLabel || `${displayLabel}`;
    speechEngine.speak(textToSpeak);
  };

  // Marks at 1L, 3/4L, 1/2L, 1/4L
  const marks = [
    { p: 1.0, text: '1ل' },
    { p: 0.75, text: '¾ل' },
    { p: 0.5, text: '½ل' },
    { p: 0.25, text: '¼ل' },
  ];

  return (
    <div 
      className={`inline-flex flex-col items-center select-none ${interactive ? 'cursor-pointer group' : ''} ${className}`}
      onClick={onClick}
    >
      <div className="relative">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="transition-transform duration-200 group-hover:scale-105"
        >
          <defs>
            {/* Glass gradient */}
            <linearGradient id={`glass-${color.replace('#','')}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
              <stop offset="30%" stopColor={lightColor} stopOpacity="0.3" />
              <stop offset="70%" stopColor={lightColor} stopOpacity="0.4" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.6" />
            </linearGradient>

            {/* Liquid gradient */}
            <linearGradient id={`water-${color.replace('#','')}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color} stopOpacity="0.9" />
              <stop offset="50%" stopColor={color} stopOpacity="0.8" />
              <stop offset="100%" stopColor={color} stopOpacity="0.95" />
            </linearGradient>

            {/* Shimmer clip */}
            <clipPath id={`vessel-clip-${width}-${height}`}>
              <rect x={bx} y={by} width={bw} height={bh} rx="12" />
            </clipPath>
          </defs>

          {/* Bottle Neck & Cap */}
          <rect
            x={neckX}
            y={4}
            width={neckW}
            height={neckH}
            rx={4}
            fill="#e2e8f0"
            stroke={color}
            strokeWidth="2"
          />
          <rect
            x={neckX - 2}
            y={2}
            width={neckW + 4}
            height={5}
            rx={2}
            fill={color}
          />

          {/* Bottle Body Background */}
          <rect
            x={bx}
            y={by}
            width={bw}
            height={bh}
            rx={12}
            fill={`url(#glass-${color.replace('#','')})`}
            stroke={color}
            strokeWidth="2.5"
          />

          {/* Water fill with animation */}
          {pct > 0 && (
            <g clipPath={`url(#vessel-clip-${width}-${height})`}>
              <rect
                x={bx}
                y={waterY}
                width={bw}
                height={waterH}
                fill={`url(#water-${color.replace('#','')})`}
                className="transition-all duration-500 ease-out"
              />
              {/* Wave surface highlight */}
              <ellipse
                cx={bx + bw / 2}
                cy={waterY}
                rx={bw / 2 - 1}
                ry={3}
                fill="#ffffff"
                opacity="0.5"
              />
              {/* Bubble particle */}
              {pct > 0.3 && (
                <circle
                  cx={bx + bw * 0.35}
                  cy={waterY + waterH * 0.5}
                  r="2.5"
                  fill="#ffffff"
                  opacity="0.7"
                >
                  <animate
                    attributeName="cy"
                    values={`${waterY + waterH * 0.8};${waterY + 4}`}
                    dur="1.8s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.7;0"
                    dur="1.8s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
            </g>
          )}

          {/* Measurement graduation marks */}
          {showMarks &&
            marks.map((m, idx) => {
              const my = by + bh - bh * m.p;
              return (
                <g key={idx} opacity="0.9">
                  <line
                    x1={bx + 2}
                    y1={my}
                    x2={bx + bw * 0.38}
                    y2={my}
                    stroke="#475569"
                    strokeWidth="1.5"
                    strokeDasharray="2,2"
                  />
                  <text
                    x={bx + bw * 0.42}
                    y={my + 3.5}
                    fontSize="9"
                    fontWeight="bold"
                    fill="#334155"
                    fontFamily="Tajawal, sans-serif"
                  >
                    {m.text}
                  </text>
                </g>
              );
            })}

          {/* Glass reflection highlight overlay */}
          <path
            d={`M ${bx + 4} ${by + 6} L ${bx + 4} ${by + bh - 8}`}
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.6"
          />

          {/* Foreground Border */}
          <rect
            x={bx}
            y={by}
            width={bw}
            height={bh}
            rx={12}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
          />

          {/* Inner label on liquid */}
          {showLabels && pct > 0.08 && (
            <text
              x={bx + bw / 2}
              y={waterY + Math.min(waterH / 2 + 4, waterH - 6)}
              textAnchor="middle"
              fontSize={width > 70 ? '11' : '9.5'}
              fontWeight="900"
              fill="#ffffff"
              fontFamily="Tajawal, sans-serif"
              className="drop-shadow-md"
            >
              {displayLabel}
            </text>
          )}
        </svg>

        {/* Quick Speaker Button */}
        <button
          type="button"
          onClick={handleSpeak}
          title="استمع للنطق السليم"
          className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-white shadow-md border border-slate-200 flex items-center justify-center text-sky-600 hover:bg-sky-50 hover:scale-110 active:scale-95 transition-transform"
        >
          <Volume2 size={12} />
        </button>
      </div>

      {label && (
        <span 
          className="mt-1 text-xs font-bold text-slate-700 text-center px-1"
          style={{ color }}
        >
          {label}
        </span>
      )}
    </div>
  );
};
