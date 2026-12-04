/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Loader2 } from 'lucide-react';
import { DashboardShell } from './components/DashboardShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { CareerDataProvider, useCareerData } from './context/CareerDataContext';

function AppRoot() {
  const { user, authReady } = useCareerData();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-700" />
          <span>Loading CareerOS...</span>
        </div>
      </div>
    );
  }

  return user ? <DashboardShell /> : <LandingPage />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <CareerDataProvider>
        <AppRoot />
      </CareerDataProvider>
    </ErrorBoundary>
  );
}
