/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { CompatibilityLabView } from './components/CompatibilityLabView';
import { ComparisonView } from './components/ComparisonView';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExplorerView } from './components/ExplorerView';
import { LaptopRepairView } from './components/LaptopRepairView';
import { LayoutShell } from './components/LayoutShell';
import { LibraryView } from './components/LibraryView';
import { MaintenanceView } from './components/MaintenanceView';
import { PcBuilderView } from './components/PcBuilderView';
import { QuizzesView } from './components/QuizzesView';
import { TroubleshootingLabView } from './components/TroubleshootingLabView';
import { useLabStore } from './store/useLabStore';

export default function App() {
  const { language, theme, reducedMotion, activeModule } = useLabStore();

  useEffect(() => {
    const html = document.documentElement;
    html.lang = language;
    html.dir = language === 'ar' ? 'rtl' : 'ltr';
    html.classList.toggle('dark', theme === 'dark');
    html.classList.toggle('reduce-motion', reducedMotion);
  }, [language, theme, reducedMotion]);

  const renderActiveModule = () => {
    switch (activeModule) {
      case 'desktop':
        return <ExplorerView mode="desktop" />;
      case 'laptop':
        return <ExplorerView mode="laptop" />;
      case 'motherboard':
        return <ExplorerView mode="motherboard" />;
      case 'library':
        return <LibraryView />;
      case 'pc-builder':
        return <PcBuilderView />;
      case 'laptop-repair':
        return <LaptopRepairView />;
      case 'compatibility':
        return <CompatibilityLabView />;
      case 'troubleshooting':
        return <TroubleshootingLabView />;
      case 'maintenance':
        return <MaintenanceView />;
      case 'quizzes':
        return <QuizzesView />;
      case 'comparison':
        return <ComparisonView />;
      case 'dashboard':
        return <DashboardView />;
      default:
        return <ExplorerView mode="desktop" />;
    }
  };

  return (
    <ErrorBoundary>
      <LayoutShell>{renderActiveModule()}</LayoutShell>
    </ErrorBoundary>
  );
}
