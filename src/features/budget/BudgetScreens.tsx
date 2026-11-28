import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCircle2, Sliders, WifiOff } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { InputField } from '../../components/ui/InputField';
import { NoticeBox } from '../../components/ui/NoticeBox';
import { PillBadge } from '../../components/ui/PillBadge';
import { Toggle } from '../../components/ui/Toggle';
import { formatPkr } from '../../data/calculators';
import { useAppState } from '../../state/AppContext';
import styles from '../shared.module.css';

/* Screen 22: Monthly budget */
export const MonthlyBudgetScreen: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateBudget } = useAppState();

  const [target, setTarget] = useState(String(state.budget.monthlyTargetPkr));
  const [threshold, setThreshold] = useState(state.budget.alertThresholdPct);
  const [error, setError] = useState<string>();

  const parsedTarget = Number(target) || 0;
  const headsUpAmount = Math.round((parsedTarget * threshold) / 100);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedTarget < 500 || parsedTarget > 500000) {
      setError('Enter a monthly target between PKR 500 and PKR 500,000.');
      return;
    }
    setError(undefined);
    updateBudget({ monthlyTargetPkr: parsedTarget, alertThresholdPct: threshold });
    navigate('/');
  };

  return (
    <AppShell title="Monthly budget" showBack>
      <form className={styles.listStack} onSubmit={handleSave} noValidate>
        <InputField
          label="Monthly target"
          type="number"
          value={target}
          onChange={(e) => {
            setTarget(e.target.value);
            if (error) setError(undefined);
          }}
          suffix="PKR"
          error={error}
        />

        <div>
          <p className={styles.sectionTitle} style={{ marginBottom: 10 }}>
            Alert me when estimate reaches
          </p>
          <div className={styles.pillGroup} role="radiogroup" aria-label="Alert threshold percentage">
            {[70, 80, 90, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                role="radio"
                aria-checked={threshold === pct}
                className={`${styles.pillOption} ${
                  threshold === pct ? styles.pillOptionActive : ''
                }`}
                onClick={() => setThreshold(pct)}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        <NoticeBox tone="blue" icon={<Bell size={16} color="#2F63F2" />}>
          You&apos;ll get a heads-up near <strong>{formatPkr(headsUpAmount)}</strong> projected use.
        </NoticeBox>

        <Button variant="soft" onClick={() => navigate('/alerts')}>
          <Sliders size={16} /> Manage alert preferences
        </Button>

        <Button type="submit" variant="primary" style={{ marginTop: 8 }}>
          Save budget
        </Button>
      </form>
    </AppShell>
  );
};

/* Screen 23: Alert preferences */
export const AlertPreferencesScreen: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateAlertPreferences } = useAppState();
  const [prefs, setPrefs] = useState(state.alertPreferences);

  const items: {
    key: keyof typeof prefs;
    title: string;
    desc: string;
  }[] = [
    {
      key: 'budgetNearing',
      title: 'Budget nearing limit',
      desc: `At ${state.budget.alertThresholdPct}% of budget`,
    },
    {
      key: 'readingReminder',
      title: 'Reading reminder',
      desc: 'On your chosen date',
    },
    {
      key: 'deviceDisconnected',
      title: 'Device disconnected',
      desc: 'When connection drops',
    },
    {
      key: 'weeklySummary',
      title: 'Weekly summary',
      desc: 'A short usage recap',
    },
  ];

  const handleSave = () => {
    updateAlertPreferences(prefs);
    navigate(-1);
  };

  return (
    <AppShell title="Alert preferences" showBack>
      <p className={styles.mutedText}>Choose useful reminders.</p>

      <div className={styles.listStack}>
        {items.map((item) => (
          <Card key={item.key}>
            <div className={styles.itemRow}>
              <div>
                <p className={styles.itemTitle}>{item.title}</p>
                <p className={styles.itemSub}>{item.desc}</p>
              </div>
              <Toggle
                label={item.title}
                checked={prefs[item.key]}
                onChange={(val) => setPrefs((prev) => ({ ...prev, [item.key]: val }))}
              />
            </div>
          </Card>
        ))}
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 12 }}>
        <Button variant="primary" onClick={handleSave}>
          Save preferences
        </Button>
      </div>
    </AppShell>
  );
};

/* Screen 24: Notifications */
export const NotificationsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { state, markNotificationRead, markAllNotificationsRead } = useAppState();

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const iconFor = (type: string) => {
    if (type === 'budget') return <Bell size={18} color="#2F63F2" />;
    if (type === 'reading') return <CheckCircle2 size={18} color="#258D76" />;
    return <WifiOff size={18} color="#AB6A0A" />;
  };

  return (
    <AppShell
      title="Notifications"
      showBack
      headerRight={
        unreadCount > 0 ? <PillBadge tone="blue">{`${unreadCount} NEW`}</PillBadge> : undefined
      }
    >
      {unreadCount > 0 && (
        <div className={styles.rowBetween}>
          <span className={styles.smallText}>Tap an item to open or mark read</span>
          <button type="button" className={styles.textBtn} onClick={markAllNotificationsRead}>
            Mark all read
          </button>
        </div>
      )}

      {state.notifications.length === 0 ? (
        <Card>
          <div className={styles.emptyBox}>
            <Bell size={32} color="#2F63F2" />
            <p className={styles.itemTitle}>You&apos;re all caught up</p>
            <p className={styles.mutedText}>Alerts about your budget and readings appear here.</p>
          </div>
        </Card>
      ) : (
        <div className={styles.listStack}>
          {state.notifications.map((n) => (
            <Card
              key={n.id}
              onClick={() => {
                markNotificationRead(n.id);
                if (n.targetRoute) navigate(n.targetRoute);
              }}
            >
              <div className={styles.itemRow}>
                <div className={styles.itemLeft}>
                  <span className={styles.quickIcon}>{iconFor(n.type)}</span>
                  <div>
                    <p className={styles.itemTitle} style={{ opacity: n.read ? 0.72 : 1 }}>
                      {n.title}
                    </p>
                    <p className={styles.itemSub}>{n.message}</p>
                    <p className={styles.smallText} style={{ marginTop: 4 }}>
                      {n.timestamp}
                    </p>
                  </div>
                </div>
                {!n.read && <PillBadge tone="blue">NEW</PillBadge>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
};
