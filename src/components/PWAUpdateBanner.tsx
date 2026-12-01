import React from 'react';
import { RefreshCw, X } from 'lucide-react';

interface PWAUpdateBannerProps {
  visible: boolean;
  isUpdating: boolean;
  onReload: () => void;
  onDismiss: () => void;
}

export const PWAUpdateBanner: React.FC<PWAUpdateBannerProps> = ({
  visible,
  isUpdating,
  onReload,
  onDismiss,
}) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 flex items-center justify-between gap-3"
    >
      <div className="min-w-0">
        <p className="text-xs sm:text-sm font-semibold text-emerald-950 dark:text-emerald-100">
          App update ready
        </p>
        <p className="text-xs text-emerald-800 dark:text-emerald-300 truncate">
          Reload to apply the latest coins, spot links, and fixes.
        </p>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onReload}
          disabled={isUpdating}
          className="min-h-[44px] px-3.5 rounded-xl bg-emerald-700 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-emerald-800 dark:hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-60 transition whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isUpdating ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isUpdating ? 'Updating...' : 'Reload'}</span>
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss update notification"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200/60 dark:hover:bg-emerald-900/50 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
