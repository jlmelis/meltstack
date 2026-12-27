import React, { useEffect, useState } from 'react';
import { Pencil, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { MetalKey, SpotRates, formatCurrency } from '../data/coins';
import {
  METAL_META,
  SpotOverrides,
  formatRelativeTimestamp,
} from '../services/spotService';

interface SpotTickerBarProps {
  rates: SpotRates;
  overrides: SpotOverrides;
  fetched: MetalKey[]; // metals whose price has ever been fetched
  lastUpdateWorked: boolean;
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
  fetched,
  lastUpdateWorked,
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

  const isLive = isOnline && lastUpdateWorked;
  const usesBuiltIn = ORDERED_METALS.some(
    (metal) => !fetched.includes(metal) && overrides[metal] === undefined
  );
  const wordClass =
    'inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap';

  return (
    <div
      className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0E1218]/95 backdrop-blur-md"
      role="region"
      aria-label="Live and cached metal spot prices"
    >
      <div className="max-w-7xl mx-auto px-1 sm:px-6 h-11 flex items-center justify-between gap-2">
        {/* Scrollable spot strip on mobile, full inline row on desktop */}
        <div className="flex items-center gap-0.5 sm:gap-2 overflow-x-auto no-scrollbar min-w-0">
          {ORDERED_METALS.map((metal, idx) => {
            const meta = METAL_META[metal];
            const isOverridden = overrides[metal] !== undefined;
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
                  className="min-h-[44px] px-1 sm:px-2 rounded-lg inline-flex items-center gap-1 sm:gap-1.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800/80 active:scale-[0.98] transition whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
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
                    {formatCurrency(rates[metal], 2)}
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
          {/* Stacked on a phone, in a row on wider screens */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2 pr-0.5 sm:pr-1 text-[11px] leading-[13px]">
            {hasCustom && (
              <span className={wordClass}>
                <Pencil className="w-3 h-3" aria-hidden="true" />
                <span>Custom</span>
              </span>
            )}
            {!isOnline && (
              <span className={wordClass}>
                <WifiOff className="w-3 h-3" aria-hidden="true" />
                <span>Offline</span>
              </span>
            )}
            {isLive && !hasCustom && (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                <Wifi className="w-3 h-3" aria-hidden="true" />
                <span>Live</span>
              </span>
            )}
            <span
              className={`text-slate-600 dark:text-slate-400 tabular-nums tracking-tighter sm:tracking-normal whitespace-nowrap ${
                lastUpdated ? 'font-mono' : ''
              } ${
                isLive ? 'hidden sm:inline' : ''
              }`}
            >
              {formatRelativeTimestamp(lastUpdated)}
            </span>
          </div>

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

      {usesBuiltIn && (
        <p className="max-w-7xl mx-auto px-3 sm:px-8 pb-2 text-xs text-amber-800 dark:text-amber-300">
          Built-in prices, not current. Refresh when you have signal, or set your own.
        </p>
      )}
    </div>
  );
};
