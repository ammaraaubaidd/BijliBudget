import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Gauge,
  Info,
  Loader2,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/Dialog';
import { InputField, SelectField } from '../../components/ui/InputField';
import { NoticeBox } from '../../components/ui/NoticeBox';
import { PillBadge } from '../../components/ui/PillBadge';
import {
  calculateBillBreakdown,
  formatDisplayDate,
  formatPkr,
  validateMeterReading,
} from '../../data/calculators';
import { PAKISTAN_PROVIDERS } from '../../data/seedData';
import { useAppState } from '../../state/AppContext';
import styles from './setup.module.css';

/* Screen 05: Set up your home */
const OTHER_PROVIDER = 'Other (enter manually)';
const PROVIDER_OPTIONS = [...PAKISTAN_PROVIDERS, OTHER_PROVIDER];

export const HomeSetupScreen: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateHousehold } = useAppState();

  const savedProviderInList = (PAKISTAN_PROVIDERS as string[]).includes(state.household.provider);
  const [name, setName] = useState(state.household.name);
  const [provider, setProvider] = useState(
    savedProviderInList ? state.household.provider : OTHER_PROVIDER
  );
  const [customProvider, setCustomProvider] = useState(
    savedProviderInList ? '' : state.household.provider
  );
  const [size, setSize] = useState(String(state.household.size));
  const [nameErr, setNameErr] = useState<string>();
  const [providerErr, setProviderErr] = useState<string>();
  const [sizeErr, setSizeErr] = useState<string>();
  const [confirmLeave, setConfirmLeave] = useState(false);

  const isDirty =
    name !== state.household.name ||
    provider !== state.household.provider ||
    Number(size) !== state.household.size;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let ok = true;
    if (!name.trim()) {
      setNameErr('Enter a name for your home (e.g. My home).');
      ok = false;
    } else {
      setNameErr(undefined);
    }
    let finalProvider = provider;
    if (provider === OTHER_PROVIDER) {
      if (!customProvider.trim()) {
        setProviderErr('Enter your provider name, or pick one from the demo list.');
        ok = false;
      } else {
        finalProvider = customProvider.trim();
        setProviderErr(undefined);
      }
    }
    const parsedSize = Number(size);
    if (!Number.isInteger(parsedSize) || parsedSize < 1 || parsedSize > 30) {
      setSizeErr('Enter a household size between 1 and 30 people.');
      ok = false;
    } else {
      setSizeErr(undefined);
    }
    if (!ok) return;
    updateHousehold({ name: name.trim(), provider: finalProvider, size: parsedSize });
    navigate('/setup/tariff');
  };

  return (
    <AppShell
      title="Set up your home"
      showBack
      onBack={() => (isDirty ? setConfirmLeave(true) : navigate(-1))}
      headerRight={<PillBadge tone="blue">STEP 1 OF 3</PillBadge>}
    >
      <form className={styles.formStack} onSubmit={handleSubmit} noValidate>
        <h2 className={styles.sectionTitle}>Your home details</h2>
        <InputField
          label="Home name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="My home"
          error={nameErr}
        />
        <SelectField
          label="Electricity provider"
          value={provider}
          onChange={(e) => {
            setProvider(e.target.value);
            if (providerErr) setProviderErr(undefined);
          }}
          options={PROVIDER_OPTIONS}
          hint="Demo list of common providers — pick Other to type yours."
          error={providerErr}
        />
        {provider === OTHER_PROVIDER && (
          <InputField
            label="Your provider"
            value={customProvider}
            onChange={(e) => {
              setCustomProvider(e.target.value);
              if (providerErr) setProviderErr(undefined);
            }}
            placeholder="e.g. TESCO (Taxila)"
            error={providerErr}
          />
        )}
        <InputField
          label="Household size"
          type="number"
          min={1}
          max={30}
          value={size}
          onChange={(e) => setSize(e.target.value)}
          suffix="people"
          error={sizeErr}
        />
        <NoticeBox tone="blue" icon={<Info size={16} strokeWidth={2} color="#2F63F2" />}>
          Your details stay in this prototype. You can update them later.
        </NoticeBox>
        <div className={styles.actionsBottom}>
          <Button type="submit" variant="primary">
            Continue
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmLeave}
        title="Discard home changes?"
        body="You have unsaved edits to your home details. Going back will discard them."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        confirmVariant="danger"
        onConfirm={() => {
          setConfirmLeave(false);
          navigate(-1);
        }}
        onCancel={() => setConfirmLeave(false)}
      />
    </AppShell>
  );
};

/* Screen 06: Choose your tariff */
export const TariffSetupScreen: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateTariff } = useAppState();

  const [planType, setPlanType] = useState(state.tariff.planType);
  const [rate, setRate] = useState(String(state.tariff.ratePerKwh));
  const [fixed, setFixed] = useState(String(state.tariff.fixedCharges));
  const [rateErr, setRateErr] = useState<string>();
  const [fixedErr, setFixedErr] = useState<string>();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedRate = Number(rate);
    const parsedFixed = Number(fixed);
    let ok = true;
    if (!Number.isFinite(parsedRate) || parsedRate <= 0 || parsedRate > 200) {
      setRateErr('Enter a valid sample rate (PKR 1 to 200 per kWh).');
      ok = false;
    } else {
      setRateErr(undefined);
    }
    if (!Number.isFinite(parsedFixed) || parsedFixed < 0 || parsedFixed > 10000) {
      setFixedErr('Enter fixed charges between PKR 0 and 10,000.');
      ok = false;
    } else {
      setFixedErr(undefined);
    }
    if (!ok) return;

    updateTariff({ planType, ratePerKwh: parsedRate, fixedCharges: parsedFixed });
    navigate('/setup/tracking');
  };

  return (
    <AppShell
      title="Choose your tariff"
      showBack
      headerRight={<PillBadge tone="blue">STEP 2 OF 3</PillBadge>}
    >
      <form className={styles.formStack} onSubmit={handleSubmit} noValidate>
        <h2 className={styles.sectionTitle}>Tariff for estimating</h2>
        <SelectField
          label="Plan type"
          value={planType}
          onChange={(e) => setPlanType(e.target.value)}
          options={['Residential - sample', 'Protected slab - sample', 'Time-of-use - sample']}
        />
        <InputField
          label="Rate per unit"
          type="number"
          step="0.5"
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          suffix="PKR / kWh"
          error={rateErr}
        />
        <InputField
          label="Fixed charges"
          type="number"
          value={fixed}
          onChange={(e) => setFixed(e.target.value)}
          suffix="PKR / mo"
          error={fixedErr}
        />
        <NoticeBox tone="amber" icon={<Zap size={16} strokeWidth={2} color="#AB6A0A" />}>
          <strong>Sample tariff only.</strong> Your utility bill may differ.
        </NoticeBox>
        <div className={styles.actionsBottom}>
          <Button type="submit" variant="primary">
            Save tariff
          </Button>
        </div>
      </form>
    </AppShell>
  );
};

/* Screen 07: Choose how to track */
export const TrackingChoiceScreen: React.FC = () => {
  const navigate = useNavigate();
  const { setTrackingMode } = useAppState();

  return (
    <AppShell
      title="Choose how to track"
      showBack
      headerRight={<PillBadge tone="blue">STEP 3 OF 3</PillBadge>}
    >
      <p className={styles.subCopy}>How would you like to start?</p>

      <Card
        onClick={() => {
          setTrackingMode('manual', false);
          navigate('/setup/meter');
        }}
      >
        <div className={styles.choiceCard}>
          <div className={styles.choiceLeft}>
            <div className={styles.iconCircle}>
              <Gauge size={22} strokeWidth={2} />
            </div>
            <div>
              <p className={styles.choiceTitle}>Enter a meter reading</p>
              <p className={styles.choiceDesc}>
                Works with any home meter. You can update it anytime.
              </p>
            </div>
          </div>
          <ArrowRight size={18} color="#718096" />
        </div>
      </Card>

      <Card
        onClick={() => {
          setTrackingMode('monitor', false);
          navigate('/setup/monitor');
        }}
      >
        <div className={styles.choiceCard}>
          <div className={styles.choiceLeft}>
            <div className={styles.iconCircle}>
              <Wifi size={22} strokeWidth={2} />
            </div>
            <div>
              <p className={styles.choiceTitle}>Connect a monitor</p>
              <p className={styles.choiceDesc}>For a compatible whole-home energy monitor.</p>
            </div>
          </div>
          <ArrowRight size={18} color="#718096" />
        </div>
      </Card>

      <NoticeBox tone="teal" icon={<Info size={16} strokeWidth={2} color="#258D76" />}>
        <strong>Manual entry stays available.</strong> Even if you connect a device.
      </NoticeBox>

      <div className={styles.actionsBottom}>
        <Button
          variant="secondary"
          onClick={() => {
            setTrackingMode('manual', false);
            navigate('/setup/meter');
          }}
        >
          Continue with reading
        </Button>
      </div>
    </AppShell>
  );
};

/* Screen 08: Enter meter reading */
export const SetupMeterScreen: React.FC = () => {
  const navigate = useNavigate();
  const [prevReading, setPrevReading] = useState('12450');
  const [prevDate, setPrevDate] = useState('2026-10-01');
  const [currReading, setCurrReading] = useState('12618');
  const [currDate, setCurrDate] = useState('2026-10-28');
  const [error, setError] = useState<string>();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prevNum = Number(prevReading.replace(/,/g, ''));
    if (!Number.isFinite(prevNum) || prevNum < 0) {
      setError('Previous reading must be zero or a positive number.');
      return;
    }
    const check = validateMeterReading(currReading, prevNum, currDate);
    if (!check.valid || check.parsed === undefined) {
      setError(check.error);
      return;
    }
    setError(undefined);
    navigate('/setup/review', {
      state: {
        previousReading: prevNum,
        previousDate: prevDate,
        currentReading: check.parsed,
        currentDate: currDate,
        kwh: check.parsed - prevNum,
        warning: check.warning,
      },
    });
  };

  return (
    <AppShell
      title="Enter meter reading"
      showBack
      headerRight={<PillBadge tone="blue">WHOLE-HOME</PillBadge>}
    >
      <p className={styles.subCopy}>Copy digits from your meter.</p>
      <form className={styles.formStack} onSubmit={handleSubmit} noValidate>
        <InputField
          label="Previous reading"
          type="text"
          inputMode="numeric"
          value={prevReading}
          onChange={(e) => setPrevReading(e.target.value)}
          suffix="units"
        />
        <InputField
          label="Previous reading date"
          type="date"
          value={prevDate}
          onChange={(e) => setPrevDate(e.target.value)}
        />
        <InputField
          label="Current reading"
          type="text"
          inputMode="numeric"
          value={currReading}
          onChange={(e) => {
            setCurrReading(e.target.value);
            if (error) setError(undefined);
          }}
          suffix="units"
          error={error}
        />
        <InputField
          label="Reading date"
          type="date"
          value={currDate}
          onChange={(e) => setCurrDate(e.target.value)}
        />
        <div className={styles.actionsBottom}>
          <Button type="submit" variant="primary">
            Review usage
          </Button>
        </div>
      </form>
    </AppShell>
  );
};

/* Screen 09: Review your usage */
export const ReviewUsageScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { saveReading } = useAppState();

  const draft = (location.state as {
    previousReading?: number;
    previousDate?: string;
    currentReading?: number;
    currentDate?: string;
    kwh?: number;
    warning?: string;
  }) ?? {
    previousReading: 12450,
    previousDate: '2026-10-01',
    currentReading: 12618,
    currentDate: '2026-10-28',
    kwh: 168,
  };

  const prevVal = draft.previousReading ?? 12450;
  const currVal = draft.currentReading ?? 12618;
  const kwh = draft.kwh ?? Math.max(0, currVal - prevVal);
  const currDate = draft.currentDate ?? '2026-10-28';

  const handleSaveOnly = () => {
    const ok = saveReading({
      date: currDate,
      previousReading: prevVal,
      currentReading: currVal,
      source: 'manual',
    });
    if (ok) {
      navigate('/setup/estimate', { state: { kwh, dateLabel: formatDisplayDate(currDate) } });
    }
  };

  return (
    <AppShell
      title="Review your usage"
      showBack
      headerRight={<PillBadge tone="blue">READING CHECK</PillBadge>}
    >
      <div>
        <p className={styles.subCopy}>This period&apos;s usage</p>
        <p className={styles.heroNumber}>{kwh.toLocaleString()} kWh</p>
      </div>

      {draft.warning ? (
        <NoticeBox tone="amber" icon={<AlertTriangle size={16} color="#AB6A0A" />}>
          {draft.warning}
        </NoticeBox>
      ) : (
        <NoticeBox tone="teal" icon={<CheckCircle2 size={16} color="#258D76" />}>
          <strong>Reading looks consistent.</strong> Compared with your previous entry.
        </NoticeBox>
      )}

      <Card>
        <div className={styles.rowBetween}>
          <div>
            <p className={styles.choiceDesc}>Previous: {prevVal.toLocaleString()} units</p>
            <p className={styles.choiceTitle}>Current: {currVal.toLocaleString()} units</p>
          </div>
          <Button variant="ghost" inline onClick={() => navigate('/setup/meter')}>
            Edit
          </Button>
        </div>
      </Card>

      <div className={styles.actionsBottom}>
        <Button
          variant="primary"
          onClick={() =>
            navigate('/setup/estimate', {
              state: {
                kwh,
                dateLabel: `${formatDisplayDate(draft.previousDate ?? '2026-10-01')} – ${formatDisplayDate(currDate)}`,
                previousReading: prevVal,
                currentReading: currVal,
                currentDate: currDate,
              },
            })
          }
        >
          View cost estimate
        </Button>
        <Button variant="ghost" onClick={handleSaveOnly}>
          Save reading
        </Button>
      </div>
    </AppShell>
  );
};

/* Screen 10: Find a monitor (simulated discovery) */
export const FindMonitorScreen: React.FC = () => {
  const navigate = useNavigate();
  const [simState, setSimState] = useState<'searching' | 'found' | 'none'>('searching');

  useEffect(() => {
    if (simState !== 'searching') return;
    const t = window.setTimeout(() => setSimState('found'), 750);
    return () => window.clearTimeout(t);
  }, [simState]);

  return (
    <AppShell
      title="Find a monitor"
      showBack
      headerRight={<PillBadge tone="blue">DEVICE DISCOVERY</PillBadge>}
    >
      <div className={styles.bigCircle}>
        {simState === 'none' ? (
          <WifiOff size={32} strokeWidth={2} />
        ) : (
          <Wifi size={32} strokeWidth={2} />
        )}
      </div>

      <div style={{ textAlign: 'center' }}>
        <h2 className={styles.sectionTitle}>
          {simState === 'searching'
            ? 'Looking for a monitor...'
            : simState === 'found'
            ? 'Compatible monitor found'
            : 'No compatible monitor found'}
        </h2>
        <p className={styles.subCopy}>
          {simState === 'none'
            ? 'Make sure your sample monitor is powered on, or use manual meter readings.'
            : 'Keep it powered on and nearby. (Simulated demo discovery)'}
        </p>
      </div>

      {simState === 'found' && (
        <Card>
          <div className={styles.rowBetween}>
            <div className={styles.choiceLeft}>
              <div className={styles.iconCircle}>
                <Cpu size={20} strokeWidth={2} />
              </div>
              <div>
                <p className={styles.choiceTitle}>Home energy monitor</p>
                <p className={styles.choiceDesc}>Compatible sample device</p>
              </div>
            </div>
            <PillBadge tone="teal">FOUND</PillBadge>
          </div>
        </Card>
      )}

      {simState === 'none' && (
        <NoticeBox tone="amber" icon={<AlertTriangle size={16} color="#AB6A0A" />}>
          No monitor detected nearby. You can retry discovery or continue with manual meter entry.
        </NoticeBox>
      )}

      <div className={styles.demoControls} aria-label="Simulator state controls">
        <button
          type="button"
          className={`${styles.demoChip} ${simState === 'found' ? styles.demoChipActive : ''}`}
          onClick={() => setSimState('found')}
        >
          Demo: Found
        </button>
        <button
          type="button"
          className={`${styles.demoChip} ${simState === 'none' ? styles.demoChipActive : ''}`}
          onClick={() => setSimState('none')}
        >
          Demo: No device
        </button>
      </div>

      <div className={styles.actionsBottom}>
        {simState === 'found' ? (
          <Button variant="primary" onClick={() => navigate('/setup/pairing')}>
            Select device
          </Button>
        ) : simState === 'none' ? (
          <Button variant="primary" onClick={() => setSimState('searching')}>
            Retry search
          </Button>
        ) : (
          <Button variant="primary" disabled>
            Searching...
          </Button>
        )}
        <Button variant="ghost" onClick={() => navigate('/setup/meter')}>
          No monitor? Continue with a meter reading.
        </Button>
      </div>
    </AppShell>
  );
};

/* Screen 11: Pairing progress */
export const PairingProgressScreen: React.FC = () => {
  const navigate = useNavigate();
  const { setTrackingMode, showToast } = useAppState();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (timedOut) return;
    const t1 = window.setTimeout(() => setStep(2), 700);
    const t2 = window.setTimeout(() => setStep(3), 1500);
    const t3 = window.setTimeout(() => {
      setTrackingMode('monitor', true);
      showToast({ tone: 'success', message: 'Sample monitor connected.' });
      navigate('/setup/estimate', { state: { kwh: 168, source: 'monitor' } });
    }, 2300);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [timedOut, navigate, setTrackingMode, showToast]);

  const pct = timedOut ? 45 : step === 1 ? 35 : step === 2 ? 70 : 100;

  return (
    <AppShell
      title="Pairing progress"
      showBack
      headerRight={<PillBadge tone="blue">CONNECTING</PillBadge>}
    >
      <div className={styles.bigCircle}>
        {timedOut ? (
          <AlertTriangle size={30} color="#AB6A0A" />
        ) : (
          <Loader2 size={30} strokeWidth={2} />
        )}
      </div>

      <div style={{ textAlign: 'center' }}>
        <h2 className={styles.sectionTitle}>
          {timedOut ? 'Connection timed out' : 'Connecting to monitor...'}
        </h2>
        <p className={styles.subCopy}>
          {timedOut
            ? 'Could not reach the sample monitor. Retry or switch to manual meter readings.'
            : 'This usually takes a few seconds.'}
        </p>
      </div>

      <div className={styles.progressTrack} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className={styles.progressFill} style={{ width: `${pct}%` }} />
      </div>

      <div className={styles.stepList}>
        <div className={styles.stepRow}>
          <CheckCircle2 size={18} color="#258D76" />
          <span>1. Device selected</span>
        </div>
        <div className={styles.stepRow}>
          <CheckCircle2 size={18} color={step >= 2 && !timedOut ? '#258D76' : '#CBD5E1'} />
          <span>2. Joining secure connection</span>
        </div>
        <div className={styles.stepRow}>
          <CheckCircle2 size={18} color={step >= 3 && !timedOut ? '#258D76' : '#CBD5E1'} />
          <span>3. Checking first reading</span>
        </div>
      </div>

      <NoticeBox tone="blue" icon={<Info size={16} color="#2F63F2" />}>
        You can cancel and use manual readings at any time.
      </NoticeBox>

      <div className={styles.demoControls}>
        <button
          type="button"
          className={`${styles.demoChip} ${timedOut ? styles.demoChipActive : ''}`}
          onClick={() => setTimedOut((v) => !v)}
        >
          {timedOut ? 'Demo: Timeout active' : 'Demo: Simulate timeout'}
        </button>
      </div>

      <div className={styles.actionsBottom}>
        {timedOut ? (
          <>
            <Button
              variant="primary"
              onClick={() => {
                setTimedOut(false);
                setStep(1);
              }}
            >
              Retry connection
            </Button>
            <Button variant="secondary" onClick={() => navigate('/setup/meter')}>
              Use manual meter reading
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={() => navigate('/setup/tracking')}>
            Cancel connection
          </Button>
        )}
      </div>
    </AppShell>
  );
};

/* Screen 12: Estimate breakdown */
export const EstimateBreakdownScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, completeSetup, saveReading } = useAppState();

  const routeState = location.state as {
    kwh?: number;
    dateLabel?: string;
    previousReading?: number;
    currentReading?: number;
    currentDate?: string;
    source?: 'manual' | 'monitor';
  } | null;

  const kwh = routeState?.kwh ?? 168;
  const breakdown = useMemo(
    () => calculateBillBreakdown(kwh, state.tariff),
    [kwh, state.tariff]
  );

  const handleFinish = () => {
    if (routeState?.currentReading !== undefined && routeState?.previousReading !== undefined) {
      saveReading({
        date: routeState.currentDate ?? '2026-10-28',
        previousReading: routeState.previousReading,
        currentReading: routeState.currentReading,
        source: routeState.source ?? state.trackingMode,
      });
    }
    completeSetup();
    navigate('/', { replace: true });
  };

  return (
    <AppShell
      title="Estimate breakdown"
      showBack
      headerRight={<PillBadge tone="blue">SAMPLE TARIFF</PillBadge>}
    >
      <div>
        <p className={styles.subCopy}>Estimated monthly bill</p>
        <p className={styles.heroNumber}>{formatPkr(breakdown.totalEstimatedBill)}</p>
        <p className={styles.subCopy}>
          Based on {breakdown.kwh.toLocaleString()} units · {routeState?.dateLabel ?? '1–28 Oct'}
        </p>
      </div>

      <NoticeBox tone="amber" icon={<Zap size={16} color="#AB6A0A" />}>
        <strong>Estimate only. Final bill may differ.</strong>
      </NoticeBox>

      <Card>
        <h2 className={styles.sectionTitle} style={{ marginBottom: 12 }}>
          Estimated breakdown
        </h2>
        <div className={styles.rowBetween}>
          <span className={styles.subCopy}>Energy charges</span>
          <strong>{formatPkr(breakdown.energyCharges)}</strong>
        </div>
        <div className={styles.divider} />
        <div className={styles.rowBetween}>
          <span className={styles.subCopy}>Fixed charges</span>
          <strong>{formatPkr(breakdown.fixedCharges)}</strong>
        </div>
        <div className={styles.divider} />
        <div className={styles.rowBetween}>
          <span className={styles.subCopy}>Taxes &amp; adjustments</span>
          <strong>{formatPkr(breakdown.taxesAndAdjustments)}</strong>
        </div>
      </Card>

      <p className={styles.subCopy}>Uses the sample tariff you selected ({state.tariff.planType}).</p>

      <div className={styles.actionsBottom}>
        <Button variant="primary" onClick={handleFinish}>
          Save and view home
        </Button>
      </div>
    </AppShell>
  );
};
