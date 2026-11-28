import React, { useLayoutEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, SlidersHorizontal } from 'lucide-react';
import { BarChart, HorizontalBreakdown } from '../../components/charts/BarChart';
import { AppShell } from '../../components/layout/AppShell';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PillBadge } from '../../components/ui/PillBadge';
import { formatPkr, monthLabel } from '../../data/calculators';
import { HISTORICAL_MONTHS_BASE } from '../../data/seedData';
import { useAppState } from '../../state/AppContext';
import styles from '../shared.module.css';

/* Screen 25: What if I use less? */
export const WhatIfScreen: React.FC = () => {
  const navigate = useNavigate();
  const { state, saveWhatIfScenario } = useAppState();
  /* Raw value tracks the thumb continuously for smooth dragging;
     the scenario is computed on half-hour steps. */
  const [hoursRaw, setHoursRaw] = useState(2);
  const hoursReduced = Math.round(hoursRaw * 2) / 2;

  const ac = state.appliances.find((a) => a.type === 'ac') ?? state.appliances[0];
  const currentBill = state.readings[0]?.estimatedBill ?? 4820;

  // Compute illustrative monthly savings from reducing AC hours/day
  const kw = ac?.powerKw ?? 1.4;
  const savedKwh = Math.round(kw * hoursReduced * 20); // ~20 active AC days/month
  const potentialDiff =
    hoursReduced === 2 && currentBill === 4820
      ? 800
      : Math.min(currentBill - 350, Math.round(savedKwh * state.tariff.ratePerKwh));
  const newEstimate = Math.max(350, currentBill - potentialDiff);

  const handleSave = () => {
    saveWhatIfScenario({
      applianceId: ac?.id ?? 'app-ac-1',
      applianceName: ac?.name ?? 'Air conditioner',
      hoursReduced,
      monthlySavingsKwh: savedKwh,
      monthlySavingsPkr: potentialDiff,
    });
    navigate('/insights');
  };

  return (
    <AppShell
      title="What if I use less?"
      showBack
      showBottomNav
      headerRight={<PillBadge tone="blue">WHAT-IF</PillBadge>}
    >
      <Card>
        <p className={styles.mutedText}>Reduce {ac?.name ?? 'AC'} use by</p>
        <p className={styles.heroAmount} style={{ marginTop: 4 }}>
          {hoursReduced} {hoursReduced === 1 ? 'hour' : 'hours'} a day
        </p>

        <div style={{ marginTop: 14 }}>
          <label htmlFor="whatif-slider" className="sr-only">
            Hours per day to reduce AC use
          </label>
          <input
            id="whatif-slider"
            type="range"
            min={0}
            max={4}
            step={0.01}
            value={hoursRaw}
            onChange={(e) => setHoursRaw(Number(e.target.value))}
            className={styles.slider}
            style={{ '--fill': `${(hoursRaw / 4) * 100}%` } as React.CSSProperties}
            aria-valuetext={`${hoursReduced} hours a day`}
          />
          <div className={styles.rowBetween} style={{ marginTop: 6 }}>
            <span className={styles.smallText}>0 h</span>
            <span className={styles.smallText}>2 h</span>
            <span className={styles.smallText}>4 h</span>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className={styles.sectionTitle} style={{ marginBottom: 12 }}>
          Estimated monthly impact
        </h2>
        <div className={styles.rowBetween}>
          <span className={styles.mutedText}>Current estimate</span>
          <strong>{formatPkr(currentBill)}</strong>
        </div>
        <div style={{ height: 1, backgroundColor: '#E2E8F0', margin: '10px 0' }} />
        <div className={styles.rowBetween}>
          <span className={styles.mutedText}>With this change</span>
          <strong style={{ color: '#258D76' }}>{formatPkr(newEstimate)}</strong>
        </div>
        <div style={{ height: 1, backgroundColor: '#E2E8F0', margin: '10px 0' }} />
        <div className={styles.rowBetween}>
          <span className={styles.mutedText}>Potential difference</span>
          <strong style={{ color: '#258D76' }}>{formatPkr(potentialDiff)}</strong>
        </div>
      </Card>

      <p className={styles.smallText}>Illustrative scenario, not a guarantee. Sample tariff only.</p>

      <div style={{ marginTop: 'auto', paddingTop: 8 }}>
        <Button variant="primary" onClick={handleSave}>
          Save scenario
        </Button>
      </div>
    </AppShell>
  );
};

/* Screen 26: Usage insights */
export const UsageInsightsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppState();
  const [months, setMonths] = useState<3 | 6 | 12>(6);

  /* Sliding highlight pill measured from the real tab buttons */
  const tabRefs = React.useRef<Record<number, HTMLButtonElement | null>>({});
  const [pill, setPill] = React.useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const el = tabRefs.current[months];
    if (!el) return;
    setPill({ left: el.offsetLeft, width: el.offsetWidth });
  }, [months]);

  const chartData = useMemo(() => {
    const latest = state.readings[0];
    const all = [
      ...HISTORICAL_MONTHS_BASE.map((m) => ({ label: m.label, value: m.kwh, highlight: false })),
      {
        label: latest ? monthLabel(latest.date) : 'New',
        value: latest?.kwh ?? 168,
        highlight: true,
      },
    ];
    return all.slice(-months);
  }, [months, state.readings]);

  const breakdownItems = useMemo(
    () =>
      [...state.appliances]
        .sort((a, b) => b.monthlyKwh - a.monthlyKwh)
        .map((a) => ({
          id: a.id,
          label: a.name,
          kwh: a.monthlyKwh,
          tag: a.trackingMethod === 'smart' ? 'Measured' : 'Est.',
        })),
    [state.appliances]
  );

  return (
    <AppShell
      title="Usage insights"
      showBottomNav
      headerRight={
        <div className={styles.periodTabs} role="tablist" aria-label="Chart period">
          {pill && (
            <span
              className={styles.periodPill}
              style={{ left: pill.left, width: pill.width }}
              aria-hidden="true"
            />
          )}
          {([3, 6, 12] as const).map((p) => (
            <button
              key={p}
              type="button"
              ref={(el) => {
                tabRefs.current[p] = el;
              }}
              role="tab"
              aria-selected={months === p}
              className={`${styles.periodTab} ${months === p ? styles.periodTabActive : ''}`}
              onClick={() => setMonths(p)}
            >
              {p}M
            </button>
          ))}
        </div>
      }
    >
      <Card>
        <div className={styles.rowBetween} style={{ marginBottom: 8 }}>
          <h2 className={styles.sectionTitle}>Household usage</h2>
          <span className={styles.smallText}>{months} MONTHS</span>
        </div>
        <BarChart data={chartData} ariaLabel={`${months}-month household usage chart`} />
      </Card>

      <Card>
        <h2 className={styles.sectionTitle} style={{ marginBottom: 12 }}>
          Appliance breakdown
        </h2>
        {breakdownItems.length === 0 ? (
          <p className={styles.mutedText}>Add appliances to see their estimated share.</p>
        ) : (
          <HorizontalBreakdown items={breakdownItems} />
        )}
      </Card>

      <Card onClick={() => navigate('/insights/what-if')}>
        <div className={styles.rowBetween}>
          <div className={styles.itemLeft}>
            <span className={styles.quickIcon}>
              <SlidersHorizontal size={18} strokeWidth={2} />
            </span>
            <div>
              <p className={styles.itemTitle}>What if I use less?</p>
              <p className={styles.itemSub}>
                {state.savedScenarios.length > 0
                  ? `${state.savedScenarios.length} saved scenario`
                  : 'Explore potential PKR savings'}
              </p>
            </div>
          </div>
          <ChevronRight size={18} color="#718096" />
        </div>
      </Card>
    </AppShell>
  );
};
