import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Gauge, PlugZap, SlidersHorizontal, Zap } from 'lucide-react';
import { BarChart } from '../../components/charts/BarChart';
import { AppShell } from '../../components/layout/AppShell';
import { Card } from '../../components/ui/Card';
import { PillBadge } from '../../components/ui/PillBadge';
import { formatPkr } from '../../data/calculators';
import { WEEKLY_SAMPLE_USAGE } from '../../data/seedData';
import { useAppState } from '../../state/AppContext';
import styles from '../shared.module.css';

/* Screen 13: Assalam-o-Alaikum! Overview Dashboard */
export const OverviewScreen: React.FC = () => {
  const navigate = useNavigate();
  const { state, replayOnboarding, resetDemoData } = useAppState();

  const latestReading = state.readings[0];
  const estimatedBill = latestReading?.estimatedBill ?? 4820;
  const units = latestReading?.kwh ?? 168;
  const target = state.budget.monthlyTargetPkr;
  const remaining = Math.max(0, target - estimatedBill);
  const pctUsed = Math.min(100, Math.round((estimatedBill / Math.max(target, 1)) * 100));
  const overThreshold = pctUsed >= state.budget.alertThresholdPct;

  return (
    <AppShell
      title="Assalam-o-Alaikum!"
      subtitle={`${state.household.name} · ${state.household.provider.split(' ')[0]}`}
      showBell
      showBottomNav
    >
      {/* Estimated Bill Card */}
      <section className={styles.heroCard} aria-label="Estimated monthly bill">
        <div className={styles.heroTop}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div>
              <PillBadge tone="blue">ESTIMATED BILL</PillBadge>
            </div>
            <p className={styles.heroAmount}>{formatPkr(estimatedBill)}</p>
            <p className={styles.mutedText}>
              {units.toLocaleString()} units · Sample tariff · Estimate only
            </p>
          </div>
          <div className={styles.boltBadge} aria-hidden="true">
            <Zap size={22} strokeWidth={2} />
          </div>
        </div>
      </section>

      {/* Monthly Budget Card */}
      <Card onClick={() => navigate('/budget')} ariaLabel="Open monthly budget settings">
        <div className={styles.rowBetween}>
          <div>
            <p className={styles.sectionTitle}>Monthly budget</p>
            <p className={styles.mutedText} style={{ marginTop: 2 }}>
              {estimatedBill <= target
                ? `${formatPkr(remaining)} left of ${formatPkr(target)}`
                : `${formatPkr(estimatedBill - target)} over ${formatPkr(target)}`}
            </p>
          </div>
          <ChevronRight size={18} color="#718096" />
        </div>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-valuenow={pctUsed}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Budget used: ${pctUsed}%`}
        >
          <div
            className={`${styles.progressFill} ${overThreshold ? styles.progressFillWarn : ''}`}
            style={{ width: `${pctUsed}%` }}
          />
        </div>
      </Card>

      {/* Usage this week */}
      <Card>
        <div className={styles.rowBetween} style={{ marginBottom: 8 }}>
          <h2 className={styles.sectionTitle}>Usage this week</h2>
          <span className={styles.smallText}>Sample daily kWh</span>
        </div>
        <BarChart
          data={WEEKLY_SAMPLE_USAGE.map((d) => ({
            label: d.label,
            value: d.kwh,
            highlight: d.highlight,
          }))}
          ariaLabel="Weekly electricity usage bar chart in kWh"
        />
      </Card>

      {/* Quick actions */}
      <div className={styles.quickGrid}>
        <button
          type="button"
          className={styles.quickCard}
          onClick={() => navigate('/readings/new')}
        >
          <span className={styles.quickIcon}>
            <Gauge size={19} strokeWidth={2} />
          </span>
          <span className={styles.quickLabel}>Add a reading</span>
        </button>
        <button
          type="button"
          className={styles.quickCard}
          onClick={() => navigate('/appliances/add')}
        >
          <span className={styles.quickIcon}>
            <PlugZap size={19} strokeWidth={2} />
          </span>
          <span className={styles.quickLabel}>Add appliance</span>
        </button>
      </div>

      {/* Quick link to What-If & Demo controls */}
      <Card onClick={() => navigate('/insights/what-if')}>
        <div className={styles.rowBetween}>
          <div className={styles.itemLeft}>
            <span className={styles.quickIcon}>
              <SlidersHorizontal size={18} strokeWidth={2} />
            </span>
            <div>
              <p className={styles.itemTitle}>What if I use less?</p>
              <p className={styles.itemSub}>Test AC hour changes before the bill arrives</p>
            </div>
          </div>
          <ChevronRight size={18} color="#718096" />
        </div>
      </Card>

      <div className={styles.demoFooter}>
        <span>Prototype · Sample data only</span>
        <div>
          <button
            type="button"
            className={styles.textBtn}
            onClick={() => {
              replayOnboarding();
              navigate('/welcome');
            }}
          >
            Replay intro
          </button>
          <button type="button" className={styles.textBtn} onClick={resetDemoData}>
            Reset demo
          </button>
        </div>
      </div>
    </AppShell>
  );
};
