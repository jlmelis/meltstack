import React, { useEffect, useState } from 'react';
import { Database, Pencil, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { MetalKey, SpotRates } from '../data/coins';
import {
  METAL_META,
  SpotOverrides,
  SpotSource,
  formatRelativeTimestamp,
} from '../services/spotService';

interface SpotTickerBarProps {
  rates: SpotRates;
  overrides: SpotOverrides;
  source: SpotSource;
  lastUpdated: string | null;
  isOnline: boolean;
  isFetching: boolean;
  onRefresh: () => void;
  onEditSpot: (focusMetal?: MetalKey) => void;
}

const ORDERED_METALS: MetalKey[] = ['gold', 'silver'];

export const SpotTickerBar: React.FC<SpotTickerBarProps> = ({
  rates,
  overrides,
  source,
  lastUpdated,
  isOnline,
  isFetching,
  onRefresh,
  onEditSpot,
}) => {
  const hasCustom = Object.keys(overrides).length > 0;
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const renderStatus = () => {
    if (hasCustom) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap shrink-0">
          <Pencil className="w-3 h-3" aria-hidden="true" />
          <span>Custom</span>
        </span>
      );
    }
    if (!isOnline) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap shrink-0">
          <WifiOff className="w-3 h-3" aria-hidden="true" />
          <span>Offline</span>
        </span>
      );
    }
    if (source === 'live') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
          <Wifi className="w-3 h-3" aria-hidden="true" />
          <span>Live</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap shrink-0">
        <Database className="w-3 h-3" aria-hidden="true" />
        <span>Cached</span>
      </span>
    );
  };

  return (
    <div
      className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0E1218]/95 backdrop-blur-md"
      role="region"
      aria-label="Live and cached metal spot prices"
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-6 h-11 flex items-center justify-between gap-2">
        {/* Scrollable spot strip on mobile, full inline row on desktop */}
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar min-w-0">
          {ORDERED_METALS.map((metal, idx) => {
            const meta = METAL_META[metal];
            const isOverridden = overrides[metal] !== undefined;
            const formatted =
              metal === 'gold'
                ? rates[metal].toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                : rates[metal].toFixed(2);

            return (
              <React.Fragment key={metal}>
                {idx > 0 && (
                  <span
                    className="text-slate-300 dark:text-slate-700 text-xs select-none shrink-0"
                    aria-hidden="true"
                  >
                    ·
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onEditSpot(metal)}
                  title={`Edit ${meta.label} spot rate`}
                  className="min-h-[44px] px-2 rounded-lg inline-flex items-center gap-1.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800/80 active:scale-[0.98] transition whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <span
                    className={`font-semibold ${
                      metal === 'gold'
                        ? 'text-amber-700 dark:text-amber-400'
                        : metal === 'silver'
                        ? 'text-slate-700 dark:text-slate-300'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {meta.symbol}
                  </span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      isOverridden
                        ? 'text-amber-700 dark:text-amber-300 underline decoration-dotted underline-offset-2'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    ${formatted}
                  </span>
                  <span className="hidden md:inline text-[11px] text-slate-400 dark:text-slate-500">
                    {meta.unit}
                  </span>
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* Status, timestamp & manual controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0 pl-1 border-l border-slate-200 dark:border-slate-800">
          <div className="hidden sm:flex items-center gap-1.5 pr-1">
            {renderStatus()}
            <span className="text-slate-300 dark:text-slate-700 text-xs" aria-hidden="true">
              ·
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap">
              {formatRelativeTimestamp(lastUpdated)}
            </span>
          </div>

          <div className="flex sm:hidden items-center pr-0.5">{renderStatus()}</div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching || !isOnline}
            aria-label="Refresh live spot prices"
            title={isOnline ? 'Refresh live spot prices' : 'Offline — using cached rates'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <RefreshCw
              className={`w-4 h-4 ${isFetching ? 'animate-spin text-amber-600 dark:text-amber-400' : ''}`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => onEditSpot()}
            aria-label="Edit custom spot overrides"
            title="Edit spot prices"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <Pencil className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
