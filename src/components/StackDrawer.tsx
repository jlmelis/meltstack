import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Minus, Plus, Trash2, X } from 'lucide-react';
import { formatCurrency, formatFaceValue, formatOz } from '../data/coins';
import { StackLineItem } from '../hooks/useStack';

interface StackDrawerProps {
  items: StackLineItem[];
  totalMeltValue: number;
  totalFaceValue: number;
  totalAswOz: number;
  totalAgwOz: number;
  totalCoinCount: number;
  onIncrementCoin: (coinId: string) => void;
  onDecrementCoin: (coinId: string) => void;
  onRemoveCoin: (coinId: string) => void;
  onAdjustJunkLot: (lotId: string, deltaFace: number) => void;
  onRemoveJunkLot: (lotId: string) => void;
  onClearLot: () => void;
}

export const StackDrawer: React.FC<StackDrawerProps> = ({
  items,
  totalMeltValue,
  totalFaceValue,
  totalAswOz,
  totalAgwOz,
  totalCoinCount,
  onIncrementCoin,
  onDecrementCoin,
  onRemoveCoin,
  onAdjustJunkLot,
  onRemoveJunkLot,
  onClearLot,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);

  const preciousSummary = (() => {
    const parts: string[] = [];
    if (totalAswOz > 0) parts.push(`${formatOz(totalAswOz)} ozt Ag`);
    if (totalAgwOz > 0) parts.push(`${formatOz(totalAgwOz)} ozt Au`);
    if (parts.length === 0) return '0.0000 ozt';
    return parts.join(' · ');
  })();

  return (
    <>
      {/* Expanded Bottom Sheet */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stack-drawer-title"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[85dvh] flex flex-col rounded-t-3xl bg-white dark:bg-[#11151C] border-t border-x border-slate-200 dark:border-slate-800 shadow-2xl pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle */}
            <div className="pt-3 pb-1">
              <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto" />
            </div>

            {/* Sheet Header */}
            <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h2
                  id="stack-drawer-title"
                  className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
                >
                  Stack Breakdown
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {items.length} {items.length === 1 ? 'line item' : 'line items'}
                  {totalCoinCount > 0 ? ` · ${totalCoinCount} ${totalCoinCount === 1 ? 'coin' : 'coins'}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsConfirmingClear(true)}
                    className="min-h-[44px] px-3 rounded-xl border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-400 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear Lot</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Collapse stack drawer"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Summary KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800">
              <div className="bg-slate-50 dark:bg-[#0E1218] px-4 py-3">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  Total Melt
                </span>
                <span className="font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-50">
                  {formatCurrency(totalMeltValue, 2)}
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-[#0E1218] px-4 py-3">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  Total Face
                </span>
                <span className="font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-50">
                  {formatFaceValue(totalFaceValue)}
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-[#0E1218] px-4 py-3">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  Silver (ASW)
                </span>
                <span className="font-mono tabular-nums text-base font-semibold text-slate-800 dark:text-slate-200">
                  {formatOz(totalAswOz)} ozt
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-[#0E1218] px-4 py-3">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  Gold (AGW)
                </span>
                <span className="font-mono tabular-nums text-base font-semibold text-amber-700 dark:text-amber-400">
                  {formatOz(totalAgwOz)} ozt
                </span>
              </div>
            </div>

            {/* Itemized List */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 px-5">
              {items.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Your lot is currently empty.
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tap + on any coin card or add a face-value lot in the Junk Silver calculator.
                  </p>
                </div>
              ) : (
                items.map((item) => {
                  if (item.kind === 'coin') {
                    return (
                      <div
                        key={item.coin.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3"
                      >
                        <div className="min-w-0 sm:flex-1">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 break-words">
                            {item.coin.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                            {formatFaceValue(item.totalFace)} face
                            {item.totalAswOz > 0 && ` · ${formatOz(item.totalAswOz)} ozt Ag`}
                            {item.totalAgwOz > 0 && ` · ${formatOz(item.totalAgwOz)} ozt Au`}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onDecrementCoin(item.coin.id)}
                              aria-label={`Decrease ${item.coin.name}`}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="min-w-9 text-center font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onIncrementCoin(item.coin.id)}
                              aria-label={`Increase ${item.coin.name}`}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="min-w-20 flex-1 sm:flex-initial text-right font-mono tabular-nums text-sm font-bold text-slate-900 dark:text-slate-50">
                            {formatCurrency(item.totalMelt, 2)}
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveCoin(item.coin.id)}
                            aria-label={`Remove ${item.coin.name}`}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={item.lot.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3"
                    >
                      <div className="min-w-0 sm:flex-1">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 break-words">
                          {item.label}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                          {formatFaceValue(item.totalFace)} face · {formatOz(item.totalAswOz)} ozt Ag
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onAdjustJunkLot(item.lot.id, -1)}
                            disabled={item.lot.faceValue <= 1}
                            aria-label={`Subtract $1 face from ${item.label}`}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="min-w-16 px-1 text-center font-mono tabular-nums text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {formatFaceValue(item.lot.faceValue)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAdjustJunkLot(item.lot.id, 1)}
                            aria-label={`Add $1 face to ${item.label}`}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="min-w-20 flex-1 sm:flex-initial text-right font-mono tabular-nums text-sm font-bold text-slate-900 dark:text-slate-50">
                          {formatCurrency(item.totalMelt, 2)}
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveJunkLot(item.lot.id)}
                          aria-label={`Remove ${item.label}`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {isOpen && isConfirmingClear && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="clear-stack-title"
          aria-describedby="clear-stack-text"
          onClick={() => setIsConfirmingClear(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#11151C] border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <h2
                id="clear-stack-title"
                className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
              >
                Clear your whole stack?
              </h2>
              <p id="clear-stack-text" className="text-sm text-slate-600 dark:text-slate-400">
                This can't be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                autoFocus
                onClick={() => setIsConfirmingClear(false)}
                className="flex-1 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Keep Stack
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearLot();
                  setIsConfirmingClear(false);
                  setIsOpen(false);
                }}
                className="flex-1 min-h-[44px] px-4 rounded-xl bg-red-700 text-white text-sm font-semibold hover:bg-red-800 transition-colors"
              >
                Yes, Clear It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Collapsed Bottom Tally Bar (56px height to respect 15% sticky cap) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 pb-safe bg-white/95 dark:bg-[#0E1218]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="flex-1 min-h-[44px] flex items-center justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-xl"
          >
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Stack Melt
                </span>
                <span className="font-mono tabular-nums text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
                  {formatCurrency(totalMeltValue, 2)}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                Face {formatFaceValue(totalFaceValue)} · {preciousSummary}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0">
              <span>
                {items.length > 0 ? `Breakdown (${items.length})` : 'Breakdown'}
              </span>
              <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
            </div>
          </button>
        </div>
      </div>
    </>
  );
};
