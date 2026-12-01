import React from 'react';
import { Minus, Plus } from 'lucide-react';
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
    <svg className="w-10 h-10 shrink-0" viewBox="0 0 40 40" aria-hidden="true">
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
      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3.5 transition-colors bg-white dark:bg-[#11151C] ${
        isInStack
          ? 'border-amber-500/70 dark:border-amber-500/60'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Top Info Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <CoinEmblem coin={coin} />
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug">
              {coin.name}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              <span>{coin.years}</span>
              <span aria-hidden="true"> · </span>
              <span>{coin.purityLabel}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">{weightSpec}</span>
            </p>
            {coin.notes && (
              <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500 truncate">
                {coin.notes}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Melt Value & Face Ratio Row */}
      <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
        <div>
          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
            Melt / coin
          </span>
          <span className="font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-slate-50">
            {formatCurrency(unitMelt, precision)}
          </span>
        </div>

        <div className="text-right">
          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
            Face {formatFaceValue(coin.faceValue)}
          </span>
          <span
            className={`font-mono tabular-nums text-xs font-semibold ${
              meltMultiple >= 1
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {meltMultiple.toFixed(2)}× face
          </span>
        </div>
      </div>

      {/* Thumb-Friendly Quantity Stepper */}
      <div className="space-y-2">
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

        {isInStack && (
          <div className="flex items-center justify-between text-xs px-0.5 text-amber-800 dark:text-amber-300 font-medium">
            <span>Lot total ({quantity})</span>
            <span className="font-mono tabular-nums font-semibold">
              {formatCurrency(lineTotal, 2)}
            </span>
          </div>
        )}
      </div>
    </article>
  );
};
