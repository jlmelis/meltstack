import { MetalKey, SpotRates } from '../data/coins';

const SPOT_CACHE_KEY = 'meltstack_spot_cache_v1';
const SPOT_OVERRIDES_KEY = 'meltstack_spot_overrides_v1';

export type SpotSource = 'live' | 'cached' | 'default' | 'custom';

export interface CachedSpotPayload {
  rates: SpotRates;
  lastUpdated: string; // ISO timestamp
  provider: string;
}

export type SpotOverrides = Partial<Record<MetalKey, number>>;

export const DEFAULT_SPOT_RATES: SpotRates = {
  gold: 2740.0,
  silver: 32.5,
  copper: 4.35,
  nickel: 7.4,
  zinc: 1.38,
};

export const METAL_META: Record<
  MetalKey,
  { label: string; symbol: string; unit: string; step: string }
> = {
  gold: { label: 'Gold', symbol: 'Au', unit: '/ozt', step: '1.00' },
  silver: { label: 'Silver', symbol: 'Ag', unit: '/ozt', step: '0.10' },
  copper: { label: 'Copper', symbol: 'Cu', unit: '/lb', step: '0.05' },
  nickel: { label: 'Nickel', symbol: 'Ni', unit: '/lb', step: '0.05' },
  zinc: { label: 'Zinc', symbol: 'Zn', unit: '/lb', step: '0.05' },
};

export const SPOT_CHART_LINKS: Partial<Record<MetalKey, { label: string; url: string }>> = {
  gold: { label: 'XAUUSD', url: 'https://www.tradingview.com/symbols/XAUUSD/' },
  silver: { label: 'XAGUSD', url: 'https://www.tradingview.com/symbols/XAGUSD/' },
  copper: { label: 'HG1!', url: 'https://www.tradingview.com/symbols/COMEX-HG1!/' },
};

async function fetchWithTimeout(url: string, timeoutMs = 5000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal, cache: 'no-store' });
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchFromGoldApi(): Promise<{
  gold: number;
  silver: number;
  copper?: number;
  provider: string;
}> {
  const [xauRes, xagRes, hgResult] = await Promise.all([
    fetchWithTimeout('https://api.gold-api.com/price/XAU'),
    fetchWithTimeout('https://api.gold-api.com/price/XAG'),
    fetchWithTimeout('https://api.gold-api.com/price/HG').catch(() => null),
  ]);
  if (!xauRes.ok || !xagRes.ok) {
    throw new Error('Gold-API returned non-OK status');
  }
  const [xauData, xagData] = await Promise.all([xauRes.json(), xagRes.json()]);
  const gold = Number(xauData?.price);
  const silver = Number(xagData?.price);
  if (!Number.isFinite(gold) || !Number.isFinite(silver) || gold <= 0 || silver <= 0) {
    throw new Error('Invalid prices from Gold-API');
  }

  let copper: number | undefined;
  if (hgResult && hgResult.ok) {
    try {
      const hgData = await hgResult.json();
      const parsedCu = Number(hgData?.price);
      if (Number.isFinite(parsedCu) && parsedCu > 0) {
        copper = Math.round(parsedCu * 100) / 100;
      }
    } catch {
      // Non-fatal: keep existing copper rate
    }
  }

  return { gold, silver, copper, provider: 'Gold-API' };
}

async function fetchFromCurrencyFeed(
  url: string,
  provider: string
): Promise<{ gold: number; silver: number; provider: string }> {
  const res = await fetchWithTimeout(url);
  if (!res.ok) {
    throw new Error(`${provider} returned non-OK status`);
  }
  const data = await res.json();
  const xauPerUsd = Number(data?.usd?.xau);
  const xagPerUsd = Number(data?.usd?.xag);
  if (!Number.isFinite(xauPerUsd) || !Number.isFinite(xagPerUsd) || xauPerUsd <= 0 || xagPerUsd <= 0) {
    throw new Error(`Invalid rates from ${provider}`);
  }
  return {
    gold: Math.round((1 / xauPerUsd) * 100) / 100,
    silver: Math.round((1 / xagPerUsd) * 100) / 100,
    provider,
  };
}

export function loadCachedSpot(): CachedSpotPayload | null {
  try {
    const raw = localStorage.getItem(SPOT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedSpotPayload;
    if (
      parsed &&
      parsed.rates &&
      typeof parsed.rates.gold === 'number' &&
      typeof parsed.rates.silver === 'number'
    ) {
      return {
        rates: {
          ...DEFAULT_SPOT_RATES,
          ...parsed.rates,
        },
        lastUpdated: parsed.lastUpdated || new Date().toISOString(),
        provider: parsed.provider || 'Cached',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCachedSpot(payload: CachedSpotPayload): void {
  try {
    localStorage.setItem(SPOT_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }
}

export function loadSpotOverrides(): SpotOverrides {
  try {
    const raw = localStorage.getItem(SPOT_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as SpotOverrides;
    const clean: SpotOverrides = {};
    (Object.keys(DEFAULT_SPOT_RATES) as MetalKey[]).forEach((key) => {
      const val = parsed?.[key];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        clean[key] = val;
      }
    });
    return clean;
  } catch {
    return {};
  }
}

export function saveSpotOverrides(overrides: SpotOverrides): void {
  try {
    if (Object.keys(overrides).length === 0) {
      localStorage.removeItem(SPOT_OVERRIDES_KEY);
    } else {
      localStorage.setItem(SPOT_OVERRIDES_KEY, JSON.stringify(overrides));
    }
  } catch {
    // Ignore storage errors
  }
}

export function mergeEffectiveRates(baseRates: SpotRates, overrides: SpotOverrides): SpotRates {
  return {
    gold: overrides.gold ?? baseRates.gold,
    silver: overrides.silver ?? baseRates.silver,
    copper: overrides.copper ?? baseRates.copper,
    nickel: overrides.nickel ?? baseRates.nickel,
    zinc: overrides.zinc ?? baseRates.zinc,
  };
}

export async function fetchLiveSpotPrices(currentBaseRates: SpotRates): Promise<CachedSpotPayload> {
  const providers: Array<
    () => Promise<{ gold: number; silver: number; copper?: number; provider: string }>
  > = [
    fetchFromGoldApi,
    () =>
      fetchFromCurrencyFeed(
        'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
        'Exchange CDN'
      ),
    () =>
      fetchFromCurrencyFeed(
        'https://latest.currency-api.pages.dev/v1/currencies/usd.json',
        'Exchange Mirror'
      ),
  ];
  let lastErr: unknown = null;

  for (const providerFn of providers) {
    try {
      const result = await providerFn();
      const payload: CachedSpotPayload = {
        rates: {
          ...currentBaseRates,
          gold: Math.round(result.gold * 100) / 100,
          silver: Math.round(result.silver * 100) / 100,
          copper: result.copper ?? currentBaseRates.copper,
        },
        lastUpdated: new Date().toISOString(),
        provider: result.provider,
      };
      saveCachedSpot(payload);
      return payload;
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error('Unable to reach spot price feeds');
}

export function formatRelativeTimestamp(isoString: string | null): string {
  if (!isoString) return 'Baseline rates';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Baseline rates';
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
