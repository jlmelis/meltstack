import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Calculator, Coins } from 'lucide-react';
import { CategoryTabs } from './components/CategoryTabs';
import { CoinCard } from './components/CoinCard';
import { Header } from './components/Header';
import { JunkSilverCalculator } from './components/JunkSilverCalculator';
import { PWAUpdateBanner } from './components/PWAUpdateBanner';
import { SpotEditModal } from './components/SpotEditModal';
import { SpotTickerBar } from './components/SpotTickerBar';
import { StackDrawer } from './components/StackDrawer';
import { COINS, CategoryFilter, MetalKey } from './data/coins';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePWAUpdate } from './hooks/usePWAUpdate';
import { useStack } from './hooks/useStack';
import {
  DEFAULT_SPOT_RATES,
  CachedSpotPayload,
  SpotOverrides,
  fetchLiveSpotPrices,
  loadCachedSpot,
  loadSpotOverrides,
  mergeEffectiveRates,
  saveSpotOverrides,
} from './services/spotService';

const THEME_STORAGE_KEY = 'meltstack_theme';
type WorkspaceView = 'coins' | 'junk-calc';

function getInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // Default to light if storage unavailable
  }
  return 'light';
}

export default function App() {
  const isOnline = useOnlineStatus();
  const { needRefresh, isUpdating, applyUpdate, dismissUpdate } = usePWAUpdate();

  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#0B0F14' : '#F8F9FA');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // The last prices fetched, or null if none ever were
  const [spot, setSpot] = useState<CachedSpotPayload | null>(() => loadCachedSpot());
  const [lastUpdateWorked, setLastUpdateWorked] = useState(false);
  const baseRates = spot?.rates ?? DEFAULT_SPOT_RATES;
  const fetchedMetals: MetalKey[] = [
    ...(spot ? (['gold', 'silver'] as const) : []),
    ...(spot?.copperFetched ? (['copper'] as const) : []),
  ];
  const [overrides, setOverrides] = useState<SpotOverrides>(() => loadSpotOverrides());
  const [isFetchingSpot, setIsFetchingSpot] = useState(false);

  const effectiveRates = useMemo(
    () => mergeEffectiveRates(baseRates, overrides),
    [baseRates, overrides]
  );

  const isFetchingRef = useRef(false);
  const lastFetchedAtRef = useRef<number>(
    spot ? Date.parse(spot.lastUpdated) || 0 : 0
  );
  const spotRef = useRef(spot);
  spotRef.current = spot;

  const refreshSpot = useCallback(async () => {
    if (!navigator.onLine || isFetchingRef.current) return;
    isFetchingRef.current = true;
    setIsFetchingSpot(true);
    try {
      setSpot(await fetchLiveSpotPrices(spotRef.current));
      setLastUpdateWorked(true);
      lastFetchedAtRef.current = Date.now();
    } catch {
      // Keep the prices we have, but stop calling them live
      setLastUpdateWorked(false);
    } finally {
      isFetchingRef.current = false;
      setIsFetchingSpot(false);
    }
  }, []);

  // Fetch on initial mount and when coming back online
  useEffect(() => {
    if (isOnline) {
      refreshSpot();
    } else {
      setLastUpdateWorked(false);
    }
  }, [isOnline, refreshSpot]);

  // 60s active-tab polling + instant resume refresh if >30s stale
  useEffect(() => {
    const POLL_INTERVAL_MS = 60_000;
    const STALE_THRESHOLD_MS = 30_000;

    const refreshIfStale = () => {
      if (
        navigator.onLine &&
        document.visibilityState === 'visible' &&
        Date.now() - lastFetchedAtRef.current >= STALE_THRESHOLD_MS
      ) {
        refreshSpot();
      }
    };

    const intervalId = window.setInterval(() => {
      if (navigator.onLine && document.visibilityState === 'visible') {
        refreshSpot();
      }
    }, POLL_INTERVAL_MS);

    document.addEventListener('visibilitychange', refreshIfStale);
    window.addEventListener('focus', refreshIfStale);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', refreshIfStale);
      window.removeEventListener('focus', refreshIfStale);
    };
  }, [refreshSpot]);

  // Spot edit modal state
  const [spotModalOpen, setSpotModalOpen] = useState(false);
  const [spotFocusMetal, setSpotFocusMetal] = useState<MetalKey | undefined>(undefined);

  const handleOpenSpotEdit = useCallback((metal?: MetalKey) => {
    setSpotFocusMetal(metal);
    setSpotModalOpen(true);
  }, []);

  const handleSaveOverrides = useCallback((next: SpotOverrides) => {
    setOverrides(next);
    saveSpotOverrides(next);
  }, []);

  const handleResetOverrides = useCallback(() => {
    setOverrides({});
    saveSpotOverrides({});
    if (navigator.onLine) {
      refreshSpot();
    }
  }, [refreshSpot]);

  // Stack & Lot management
  const {
    quantities,
    setQuantity,
    increment,
    decrement,
    addJunkLot,
    adjustJunkLot,
    removeJunkLot,
    clearLot,
    summary,
  } = useStack(effectiveRates);

  // Primary workspace tab ('coins' first so coins appear immediately without scrolling)
  const [activeView, setActiveView] = useState<WorkspaceView>('coins');

  // Catalog filtering & collapsible card state (collapsed by default for minimal scrolling)
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCoins, setExpandedCoins] = useState<Record<string, boolean>>({});

  const filteredCoins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COINS.filter((coin) => {
      if (activeCategory !== 'all' && coin.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        coin.name.toLowerCase().includes(q) ||
        coin.shortName.toLowerCase().includes(q) ||
        coin.years.toLowerCase().includes(q) ||
        coin.purityLabel.toLowerCase().includes(q) ||
        (coin.notes?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [activeCategory, searchQuery]);

  const allVisibleExpanded = useMemo(
    () => filteredCoins.length > 0 && filteredCoins.every((c) => !!expandedCoins[c.id]),
    [filteredCoins, expandedCoins]
  );

  const handleToggleCoin = useCallback((coinId: string) => {
    setExpandedCoins((prev) => ({ ...prev, [coinId]: !prev[coinId] }));
  }, []);

  const handleToggleExpandAll = useCallback(() => {
    setExpandedCoins((prev) => {
      const next = { ...prev };
      const target = !allVisibleExpanded;
      for (const coin of filteredCoins) {
        next[coin.id] = target;
      }
      return next;
    });
  }, [allVisibleExpanded, filteredCoins]);

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8F9FA] dark:bg-[#0B0F14] text-slate-900 dark:text-slate-100">
      <Header theme={theme} onToggleTheme={toggleTheme} />

      <SpotTickerBar
        rates={effectiveRates}
        overrides={overrides}
        fetched={fetchedMetals}
        lastUpdateWorked={lastUpdateWorked}
        lastUpdated={spot?.lastUpdated ?? null}
        isOnline={isOnline}
        isFetching={isFetchingSpot}
        onRefresh={refreshSpot}
        onEditSpot={handleOpenSpotEdit}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-3.5 pb-24 space-y-4">
        <PWAUpdateBanner
          visible={needRefresh}
          isUpdating={isUpdating}
          onReload={applyUpdate}
          onDismiss={dismissUpdate}
        />

        {!isOnline && (
          <div
            role="status"
            className="rounded-xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/30 px-4 py-2 text-xs text-amber-900 dark:text-amber-200"
          >
            Offline mode active — melt calculations are running on locally cached spot rates.
          </div>
        )}

        {/* Primary View Switcher: Coins Tab First, Junk Silver Calculator Separate */}
        <div
          className="inline-flex w-full sm:w-auto p-1 rounded-xl bg-slate-200/75 dark:bg-[#11151C] border border-slate-200 dark:border-slate-800"
          role="tablist"
          aria-label="Calculator views"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'coins'}
            onClick={() => setActiveView('coins')}
            className={`flex-1 sm:flex-initial min-h-[44px] px-4 rounded-lg inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              activeView === 'coins'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Coins className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Coins</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'junk-calc'}
            onClick={() => setActiveView('junk-calc')}
            className={`flex-1 sm:flex-initial min-h-[44px] px-4 rounded-lg inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              activeView === 'junk-calc'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>$1 FV Calculator</span>
          </button>
        </div>

        {activeView === 'coins' ? (
          <div className="space-y-4">
            <CategoryTabs
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              resultCount={filteredCoins.length}
              allExpanded={allVisibleExpanded}
              onToggleExpandAll={handleToggleExpandAll}
            />

            {filteredCoins.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151C] px-6 py-12 text-center space-y-3">
                <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  No coins match your current filter
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Try clearing your search or switching back to All Coins.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    setSearchQuery('');
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-amber-400 transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <section
                aria-label="U.S. coin melt catalog"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3 items-start"
              >
                {filteredCoins.map((coin) => (
                  <CoinCard
                    key={coin.id}
                    coin={coin}
                    rates={effectiveRates}
                    quantity={quantities[coin.id] ?? 0}
                    isExpanded={!!expandedCoins[coin.id]}
                    onToggleExpand={() => handleToggleCoin(coin.id)}
                    onIncrement={() => increment(coin.id, 1)}
                    onDecrement={() => decrement(coin.id, 1)}
                    onSetQuantity={(qty) => setQuantity(coin.id, qty)}
                  />
                ))}
              </section>
            )}
          </div>
        ) : (
          <JunkSilverCalculator
            silverSpot={effectiveRates.silver}
            onAddJunkLot={addJunkLot}
          />
        )}

        <footer className="pt-2 pb-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200/70 dark:border-slate-800/70">
          <span>
            Live spot via{' '}
            <a
              href="https://gold-api.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-800 dark:hover:text-slate-200 underline decoration-dotted underline-offset-2"
            >
              Gold-API
            </a>
          </span>
          <div className="flex items-center gap-2">
            <span>Quotes:</span>
            <a
              href="https://www.cnbc.com/quotes/XAU="
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-700 dark:hover:text-amber-400 underline decoration-dotted underline-offset-2"
            >
              Gold (CNBC)
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://www.cnbc.com/quotes/XAG="
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-700 dark:hover:text-amber-400 underline decoration-dotted underline-offset-2"
            >
              Silver (CNBC)
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://www.cnbc.com/quotes/@HG.1"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-700 dark:hover:text-amber-400 underline decoration-dotted underline-offset-2"
            >
              Copper (CNBC)
            </a>
          </div>
        </footer>
      </main>

      <StackDrawer
        items={summary.items}
        totalMeltValue={summary.totalMeltValue}
        totalFaceValue={summary.totalFaceValue}
        totalAswOz={summary.totalAswOz}
        totalAgwOz={summary.totalAgwOz}
        totalCoinCount={summary.totalCoinCount}
        onIncrementCoin={(coinId) => increment(coinId, 1)}
        onDecrementCoin={(coinId) => decrement(coinId, 1)}
        onRemoveCoin={(coinId) => setQuantity(coinId, 0)}
        onAdjustJunkLot={adjustJunkLot}
        onRemoveJunkLot={removeJunkLot}
        onClearLot={clearLot}
      />

      {spotModalOpen && (
        <SpotEditModal
          focusMetal={spotFocusMetal}
          baseRates={baseRates}
          fetched={fetchedMetals}
          overrides={overrides}
          onClose={() => setSpotModalOpen(false)}
          onSave={handleSaveOverrides}
          onResetAll={handleResetOverrides}
        />
      )}
    </div>
  );
}
