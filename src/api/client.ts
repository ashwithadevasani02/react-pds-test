import { customers, orders, products } from '../data/mockData';
import type { CustomerDetail, CustomerSummary, Order, Product, Settings } from '../types';

/**
 * A fake API layer. Every function returns a Promise and waits a random amount
 * of time, so the UI has to deal with loading and error states exactly as it
 * would with a real backend. Swapping this file for `fetch` calls is the only
 * change needed to connect a real server.
 */

const SETTINGS_KEY = 'dashboard:settings';

export const DEFAULT_SETTINGS: Settings = {
  fullName: 'Alex Morgan',
  email: 'alex@example.com',
  storeName: 'Northwind Goods',
  website: '',
  bio: '',
  orderEmails: true,
  weeklyReport: false,
  simulateErrors: false,
};

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function readSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/**
 * Wraps a value in a Promise that resolves after 300–900 ms.
 * When "Simulate API errors" is enabled in Settings, ~30% of data requests fail.
 * Settings requests never fail, so the toggle can always be switched off again.
 */
function respond<T>(getValue: () => T, { canFail = true } = {}): Promise<T> {
  const latency = 300 + Math.random() * 600;
  const shouldFail = canFail && readSettings().simulateErrors && Math.random() < 0.3;

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new ApiError('The server did not respond. Please try again.', 503));
        return;
      }
      try {
        resolve(getValue());
      } catch (error) {
        reject(error);
      }
    }, latency);
  });
}

export function getOrders(): Promise<Order[]> {
  return respond(() => orders);
}

export function getProducts(): Promise<Product[]> {
  return respond(() => products);
}

export function getCustomers(): Promise<CustomerSummary[]> {
  return respond(() =>
    customers.map((customer) => {
      const customerOrders = orders.filter(
        (order) => order.customerId === customer.id && order.status !== 'cancelled',
      );
      return {
        ...customer,
        orderCount: customerOrders.length,
        totalSpent: customerOrders.reduce((sum, order) => sum + order.total, 0),
      };
    }),
  );
}

export function getCustomer(id: string): Promise<CustomerDetail> {
  return respond(() => {
    const customer = customers.find((item) => item.id === id);
    if (!customer) {
      throw new ApiError(`Customer "${id}" was not found.`, 404);
    }
    return { customer, orders: orders.filter((order) => order.customerId === id) };
  });
}

export function getSettings(): Promise<Settings> {
  return respond(readSettings, { canFail: false });
}

export function saveSettings(settings: Settings): Promise<Settings> {
  return respond(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return settings;
  }, { canFail: false });
}
