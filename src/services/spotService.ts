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

async function fetchWithTimeout(url: string, timeoutMs = 5000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal, cache: 'no-store' });
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchFromGoldApi(): Promise<{ gold: number; silver: number; provider: string }> {
  const [xauRes, xagRes] = await Promise.all([
    fetchWithTimeout('https://api.gold-api.com/price/XAU'),
    fetchWithTimeout('https://api.gold-api.com/price/XAG'),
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
  return { gold, silver, provider: 'Gold-API' };
}

async function fetchFromGoldPriceOrg(): Promise<{ gold: number; silver: number; provider: string }> {
  const res = await fetchWithTimeout('https://data-asg.goldprice.org/dbXRates/USD');
  if (!res.ok) {
    throw new Error('GoldPrice.org returned non-OK status');
  }
  const data = await res.json();
  const item = data?.items?.[0];
  const gold = Number(item?.xauPrice);
  const silver = Number(item?.xagPrice);
  if (!Number.isFinite(gold) || !Number.isFinite(silver) || gold <= 0 || silver <= 0) {
    throw new Error('Invalid prices from GoldPrice.org');
  }
  return { gold, silver, provider: 'GoldPrice.org' };
}

async function fetchFromCurrencyCdn(): Promise<{ gold: number; silver: number; provider: string }> {
  const res = await fetchWithTimeout(
    'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json'
  );
  if (!res.ok) {
    throw new Error('Currency-API returned non-OK status');
  }
  const data = await res.json();
  const xauPerUsd = Number(data?.usd?.xau);
  const xagPerUsd = Number(data?.usd?.xag);
  if (!Number.isFinite(xauPerUsd) || !Number.isFinite(xagPerUsd) || xauPerUsd <= 0 || xagPerUsd <= 0) {
    throw new Error('Invalid rates from Currency-API');
  }
  return {
    gold: Math.round((1 / xauPerUsd) * 100) / 100,
    silver: Math.round((1 / xagPerUsd) * 100) / 100,
    provider: 'Exchange CDN',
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
  const providers = [fetchFromGoldApi, fetchFromGoldPriceOrg, fetchFromCurrencyCdn];
  let lastErr: unknown = null;

  for (const providerFn of providers) {
    try {
      const result = await providerFn();
      const payload: CachedSpotPayload = {
        rates: {
          ...currentBaseRates,
          gold: Math.round(result.gold * 100) / 100,
          silver: Math.round(result.silver * 100) / 100,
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
