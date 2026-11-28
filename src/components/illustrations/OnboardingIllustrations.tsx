import React from 'react';
import styles from './illustrations.module.css';

/**
 * Illustration 1 (Screen 02): Soft 3D-style home and meter.
 */
export const HomeMeterIllustration: React.FC = () => (
  <div className={styles.illustrationWrap} aria-hidden="true">
    <svg viewBox="0 0 240 180" className={styles.illustrationSvg}>
      <defs>
        <linearGradient id="houseRoof" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4B7BF5" />
          <stop offset="100%" stopColor="#2F63F2" />
        </linearGradient>
        <linearGradient id="houseBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E6EEFA" />
        </linearGradient>
        <filter id="softShadow1" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#17243C" floodOpacity="0.09" />
        </filter>
      </defs>
      {/* Soft backdrop */}
      <circle cx="120" cy="92" r="72" fill="#E8F0FE" />
      {/* Ground shadow */}
      <ellipse cx="120" cy="154" rx="68" ry="8" fill="#D4E2FC" opacity="0.7" />
      {/* House body */}
      <g filter="url(#softShadow1)">
        <rect x="64" y="76" width="112" height="72" rx="14" fill="url(#houseBody)" stroke="#D4E2FC" strokeWidth="1.5" />
        {/* Roof */}
        <path
          d="M50 84 L114 34 Q120 29 126 34 L190 84 Q194 88 189 92 L176 92 L120 48 L64 92 L51 92 Q46 88 50 84 Z"
          fill="url(#houseRoof)"
        />
        {/* Door */}
        <rect x="108" y="108" width="24" height="40" rx="8" fill="#D4E2FC" />
        {/* Window */}
        <rect x="76" y="96" width="22" height="22" rx="6" fill="#EEF4FF" stroke="#B6CCF9" strokeWidth="1.5" />
      </g>
      {/* Meter badge on left */}
      <g filter="url(#softShadow1)">
        <rect x="42" y="54" width="42" height="42" rx="14" fill="#FFFFFF" stroke="#D4E2FC" strokeWidth="1.5" />
        <path d="M65 62 L55 77 H63 L60 89 L73 73 H65 Z" fill="#2F63F2" />
      </g>
    </svg>
  </div>
);

/**
 * Illustration 2 (Screen 03): Grouped AC, fan, refrigerator, and washing machine.
 */
export const AppliancesIllustration: React.FC = () => (
  <div className={styles.illustrationWrap} aria-hidden="true">
    <svg viewBox="0 0 240 180" className={styles.illustrationSvg}>
      <defs>
        <linearGradient id="fridgeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4B7BF5" />
          <stop offset="100%" stopColor="#2F63F2" />
        </linearGradient>
        <linearGradient id="cardGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EAF1FD" />
        </linearGradient>
        <filter id="softShadow2" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#17243C" floodOpacity="0.09" />
        </filter>
      </defs>
      <circle cx="120" cy="92" r="72" fill="#E8F0FE" />
      <ellipse cx="120" cy="154" rx="74" ry="8" fill="#D4E2FC" opacity="0.7" />
      {/* Fan card (left) */}
      <g filter="url(#softShadow2)">
        <rect x="34" y="64" width="54" height="76" rx="14" fill="url(#cardGrad)" stroke="#D4E2FC" strokeWidth="1.5" />
        <circle cx="61" cy="94" r="14" fill="#EEF4FF" stroke="#B6CCF9" strokeWidth="1.5" />
        <path d="M61 82 C66 86 66 92 61 94 C56 92 56 86 61 82 Z" fill="#2F63F2" />
        <path d="M72 98 C67 102 62 99 61 94 C66 91 71 93 72 98 Z" fill="#6390F7" />
        <path d="M50 98 C51 93 56 91 61 94 C60 99 55 102 50 98 Z" fill="#6390F7" />
        <circle cx="61" cy="94" r="3" fill="#17243C" />
        <rect x="53" y="122" width="16" height="4" rx="2" fill="#B6CCF9" />
      </g>
      {/* Refrigerator (center) */}
      <g filter="url(#softShadow2)">
        <rect x="93" y="42" width="54" height="104" rx="14" fill="url(#fridgeGrad)" />
        <line x1="95" y1="84" x2="145" y2="84" stroke="#E8F0FE" strokeWidth="2.5" />
        <rect x="103" y="56" width="4" height="16" rx="2" fill="#FFFFFF" opacity="0.9" />
        <rect x="103" y="96" width="4" height="24" rx="2" fill="#FFFFFF" opacity="0.9" />
      </g>
      {/* Washer / AC unit (right) */}
      <g filter="url(#softShadow2)">
        <rect x="152" y="64" width="54" height="76" rx="14" fill="url(#cardGrad)" stroke="#D4E2FC" strokeWidth="1.5" />
        <rect x="160" y="72" width="38" height="10" rx="4" fill="#D4E2FC" />
        <circle cx="179" cy="108" r="16" fill="#EEF4FF" stroke="#2F63F2" strokeWidth="3" />
        <circle cx="179" cy="108" r="7" fill="#B6CCF9" />
      </g>
    </svg>
  </div>
);

/**
 * Illustration 3 (Screen 04): Budget meter and savings cue.
 */
export const BudgetSavingsIllustration: React.FC = () => (
  <div className={styles.illustrationWrap} aria-hidden="true">
    <svg viewBox="0 0 240 180" className={styles.illustrationSvg}>
      <defs>
        <linearGradient id="gaugeArc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2F63F2" />
          <stop offset="100%" stopColor="#258D76" />
        </linearGradient>
        <filter id="softShadow3" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#17243C" floodOpacity="0.09" />
        </filter>
      </defs>
      <circle cx="120" cy="92" r="72" fill="#E8F0FE" />
      {/* Main gauge disc */}
      <g filter="url(#softShadow3)">
        <circle cx="120" cy="92" r="54" fill="#FFFFFF" stroke="#D4E2FC" strokeWidth="1.5" />
        <path
          d="M 80 108 A 44 44 0 1 1 160 108"
          fill="none"
          stroke="#E8F0FE"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 80 108 A 44 44 0 0 1 149 60"
          fill="none"
          stroke="url(#gaugeArc)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Needle */}
        <line x1="120" y1="96" x2="142" y2="70" stroke="#17243C" strokeWidth="4" strokeLinecap="round" />
        <circle cx="120" cy="96" r="6" fill="#17243C" />
      </g>
      {/* PKR pill */}
      <g filter="url(#softShadow3)">
        <rect x="64" y="122" width="52" height="28" rx="14" fill="#17243C" />
        <text x="90" y="140" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">
          PKR
        </text>
      </g>
      {/* Savings + cue */}
      <g filter="url(#softShadow3)">
        <circle cx="164" cy="134" r="18" fill="#258D76" />
        <path d="M164 126 V142 M156 134 H172" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  </div>
);
