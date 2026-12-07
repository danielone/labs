export type Product = {
  id: string;
  brand: string;
  name: string;
  price: number;
  width: number;
  spec: string;
  badges: [string, 'success' | 'gray'][];
  fulfillment: string;
  description: string;
  retailer: string;
  image: string;
  priceChange?: string;
};

// Sample data for the prototype (brands, prices and retailers are fictional).
export const PRODUCTS: Product[] = [
  {
    id: 'bamboo',
    brand: 'Verdant Works',
    name: 'Bamboo Sit-Stand Desk',
    price: 649,
    width: 48,
    spec: '48" W · Bamboo top',
    badges: [['Non-toxic', 'success'], ['Free pickup', 'gray']],
    fulfillment: 'Ships to NY · Pickup in Brooklyn',
    description: 'Bamboo top · white steel legs · 48" W · Non-toxic finish',
    retailer: 'Verdant Works · Price updated today',
    image: '/images/bamboo.webp',
    priceChange: '↓ $30',
  },
  {
    id: 'oak',
    brand: 'Oakline',
    name: 'Oak Veneer Electric Desk',
    price: 729,
    width: 46,
    spec: '46" W · Oak top',
    badges: [['GREENGUARD', 'success'], ['Pickup', 'gray']],
    fulfillment: 'Ships to NY · Pickup in Queens',
    description: 'Oak veneer top · white steel legs · 46" W · GREENGUARD certified',
    retailer: 'Oakline · Ships free to NY',
    image: '/images/oak.webp',
  },
  {
    id: 'birch',
    brand: 'Birchwood & Co.',
    name: 'Birch Sit-Stand Desk',
    price: 579,
    width: 42,
    spec: '42" W · Birch top',
    badges: [['FSC wood', 'success'], ['Pickup', 'gray']],
    fulfillment: 'Ships to NY · Pickup in Manhattan',
    description: 'Birch plywood top · white metal legs · 42" W · FSC-certified',
    retailer: 'Birchwood & Co. · Pickup in Manhattan',
    image: '/images/birch.webp',
  },
  {
    id: 'walnut',
    brand: 'Sprout Desk',
    name: 'Walnut A-Frame Desk',
    price: 799,
    width: 48,
    spec: '48" W · Walnut top',
    badges: [['Low-VOC', 'success'], ['Pickup', 'gray']],
    fulfillment: 'Ships to NY · Pickup in Newark',
    description: 'Walnut top · white A-frame legs · 48" W · Low-VOC finish',
    retailer: 'Sprout Desk · Pickup in Newark',
    image: '/images/walnut.webp',
  },
];

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id)!;

export const LONG_PROMPT =
  'I need help finding a standing desk no wider than 48" made from green, non-toxic materials, with a wood base and white legs. It can\'t cost more than $875 and has to be available for pickup or shipping to New York.';

export const CHIPS = [
  'Standing desk',
  'Max width 48"',
  'Green / non-toxic materials',
  'Wood top',
  'White legs',
  'Electric height-adjustable',
  'Under $875',
  'Ships to New York',
  'Local pickup',
];

const PHRASES: Record<string, string> = {
  'Max width 48"': 'no wider than 48"',
  'Green / non-toxic materials': 'made from green, non-toxic materials',
  'Wood top': 'with a wood top',
  'White legs': 'with white legs',
  'Electric height-adjustable': 'that is electric height-adjustable',
  'Under $875': 'for under $875',
  'Ships to New York': 'that ships to New York',
  'Local pickup': 'available for local pickup',
};

export function promptFromChips(selected: string[]): string {
  if (selected.length === 0) return '';
  const parts = CHIPS.filter((c) => selected.includes(c) && PHRASES[c]).map((c) => PHRASES[c]);
  let out = 'Find me a standing desk';
  parts.forEach((part, i) => {
    const attaches = /^(that|for|available) /.test(part);
    const isLast = i === parts.length - 1;
    out += attaches ? ` ${part}` : i === 0 ? ` ${part}` : isLast ? ` and ${part}` : `, ${part}`;
  });
  return out;
}

// The empty-state "suggested criteria" map onto the chat chips.
export const START_SUGGESTIONS: [label: string, chip: string][] = [
  ['Price range', 'Under $875'],
  ['Max width', 'Max width 48"'],
  ['Materials', 'Green / non-toxic materials'],
  ['Availability', 'Ships to New York'],
];

export type Criteria = {
  minPrice: number;
  maxPrice: number;
  maxWidth: number;
  materials: string[];
  pickup: boolean;
  ship: boolean;
  extra: string[];
};

export const DEFAULT_CRITERIA: Criteria = {
  minPrice: 0,
  maxPrice: 875,
  maxWidth: 48,
  materials: ['Green / eco-friendly', 'Non-toxic', 'Wood base', 'White legs'],
  pickup: true,
  ship: true,
  extra: [],
};

export function filterProducts(c: Criteria): Product[] {
  return PRODUCTS.filter(
    (p) =>
      p.price >= c.minPrice &&
      p.price <= c.maxPrice &&
      p.width <= c.maxWidth &&
      (c.pickup || c.ship) &&
      (!c.extra.includes('Pickup in Manhattan') || p.fulfillment.includes('Manhattan')),
  );
}

export const INITIAL_SUGGESTIONS = ['Height range', 'Weight capacity', 'Motor type', 'Certifications'];
export const SUGGESTION_POOL = [
  'Cable management tray',
  'Memory presets',
  'Anti-collision',
  'Ships in 2 days',
  'Quiet motor',
  'Tool-free assembly',
];

export const FIRST_REPLY =
  'Great, I found 4 standing desks that fit: each is 48" or narrower, uses low-VOC, sustainably sourced materials, and is under $875. I’ve added your requirements to the criteria panel on the right, so you can tweak them anytime.';
export const FOLLOW_UP = 'Want to narrow these down? Try one of these:';
export const FOLLOW_UP_CHIPS = ['Only electric height-adjustable', 'Under $700', 'Pickup in Manhattan'];
