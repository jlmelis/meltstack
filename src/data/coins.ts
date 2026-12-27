export type CoinCategory =
  | 'silver-90'
  | 'silver-low'
  | 'bullion-999'
  | 'gold'
  | 'base';

export type CategoryFilter = 'all' | CoinCategory;

export type MetalKey = 'gold' | 'silver' | 'copper' | 'nickel' | 'zinc';

export interface AlloyComponent {
  metal: MetalKey;
  fraction: number; // 0 to 1
}

export interface CoinSpec {
  id: string;
  name: string;
  shortName: string;
  years: string;
  category: CoinCategory;
  primaryMetal: MetalKey;
  faceValue: number;
  grossWeightGrams: number;
  purityLabel: string;
  purity: number; // Primary precious metal purity or primary alloy fraction
  aswOz: number; // Actual Silver Weight in troy ounces
  agwOz: number; // Actual Gold Weight in troy ounces
  alloyComponents?: AlloyComponent[]; // Used for accurate base-metal alloy melt values
  notes?: string;
}

export interface SpotRates {
  gold: number; // USD per troy oz
  silver: number; // USD per troy oz
  copper: number; // USD per avoirdupois lb
  nickel: number; // USD per avoirdupois lb
  zinc: number; // USD per avoirdupois lb
}

export const TROY_OZ_IN_GRAMS = 31.1034768;
export const AVOIRDUPOIS_LB_IN_GRAMS = 453.59237;

// Standard Junk Silver ASW benchmarks per $1.00 Face Value
export const JUNK_CIRCULATED_ASW_PER_DOLLAR = 0.715;
export const JUNK_EXACT_ASW_PER_DOLLAR = 0.72339;
export const KENNEDY_40_ASW_PER_DOLLAR = 0.29579;

export const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Coins' },
  { id: 'silver-90', label: '90% Silver' },
  { id: 'silver-low', label: '40% / 35% Silver' },
  { id: 'bullion-999', label: '.999 Bullion' },
  { id: 'gold', label: 'Gold' },
  { id: 'base', label: 'Base Metals' },
];

export const COINS: CoinSpec[] = [
  // 90% "Junk" Silver (1892–1964)
  {
    id: 'silver-90-dime',
    name: '90% Silver Dime',
    shortName: '90% Dime',
    years: '1892–1964',
    category: 'silver-90',
    primaryMetal: 'silver',
    faceValue: 0.1,
    grossWeightGrams: 2.5,
    purityLabel: '90% Ag',
    purity: 0.9,
    aswOz: 0.07234,
    agwOz: 0,
    notes: 'Barber, Mercury & Roosevelt',
  },
  {
    id: 'silver-90-quarter',
    name: '90% Silver Quarter',
    shortName: '90% Quarter',
    years: '1892–1964',
    category: 'silver-90',
    primaryMetal: 'silver',
    faceValue: 0.25,
    grossWeightGrams: 6.25,
    purityLabel: '90% Ag',
    purity: 0.9,
    aswOz: 0.18084,
    agwOz: 0,
    notes: 'Barber, Standing Liberty & Washington',
  },
  {
    id: 'silver-90-half',
    name: '90% Silver Half Dollar',
    shortName: '90% Half',
    years: '1892–1964',
    category: 'silver-90',
    primaryMetal: 'silver',
    faceValue: 0.5,
    grossWeightGrams: 12.5,
    purityLabel: '90% Ag',
    purity: 0.9,
    aswOz: 0.36169,
    agwOz: 0,
    notes: 'Barber, Walking Liberty, Franklin & 1964 Kennedy',
  },
  {
    id: 'silver-90-dollar',
    name: 'Morgan / Peace Silver Dollar',
    shortName: '90% Dollar',
    years: '1878–1935',
    category: 'silver-90',
    primaryMetal: 'silver',
    faceValue: 1.0,
    grossWeightGrams: 26.73,
    purityLabel: '90% Ag',
    purity: 0.9,
    aswOz: 0.77344,
    agwOz: 0,
    notes: 'Morgan (1878–1921) & Peace (1921–1935)',
  },

  // 40% & 35% Silver
  {
    id: 'silver-40-kennedy',
    name: '40% Silver Kennedy Half',
    shortName: '40% Half',
    years: '1965–1970',
    category: 'silver-low',
    primaryMetal: 'silver',
    faceValue: 0.5,
    grossWeightGrams: 11.5,
    purityLabel: '40% Ag',
    purity: 0.4,
    aswOz: 0.14789,
    agwOz: 0,
    notes: 'Silver-clad Kennedy half dollar',
  },
  {
    id: 'silver-35-war-nickel',
    name: '35% Silver War Nickel',
    shortName: 'War Nickel',
    years: '1942–1945',
    category: 'silver-low',
    primaryMetal: 'silver',
    faceValue: 0.05,
    grossWeightGrams: 5.0,
    purityLabel: '35% Ag',
    purity: 0.35,
    aswOz: 0.05626,
    agwOz: 0,
    notes: 'Large P, D, or S mintmark above Monticello',
  },
  {
    id: 'silver-40-ike',
    name: '40% Silver Eisenhower Dollar',
    shortName: '40% Ike',
    years: '1971–1976',
    category: 'silver-low',
    primaryMetal: 'silver',
    faceValue: 1.0,
    grossWeightGrams: 24.59,
    purityLabel: '40% Ag',
    purity: 0.4,
    aswOz: 0.31624,
    agwOz: 0,
    notes: 'San Francisco "S" mintmark uncirculated & proof',
  },

  // .999 Fine Silver Bullion
  {
    id: 'bullion-ase-1oz',
    name: 'American Silver Eagle (1 oz)',
    shortName: 'Silver Eagle',
    years: '1986–Present',
    category: 'bullion-999',
    primaryMetal: 'silver',
    faceValue: 1.0,
    grossWeightGrams: 31.103,
    purityLabel: '.999 Ag',
    purity: 0.999,
    aswOz: 1.0,
    agwOz: 0,
    notes: 'Official U.S. Mint 1 troy oz silver bullion coin',
  },
  {
    id: 'bullion-atb-5oz',
    name: 'ATB Silver Quarter (5 oz)',
    shortName: 'ATB 5 oz',
    years: '2010–2021',
    category: 'bullion-999',
    primaryMetal: 'silver',
    faceValue: 0.25,
    grossWeightGrams: 155.517,
    purityLabel: '.999 Ag',
    purity: 0.999,
    aswOz: 5.0,
    agwOz: 0,
    notes: 'America the Beautiful 5 troy oz bullion',
  },

  // U.S. Gold Coins (.9999 Buffalo, .9167 Gold Eagles, Pre-1933)
  {
    id: 'gold-buffalo-1oz',
    name: 'American Gold Buffalo (1 oz)',
    shortName: 'Gold Buffalo',
    years: '2006–Present',
    category: 'gold',
    primaryMetal: 'gold',
    faceValue: 50.0,
    grossWeightGrams: 31.1035,
    purityLabel: '.9999 Au',
    purity: 0.9999,
    aswOz: 0,
    agwOz: 1.0,
    notes: '24-karat pure gold bullion coin',
  },
  {
    id: 'gold-eagle-1oz',
    name: 'American Gold Eagle (1 oz)',
    shortName: 'AGE 1 oz',
    years: '1986–Present',
    category: 'gold',
    primaryMetal: 'gold',
    faceValue: 50.0,
    grossWeightGrams: 33.931,
    purityLabel: '.9167 Au',
    purity: 0.9167,
    aswOz: 0,
    agwOz: 1.0,
    notes: '22-karat crown gold alloy (1.000 ozt AGW)',
  },
  {
    id: 'gold-eagle-half',
    name: 'American Gold Eagle (1/2 oz)',
    shortName: 'AGE 1/2 oz',
    years: '1986–Present',
    category: 'gold',
    primaryMetal: 'gold',
    faceValue: 25.0,
    grossWeightGrams: 16.966,
    purityLabel: '.9167 Au',
    purity: 0.9167,
    aswOz: 0,
    agwOz: 0.5,
    notes: '22-karat gold (0.500 ozt AGW)',
  },
  {
    id: 'gold-eagle-quarter',
    name: 'American Gold Eagle (1/4 oz)',
    shortName: 'AGE 1/4 oz',
    years: '1986–Present',
    category: 'gold',
    primaryMetal: 'gold',
    faceValue: 10.0,
    grossWeightGrams: 8.483,
    purityLabel: '.9167 Au',
    purity: 0.9167,
    aswOz: 0,
    agwOz: 0.25,
    notes: '22-karat gold (0.250 ozt AGW)',
  },
  {
    id: 'gold-eagle-tenth',
    name: 'American Gold Eagle (1/10 oz)',
    shortName: 'AGE 1/10 oz',
    years: '1986–Present',
    category: 'gold',
    primaryMetal: 'gold',
    faceValue: 5.0,
    grossWeightGrams: 3.393,
    purityLabel: '.9167 Au',
    purity: 0.9167,
    aswOz: 0,
    agwOz: 0.1,
    notes: '22-karat gold (0.100 ozt AGW)',
  },
  {
    id: 'gold-pre33-20',
    name: 'Pre-1933 $20 Double Eagle',
    shortName: '$20 Double Eagle',
    years: '1850–1933',
    category: 'gold',
    primaryMetal: 'gold',
    faceValue: 20.0,
    grossWeightGrams: 33.436,
    purityLabel: '90% Au',
    purity: 0.9,
    aswOz: 0,
    agwOz: 0.9675,
    notes: 'Liberty Head & Saint-Gaudens',
  },
  {
    id: 'gold-pre33-10',
    name: 'Pre-1933 $10 Gold Eagle',
    shortName: '$10 Eagle',
    years: '1838–1933',
    category: 'gold',
    primaryMetal: 'gold',
    faceValue: 10.0,
    grossWeightGrams: 16.718,
    purityLabel: '90% Au',
    purity: 0.9,
    aswOz: 0,
    agwOz: 0.48375,
    notes: 'Liberty Head & Indian Head',
  },
  {
    id: 'gold-pre33-5',
    name: 'Pre-1933 $5 Half Eagle',
    shortName: '$5 Half Eagle',
    years: '1839–1929',
    category: 'gold',
    primaryMetal: 'gold',
    faceValue: 5.0,
    grossWeightGrams: 8.359,
    purityLabel: '90% Au',
    purity: 0.9,
    aswOz: 0,
    agwOz: 0.24187,
    notes: 'Liberty Head & Indian Head',
  },
  {
    id: 'gold-pre33-250',
    name: 'Pre-1933 $2.50 Quarter Eagle',
    shortName: '$2.50 Quarter Eagle',
    years: '1840–1929',
    category: 'gold',
    primaryMetal: 'gold',
    faceValue: 2.5,
    grossWeightGrams: 4.18,
    purityLabel: '90% Au',
    purity: 0.9,
    aswOz: 0,
    agwOz: 0.12094,
    notes: 'Liberty Head & Indian Head',
  },

  // Base Metal U.S. Coins
  {
    id: 'base-copper-cent',
    name: '95% Copper Lincoln Cent',
    shortName: 'Copper Cent',
    years: '1909–1982',
    category: 'base',
    primaryMetal: 'copper',
    faceValue: 0.01,
    grossWeightGrams: 3.11,
    purityLabel: '95% Cu / 5% Zn',
    purity: 0.95,
    aswOz: 0,
    agwOz: 0,
    alloyComponents: [
      { metal: 'copper', fraction: 0.95 },
      { metal: 'zinc', fraction: 0.05 },
    ],
    notes: 'Pre-mid-1982 bronze/brass penny. 1943 cents are steel and do not count here.',
  },
  {
    id: 'base-zinc-cent',
    name: '97.5% Zinc Lincoln Cent',
    shortName: 'Zinc Cent',
    years: '1982–Present',
    category: 'base',
    primaryMetal: 'zinc',
    faceValue: 0.01,
    grossWeightGrams: 2.5,
    purityLabel: '97.5% Zn / 2.5% Cu',
    purity: 0.975,
    aswOz: 0,
    agwOz: 0,
    alloyComponents: [
      { metal: 'zinc', fraction: 0.975 },
      { metal: 'copper', fraction: 0.025 },
    ],
    notes: 'Copper-plated zinc cent',
  },
  {
    id: 'base-nickel',
    name: 'Jefferson Nickel (Cupronickel)',
    shortName: 'Cu-Ni Nickel',
    years: '1938–Present',
    category: 'base',
    primaryMetal: 'nickel',
    faceValue: 0.05,
    grossWeightGrams: 5.0,
    purityLabel: '75% Cu / 25% Ni',
    purity: 0.25,
    aswOz: 0,
    agwOz: 0,
    alloyComponents: [
      { metal: 'copper', fraction: 0.75 },
      { metal: 'nickel', fraction: 0.25 },
    ],
    notes: 'Excludes 1942–1945 silver War Nickels',
  },
  {
    id: 'base-clad-dime',
    name: 'Clad Roosevelt Dime',
    shortName: 'Clad Dime',
    years: '1965–Present',
    category: 'base',
    primaryMetal: 'copper',
    faceValue: 0.1,
    grossWeightGrams: 2.268,
    purityLabel: '91.67% Cu / 8.33% Ni',
    purity: 0.9167,
    aswOz: 0,
    agwOz: 0,
    alloyComponents: [
      { metal: 'copper', fraction: 0.9167 },
      { metal: 'nickel', fraction: 0.0833 },
    ],
    notes: 'Cupronickel clad over pure copper core',
  },
  {
    id: 'base-clad-quarter',
    name: 'Clad Washington Quarter',
    shortName: 'Clad Quarter',
    years: '1965–Present',
    category: 'base',
    primaryMetal: 'copper',
    faceValue: 0.25,
    grossWeightGrams: 5.67,
    purityLabel: '91.67% Cu / 8.33% Ni',
    purity: 0.9167,
    aswOz: 0,
    agwOz: 0,
    alloyComponents: [
      { metal: 'copper', fraction: 0.9167 },
      { metal: 'nickel', fraction: 0.0833 },
    ],
    notes: 'Cupronickel clad over pure copper core',
  },
  {
    id: 'base-clad-half',
    name: 'Clad Kennedy Half Dollar',
    shortName: 'Clad Half',
    years: '1971–Present',
    category: 'base',
    primaryMetal: 'copper',
    faceValue: 0.5,
    grossWeightGrams: 11.34,
    purityLabel: '91.67% Cu / 8.33% Ni',
    purity: 0.9167,
    aswOz: 0,
    agwOz: 0,
    alloyComponents: [
      { metal: 'copper', fraction: 0.9167 },
      { metal: 'nickel', fraction: 0.0833 },
    ],
    notes: 'Standard circulation clad half dollar',
  },
];

export function calculateCoinMeltValue(coin: CoinSpec, rates: SpotRates): number {
  if (coin.category === 'base' && coin.alloyComponents) {
    return coin.alloyComponents.reduce((total, comp) => {
      const poundsOfMetal = (coin.grossWeightGrams * comp.fraction) / AVOIRDUPOIS_LB_IN_GRAMS;
      return total + poundsOfMetal * rates[comp.metal];
    }, 0);
  }

  if (coin.aswOz > 0) {
    return coin.aswOz * rates.silver;
  }

  if (coin.agwOz > 0) {
    return coin.agwOz * rates.gold;
  }

  return 0;
}

export function formatCurrency(value: number, precision?: number): string {
  const decimals = precision ?? (value > 0 && value < 1 ? 4 : 2);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatFaceValue(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatOz(oz: number): string {
  if (oz === 0) return '0.0000';
  if (oz >= 10) return oz.toFixed(3);
  return oz.toFixed(4);
}
