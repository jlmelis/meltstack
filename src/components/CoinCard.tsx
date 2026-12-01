import React from 'react';
import { ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';
import {
  CoinSpec,
  SpotRates,
  calculateCoinMeltValue,
  formatCurrency,
  formatFaceValue,
  formatOz,
} from '../data/coins';

interface CoinCardProps {
  coin: CoinSpec;
  rates: SpotRates;
  quantity: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  onSetQuantity: (qty: number) => void;
}

const CoinEmblem: React.FC<{ coin: CoinSpec }> = ({ coin }) => {
  const isGold = coin.primaryMetal === 'gold';
  const isCopper = coin.primaryMetal === 'copper';
  const isZinc = coin.primaryMetal === 'zinc';
  const isNickel = coin.primaryMetal === 'nickel';

  let ringClass = 'stroke-slate-300 dark:stroke-slate-600 fill-slate-100 dark:fill-slate-800/90';
  let textClass = 'fill-slate-700 dark:fill-slate-200';
  let symbol = 'Ag';

  if (isGold) {
    ringClass = 'stroke-amber-400 dark:stroke-amber-500/80 fill-amber-50 dark:fill-amber-950/60';
    textClass = 'fill-amber-800 dark:fill-amber-300';
    symbol = 'Au';
  } else if (isCopper) {
    ringClass = 'stroke-orange-400/80 dark:stroke-orange-500/70 fill-orange-50 dark:fill-orange-950/50';
    textClass = 'fill-orange-800 dark:fill-orange-300';
    symbol = 'Cu';
  } else if (isZinc) {
    ringClass = 'stroke-zinc-400 dark:stroke-zinc-500 fill-zinc-100 dark:fill-zinc-800';
    textClass = 'fill-zinc-700 dark:fill-zinc-300';
    symbol = 'Zn';
  } else if (isNickel) {
    ringClass = 'stroke-slate-400 dark:stroke-slate-500 fill-slate-100 dark:fill-slate-800';
    textClass = 'fill-slate-700 dark:fill-slate-300';
    symbol = 'Ni';
  }

  return (
    <svg className="w-8 h-8 shrink-0" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="18" className={ringClass} strokeWidth="1.5" />
      <circle
        cx="20"
        cy="20"
        r="14.5"
        fill="none"
        className="stroke-current opacity-15 text-slate-500 dark:text-slate-400"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      <text
        x="20"
        y="23.5"
        textAnchor="middle"
        className={`font-mono text-[11px] font-bold ${textClass}`}
      >
        {symbol}
      </text>
    </svg>
  );
};

export const CoinCard: React.FC<CoinCardProps> = ({
  coin,
  rates,
  quantity,
  isExpanded,
  onToggleExpand,
  onIncrement,
  onDecrement,
  onSetQuantity,
}) => {
  const unitMelt = calculateCoinMeltValue(coin, rates);
  const precision = unitMelt < 0.5 ? 4 : 2;
  const lineTotal = unitMelt * quantity;
  const meltMultiple = coin.faceValue > 0 ? unitMelt / coin.faceValue : 0;
  const isInStack = quantity > 0;

  const weightSpec =
    coin.aswOz > 0
      ? `${formatOz(coin.aswOz)} ozt ASW`
      : coin.agwOz > 0
      ? `${formatOz(coin.agwOz)} ozt AGW`
      : `${coin.grossWeightGrams.toFixed(2)} g alloy`;

  return (
    <article
      className={`rounded-2xl border overflow-hidden transition-colors bg-white dark:bg-[#11151C] ${
        isInStack
          ? 'border-amber-500/70 dark:border-amber-500/60'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Compact Collapsible Summary Row */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="w-full min-h-[56px] px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500"
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <CoinEmblem coin={coin} />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-slate-50 leading-tight truncate">
              {coin.name}
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
              <span>{coin.years}</span>
              <span aria-hidden="true"> · </span>
              <span>{coin.purityLabel}</span>
              {isInStack && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums font-semibold text-amber-700 dark:text-amber-400">
                    ×{quantity}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="text-right">
            <span className="block font-mono tabular-nums text-base font-bold text-slate-900 dark:text-slate-50 leading-tight">
              {formatCurrency(unitMelt, precision)}
            </span>
            {isInStack ? (
              <span className="block font-mono tabular-nums text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                {formatCurrency(lineTotal, 2)} lot
              </span>
            ) : (
              <span className="block font-mono tabular-nums text-[11px] text-slate-400 dark:text-slate-500">
                {meltMultiple.toFixed(1)}× face
              </span>
            )}
          </div>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          )}
        </div>
      </button>

      {/* Expandable Details & Quantity Stepper */}
      {isExpanded && (
        <div className="px-3.5 pb-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">{weightSpec}</span>
            <span className="font-mono tabular-nums">
              Face {formatFaceValue(coin.faceValue)} ·{' '}
              <span
                className={
                  meltMultiple >= 1
                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                    : ''
                }
              >
                {meltMultiple.toFixed(2)}×
              </span>
            </span>
          </div>

          {coin.notes && (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
              {coin.notes}
            </p>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDecrement}
              disabled={quantity === 0}
              aria-label={`Decrease quantity of ${coin.name}`}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F14] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 active:scale-[0.96] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>

            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              aria-label={`Quantity of ${coin.name}`}
              value={quantity === 0 ? '' : quantity}
              placeholder="0"
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === '') {
                  onSetQuantity(0);
                  return;
                }
                const parsed = parseInt(raw, 10);
                if (!Number.isNaN(parsed)) {
                  onSetQuantity(parsed);
                }
              }}
              className="flex-1 min-h-[44px] min-w-0 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F14] text-center font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />

            <button
              type="button"
              onClick={onIncrement}
              aria-label={`Increase quantity of ${coin.name}`}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-amber-400 active:scale-[0.96] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </article>
  );
};
