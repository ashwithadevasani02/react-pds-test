import type { Customer, Order, OrderItem, OrderStatus, Product } from '../types';

/**
 * Small seeded pseudo-random generator (mulberry32).
 * A fixed seed means every visitor sees the same dataset, which keeps the demo
 * stable while still looking "real".
 */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = createRandom(42);
const randomInt = (min: number, max: number) => Math.floor(random() * (max - min + 1)) + min;
const pick = <T,>(items: readonly T[]): T => items[Math.floor(random() * items.length)];

const DAY_MS = 24 * 60 * 60 * 1000;

/** Dates are generated relative to "today" so the charts never look stale. */
function daysAgo(days: number): string {
  const date = new Date(Date.now() - days * DAY_MS);
  date.setHours(randomInt(8, 21), randomInt(0, 59), 0, 0);
  return date.toISOString();
}

export const products: Product[] = [
  { id: 'P-01', name: 'Wireless Headphones', category: 'Electronics', price: 129 },
  { id: 'P-02', name: 'Mechanical Keyboard', category: 'Electronics', price: 89 },
  { id: 'P-03', name: 'USB-C Hub', category: 'Electronics', price: 45 },
  { id: 'P-04', name: 'Ceramic Mug Set', category: 'Home', price: 32 },
  { id: 'P-05', name: 'Desk Lamp', category: 'Home', price: 58 },
  { id: 'P-06', name: 'Linen Throw Pillow', category: 'Home', price: 24 },
  { id: 'P-07', name: 'Merino Sweater', category: 'Clothing', price: 95 },
  { id: 'P-08', name: 'Rain Jacket', category: 'Clothing', price: 140 },
  { id: 'P-09', name: 'Clean Code', category: 'Books', price: 38 },
  { id: 'P-10', name: 'Design Systems Handbook', category: 'Books', price: 29 },
  { id: 'P-11', name: 'Yoga Mat', category: 'Sports', price: 42 },
  { id: 'P-12', name: 'Running Shoes', category: 'Sports', price: 120 },
];

const FIRST_NAMES = [
  'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Elif', 'Mehmet', 'Zeynep', 'Lucas', 'Mia',
  'Hannah', 'Leo', 'Sofia', 'Can', 'Ayşe', 'Jonas', 'Clara', 'Mateo', 'Nora', 'Emir',
];
const LAST_NAMES = [
  'Smith', 'Müller', 'Yılmaz', 'Garcia', 'Rossi', 'Kaya', 'Johnson', 'Dubois', 'Novak',
  'Demir', 'Jansen', 'Silva', 'Andersen', 'Şahin', 'Brown',
];
const LOCATIONS = [
  { city: 'Berlin', country: 'Germany' },
  { city: 'Istanbul', country: 'Türkiye' },
  { city: 'Amsterdam', country: 'Netherlands' },
  { city: 'London', country: 'United Kingdom' },
  { city: 'Paris', country: 'France' },
  { city: 'Madrid', country: 'Spain' },
  { city: 'Ankara', country: 'Türkiye' },
  { city: 'Vienna', country: 'Austria' },
];

const CUSTOMER_COUNT = 48;
const ORDER_COUNT = 640;

export const customers: Customer[] = Array.from({ length: CUSTOMER_COUNT }, (_, index) => {
  const first = pick(FIRST_NAMES);
  const last = pick(LAST_NAMES);
  const location = pick(LOCATIONS);
  const emailName = `${first}.${last}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z.]/g, '');
  return {
    id: `C-${String(index + 1).padStart(3, '0')}`,
    name: `${first} ${last}`,
    email: `${emailName}${index + 1}@example.com`,
    ...location,
    joinedAt: daysAgo(randomInt(380, 900)),
  };
});

function randomStatus(ageInDays: number): OrderStatus {
  // Recent orders are more likely to still be in progress.
  if (ageInDays < 3) return pick(['pending', 'processing', 'processing', 'shipped']);
  if (ageInDays < 10) return pick(['processing', 'shipped', 'shipped', 'delivered']);
  return random() < 0.08 ? 'cancelled' : 'delivered';
}

function randomItems(): OrderItem[] {
  const count = randomInt(1, 3);
  return Array.from({ length: count }, () => {
    const product = pick(products);
    return { productId: product.id, quantity: randomInt(1, 3), unitPrice: product.price };
  });
}

export const orders: Order[] = Array.from({ length: ORDER_COUNT }, (_, index) => {
  const customer = pick(customers);
  const ageInDays = randomInt(0, 364);
  const items = randomItems();
  return {
    id: `ORD-${1000 + index}`,
    customerId: customer.id,
    customerName: customer.name,
    date: daysAgo(ageInDays),
    status: randomStatus(ageInDays),
    items,
    total: items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
  };
}).sort((a, b) => b.date.localeCompare(a.date));
