import React, { useState, useEffect } from 'react';
import { ordersService } from '../../services/ordersService';
import { productsService } from '../../services/productsService';
import { getReadableErrorMessage } from '../../config/errorHandler';
import { formatCurrency } from '../../config/constants';
import { Order, Product } from '../../types';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { DollarSign, ShoppingBag, TrendingUp } from 'lucide-react';

export const AdminAnalyticsPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { error: toastError } = useToast();

  useEffect(() => {
    let active = true;
    Promise.all([ordersService.getAllOrders(), productsService.getProducts()])
      .then(([ords, prods]) => {
        if (!active) return;
        setOrders(ords || []);
        setProducts(prods || []);
      })
      .catch((err: unknown) => {
        console.error('Analytics load error:', err);
        if (active) toastError('Analytics Error', getReadableErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [toastError]);

  if (loading) {
    return <LoadingSpinner label="Compiling store analytics..." />;
  }

  const validOrders = orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalOrdersCount = validOrders.length;
  const aov = totalOrdersCount > 0 ? totalRevenue / totalOrdersCount : 0;

  const salesMap: Record<string, { revenue: number; orders: number }> = {};
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    salesMap[key] = { revenue: 0, orders: 0 };
  }
  validOrders.forEach((o) => {
    const key = new Date(o.createdAt).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
    if (salesMap[key]) {
      salesMap[key].revenue += o.total || 0;
      salesMap[key].orders += 1;
    }
  });
  const salesOverTime = Object.entries(salesMap).map(([date, data]) => ({
    date,
    revenue: Number(data.revenue.toFixed(2)),
    orders: data.orders,
  }));

  const catRevenueMap: Record<string, number> = {};
  validOrders.forEach((o) => {
    o.items?.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      const cat = prod?.categoryName || 'General';
      catRevenueMap[cat] = (catRevenueMap[cat] || 0) + item.subtotal;
    });
  });
  const categoryPerformance = Object.entries(catRevenueMap).map(([category, revenue]) => ({
    category,
    revenue: Number(revenue.toFixed(2)),
  }));

  const prodSales: Record<string, { name: string; count: number; revenue: number }> = {};
  validOrders.forEach((o) => {
    o.items?.forEach((item) => {
      if (!prodSales[item.productId]) {
        prodSales[item.productId] = {
          name: item.productName,
          count: 0,
          revenue: 0,
        };
      }
      prodSales[item.productId].count += item.quantity;
      prodSales[item.productId].revenue += item.subtotal;
    });
  });
  const bestSellers = Object.values(prodSales)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  return (
    <div className="space-y-8 pb-16">
      <div className="pb-4 border-b border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Executive Analytics & Yield
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Quantitative metrics calculated exclusively from authenticated Firestore orders.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Gross Yield</span>
            <DollarSign className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">
            {formatCurrency(totalRevenue)}
          </div>
          <p className="text-xs text-slate-400 mt-1">Net non-cancelled commerce volume</p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Volume</span>
            <ShoppingBag className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">{totalOrdersCount}</div>
          <p className="text-xs text-slate-400 mt-1">Dispatched customer orders</p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Average Order Value (AOV)
            </span>
            <TrendingUp className="w-5 h-5 text-sky-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">
            {formatCurrency(aov)}
          </div>
          <p className="text-xs text-slate-400 mt-1">Mean customer shopping cart basket</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-base font-bold text-white tracking-tight mb-1">
          Historical Revenue Over Time (14 Days)
        </h2>
        <p className="text-xs text-slate-400 mb-6">
          Daily sales trends extracted from transaction dates.
        </p>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={salesOverTime}>
              <defs>
                <linearGradient id="yieldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#f8fafc',
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue ($)"
                stroke="#38bdf8"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#yieldGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-base font-bold text-white tracking-tight mb-1">
            Category Revenue Yield
          </h2>
          <p className="text-xs text-slate-400 mb-6">
            Financial performance segmented by equipment catalog.
          </p>

          <div className="h-64 w-full">
            {categoryPerformance.length === 0 ? (
              <p className="text-xs text-slate-500 py-16 text-center">
                No sales registered by category yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryPerformance} layout="vertical">
                  <XAxis
                    type="number"
                    stroke="#64748b"
                    fontSize={11}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <YAxis dataKey="category" type="category" stroke="#64748b" fontSize={11} width={100} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                      color: '#f8fafc',
                    }}
                  />
                  <Bar dataKey="revenue" name="Revenue ($)" fill="#6366f1" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-base font-bold text-white tracking-tight mb-1">
            Top Performing Products
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            Ranked by accumulated transaction gross revenue.
          </p>

          {bestSellers.length === 0 ? (
            <p className="text-xs text-slate-500 py-16 text-center">
              No product orders recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {bestSellers.map((item, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center font-bold text-[10px] shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate max-w-[220px]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-slate-400">{item.count} units sold</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-emerald-400 shrink-0">
                    {formatCurrency(item.revenue)}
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
