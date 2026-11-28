import React from 'react';
import styles from './illustrations.module.css';

interface AnimatedLogoProps {
  staticMode?: boolean;
}

/**
 * Approved BijliBudget logo with staged reveal:
 * 1) meter arc draws -> 2) bolt appears -> 3) wordmark fades in.
 * Under prefers-reduced-motion or staticMode, shows static mark immediately.
 */
export const AnimatedLogo: React.FC<AnimatedLogoProps> = ({ staticMode = false }) => {
  return (
    <div className={styles.logoStage}>
      <div className={styles.markCard}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 144 144"
          className={styles.markSvg}
          role="img"
          aria-label="BijliBudget meter and lightning logo"
        >
          <defs>
            <mask id="bb-bolt-gap" maskUnits="userSpaceOnUse" x="0" y="0" width="144" height="144">
              <rect width="144" height="144" fill="#fff" />
              <path
                d="M80 28 51 75h20l-8 39 38-55H79z"
                fill="#000"
                stroke="#000"
                strokeWidth="12"
                strokeLinejoin="miter"
              />
            </mask>
          </defs>
          <g mask="url(#bb-bolt-gap)" fill="none" stroke="#17243C" strokeLinecap="round">
            <path
              d="M25 90 A47 47 0 0 1 119 90"
              strokeWidth="8"
              className={staticMode ? undefined : styles.arcDraw}
            />
            <path
              d="M34.4 76.3 40 78.4 M41.4 64 46 68.1 M52 55.4 55 60.6 M65.1 50.6 66.1 56.5 M78.9 50.6 77.9 56.5 M92 55.4 89 60.6 M102.6 64 98 68.1 M109.6 76.3 104 78.4"
              strokeWidth="2.8"
              className={staticMode ? undefined : styles.ticksFade}
            />
          </g>
          <path
            d="M80 28 51 75h20l-8 39 38-55H79z"
            fill="#2F63F2"
            className={staticMode ? undefined : styles.boltAppear}
          />
        </svg>
      </div>

      <div className={staticMode ? undefined : styles.wordmarkFade} style={{ textAlign: 'center' }}>
        <h1 className={styles.wordmarkTitle}>
          Bijli<span className={styles.wordmarkAccent}>Budget</span>
        </h1>
        <p className={styles.wordmarkTagline}>Energy, made clear.</p>
      </div>
    </div>
  );
};
