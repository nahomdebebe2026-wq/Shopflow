import React, { useState, useEffect } from 'react';
import { Order } from '../../types';
import { ordersService } from '../../services/ordersService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getReadableErrorMessage } from '../../config/errorHandler';
import { formatCurrency } from '../../config/constants';
import { OrderStatusBadge } from '../../components/customer/OrderStatusBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { AuthModal } from '../../components/auth/AuthModal';
import { ShoppingBag, ChevronRight, Calendar, Package } from 'lucide-react';

interface OrdersPageProps {
  onNavigate: (route: string) => void;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { error: toastError } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    ordersService
      .getCustomerOrders(currentUser.uid)
      .then((data) => {
        if (!active) return;
        setOrders(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        console.error('Failed to load orders:', err);
        if (active) {
          toastError('Failed to Load Orders', getReadableErrorMessage(err));
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [currentUser, toastError]);

  if (!currentUser) {
    return (
      <div className="py-16 text-center max-w-md mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-white tracking-tight">Sign In to View Orders</h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
          Please sign in to your ShopFlow customer account to track your recent orders and delivery timelines.
        </p>
        <button
          onClick={() => setAuthModalOpen(true)}
          className="mt-6 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02]"
        >
          Sign In with Email
        </button>

        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          initialTab="login"
        />
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner label="Retrieving your orders..." />;
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="pb-4 border-b border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          My Order History
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Review transactions, live delivery statuses, and receipts for account {currentUser.email}.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No Orders Found"
          description="You haven't placed any orders yet. Discover our catalog to equip your workspace."
          action={{
            label: 'Browse Catalog',
            onClick: () => onNavigate('/products'),
          }}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const itemCount = order.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
            const dateStr = new Date(order.createdAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <div
                key={order.id}
                onClick={() => onNavigate(`/orders/${order.id}`)}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-bold text-white font-mono">
                      #{order.id.substring(0, 10).toUpperCase()}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {dateStr}
                    </span>
                    <span>•</span>
                    <span>
                      {itemCount} {itemCount === 1 ? 'item' : 'items'}
                    </span>
                    <span>•</span>
                    <span className="text-slate-300 font-semibold font-mono text-sm">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                  <span className="text-xs font-semibold text-indigo-400 group-hover:text-indigo-300 flex items-center gap-1">
                    View Tracking & Details
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
