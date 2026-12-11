import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  XCircle,
  TrendingUp,
  ArrowUpRight,
  Database,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { productsService } from '../../services/productsService';
import { ordersService } from '../../services/ordersService';
import { customersService } from '../../services/customersService';
import { seedService } from '../../services/seedService';
import { getReadableErrorMessage } from '../../config/errorHandler';
import { formatCurrency } from '../../config/constants';
import { Product, Order, OrderStatus } from '../../types';
import { OrderStatusBadge } from '../../components/customer/OrderStatusBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../context/ToastContext';

interface AdminDashboardPageProps {
  onNavigate: (route: string) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customerCount, setCustomerCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const { success, error } = useToast();

  const loadData = async () => {
    try {
      const [prods, ords, custs] = await Promise.all([
        productsService.getProducts(),
        ordersService.getAllOrders(),
        customersService.getCustomersWithStats(),
      ]);

      setProducts(prods || []);
      setOrders(ords || []);
      setCustomerCount(custs?.length || 0);
    } catch (err: unknown) {
      console.error('Admin dashboard load error:', err);
      error('Load Failed', getReadableErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedService.seedCatalogData();
      success('Catalog Seeded', `Populated ${res.productsCount} products and categories.`);
      await loadData();
    } catch (err: unknown) {
      error('Seeding Failed', getReadableErrorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading store overview and analytics..." />;
  }

  const totalSales = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (o.total || 0), 0);

  const totalOrdersCount = orders.length;
  const lowStockProducts = products.filter(
    (p) => p.stock > 0 && p.stock <= (p.lowStockThreshold || 5)
  );
  const outOfStockProducts = products.filter((p) => p.stock <= 0);

  const salesMap: Record<string, number> = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    salesMap[key] = 0;
  }
  orders.forEach((o) => {
    if (o.status !== 'Cancelled') {
      const key = new Date(o.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
      if (salesMap[key] !== undefined) {
        salesMap[key] += o.total || 0;
      }
    }
  });
  const chartSalesData = Object.entries(salesMap).map(([date, revenue]) => ({
    date,
    revenue: Number(revenue.toFixed(2)),
  }));

  const statusCounts: Record<OrderStatus, number> = {
    Pending: 0,
    Confirmed: 0,
    Processing: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  };
  orders.forEach((o) => {
    if (statusCounts[o.status] !== undefined) {
      statusCounts[o.status]++;
    }
  });

  const STATUS_COLORS: Record<OrderStatus, string> = {
    Pending: '#f59e0b',
    Confirmed: '#38bdf8',
    Processing: '#6366f1',
    Shipped: '#a855f7',
    Delivered: '#10b981',
    Cancelled: '#f43f5e',
  };

  const statusPieData = (Object.keys(statusCounts) as OrderStatus[])
    .filter((st) => statusCounts[st] > 0)
    .map((st) => ({
      name: st,
      value: statusCounts[st],
      color: STATUS_COLORS[st],
    }));

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Store Overview & Operations
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time analytics and inventory alerts aggregated directly from Cloud Firestore.
          </p>
        </div>

        {products.length === 0 && (
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/20"
          >
            <Database className="w-4 h-4" />
            {seeding ? 'Populating...' : 'Seed Catalog Data'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Gross Sales</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-white font-mono">
            {formatCurrency(totalSales)}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Excludes cancelled</span>
        </div>

        <div
          onClick={() => onNavigate('/admin/orders')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-white font-mono">
            {totalOrdersCount}
          </div>
          <span className="text-[10px] text-indigo-400 mt-1 flex items-center gap-0.5">
            Manage orders <ArrowUpRight className="w-3 h-3" />
          </span>
        </div>

        <div
          onClick={() => onNavigate('/admin/customers')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Customers</span>
            <Users className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-white font-mono">
            {customerCount}
          </div>
          <span className="text-[10px] text-sky-400 mt-1 flex items-center gap-0.5">
            View profiles <ArrowUpRight className="w-3 h-3" />
          </span>
        </div>

        <div
          onClick={() => onNavigate('/admin/products')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Total Products</span>
            <Package className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-white font-mono">
            {products.length}
          </div>
          <span className="text-[10px] text-purple-400 mt-1 flex items-center gap-0.5">
            Manage catalog <ArrowUpRight className="w-3 h-3" />
          </span>
        </div>

        <div
          onClick={() => onNavigate('/admin/inventory')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 cursor-pointer hover:border-amber-500/50 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Low Stock</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-amber-400 font-mono">
            {lowStockProducts.length}
          </div>
          <span className="text-[10px] text-amber-300 mt-1 block">Needs reorder</span>
        </div>

        <div
          onClick={() => onNavigate('/admin/inventory')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 cursor-pointer hover:border-rose-500/50 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Out of Stock</span>
            <XCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-rose-400 font-mono">
            {outOfStockProducts.length}
          </div>
          <span className="text-[10px] text-rose-300 mt-1 block">0 units available</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Revenue Velocity (Last 7 Days)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Calculated from confirmed transactions in Firestore.
              </p>
            </div>
            <TrendingUp className="w-5 h-5 text-indigo-400" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSalesData}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#334155' }}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#334155' }}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [formatCurrency(Number(value ?? 0)), 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Order Status Pipeline</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Current state of active fulfillment pipelines.
            </p>
          </div>

          <div className="h-56 w-full flex items-center justify-center my-2">
            {statusPieData.length === 0 ? (
              <p className="text-xs text-slate-500">No order data recorded yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconSize={8}
                    wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">Recent Orders</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Latest transactions submitted by customers.
              </p>
            </div>
            <button
              onClick={() => onNavigate('/admin/orders')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              View all
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No orders placed yet.</p>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  onClick={() => onNavigate('/admin/orders')}
                  className="py-3.5 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-800/30 px-2 rounded-xl transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white font-mono truncate">
                      #{order.id.substring(0, 10).toUpperCase()}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {order.customerName} • {order.items?.length || 0} items
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <OrderStatusBadge status={order.status} />
                    <span className="text-xs font-bold text-white font-mono">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">Inventory Watchlist</h2>
              <p className="text-xs text-slate-400 mt-0.5">Items needing replenishment.</p>
            </div>
            <button
              onClick={() => onNavigate('/admin/inventory')}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold"
            >
              Stock Manager
            </button>
          </div>

          {lowStockProducts.length === 0 && outOfStockProducts.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              <span className="text-emerald-400 font-semibold block mb-1">Healthy Inventory</span>
              All catalog products maintain quantities above low-stock thresholds.
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {[...outOfStockProducts, ...lowStockProducts].slice(0, 5).map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{item.name}</p>
                    <p className="text-[10px] text-slate-500 font-mono">SKU: {item.sku}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                      item.stock === 0
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    {item.stock === 0 ? 'Out of stock' : `${item.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
