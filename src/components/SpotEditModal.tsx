import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, RotateCcw, X } from 'lucide-react';
import { MetalKey, SpotRates, formatCurrency } from '../data/coins';
import { METAL_META, SPOT_CHART_LINKS, SpotOverrides } from '../services/spotService';

interface SpotEditModalProps {
  focusMetal?: MetalKey;
  baseRates: SpotRates;
  fetched: MetalKey[]; // metals whose price has ever been fetched
  overrides: SpotOverrides;
  onClose: () => void;
  onSave: (nextOverrides: SpotOverrides) => void;
  onResetAll: () => void;
}

const PRIMARY_METALS: MetalKey[] = ['gold', 'silver'];
const BASE_METALS: MetalKey[] = ['copper', 'nickel', 'zinc'];
const FIXED_METALS: MetalKey[] = ['nickel', 'zinc']; // no live price exists
const ALL_METALS: MetalKey[] = [...PRIMARY_METALS, ...BASE_METALS];

export const SpotEditModal: React.FC<SpotEditModalProps> = ({
  focusMetal,
  baseRates,
  fetched,
  overrides,
  onClose,
  onSave,
  onResetAll,
}) => {
  // Only what was changed here: text typed, or null once put back to the usual price.
  // Fields left alone have no entry, so they follow new prices as they arrive.
  const [drafts, setDrafts] = useState<Partial<Record<MetalKey, string | null>>>({});
  const [showBaseMetals, setShowBaseMetals] = useState(
    () => focusMetal !== undefined && BASE_METALS.includes(focusMetal)
  );

  const shownValue = (metal: MetalKey): string => {
    const draft = drafts[metal];
    if (draft === undefined) return String(overrides[metal] ?? baseRates[metal]);
    return draft ?? String(baseRates[metal]);
  };

  // The person's own price for a metal, or undefined for the usual one
  const ownPrice = (metal: MetalKey): number | undefined => {
    const draft = drafts[metal];
    if (draft === undefined) return overrides[metal];
    const parsed = parseFloat(draft ?? '');
    if (!Number.isFinite(parsed) || Math.abs(parsed - baseRates[metal]) <= 0.0001) {
      return undefined;
    }
    return Math.round(parsed * 1000) / 1000;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextOverrides: SpotOverrides = {};
    for (const metal of ALL_METALS) {
      const price = ownPrice(metal);
      if (price === undefined) continue;
      if (price < 0) {
        // Only possible in the folded-away fields; the browser stops the visible ones
        setShowBaseMetals(true);
        return;
      }
      nextOverrides[metal] = price;
    }
    onSave(nextOverrides);
    onClose();
  };

  const handleResetSingle = (metal: MetalKey) => {
    setDrafts((prev) => ({ ...prev, [metal]: null }));
  };

  const renderMetalRow = (metal: MetalKey) => {
    const meta = METAL_META[metal];
    const isModified = ownPrice(metal) !== undefined;
    const isFixed = FIXED_METALS.includes(metal);
    const price = `${formatCurrency(baseRates[metal], 2)} ${meta.unit}`;
    const usualPrice = isFixed
      ? `Fixed: ${price}, not live`
      : fetched.includes(metal)
      ? `Feed: ${price}`
      : `Built-in: ${price}, not current`;

    const chartLink = SPOT_CHART_LINKS[metal];

    return (
      <div key={metal} className="flex items-center justify-between gap-3">
        <div className="flex flex-col min-w-0">
          <label
            htmlFor={`spot-input-${metal}`}
            className="text-sm font-medium text-slate-900 dark:text-slate-100"
          >
            {meta.label}{' '}
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              ({meta.symbol})
            </span>
          </label>
          <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
            <span>
              {usualPrice}
              {isModified && ' · Custom'}
            </span>
            {chartLink && (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href={chartLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-400 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500 rounded"
                >
                  <span>{chartLink.label}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isModified && (
            <button
              type="button"
              onClick={() => handleResetSingle(metal)}
              aria-label={`Reset ${meta.label} to ${isFixed ? 'fixed' : 'feed'} rate`}
              title={`Reset to ${isFixed ? 'fixed' : 'feed'} rate`}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
          <div className="relative w-32">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-400 pointer-events-none">
              $
            </span>
            <input
              id={`spot-input-${metal}`}
              type="number"
              step="any"
              min="0"
              inputMode="decimal"
              autoFocus={focusMetal === metal}
              value={shownValue(metal)}
              onChange={(e) =>
                setDrafts((prev) => ({ ...prev, [metal]: e.target.value }))
              }
              className="w-full min-h-[44px] pl-7 pr-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F14] text-right font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spot-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#11151C] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden pt-3 pb-1">
          <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto" />
        </div>

        <div className="px-5 pt-4 pb-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2
              id="spot-modal-title"
              className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Spot Price Overrides
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Set custom dealer spot quotes for offline or local calculations.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close spot editor"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 pb-7 sm:pb-5 space-y-4">
          <div className="space-y-3.5">{PRIMARY_METALS.map(renderMetalRow)}</div>

          <div className="pt-1 border-t border-slate-100 dark:border-slate-800/80">
            <button
              type="button"
              onClick={() => setShowBaseMetals((prev) => !prev)}
              className="w-full min-h-[44px] flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              <span>Base Metal Rates (Cu / Ni / Zn per lb)</span>
              {showBaseMetals ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showBaseMetals && (
              <div className="mt-2 space-y-3.5">{BASE_METALS.map(renderMetalRow)}</div>
            )}
          </div>

          <div className="pt-3 flex items-center gap-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                onResetAll();
                onClose();
              }}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Reset All to Live
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-slate-800 dark:hover:bg-amber-400 active:scale-[0.98] transition"
            >
              Apply Spot Rates
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
