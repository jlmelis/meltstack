import React, { useState } from 'react';
import { Calculator, Check, Plus } from 'lucide-react';
import { SpotRates, formatCurrency, formatOz } from '../data/coins';
import { JunkStandard, getAswPerDollarForStandard } from '../hooks/useStack';

interface JunkSilverCalculatorProps {
  silverSpot: SpotRates['silver'];
  onAddJunkLot: (faceValue: number, standard: JunkStandard) => void;
}

const PRESET_FACES = [1, 5, 10, 25, 50, 100];

const STANDARDS: { id: JunkStandard; shortLabel: string; factorText: string; detail: string }[] = [
  {
    id: 'circulated-90',
    shortLabel: '90% Circulated',
    factorText: '0.715 ozt/$1',
    detail: 'Industry standard for circulated 90% dimes, quarters & halves',
  },
  {
    id: 'exact-90',
    shortLabel: '90% Exact Mint',
    factorText: '0.7234 ozt/$1',
    detail: 'Full uncirculated Mint specification weight',
  },
  {
    id: 'kennedy-40',
    shortLabel: '40% Halves',
    factorText: '0.2958 ozt/$1',
    detail: '1965–1970 40% silver-clad Kennedy half dollars',
  },
];

export const JunkSilverCalculator: React.FC<JunkSilverCalculatorProps> = ({
  silverSpot,
  onAddJunkLot,
}) => {
  const [faceInput, setFaceInput] = useState<string>('10');
  const [standard, setStandard] = useState<JunkStandard>('circulated-90');
  const [justAdded, setJustAdded] = useState(false);

  const parsedFace = Math.max(0, parseFloat(faceInput) || 0);
  const { aswPerDollar } = getAswPerDollarForStandard(standard);
  const totalAsw = parsedFace * aswPerDollar;
  const meltValue = totalAsw * silverSpot;
  const multiplier = parsedFace > 0 ? meltValue / parsedFace : aswPerDollar * silverSpot;
  const activeStandardMeta = STANDARDS.find((s) => s.id === standard) ?? STANDARDS[0];

  const handleAdd = () => {
    if (parsedFace <= 0) return;
    onAddJunkLot(parsedFace, standard);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <section
      aria-label="Junk silver face value calculator"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151C] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <Calculator className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              $1 Face Value Junk Silver Calculator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeStandardMeta.detail}
            </p>
          </div>
        </div>

        <div className="w-full sm:w-auto text-left sm:text-right">
          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
            Multiplier at {formatCurrency(silverSpot, 2)}/ozt
          </span>
          <span className="font-mono tabular-nums text-base font-bold text-emerald-700 dark:text-emerald-400">
            {multiplier.toFixed(2)}× face
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Face Value Input & Quick Presets */}
        <div className="lg:col-span-5 space-y-2.5">
          <label
            htmlFor="junk-fv-input"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Total Face Value (USD)
          </label>

          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-base font-semibold text-slate-400 pointer-events-none">
              $
            </span>
            <input
              id="junk-fv-input"
              type="number"
              step="0.05"
              min="0"
              inputMode="decimal"
              value={faceInput}
              onChange={(e) => setFaceInput(e.target.value)}
              className="w-full min-h-[48px] pl-8 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F14] font-mono tabular-nums text-lg font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {PRESET_FACES.map((amt) => {
              const isMatch = Math.abs(parsedFace - amt) < 0.001;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setFaceInput(String(amt))}
                  className={`min-h-[44px] px-2.5 rounded-xl font-mono tabular-nums text-xs font-semibold transition-colors whitespace-nowrap ${
                    isMatch
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  ${amt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Weight Standard Toggle */}
        <div className="lg:col-span-4 space-y-2.5">
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Silver Weight Standard
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
            {STANDARDS.map((item) => {
              const active = standard === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStandard(item.id)}
                  className={`min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left transition-colors border ${
                    active
                      ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-500/15 text-slate-900 dark:text-amber-200'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0F14] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="text-xs font-semibold">{item.shortLabel}</span>
                  <span className="text-xs font-mono tabular-nums opacity-85">
                    {item.factorText}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Output & Add to Stack CTA */}
        <div className="lg:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0F14] p-4 space-y-4">
          <div className="space-y-3">
            <div>
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                Total Melt Value
              </span>
              <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-slate-50">
                {formatCurrency(meltValue, 2)}
              </span>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Silver Content (ASW)
              </span>
              <span className="font-mono tabular-nums text-sm font-semibold text-slate-800 dark:text-slate-200">
                {formatOz(totalAsw)} ozt
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={parsedFace <= 0}
            className="w-full min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-slate-800 dark:hover:bg-amber-400 active:scale-[0.98] disabled:opacity-40 transition whitespace-nowrap"
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Added to Stack</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Add {formatCurrency(parsedFace, 2)} FV to Stack</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
