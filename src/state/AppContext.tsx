import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { calculateBillBreakdown } from '../data/calculators';
import { INITIAL_SEED_STATE } from '../data/seedData';
import {
  AlertPreferences,
  Appliance,
  AppState,
  BudgetConfig,
  HouseholdInfo,
  MeterReading,
  TariffConfig,
  TrackingMode,
  WhatIfScenario,
} from '../types/energy';

const STORAGE_KEY = 'bijlibudget_state_v1';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface AppContextValue {
  state: AppState;
  toast: ToastMessage | null;
  dismissToast: () => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  completeOnboarding: () => void;
  completeSetup: () => void;
  updateHousehold: (household: HouseholdInfo) => void;
  updateTariff: (tariff: TariffConfig) => void;
  setTrackingMode: (mode: TrackingMode, connected?: boolean) => void;
  saveReading: (reading: Omit<MeterReading, 'id' | 'createdAt' | 'kwh' | 'estimatedBill'>, existingId?: string) => boolean;
  deleteReading: (id: string) => void;
  saveAppliance: (appliance: Omit<Appliance, 'id'>, existingId?: string) => string;
  deleteAppliance: (id: string) => void;
  updateBudget: (budget: BudgetConfig) => void;
  updateAlertPreferences: (prefs: AlertPreferences) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  saveWhatIfScenario: (scenario: Omit<WhatIfScenario, 'id' | 'createdAt'>) => void;
  setSimulateSaveError: (val: boolean) => void;
  resetDemoData: () => void;
  replayOnboarding: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SEED_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...INITIAL_SEED_STATE,
      ...parsed,
      household: { ...INITIAL_SEED_STATE.household, ...parsed.household },
      tariff: { ...INITIAL_SEED_STATE.tariff, ...parsed.tariff },
      budget: { ...INITIAL_SEED_STATE.budget, ...parsed.budget },
      alertPreferences: { ...INITIAL_SEED_STATE.alertPreferences, ...parsed.alertPreferences },
      readings: Array.isArray(parsed.readings) ? dedupeReadings(parsed.readings) : INITIAL_SEED_STATE.readings,
      appliances: Array.isArray(parsed.appliances) ? parsed.appliances : INITIAL_SEED_STATE.appliances,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : INITIAL_SEED_STATE.notifications,
      savedScenarios: Array.isArray(parsed.savedScenarios) ? parsed.savedScenarios : [],
    };
  } catch {
    return INITIAL_SEED_STATE;
  }
}

/**
 * Migration: one reading per date. If a stored state contains two readings for
 * the same date (possible from the old prefilled New Reading bug), keep the
 * most recently created one and sort newest-first.
 */
function dedupeReadings(readings: MeterReading[]): MeterReading[] {
  const byDate = new Map<string, MeterReading>();
  for (const r of readings) {
    const kept = byDate.get(r.date);
    if (!kept || (r.createdAt ?? '') > (kept.createdAt ?? '')) {
      byDate.set(r.date, r);
    }
  }
  return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadState);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in prototype
    }
  }, [state]);

  const dismissToast = useCallback(() => setToast(null), []);

  const showToast = useCallback((next: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}`;
    setToast({ ...next, id });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const completeOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, onboardingCompleted: true }));
  }, []);

  const completeSetup = useCallback(() => {
    setState((prev) => ({ ...prev, onboardingCompleted: true, setupCompleted: true }));
  }, []);

  const updateHousehold = useCallback((household: HouseholdInfo) => {
    setState((prev) => ({ ...prev, household }));
  }, []);

  const updateTariff = useCallback((tariff: TariffConfig) => {
    setState((prev) => ({
      ...prev,
      tariff,
      readings: prev.readings.map((r) => ({
        ...r,
        estimatedBill: calculateBillBreakdown(r.kwh, tariff).totalEstimatedBill,
      })),
    }));
  }, []);

  const setTrackingMode = useCallback((mode: TrackingMode, connected = false) => {
    setState((prev) => ({ ...prev, trackingMode: mode, monitorConnected: connected }));
  }, []);

  const saveReading = useCallback(
    (
      input: Omit<MeterReading, 'id' | 'createdAt' | 'kwh' | 'estimatedBill'>,
      existingId?: string
    ): boolean => {
      if (state.simulateSaveError) {
        showToast({
          tone: 'error',
          message: 'Could not save reading right now. Check storage and retry.',
          actionLabel: 'Retry',
          onAction: () => {
            setState((prev) => ({ ...prev, simulateSaveError: false }));
          },
        });
        return false;
      }

      const kwh = Math.max(0, Math.round(input.currentReading - input.previousReading));
      const estimatedBill = calculateBillBreakdown(kwh, state.tariff).totalEstimatedBill;

      setState((prev) => {
        let nextReadings: MeterReading[];
        if (existingId) {
          nextReadings = prev.readings.map((r) =>
            r.id === existingId ? { ...r, ...input, kwh, estimatedBill } : r
          );
        } else {
          const created: MeterReading = {
            ...input,
            id: `rd-${Date.now()}`,
            kwh,
            estimatedBill,
            createdAt: new Date().toISOString(),
          };
          nextReadings = [created, ...prev.readings];
        }
        nextReadings.sort((a, b) => b.date.localeCompare(a.date));
        return { ...prev, readings: nextReadings };
      });

      showToast({
        tone: 'success',
        message: existingId ? 'Reading updated.' : 'Meter reading saved.',
      });
      return true;
    },
    [state.simulateSaveError, state.tariff, showToast]
  );

  const deleteReading = useCallback(
    (id: string) => {
      const removed = state.readings.find((r) => r.id === id);
      if (!removed) return;
      setState((prev) => ({
        ...prev,
        readings: prev.readings.filter((r) => r.id !== id),
      }));
      showToast({
        tone: 'info',
        message: 'Reading removed.',
        actionLabel: 'Undo',
        onAction: () => {
          setState((prev) => ({
            ...prev,
            readings: [removed, ...prev.readings].sort((a, b) => b.date.localeCompare(a.date)),
          }));
        },
      });
    },
    [state.readings, showToast]
  );

  const saveAppliance = useCallback(
    (input: Omit<Appliance, 'id'>, existingId?: string): string => {
      const id = existingId ?? `app-${Date.now()}`;
      setState((prev) => {
        if (existingId) {
          return {
            ...prev,
            appliances: prev.appliances.map((a) => (a.id === existingId ? { ...input, id } : a)),
          };
        }
        return {
          ...prev,
          appliances: [{ ...input, id }, ...prev.appliances],
        };
      });
      showToast({
        tone: 'success',
        message: existingId ? `${input.name} updated.` : `${input.name} added.`,
      });
      return id;
    },
    [showToast]
  );

  const deleteAppliance = useCallback(
    (id: string) => {
      const removed = state.appliances.find((a) => a.id === id);
      if (!removed) return;
      setState((prev) => ({
        ...prev,
        appliances: prev.appliances.filter((a) => a.id !== id),
      }));
      showToast({
        tone: 'info',
        message: `${removed.name} deleted.`,
        actionLabel: 'Undo',
        onAction: () => {
          setState((prev) => ({
            ...prev,
            appliances: [removed, ...prev.appliances],
          }));
        },
      });
    },
    [state.appliances, showToast]
  );

  const updateBudget = useCallback(
    (budget: BudgetConfig) => {
      setState((prev) => ({ ...prev, budget }));
      showToast({ tone: 'success', message: 'Monthly budget saved.' });
    },
    [showToast]
  );

  const updateAlertPreferences = useCallback(
    (alertPreferences: AlertPreferences) => {
      setState((prev) => ({ ...prev, alertPreferences }));
      showToast({ tone: 'success', message: 'Alert preferences saved.' });
    },
    [showToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast({ tone: 'info', message: 'All notifications marked as read.' });
  }, [showToast]);

  const saveWhatIfScenario = useCallback(
    (scenario: Omit<WhatIfScenario, 'id' | 'createdAt'>) => {
      const entry: WhatIfScenario = {
        ...scenario,
        id: `sc-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        savedScenarios: [entry, ...prev.savedScenarios],
      }));
      showToast({
        tone: 'success',
        message: `What-if scenario saved (approx. PKR ${scenario.monthlySavingsPkr.toLocaleString()} potential difference).`,
      });
    },
    [showToast]
  );

  const setSimulateSaveError = useCallback((simulateSaveError: boolean) => {
    setState((prev) => ({ ...prev, simulateSaveError }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState({ ...INITIAL_SEED_STATE, onboardingCompleted: true, setupCompleted: true });
    showToast({ tone: 'info', message: 'Sample demo data restored.' });
  }, [showToast]);

  const replayOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, onboardingCompleted: false }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        state,
        toast,
        dismissToast,
        showToast,
        completeOnboarding,
        completeSetup,
        updateHousehold,
        updateTariff,
        setTrackingMode,
        saveReading,
        deleteReading,
        saveAppliance,
        deleteAppliance,
        updateBudget,
        updateAlertPreferences,
        markNotificationRead,
        markAllNotificationsRead,
        saveWhatIfScenario,
        setSimulateSaveError,
        resetDemoData,
        replayOnboarding,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used within AppProvider');
  return ctx;
}
