import React, { useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  CircuitBoard,
  ClipboardCheck,
  Cpu,
  Globe,
  Hammer,
  Laptop,
  Menu,
  Monitor,
  Moon,
  Scale,
  Stethoscope,
  Sun,
  Wrench,
  X,
} from 'lucide-react';
import { bi, UI_STRINGS } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { AppModuleId } from '../types/hardware';

interface NavGroup {
  groupKey: 'explore' | 'labs' | 'knowledge';
  items: Array<{ id: AppModuleId; icon: React.ComponentType<{ className?: string }> }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    groupKey: 'explore',
    items: [
      { id: 'desktop', icon: Monitor },
      { id: 'laptop', icon: Laptop },
      { id: 'motherboard', icon: CircuitBoard },
      { id: 'library', icon: BookOpen },
    ],
  },
  {
    groupKey: 'labs',
    items: [
      { id: 'pc-builder', icon: Hammer },
      { id: 'laptop-repair', icon: Wrench },
      { id: 'compatibility', icon: Scale },
      { id: 'troubleshooting', icon: Stethoscope },
    ],
  },
  {
    groupKey: 'knowledge',
    items: [
      { id: 'maintenance', icon: Cpu },
      { id: 'comparison', icon: ArrowLeftRight },
      { id: 'quizzes', icon: ClipboardCheck },
      { id: 'dashboard', icon: BarChart3 },
    ],
  },
];

export const LayoutShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    language,
    theme,
    activeModule,
    sidebarOpen,
    setActiveModule,
    setSidebarOpen,
    toggleLanguage,
    toggleTheme,
  } = useLabStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id: AppModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  const renderSidebarNav = () => (
    <nav className="p-3 space-y-5 overflow-y-auto h-full" aria-label="Academy Modules">
      {NAV_GROUPS.map((group) => (
        <div key={group.groupKey} className="space-y-1">
          <div className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            {bi(language, UI_STRINGS.navGroups[group.groupKey])}
          </div>
          {group.items.map(({ id, icon: Icon }) => {
            const active = activeModule === id;
            return (
              <button
                key={id}
                type="button"
                data-testid={`nav-${id}`}
                onClick={() => handleNavClick(id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs sm:text-[13px] font-medium transition-colors text-start ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                <span className="truncate">{bi(language, UI_STRINGS.modules[id])}</span>
              </button>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Engineering Header (Strict 3-zone contract) */}
      <header className="h-14 shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 sm:px-4 flex items-center justify-between gap-3 z-30">
        {/* Zone 1: Brand + Sidebar Toggle */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setMobileMenuOpen((o) => !o);
              } else {
                setSidebarOpen(!sidebarOpen);
              }
            }}
            aria-label="Toggle Navigation"
            className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Menu className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('desktop')}
            className="flex items-center gap-2 text-start min-w-0"
          >
            <div className="w-7 h-7 rounded-md bg-sky-600 text-white flex items-center justify-center shrink-0">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="leading-tight truncate">
              <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 font-mono">
                HardwareLab 3D
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block truncate">
                {bi(language, UI_STRINGS.subtitle)}
              </div>
            </div>
          </button>
        </div>

        {/* Zone 2: Quick 3D Mode Switcher (wide desktop xl+) */}
        <div className="hidden xl:flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
          {(['desktop', 'laptop', 'motherboard', 'pc-builder', 'troubleshooting'] as AppModuleId[]).map((mod) => (
            <button
              key={mod}
              type="button"
              onClick={() => handleNavClick(mod)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                activeModule === mod
                  ? 'bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {bi(language, UI_STRINGS.modules[mod])}
            </button>
          ))}
        </div>

        {/* Zone 3: Language AR/EN & Theme Toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="toggle-language-btn"
            onClick={toggleLanguage}
            className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-sky-400 flex items-center gap-1.5 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-sky-500" />
            <span>{bi(language, UI_STRINGS.common.languageSwitch)}</span>
          </button>

          <button
            type="button"
            data-testid="toggle-theme-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="p-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-400 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        </div>
      </header>

      {/* Main Workspace Area */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Desktop Collapsible Sidebar */}
        {sidebarOpen && (
          <aside className="hidden lg:block w-60 shrink-0 border-e border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {renderSidebarNav()}
          </aside>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="w-72 max-w-[82vw] bg-white dark:bg-slate-900 border-e border-slate-200 dark:border-slate-800 flex flex-col h-full">
              <div className="h-14 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-sm font-bold font-mono">HardwareLab 3D</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation"
                  className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">{renderSidebarNav()}</div>
            </div>
            <button
              type="button"
              aria-label="Close backdrop"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 bg-slate-950/60"
            />
          </div>
        )}

        {/* Active Module Viewport */}
        <main className="flex-1 min-w-0 min-h-0 overflow-hidden">{children}</main>
      </div>
    </div>
  );
};
