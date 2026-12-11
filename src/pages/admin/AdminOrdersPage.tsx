import React, { useState, useEffect } from 'react';
import { ordersService } from '../../services/ordersService';
import { getReadableErrorMessage } from '../../config/errorHandler';
import { DEFAULT_PRODUCT_IMAGE, formatCurrency } from '../../config/constants';
import { Order, OrderStatus } from '../../types';
import { OrderStatusBadge } from '../../components/customer/OrderStatusBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { Search, Eye } from 'lucide-react';

const ALL_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const { success, error: toastError } = useToast();

  const loadOrders = async () => {
    try {
      const data = await ordersService.getAllOrders();
      setOrders(data || []);
    } catch (err: unknown) {
      console.error('Failed to load admin orders:', err);
      toastError('Load Failed', getReadableErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const openOrderModal = (order: Order) => {
    setSelectedOrder(order);
    setModalOpen(true);
  };

  const handleStatusChange = async (newStatus: OrderStatus) => {
    if (!selectedOrder) return;
    setIsUpdatingStatus(true);
    try {
      await ordersService.updateOrderStatus(selectedOrder.id, newStatus);
      success(
        'Status Updated',
        `Order #${selectedOrder.id.substring(0, 8)} status set to "${newStatus}".`
      );
      setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
      await loadOrders();
    } catch (err: unknown) {
      toastError('Update Failed', getReadableErrorMessage(err));
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const matchId = o.id.toLowerCase().includes(q);
      const matchCust = o.customerName.toLowerCase().includes(q);
      const matchEmail = o.customerEmail.toLowerCase().includes(q);
      if (!matchId && !matchCust && !matchEmail) return false;
    }

    return true;
  });

  if (loading) {
    return <LoadingSpinner label="Loading fulfillment orders..." />;
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Order Fulfillment & Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track customer shipments, process transitions, and inspect transaction manifests.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, customer name, email..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              statusFilter === 'ALL'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            All ({orders.length})
          </button>
          {ALL_STATUSES.map((st) => {
            const count = orders.filter((o) => o.status === st).length;
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  statusFilter === st
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Order Reference</th>
                <th className="py-3.5 px-4">Customer Details</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Items</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Current Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No orders match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const itemCount = ord.items?.reduce((s, i) => s + i.quantity, 0) || 0;
                  const dateStr = new Date(ord.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  });

                  return (
                    <tr key={ord.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-white">
                        #{ord.id.substring(0, 10).toUpperCase()}
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-white">{ord.customerName}</p>
                        <p className="text-[11px] text-slate-400 truncate max-w-[180px]">
                          {ord.customerEmail}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 text-slate-400 font-mono">{dateStr}</td>

                      <td className="py-3.5 px-4 font-mono">{itemCount} units</td>

                      <td className="py-3.5 px-4 font-mono font-bold text-white">
                        {formatCurrency(ord.total)}
                      </td>

                      <td className="py-3.5 px-4">
                        <OrderStatusBadge status={ord.status} />
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => openOrderModal(ord)}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white font-medium text-xs inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect & Manage
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={`Order #${selectedOrder.id.substring(0, 12).toUpperCase()}`}
          subtitle={`Placed by ${selectedOrder.customerName} on ${new Date(
            selectedOrder.createdAt
          ).toLocaleString()}`}
          maxWidth="2xl"
        >
          <div className="space-y-6 text-xs text-slate-200">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">
                  Fulfillment Status
                </span>
                <div className="mt-1">
                  <OrderStatusBadge status={selectedOrder.status} size="md" />
                </div>
              </div>

              {selectedOrder.status !== 'Delivered' && selectedOrder.status !== 'Cancelled' ? (
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 text-xs">Transition To:</span>
                  <select
                    disabled={isUpdatingStatus}
                    value={selectedOrder.status}
                    onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
                    className="bg-slate-900 border border-slate-700 rounded-xl py-1.5 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 font-semibold"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <span className="text-[11px] text-slate-500 italic">
                  Terminal state ({selectedOrder.status})
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="space-y-1">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">
                  Customer Contact
                </span>
                <p className="font-semibold text-white">{selectedOrder.customerName}</p>
                <p className="text-slate-400">{selectedOrder.customerEmail}</p>
                {selectedOrder.phone && <p className="text-slate-400">{selectedOrder.phone}</p>}
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">
                  Shipping Destination
                </span>
                <p className="text-slate-200">{selectedOrder.address}</p>
                <p className="text-slate-400">{selectedOrder.city}</p>
                {selectedOrder.notes && (
                  <p className="text-slate-400 italic text-[11px] pt-1">
                    Notes: {selectedOrder.notes}
                  </p>
                )}
              </div>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold mb-2">
                Itemized Manifest
              </span>
              <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
                {selectedOrder.items?.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={item.image || DEFAULT_PRODUCT_IMAGE}
                        alt=""
                        className="w-9 h-9 rounded-lg object-cover bg-slate-900 shrink-0"
                      />
                      <div>
                        <p className="font-semibold text-white">{item.productName}</p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {item.quantity} × {formatCurrency(item.price)}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-white">
                      {formatCurrency(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-1.5 text-right font-mono">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal:</span>
                <span>{formatCurrency(selectedOrder.subtotal || 0)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Delivery Fee:</span>
                <span>{formatCurrency(selectedOrder.deliveryFee || 0)}</span>
              </div>
              <div className="flex justify-between text-white font-bold text-sm pt-1 border-t border-slate-800">
                <span>Total Received:</span>
                <span className="text-emerald-400">{formatCurrency(selectedOrder.total)}</span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
