export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export type ProductCategory = 'Electronics' | 'Home' | 'Clothing' | 'Books' | 'Sports';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  city: string;
  country: string;
  /** ISO date string */
  joinedAt: string;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerId: string;
  /** Denormalised so the orders table can search and sort by name without a join. */
  customerName: string;
  /** ISO date string */
  date: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
}

export interface CustomerSummary extends Customer {
  orderCount: number;
  totalSpent: number;
}

export interface CustomerDetail {
  customer: Customer;
  orders: Order[];
}

export interface Settings {
  fullName: string;
  email: string;
  storeName: string;
  website: string;
  bio: string;
  orderEmails: boolean;
  weeklyReport: boolean;
  simulateErrors: boolean;
}
