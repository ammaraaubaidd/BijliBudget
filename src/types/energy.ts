export type TrackingMode = 'manual' | 'monitor';
export type ApplianceType = 'ac' | 'fan' | 'fridge' | 'washer';
export type ApplianceTrackingMethod = 'manual' | 'smart';

export interface HouseholdInfo {
  name: string;
  provider: string;
  size: number;
}

export interface TariffConfig {
  planType: string;
  ratePerKwh: number;
  fixedCharges: number;
}

export interface MeterReading {
  id: string;
  date: string; // YYYY-MM-DD
  previousReading: number;
  currentReading: number;
  kwh: number;
  estimatedBill: number;
  source: TrackingMode;
  createdAt: string;
}

export interface Appliance {
  id: string;
  type: ApplianceType;
  name: string;
  trackingMethod: ApplianceTrackingMethod;
  powerKw: number;
  hoursPerDay: number;
  daysPerMonth: number;
  monthlyKwh: number;
  connected?: boolean;
}

export interface BudgetConfig {
  monthlyTargetPkr: number;
  alertThresholdPct: number; // 70, 80, 90, 100
}

export interface AlertPreferences {
  budgetNearing: boolean;
  readingReminder: boolean;
  deviceDisconnected: boolean;
  weeklySummary: boolean;
}

export interface NotificationItem {
  id: string;
  type: 'budget' | 'reading' | 'device' | 'summary';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetRoute?: string;
}

export interface WhatIfScenario {
  id: string;
  applianceId: string;
  applianceName: string;
  hoursReduced: number;
  monthlySavingsKwh: number;
  monthlySavingsPkr: number;
  createdAt: string;
}

export interface BillBreakdown {
  kwh: number;
  energyCharges: number;
  fixedCharges: number;
  taxesAndAdjustments: number;
  totalEstimatedBill: number;
}

export interface AppState {
  onboardingCompleted: boolean;
  setupCompleted: boolean;
  household: HouseholdInfo;
  tariff: TariffConfig;
  trackingMode: TrackingMode;
  monitorConnected: boolean;
  readings: MeterReading[];
  appliances: Appliance[];
  budget: BudgetConfig;
  alertPreferences: AlertPreferences;
  notifications: NotificationItem[];
  savedScenarios: WhatIfScenario[];
  simulateSaveError: boolean;
}
