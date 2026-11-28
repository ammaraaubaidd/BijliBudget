import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useAppState } from './state/AppContext';
import { LogoRevealScreen, OnboardingScreen } from './features/onboarding/OnboardingScreens';
import {
  EstimateBreakdownScreen,
  FindMonitorScreen,
  HomeSetupScreen,
  PairingProgressScreen,
  ReviewUsageScreen,
  SetupMeterScreen,
  TariffSetupScreen,
  TrackingChoiceScreen,
} from './features/setup/SetupScreens';
import { OverviewScreen } from './features/overview/OverviewScreen';
import { ReadingDetailsScreen, UsageHistoryScreen } from './features/readings/ReadingsScreens';
import {
  ApplianceDetailsScreen,
  ApplianceListScreen,
  ApplianceMethodScreen,
  ChooseApplianceScreen,
  ConnectSmartApplianceScreen,
  ManualApplianceScreen,
} from './features/appliances/AppliancesScreens';
import {
  AlertPreferencesScreen,
  MonthlyBudgetScreen,
  NotificationsScreen,
} from './features/budget/BudgetScreens';
import { UsageInsightsScreen, WhatIfScreen } from './features/insights/InsightsScreens';

const RootGate: React.FC = () => {
  const { state } = useAppState();
  if (!state.onboardingCompleted) {
    return <Navigate to="/welcome" replace />;
  }
  return <OverviewScreen />;
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* 01–04: Logo reveal & Onboarding */}
          <Route path="/welcome" element={<LogoRevealScreen />} />
          <Route path="/onboarding/1" element={<OnboardingScreen step={1} />} />
          <Route path="/onboarding/2" element={<OnboardingScreen step={2} />} />
          <Route path="/onboarding/3" element={<OnboardingScreen step={3} />} />

          {/* 05–12: Household setup, tariff, tracking, meter/monitor, estimate */}
          <Route path="/setup/home" element={<HomeSetupScreen />} />
          <Route path="/setup/tariff" element={<TariffSetupScreen />} />
          <Route path="/setup/tracking" element={<TrackingChoiceScreen />} />
          <Route path="/setup/meter" element={<SetupMeterScreen />} />
          <Route path="/setup/review" element={<ReviewUsageScreen />} />
          <Route path="/setup/monitor" element={<FindMonitorScreen />} />
          <Route path="/setup/pairing" element={<PairingProgressScreen />} />
          <Route path="/setup/estimate" element={<EstimateBreakdownScreen />} />

          {/* 13: Overview Dashboard (with first-launch gate) */}
          <Route path="/" element={<RootGate />} />

          {/* 14–15: Readings */}
          <Route path="/readings" element={<UsageHistoryScreen />} />
          <Route path="/readings/new" element={<ReadingDetailsScreen />} />
          <Route path="/readings/:id" element={<ReadingDetailsScreen />} />

          {/* 16–21: Appliances */}
          <Route path="/appliances" element={<ApplianceListScreen />} />
          <Route path="/appliances/add" element={<ChooseApplianceScreen />} />
          <Route path="/appliances/add/:type/method" element={<ApplianceMethodScreen />} />
          <Route path="/appliances/add/:type/manual" element={<ManualApplianceScreen />} />
          <Route path="/appliances/add/:type/connect" element={<ConnectSmartApplianceScreen />} />
          <Route path="/appliances/:id" element={<ApplianceDetailsScreen />} />
          <Route path="/appliances/:id/edit" element={<ManualApplianceScreen />} />

          {/* 22–24: Budget, Alert Preferences & Notifications */}
          <Route path="/budget" element={<MonthlyBudgetScreen />} />
          <Route path="/alerts" element={<AlertPreferencesScreen />} />
          <Route path="/notifications" element={<NotificationsScreen />} />

          {/* 25–26: What-If & Usage Insights */}
          <Route path="/insights/what-if" element={<WhatIfScreen />} />
          <Route path="/insights" element={<UsageInsightsScreen />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
