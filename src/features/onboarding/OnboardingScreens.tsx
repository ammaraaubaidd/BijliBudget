import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info, Lightbulb, ShieldCheck } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { AnimatedLogo } from '../../components/illustrations/AnimatedLogo';
import {
  AppliancesIllustration,
  BudgetSavingsIllustration,
  HomeMeterIllustration,
} from '../../components/illustrations/OnboardingIllustrations';
import { Button } from '../../components/ui/Button';
import { NoticeBox } from '../../components/ui/NoticeBox';
import { PillBadge } from '../../components/ui/PillBadge';
import { useAppState } from '../../state/AppContext';
import styles from './onboarding.module.css';

/* Screen 01: Animated BijliBudget logo reveal */
export const LogoRevealScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = prefersReduced ? 1200 : 2200;
    const timer = window.setTimeout(() => {
      navigate('/onboarding/1', { replace: true });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [navigate]);

  return (
    <AppShell>
      <div className={styles.splashWrap}>
        <div aria-hidden="true" />
        <div className={styles.splashCenter}>
          <AnimatedLogo />
        </div>
        <div className={styles.footerActions}>
          <div className={styles.dots} aria-hidden="true">
            <span className={styles.dotIndicator} />
            <span className={styles.dotSlot}>
              <span className={`${styles.dot} ${styles.dotCurrent}`} />
            </span>
            <span className={styles.dotSlot}>
              <span className={styles.dot} />
            </span>
            <span className={styles.dotSlot}>
              <span className={styles.dot} />
            </span>
          </div>
          <button
            type="button"
            className={styles.skipLink}
            onClick={() => navigate('/onboarding/1', { replace: true })}
          >
            Skip animation
          </button>
        </div>
      </div>
    </AppShell>
  );
};

interface OnboardingStepConfig {
  step: 1 | 2 | 3;
  title: string;
  headline: string;
  body: string;
  pillText: string;
  ctaText: string;
  nextRoute: string;
  illustration: React.ReactNode;
  icon: React.ReactNode;
}

const STEPS: Record<1 | 2 | 3, OnboardingStepConfig> = {
  1: {
    step: 1,
    title: 'Know your electricity use',
    headline: 'Know your electricity use before the bill arrives.',
    body: 'Track meter readings and understand your estimated household energy costs.',
    pillText: 'Clear estimates, with assumptions explained.',
    ctaText: 'Continue',
    nextRoute: '/onboarding/2',
    illustration: <HomeMeterIllustration />,
    icon: <Info size={16} strokeWidth={2} color="#2F63F2" />,
  },
  2: {
    step: 2,
    title: 'Track every appliance',
    headline: 'See what your appliances are using.',
    body: 'Add appliances manually, or connect a compatible smart device.',
    pillText: 'Manual use is Estimated · device data Measured.',
    ctaText: 'Continue',
    nextRoute: '/onboarding/3',
    illustration: <AppliancesIllustration />,
    icon: <ShieldCheck size={16} strokeWidth={2} color="#2F63F2" />,
  },
  3: {
    step: 3,
    title: 'Build a budget that fits',
    headline: 'Plan your monthly energy budget with confidence.',
    body: 'Set a target, get helpful alerts, and explore how small changes may affect costs.',
    pillText: 'Try a what-if estimate before changing habits.',
    ctaText: 'Get started',
    nextRoute: '/setup/home',
    illustration: <BudgetSavingsIllustration />,
    icon: <Lightbulb size={16} strokeWidth={2} color="#2F63F2" />,
  },
};

/* Screens 02, 03, 04 */
export const OnboardingScreen: React.FC<{ step: 1 | 2 | 3 }> = ({ step }) => {
  const navigate = useNavigate();
  const { completeOnboarding } = useAppState();
  const cfg = STEPS[step];

  const handleSkip = () => {
    completeOnboarding();
    navigate('/setup/home');
  };

  const handleContinue = () => {
    if (step === 3) {
      completeOnboarding();
    }
    navigate(cfg.nextRoute);
  };

  return (
    <AppShell
      title={cfg.title}
      showBack={step > 1}
      headerRight={<PillBadge tone="blue">{`STEP ${step} OF 3`}</PillBadge>}
    >
      <div className={styles.onboardCard}>
        <div className={styles.onboardBody}>
          {cfg.illustration}
          <h2 className={styles.headline}>{cfg.headline}</h2>
          <p className={styles.copy}>{cfg.body}</p>
          <NoticeBox tone="blue" icon={cfg.icon}>
            {cfg.pillText}
          </NoticeBox>
        </div>

        <div className={styles.footerActions}>
          <Button variant="primary" onClick={handleContinue}>
            {cfg.ctaText}
          </Button>
          {step < 3 ? (
            <button type="button" className={styles.skipLink} onClick={handleSkip}>
              Skip
            </button>
          ) : (
            /* Placeholder keeps the Continue button at the same spot on all steps */
            <span className={styles.skipLink} style={{ visibility: 'hidden' }} aria-hidden="true">
              Skip
            </span>
          )}
          <div className={styles.dots} aria-label={`Step ${step} of 3`}>
            <span
              className={styles.dotIndicator}
              style={{ transform: `translateX(${(step - 1) * 21}px)` }}
              aria-hidden="true"
            />
            {[1, 2, 3].map((idx) => (
              <span key={idx} className={styles.dotSlot}>
                <span className={`${styles.dot} ${idx === step ? styles.dotCurrent : ''}`} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
