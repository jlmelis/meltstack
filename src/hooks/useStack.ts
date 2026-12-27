import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  COINS,
  CoinSpec,
  JUNK_CIRCULATED_ASW_PER_DOLLAR,
  JUNK_EXACT_ASW_PER_DOLLAR,
  KENNEDY_40_ASW_PER_DOLLAR,
  SpotRates,
  calculateCoinMeltValue,
} from '../data/coins';

const STACK_STORAGE_KEY = 'meltstack_lot_v1';

export type JunkStandard = 'circulated-90' | 'exact-90' | 'kennedy-40';

export interface JunkSilverLot {
  id: string;
  faceValue: number;
  standard: JunkStandard;
}

interface PersistedStack {
  quantities: Record<string, number>;
  junkLots: JunkSilverLot[];
}

export interface StackCoinLineItem {
  kind: 'coin';
  coin: CoinSpec;
  quantity: number;
  unitMelt: number;
  totalMelt: number;
  totalFace: number;
  totalAswOz: number;
  totalAgwOz: number;
}

export interface StackJunkLineItem {
  kind: 'junk';
  lot: JunkSilverLot;
  label: string;
  aswPerDollar: number;
  totalMelt: number;
  totalFace: number;
  totalAswOz: number;
}

export type StackLineItem = StackCoinLineItem | StackJunkLineItem;

export function getAswPerDollarForStandard(standard: JunkStandard): {
  aswPerDollar: number;
  label: string;
} {
  switch (standard) {
    case 'circulated-90':
      return {
        aswPerDollar: JUNK_CIRCULATED_ASW_PER_DOLLAR,
        label: '90% Junk Silver (Circulated)',
      };
    case 'exact-90':
      return {
        aswPerDollar: JUNK_EXACT_ASW_PER_DOLLAR,
        label: '90% Silver (Exact Mint Wt)',
      };
    case 'kennedy-40':
      return {
        aswPerDollar: KENNEDY_40_ASW_PER_DOLLAR,
        label: '40% Kennedy Halves (FV)',
      };
  }
}

function loadPersistedStack(): PersistedStack {
  try {
    const raw = localStorage.getItem(STACK_STORAGE_KEY);
    if (!raw) return { quantities: {}, junkLots: [] };
    const parsed = JSON.parse(raw) as Partial<PersistedStack>;
    const quantities: Record<string, number> = {};
    if (parsed.quantities && typeof parsed.quantities === 'object') {
      for (const [key, val] of Object.entries(parsed.quantities)) {
        if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
          quantities[key] = Math.floor(val);
        }
      }
    }
    const junkLots: JunkSilverLot[] = Array.isArray(parsed.junkLots)
      ? parsed.junkLots.filter(
          (l) =>
            l &&
            typeof l.id === 'string' &&
            typeof l.faceValue === 'number' &&
            l.faceValue > 0 &&
            (l.standard === 'circulated-90' ||
              l.standard === 'exact-90' ||
              l.standard === 'kennedy-40')
        )
      : [];
    return { quantities, junkLots };
  } catch {
    return { quantities: {}, junkLots: [] };
  }
}

export function useStack(rates: SpotRates) {
  const [stack, setStack] = useState<PersistedStack>(() => loadPersistedStack());

  useEffect(() => {
    try {
      localStorage.setItem(STACK_STORAGE_KEY, JSON.stringify(stack));
    } catch {
      // Ignore storage errors
    }
  }, [stack]);

  const setQuantity = useCallback((coinId: string, qty: number) => {
    const cleanQty = Math.max(0, Math.floor(Number.isFinite(qty) ? qty : 0));
    setStack((prev) => {
      const nextQuantities = { ...prev.quantities };
      if (cleanQty === 0) {
        delete nextQuantities[coinId];
      } else {
        nextQuantities[coinId] = cleanQty;
      }
      return { ...prev, quantities: nextQuantities };
    });
  }, []);

  const increment = useCallback((coinId: string, step = 1) => {
    setStack((prev) => {
      const current = prev.quantities[coinId] ?? 0;
      return {
        ...prev,
        quantities: {
          ...prev.quantities,
          [coinId]: current + step,
        },
      };
    });
  }, []);

  const decrement = useCallback((coinId: string, step = 1) => {
    setStack((prev) => {
      const current = prev.quantities[coinId] ?? 0;
      const next = Math.max(0, current - step);
      const nextQuantities = { ...prev.quantities };
      if (next === 0) {
        delete nextQuantities[coinId];
      } else {
        nextQuantities[coinId] = next;
      }
      return { ...prev, quantities: nextQuantities };
    });
  }, []);

  const addJunkLot = useCallback((faceValue: number, standard: JunkStandard) => {
    const cleanFace = Math.round(faceValue * 100) / 100;
    if (!Number.isFinite(cleanFace) || cleanFace <= 0) return;

    setStack((prev) => {
      const existingIdx = prev.junkLots.findIndex((lot) => lot.standard === standard);
      if (existingIdx >= 0) {
        const updated = [...prev.junkLots];
        updated[existingIdx] = {
          ...updated[existingIdx],
          faceValue: Math.round((updated[existingIdx].faceValue + cleanFace) * 100) / 100,
        };
        return { ...prev, junkLots: updated };
      }
      return {
        ...prev,
        junkLots: [
          ...prev.junkLots,
          {
            id: `junk-${standard}`,
            faceValue: cleanFace,
            standard,
          },
        ],
      };
    });
  }, []);

  const adjustJunkLot = useCallback((lotId: string, deltaFace: number) => {
    setStack((prev) => ({
      ...prev,
      junkLots: prev.junkLots.map((lot) => {
        const faceValue = Math.round((lot.faceValue + deltaFace) * 100) / 100;
        return lot.id === lotId && faceValue > 0 ? { ...lot, faceValue } : lot;
      }),
    }));
  }, []);

  const removeJunkLot = useCallback((lotId: string) => {
    setStack((prev) => ({
      ...prev,
      junkLots: prev.junkLots.filter((lot) => lot.id !== lotId),
    }));
  }, []);

  const clearLot = useCallback(() => {
    setStack({ quantities: {}, junkLots: [] });
  }, []);

  const summary = useMemo(() => {
    const coinMap = new Map(COINS.map((c) => [c.id, c]));
    const items: StackLineItem[] = [];
    let totalMeltValue = 0;
    let totalFaceValue = 0;
    let totalAswOz = 0;
    let totalAgwOz = 0;
    let totalCoinCount = 0;

    for (const [coinId, qty] of Object.entries(stack.quantities)) {
      if (qty <= 0) continue;
      const coin = coinMap.get(coinId);
      if (!coin) continue;
      const unitMelt = calculateCoinMeltValue(coin, rates);
      const lineMelt = unitMelt * qty;
      const lineFace = coin.faceValue * qty;
      const lineAsw = coin.aswOz * qty;
      const lineAgw = coin.agwOz * qty;

      totalMeltValue += lineMelt;
      totalFaceValue += lineFace;
      totalAswOz += lineAsw;
      totalAgwOz += lineAgw;
      totalCoinCount += qty;

      items.push({
        kind: 'coin',
        coin,
        quantity: qty,
        unitMelt,
        totalMelt: lineMelt,
        totalFace: lineFace,
        totalAswOz: lineAsw,
        totalAgwOz: lineAgw,
      });
    }

    for (const lot of stack.junkLots) {
      if (lot.faceValue <= 0) continue;
      const { aswPerDollar, label } = getAswPerDollarForStandard(lot.standard);
      const totalAsw = lot.faceValue * aswPerDollar;
      const totalMelt = totalAsw * rates.silver;

      totalMeltValue += totalMelt;
      totalFaceValue += lot.faceValue;
      totalAswOz += totalAsw;

      items.push({
        kind: 'junk',
        lot,
        label,
        aswPerDollar,
        totalMelt,
        totalFace: lot.faceValue,
        totalAswOz: totalAsw,
      });
    }

    return {
      items,
      totalMeltValue,
      totalFaceValue,
      totalAswOz,
      totalAgwOz,
      totalPreciousOz: totalAswOz + totalAgwOz,
      totalCoinCount,
      hasItems: items.length > 0,
    };
  }, [stack, rates]);

  return {
    quantities: stack.quantities,
    junkLots: stack.junkLots,
    setQuantity,
    increment,
    decrement,
    addJunkLot,
    adjustJunkLot,
    removeJunkLot,
    clearLot,
    summary,
  };
}
