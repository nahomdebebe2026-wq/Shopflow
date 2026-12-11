export type UserRole = 'ADMIN' | 'CUSTOMER';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  address?: string;
  city?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminRecord {
  userId: string;
  email: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  categoryName?: string;
  sku: string;
  stock: number;
  lowStockThreshold: number;
  images: string[];
  active: boolean;
  featured?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  image?: string;
  active: boolean;
  createdAt: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface OrderItem {
  id?: string;
  orderId?: string;
  productId: string;
  productName: string;
  sku?: string;
  price: number;
  quantity: number;
  image?: string;
  subtotal: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  city: string;
  notes?: string;
  status: OrderStatus;
  subtotal: number;
  deliveryFee: number;
  total: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt?: string;
}

export interface InventoryLog {
  id: string;
  productId: string;
  productName: string;
  sku?: string;
  previousQuantity: number;
  adjustment: number;
  newQuantity: number;
  reason: string;
  performedBy: string;
  performedByEmail?: string;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface StoreSettings {
  storeName: string;
  deliveryFee: number;
  currency: string;
  contactEmail: string;
  supportPhone: string;
  freeDeliveryThreshold?: number;
}

export interface AnalyticsSummary {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  lowStockCount: number;
  outOfStockCount: number;
  averageOrderValue: number;
  salesByDate: { date: string; revenue: number; orders: number }[];
  ordersByStatus: { status: string; count: number; color: string }[];
  topSellingProducts: { id: string; name: string; salesCount: number; revenue: number }[];
  categoryPerformance: { category: string; revenue: number; itemsSold: number }[];
}
