import React, { useState, useEffect } from 'react';
import { Order } from '../../types';
import { ordersService } from '../../services/ordersService';
import { DEFAULT_PRODUCT_IMAGE, formatCurrency } from '../../config/constants';
import { OrderStatusBadge } from '../../components/customer/OrderStatusBadge';
import { OrderTimeline } from '../../components/customer/OrderTimeline';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ArrowLeft, MapPin, Mail, Phone, Calendar } from 'lucide-react';

interface OrderDetailPageProps {
  orderId: string;
  onNavigate: (route: string) => void;
}

export const OrderDetailPage: React.FC<OrderDetailPageProps> = ({ orderId, onNavigate }) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    ordersService
      .getOrderById(orderId)
      .then((data) => {
        if (!active) return;
        setOrder(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load order:', err);
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return <LoadingSpinner label="Fetching order tracking..." />;
  }

  if (!order) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-bold text-white">Order Not Found</h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-2">
          Unable to locate order #{orderId}. It may have been archived or is inaccessible.
        </p>
        <button
          onClick={() => onNavigate('/orders')}
          className="mt-6 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
        >
          Return to Orders
        </button>
      </div>
    );
  }

  const dateFormatted = new Date(order.createdAt).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="space-y-8 pb-16">
      <button
        onClick={() => onNavigate('/orders')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Orders
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
              #{order.id.substring(0, 12).toUpperCase()}
            </h1>
            <OrderStatusBadge status={order.status} size="md" />
          </div>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            Placed on {dateFormatted}
          </p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">
          Fulfillment Timeline
        </h2>
        <OrderTimeline
          status={order.status}
          createdAt={order.createdAt}
          updatedAt={order.updatedAt}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 pb-2 border-b border-slate-800">
            Purchased Equipment ({order.items?.length || 0})
          </h2>

          <div className="divide-y divide-slate-800/80">
            {order.items?.map((item, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={item.image || DEFAULT_PRODUCT_IMAGE}
                    alt={item.productName}
                    className="w-12 h-12 rounded-xl object-cover bg-slate-950 shrink-0 border border-slate-800"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{item.productName}</p>
                    <p className="text-xs text-slate-400 font-mono">
                      {item.sku && `SKU: ${item.sku} • `}
                      {item.quantity} × {formatCurrency(item.price)}
                    </p>
                  </div>
                </div>

                <span className="text-sm font-bold text-white font-mono shrink-0">
                  {formatCurrency(item.subtotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-2 text-xs text-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-400">Subtotal</span>
              <span className="font-mono text-white">{formatCurrency(order.subtotal || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Delivery Fee</span>
              <span className="font-mono text-white">
                {order.deliveryFee === 0 ? (
                  <span className="text-emerald-400">FREE</span>
                ) : (
                  formatCurrency(order.deliveryFee || 0)
                )}
              </span>
            </div>
            <div className="pt-3 border-t border-slate-800 flex justify-between items-baseline">
              <span className="text-sm font-bold text-white">Total Amount</span>
              <span className="text-xl font-extrabold text-white font-mono">
                {formatCurrency(order.total || 0)}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-800">
              Delivery Details
            </h2>

            <div className="space-y-3 text-xs text-slate-300">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">
                  Recipient
                </span>
                <span className="font-semibold text-white text-sm">{order.customerName}</span>
              </div>

              <div className="flex items-start gap-2 pt-1">
                <MapPin className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">
                    Address
                  </span>
                  <p className="text-slate-200 leading-relaxed">{order.address}</p>
                  <p className="text-slate-400">{order.city}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">
                    Contact Email
                  </span>
                  <span className="text-slate-200">{order.customerEmail}</span>
                </div>
              </div>

              {order.phone && (
                <div className="flex items-center gap-2 pt-1">
                  <Phone className="w-4 h-4 text-indigo-400 shrink-0" />
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">
                      Phone
                    </span>
                    <span className="text-slate-200">{order.phone}</span>
                  </div>
                </div>
              )}

              {order.notes && (
                <div className="pt-2 border-t border-slate-800">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">
                    Special Notes
                  </span>
                  <p className="text-slate-300 italic mt-0.5">{order.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
