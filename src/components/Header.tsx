import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({ theme, onToggleTheme }) => {
  return (
    <header className="bg-[#F8F9FA] dark:bg-[#0B0F14] border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <a
          href="/"
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg"
        >
          <svg
            className="w-7 h-7 shrink-0"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
          >
            <rect width="36" height="36" rx="9" className="fill-slate-900 dark:fill-[#151B24]" />
            <circle cx="18" cy="18" r="11.5" className="stroke-slate-400 dark:stroke-slate-400" strokeWidth="1.5" />
            <circle cx="18" cy="18" r="8.2" className="fill-amber-500" />
            <path
              d="M13.5 21.8V14.2H15.4L18 18.3L20.6 14.2H22.5V21.8H20.6V17.3L18.5 20.5H17.5L15.4 17.3V21.8H13.5Z"
              className="fill-slate-950"
            />
          </svg>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
            MeltStack
          </span>
        </a>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151C] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.97] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
