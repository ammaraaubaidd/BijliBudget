import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, Calendar, ChevronRight, Gauge, Plus, Trash2 } from 'lucide-react';
import { BarChart } from '../../components/charts/BarChart';
import { AppShell } from '../../components/layout/AppShell';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/Dialog';
import { InputField } from '../../components/ui/InputField';
import { NoticeBox } from '../../components/ui/NoticeBox';
import { PillBadge } from '../../components/ui/PillBadge';
import { formatDisplayDate, formatPkr, validateMeterReading } from '../../data/calculators';
import { HISTORICAL_MONTHS_BASE } from '../../data/seedData';
import { useAppState } from '../../state/AppContext';
import styles from '../shared.module.css';

/* Screen 14: Usage history */
export const UsageHistoryScreen: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppState();

  const chartData = useMemo(() => {
    const latest = state.readings[0];
    const base = HISTORICAL_MONTHS_BASE.slice(-5).map((m) => ({
      label: m.label,
      value: m.kwh,
      highlight: false,
    }));
    if (latest) {
      base.push({ label: 'Nov', value: latest.kwh, highlight: true });
    }
    return base;
  }, [state.readings]);

  return (
    <AppShell
      title="Usage history"
      showBottomNav
      headerRight={<PillBadge tone="blue">LAST 6 MONTHS</PillBadge>}
    >
      <Card>
        <div className={styles.rowBetween} style={{ marginBottom: 8 }}>
          <h2 className={styles.sectionTitle}>Monthly usage</h2>
          <span className={styles.smallText}>kWh</span>
        </div>
        <BarChart data={chartData} ariaLabel="6-month household electricity usage chart" />
      </Card>

      <div className={styles.rowBetween}>
        <h2 className={styles.sectionTitle}>Recent readings</h2>
        <Button
          variant="soft"
          inline
          onClick={() => navigate('/readings/new')}
          style={{ minHeight: 36, padding: '6px 14px', fontSize: 13 }}
        >
          <Plus size={15} strokeWidth={2.5} /> Add reading
        </Button>
      </div>

      {state.readings.length === 0 ? (
        <Card>
          <div className={styles.emptyBox}>
            <Gauge size={32} color="#2F63F2" />
            <p className={styles.itemTitle}>No meter readings yet</p>
            <p className={styles.mutedText}>
              Add your latest meter digits to see monthly usage and an estimated PKR bill.
            </p>
            <Button variant="primary" onClick={() => navigate('/readings/new')}>
              Add first reading
            </Button>
          </div>
        </Card>
      ) : (
        <div className={styles.listStack}>
          {state.readings.map((r) => (
            <Card key={r.id} onClick={() => navigate(`/readings/${r.id}`)}>
              <div className={styles.itemRow}>
                <div>
                  <p className={styles.itemTitle}>{formatDisplayDate(r.date)}</p>
                  <p className={styles.itemSub}>
                    {r.kwh.toLocaleString()} kWh ·{' '}
                    {r.source === 'monitor' ? 'Monitor (demo)' : 'Manual entry'}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <PillBadge tone="blue">{`${formatPkr(r.estimatedBill)} est.`}</PillBadge>
                  <ChevronRight size={17} color="#718096" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
};

/* Screen 15: Reading details (Add / Edit) */
export const ReadingDetailsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { state, saveReading, deleteReading, setSimulateSaveError } = useAppState();

  const existing = id ? state.readings.find((r) => r.id === id) : undefined;
  const previousRef = existing
    ? existing.previousReading
    : state.readings[0]?.currentReading ?? 12450;
  const previousDateRef = state.readings[0]?.date ?? '2026-10-01';

  const [currentReading, setCurrentReading] = useState(
    existing ? String(existing.currentReading) : '12790'
  );
  const [date, setDate] = useState(existing ? existing.date : '2026-11-28');
  const [error, setError] = useState<string>();
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isDirty = existing
    ? currentReading !== String(existing.currentReading) || date !== existing.date
    : currentReading !== '12790';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateMeterReading(currentReading, previousRef, date);
    if (!check.valid || check.parsed === undefined) {
      setError(check.error);
      return;
    }
    setError(undefined);
    const ok = saveReading(
      {
        date,
        previousReading: previousRef,
        currentReading: check.parsed,
        source: existing?.source ?? 'manual',
      },
      existing?.id
    );
    if (ok) {
      navigate('/readings');
    }
  };

  return (
    <AppShell
      title="Reading details"
      showBack
      onBack={() => (isDirty ? setConfirmLeave(true) : navigate(-1))}
      headerRight={<PillBadge tone="blue">{existing ? 'EDIT READING' : 'NEW READING'}</PillBadge>}
    >
      <p className={styles.mutedText}>Check the meter digits.</p>

      <form className={styles.listStack} onSubmit={handleSave} noValidate>
        <InputField
          label="Current reading"
          type="text"
          inputMode="numeric"
          value={currentReading}
          onChange={(e) => {
            setCurrentReading(e.target.value);
            if (error) setError(undefined);
          }}
          suffix="units"
          error={error}
        />

        <InputField
          label="Reading date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <NoticeBox tone="blue" icon={<Calendar size={16} color="#2F63F2" />}>
          <div>
            <div style={{ fontSize: 12, color: '#718096' }}>Last saved reading</div>
            <strong>
              {previousRef.toLocaleString()} units · {formatDisplayDate(previousDateRef)}
            </strong>
          </div>
        </NoticeBox>

        {state.simulateSaveError && (
          <NoticeBox tone="danger" icon={<AlertTriangle size={16} color="#C53030" />}>
            Simulated save failure is active. Saving will trigger a retry toast.
          </NoticeBox>
        )}

        <div className={styles.demoFooter}>
          <span>Test error recovery:</span>
          <button
            type="button"
            className={styles.textBtn}
            onClick={() => setSimulateSaveError(!state.simulateSaveError)}
          >
            {state.simulateSaveError ? 'Disable save error' : 'Simulate save error'}
          </button>
        </div>

        <Button type="submit" variant="primary" style={{ marginTop: 8 }}>
          {existing ? 'Save changes' : 'Save reading'}
        </Button>

        {existing && (
          <Button
            variant="ghost"
            onClick={() => setConfirmDelete(true)}
            style={{ color: '#C53030' }}
          >
            <Trash2 size={16} /> Delete reading
          </Button>
        )}

        <Button variant="ghost" onClick={() => (isDirty ? setConfirmLeave(true) : navigate(-1))}>
          Cancel
        </Button>
      </form>

      <ConfirmDialog
        open={confirmLeave}
        title="Discard unsaved reading?"
        body="Your entered meter digits have not been saved yet."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        confirmVariant="danger"
        onConfirm={() => {
          setConfirmLeave(false);
          navigate(-1);
        }}
        onCancel={() => setConfirmLeave(false)}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this meter reading?"
        body="This will remove the reading from your usage history. You can undo right after."
        confirmLabel="Delete reading"
        confirmVariant="danger"
        onConfirm={() => {
          if (existing) deleteReading(existing.id);
          setConfirmDelete(false);
          navigate('/readings');
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </AppShell>
  );
};
