import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  Fan,
  Info,
  Loader2,
  PlugZap,
  Refrigerator,
  Snowflake,
  Trash2,
  WashingMachine,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/Dialog';
import { InputField } from '../../components/ui/InputField';
import { NoticeBox } from '../../components/ui/NoticeBox';
import { PillBadge } from '../../components/ui/PillBadge';
import {
  calculateApplianceMonthlyKwh,
  calculateApplianceMonthlyPkr,
  formatPkr,
} from '../../data/calculators';
import { useAppState } from '../../state/AppContext';
import { ApplianceType } from '../../types/energy';
import styles from '../shared.module.css';

const APPLIANCE_META: Record<
  ApplianceType,
  { label: string; defaultName: string; defaultKw: number; defaultHours: number; icon: React.ReactNode }
> = {
  ac: {
    label: 'Air conditioner',
    defaultName: 'Living room AC',
    defaultKw: 1.5,
    defaultHours: 6,
    icon: <Snowflake size={20} strokeWidth={2} />,
  },
  fan: {
    label: 'Fan',
    defaultName: 'Ceiling fan',
    defaultKw: 0.075,
    defaultHours: 10,
    icon: <Fan size={20} strokeWidth={2} />,
  },
  fridge: {
    label: 'Refrigerator',
    defaultName: 'Refrigerator',
    defaultKw: 0.13,
    defaultHours: 8,
    icon: <Refrigerator size={20} strokeWidth={2} />,
  },
  washer: {
    label: 'Washing machine',
    defaultName: 'Washing machine',
    defaultKw: 0.5,
    defaultHours: 1,
    icon: <WashingMachine size={20} strokeWidth={2} />,
  },
};

/* Screen 16: Your appliances */
export const ApplianceListScreen: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppState();

  return (
    <AppShell title="Your appliances" showBottomNav>
      <p className={styles.mutedText}>Your household devices</p>

      {state.appliances.length === 0 ? (
        <Card>
          <div className={styles.emptyBox}>
            <PlugZap size={32} color="#2F63F2" />
            <p className={styles.itemTitle}>No appliances tracked yet</p>
            <p className={styles.mutedText}>
              Add your AC, fan, refrigerator, or washing machine to estimate their share.
            </p>
            <Button variant="primary" onClick={() => navigate('/appliances/add')}>
              Add an appliance
            </Button>
          </div>
        </Card>
      ) : (
        <div className={styles.listStack}>
          {state.appliances.map((item) => {
            const meta = APPLIANCE_META[item.type];
            const isMeasured = item.trackingMethod === 'smart';
            return (
              <Card key={item.id} onClick={() => navigate(`/appliances/${item.id}`)}>
                <div className={styles.itemRow}>
                  <div className={styles.itemLeft}>
                    <span className={styles.quickIcon}>{meta.icon}</span>
                    <div>
                      <p className={styles.itemTitle}>{item.name}</p>
                      <p className={styles.itemSub}>
                        {isMeasured ? 'Measured (demo)' : 'Estimated'} · {item.monthlyKwh} kWh
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={18} color="#718096" />
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <div style={{ marginTop: 'auto', paddingTop: 12 }}>
        <Button variant="primary" onClick={() => navigate('/appliances/add')}>
          Add an appliance
        </Button>
      </div>
    </AppShell>
  );
};

/* Screen 17: Choose appliance */
export const ChooseApplianceScreen: React.FC = () => {
  const navigate = useNavigate();

  return (
    <AppShell title="Choose appliance" showBack showBottomNav>
      <p className={styles.mutedText}>What would you like to add?</p>

      <div className={styles.listStack}>
        {(Object.keys(APPLIANCE_META) as ApplianceType[]).map((type) => {
          const meta = APPLIANCE_META[type];
          return (
            <Card key={type} onClick={() => navigate(`/appliances/add/${type}/method`)}>
              <div className={styles.itemRow}>
                <div className={styles.itemLeft}>
                  <span className={styles.quickIcon}>{meta.icon}</span>
                  <p className={styles.itemTitle}>{meta.label}</p>
                </div>
                <ArrowRight size={18} color="#718096" />
              </div>
            </Card>
          );
        })}
      </div>

      <p className={styles.smallText}>You can add more appliance types later.</p>
    </AppShell>
  );
};

/* Screen 18: Track <Appliance> (Choose manual or smart tracking) */
export const ApplianceMethodScreen: React.FC = () => {
  const navigate = useNavigate();
  const { type } = useParams<{ type: ApplianceType }>();
  const safeType: ApplianceType = type && type in APPLIANCE_META ? type : 'ac';
  const meta = APPLIANCE_META[safeType];

  return (
    <AppShell
      title={`Track ${meta.label.toLowerCase()}`}
      showBack
      headerRight={<PillBadge tone="blue">{meta.label.toUpperCase()}</PillBadge>}
    >
      <p className={styles.mutedText}>Choose how to track this {meta.label.toLowerCase()}.</p>

      <Card onClick={() => navigate(`/appliances/add/${safeType}/manual`)}>
        <div className={styles.itemRow}>
          <div className={styles.itemLeft}>
            <span className={styles.quickIcon}>{meta.icon}</span>
            <div>
              <p className={styles.itemTitle}>Enter use manually</p>
              <p className={styles.itemSub}>
                Add power rating and daily hours. We&apos;ll label the result Estimated.
              </p>
            </div>
          </div>
          <ArrowRight size={18} color="#718096" />
        </div>
      </Card>

      <Card onClick={() => navigate(`/appliances/add/${safeType}/connect`)}>
        <div className={styles.itemRow}>
          <div className={styles.itemLeft}>
            <span className={styles.quickIcon}>
              <Wifi size={20} strokeWidth={2} />
            </span>
            <div>
              <p className={styles.itemTitle}>Connect a smart {meta.label.toLowerCase()}</p>
              <p className={styles.itemSub}>
                Available for compatible models. Connected usage can be Measured.
              </p>
            </div>
          </div>
          <ArrowRight size={18} color="#718096" />
        </div>
      </Card>

      <NoticeBox tone="blue" icon={<Info size={16} color="#2F63F2" />}>
        <strong>You can change your method later.</strong> Manual tracking is always available.
      </NoticeBox>
    </AppShell>
  );
};

/* Screen 19: Enter manual appliance details (Add or Edit) */
export const ManualApplianceScreen: React.FC = () => {
  const navigate = useNavigate();
  const { type, id } = useParams<{ type?: ApplianceType; id?: string }>();
  const { state, saveAppliance } = useAppState();

  const existing = id ? state.appliances.find((a) => a.id === id) : undefined;
  const safeType: ApplianceType =
    existing?.type ?? (type && type in APPLIANCE_META ? type : 'ac');
  const meta = APPLIANCE_META[safeType];

  const [name, setName] = useState(existing?.name ?? meta.defaultName);
  const [kw, setKw] = useState(String(existing?.powerKw ?? meta.defaultKw));
  const [hours, setHours] = useState(String(existing?.hoursPerDay ?? meta.defaultHours));
  const [days, setDays] = useState(String(existing?.daysPerMonth ?? 30));
  const [error, setError] = useState<string>();
  const [confirmLeave, setConfirmLeave] = useState(false);

  const parsedKw = Number(kw) || 0;
  const parsedHours = Number(hours) || 0;
  const parsedDays = Number(days) || 0;

  const estimatedKwh = useMemo(
    () => calculateApplianceMonthlyKwh(parsedKw, parsedHours, parsedDays),
    [parsedKw, parsedHours, parsedDays]
  );
  const estimatedPkr = useMemo(
    () => calculateApplianceMonthlyPkr(estimatedKwh, state.tariff),
    [estimatedKwh, state.tariff]
  );

  const isDirty = existing
    ? name !== existing.name ||
      parsedKw !== existing.powerKw ||
      parsedHours !== existing.hoursPerDay ||
      parsedDays !== existing.daysPerMonth
    : name !== meta.defaultName ||
      parsedKw !== meta.defaultKw ||
      parsedHours !== meta.defaultHours ||
      parsedDays !== 30;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Enter a name for this appliance.');
      return;
    }
    if (parsedKw <= 0 || parsedKw > 15) {
      setError('Power rating must be between 0.01 and 15 kW.');
      return;
    }
    if (parsedHours <= 0 || parsedHours > 24) {
      setError('Hours per day must be between 0.5 and 24 hours.');
      return;
    }
    if (parsedDays < 1 || parsedDays > 31) {
      setError('Days per month must be between 1 and 31 days.');
      return;
    }
    setError(undefined);
    const savedId = saveAppliance(
      {
        type: safeType,
        name: name.trim(),
        trackingMethod: 'manual',
        powerKw: parsedKw,
        hoursPerDay: parsedHours,
        daysPerMonth: parsedDays,
        monthlyKwh: estimatedKwh,
      },
      existing?.id
    );
    navigate(`/appliances/${savedId}`, { replace: true });
  };

  return (
    <AppShell
      title={existing ? `Edit ${existing.name}` : `Manual ${meta.label.toLowerCase()} details`}
      showBack
      onBack={() => (isDirty ? setConfirmLeave(true) : navigate(-1))}
      headerRight={<PillBadge tone="amber">ESTIMATED</PillBadge>}
    >
      <form className={styles.listStack} onSubmit={handleSubmit} noValidate>
        <InputField
          label="Appliance name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <InputField
          label="Power rating"
          type="number"
          step="0.05"
          value={kw}
          onChange={(e) => setKw(e.target.value)}
          suffix="kW"
        />
        <InputField
          label="Hours per day"
          type="number"
          step="0.5"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          suffix="hours"
        />
        <InputField
          label="Days per month"
          type="number"
          min={1}
          max={31}
          value={days}
          onChange={(e) => setDays(e.target.value)}
          suffix="days"
          error={error}
        />

        <NoticeBox tone="blue">
          <div className={styles.smallText}>
            Estimated monthly use ({parsedKw} kW × {parsedHours} h/day × {parsedDays} days)
          </div>
          <strong style={{ fontSize: 16 }}>
            {estimatedKwh} kWh · approx. {formatPkr(estimatedPkr)}
          </strong>
        </NoticeBox>

        <Button type="submit" variant="primary">
          Save appliance
        </Button>
      </form>

      <ConfirmDialog
        open={confirmLeave}
        title="Discard appliance changes?"
        body="You have unsaved appliance details. Going back will discard them."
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

/* Screen 20: Connect smart appliance (simulated) */
export const ConnectSmartApplianceScreen: React.FC = () => {
  const navigate = useNavigate();
  const { type } = useParams<{ type: ApplianceType }>();
  const { saveAppliance } = useAppState();
  const safeType: ApplianceType = type && type in APPLIANCE_META ? type : 'ac';
  const meta = APPLIANCE_META[safeType];

  const [simState, setSimState] = useState<'searching' | 'found' | 'none' | 'lost'>('searching');

  useEffect(() => {
    if (simState !== 'searching') return;
    const t = window.setTimeout(() => setSimState('found'), 750);
    return () => window.clearTimeout(t);
  }, [simState]);

  const handleConnect = () => {
    const kwh = calculateApplianceMonthlyKwh(meta.defaultKw, meta.defaultHours, 20);
    const id = saveAppliance({
      type: safeType,
      name: meta.defaultName,
      trackingMethod: 'smart',
      powerKw: meta.defaultKw,
      hoursPerDay: meta.defaultHours,
      daysPerMonth: 20,
      monthlyKwh: Math.round(kwh),
      connected: true,
    });
    navigate(`/appliances/${id}`, { replace: true });
  };

  return (
    <AppShell
      title={`Connect smart ${meta.label.toLowerCase()}`}
      showBack
      headerRight={<PillBadge tone="blue">COMPATIBLE MODELS</PillBadge>}
    >
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          backgroundColor: '#EEF4FF',
          color: '#2F63F2',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '8px auto',
        }}
      >
        {simState === 'none' || simState === 'lost' ? (
          <WifiOff size={30} />
        ) : simState === 'searching' ? (
          <Loader2 size={30} />
        ) : (
          <Wifi size={30} />
        )}
      </div>

      <div style={{ textAlign: 'center' }}>
        <h2 className={styles.sectionTitle}>
          {simState === 'searching'
            ? `Looking for your ${meta.label.toLowerCase()}...`
            : simState === 'found'
            ? `Supported ${meta.label.toLowerCase()} found`
            : simState === 'lost'
            ? 'Connection lost'
            : 'No compatible device found'}
        </h2>
        <p className={styles.mutedText}>
          {simState === 'lost'
            ? 'The sample device stopped responding. Retry or enter usage manually.'
            : 'Keep it powered on. (Simulated demo pairing)'}
        </p>
      </div>

      {simState === 'found' && (
        <Card>
          <div className={styles.rowBetween}>
            <div className={styles.itemLeft}>
              <span className={styles.quickIcon}>{meta.icon}</span>
              <div>
                <p className={styles.itemTitle}>Supported {meta.label} · sample</p>
                <p className={styles.itemSub}>Compatible model found</p>
              </div>
            </div>
            <PillBadge tone="teal">FOUND</PillBadge>
          </div>
          <div className={styles.progressTrack} style={{ marginTop: 14 }}>
            <div className={styles.progressFill} style={{ width: '100%' }} />
          </div>
          <p className={styles.smallText} style={{ marginTop: 8 }}>
            Device found · confirm to finish
          </p>
        </Card>
      )}

      {(simState === 'none' || simState === 'lost') && (
        <NoticeBox tone="amber" icon={<AlertTriangle size={16} color="#AB6A0A" />}>
          Manual tracking is always available if your device is not listed or disconnects.
        </NoticeBox>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button
          type="button"
          className={styles.textBtn}
          onClick={() => setSimState('found')}
        >
          Demo: Found
        </button>
        <button
          type="button"
          className={styles.textBtn}
          onClick={() => setSimState('none')}
        >
          Demo: No device
        </button>
        <button
          type="button"
          className={styles.textBtn}
          onClick={() => setSimState('lost')}
        >
          Demo: Connection loss
        </button>
      </div>

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {simState === 'found' ? (
          <Button variant="primary" onClick={handleConnect}>
            Connect device
          </Button>
        ) : (
          <Button variant="primary" onClick={() => setSimState('searching')}>
            Retry search
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={() => navigate(`/appliances/add/${safeType}/manual`)}
        >
          Enter use manually instead
        </Button>
      </div>
    </AppShell>
  );
};

/* Screen 21: Appliance details */
export const ApplianceDetailsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { state, deleteAppliance } = useAppState();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const appliance = state.appliances.find((a) => a.id === id);

  if (!appliance) {
    return (
      <AppShell title="Appliance not found" showBack showBottomNav>
        <Card>
          <p className={styles.mutedText}>This appliance may have been removed.</p>
          <Button variant="primary" onClick={() => navigate('/appliances')} style={{ marginTop: 12 }}>
            Back to appliances
          </Button>
        </Card>
      </AppShell>
    );
  }

  const meta = APPLIANCE_META[appliance.type];
  const isMeasured = appliance.trackingMethod === 'smart';
  const dailyAvg = Math.round((appliance.monthlyKwh / Math.max(appliance.daysPerMonth, 1)) * 10) / 10;

  return (
    <AppShell title={appliance.name} showBack showBottomNav>
      <Card>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <span className={styles.quickIcon} style={{ width: 52, height: 52, borderRadius: 18 }}>
            {meta.icon}
          </span>
          <h2 className={styles.itemTitle}>{appliance.name}</h2>
          <PillBadge tone={isMeasured ? 'teal' : 'amber'}>
            {isMeasured ? 'MEASURED USAGE (DEMO)' : 'ESTIMATED USAGE'}
          </PillBadge>
          <p className={styles.heroAmount}>{appliance.monthlyKwh} kWh</p>
          <p className={styles.smallText}>
            this month · {isMeasured ? 'simulated smart device' : 'sample estimate'}
          </p>
        </div>
      </Card>

      <Card>
        <div className={styles.rowBetween}>
          <span className={styles.mutedText}>Daily average</span>
          <strong>{dailyAvg} kWh</strong>
        </div>
        <div style={{ height: 1, backgroundColor: '#E2E8F0', margin: '10px 0' }} />
        <div className={styles.rowBetween}>
          <span className={styles.mutedText}>Tracking method</span>
          <strong>{isMeasured ? 'Smart device (demo)' : 'Manual entry'}</strong>
        </div>
        {!isMeasured && (
          <>
            <div style={{ height: 1, backgroundColor: '#E2E8F0', margin: '10px 0' }} />
            <div className={styles.rowBetween}>
              <span className={styles.mutedText}>Formula inputs</span>
              <strong>
                {appliance.powerKw} kW × {appliance.hoursPerDay} h × {appliance.daysPerMonth} d
              </strong>
            </div>
          </>
        )}
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Button variant="secondary" onClick={() => navigate(`/appliances/${appliance.id}/edit`)}>
          Edit appliance
        </Button>
        <Button
          variant="soft"
          onClick={() => navigate(`/appliances/add/${appliance.type}/method`)}
        >
          Change tracking
        </Button>
      </div>

      <Button
        variant="ghost"
        onClick={() => setConfirmDelete(true)}
        style={{ color: '#C53030' }}
      >
        <Trash2 size={16} /> Delete appliance
      </Button>

      <ConfirmDialog
        open={confirmDelete}
        title={`Delete ${appliance.name}?`}
        body="This will remove the appliance from your tracked list. You can undo right after."
        confirmLabel="Delete appliance"
        confirmVariant="danger"
        onConfirm={() => {
          deleteAppliance(appliance.id);
          setConfirmDelete(false);
          navigate('/appliances');
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </AppShell>
  );
};
