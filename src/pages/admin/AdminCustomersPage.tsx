import React, { useState, useEffect } from 'react';
import { customersService, CustomerWithStats } from '../../services/customersService';
import { ordersService } from '../../services/ordersService';
import { getReadableErrorMessage } from '../../config/errorHandler';
import { formatCurrency } from '../../config/constants';
import { Order } from '../../types';
import { OrderStatusBadge } from '../../components/customer/OrderStatusBadge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { Search } from 'lucide-react';

export const AdminCustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [selectedCust, setSelectedCust] = useState<CustomerWithStats | null>(null);
  const [custOrders, setCustOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const { error: toastError } = useToast();

  useEffect(() => {
    let active = true;
    customersService
      .getCustomersWithStats()
      .then((data) => {
        if (!active) return;
        setCustomers(data || []);
        setLoading(false);
      })
      .catch((err: unknown) => {
        console.error('Failed to load customers:', err);
        if (active) {
          toastError('Load Failed', getReadableErrorMessage(err));
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [toastError]);

  const openCustomerModal = async (cust: CustomerWithStats) => {
    setSelectedCust(cust);
    setModalOpen(true);
    setLoadingOrders(true);
    try {
      const orders = await ordersService.getCustomerOrders(cust.id);
      setCustOrders(orders || []);
    } catch (err: unknown) {
      console.error('Failed to load customer orders:', err);
      toastError('Order Load Failed', getReadableErrorMessage(err));
    } finally {
      setLoadingOrders(false);
    }
  };

  const filteredCustomers = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
  });

  if (loading) {
    return <LoadingSpinner label="Compiling customer directory..." />;
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="pb-4 border-b border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Customer Accounts & Profiles
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Inspect customer lifetime value, historical order transactions, and shipping addresses.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by customer name or email..."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Total Orders</th>
                <th className="py-3.5 px-4">Lifetime Spend</th>
                <th className="py-3.5 px-4">Joined Date</th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No customers found matching search terms.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => {
                  const joined = cust.createdAt
                    ? new Date(cust.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : 'N/A';

                  return (
                    <tr key={cust.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-xs shrink-0">
                            {cust.name?.charAt(0).toUpperCase() || 'C'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-white truncate max-w-[180px]">
                              {cust.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate max-w-[180px]">
                              {cust.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            cust.role === 'ADMIN'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}
                        >
                          {cust.role}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-medium">
                        {cust.totalOrders} {cust.totalOrders === 1 ? 'order' : 'orders'}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-white">
                        {formatCurrency(cust.totalSpent)}
                      </td>

                      <td className="py-3.5 px-4 text-slate-400 font-mono">{joined}</td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => openCustomerModal(cust)}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white font-medium text-xs transition-colors"
                        >
                          View Ledger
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

      {selectedCust && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={selectedCust.name}
          subtitle={`Account ID: ${selectedCust.id} • ${selectedCust.email}`}
          maxWidth="2xl"
        >
          <div className="space-y-6 text-xs text-slate-200">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Lifetime Value
                </span>
                <span className="text-xl font-bold font-mono text-emerald-400">
                  {formatCurrency(selectedCust.totalSpent)}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Total Orders Placed
                </span>
                <span className="text-xl font-bold font-mono text-white">
                  {selectedCust.totalOrders}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">
                Stored Shipping & Contact
              </span>
              <p className="text-slate-300">
                <span className="text-slate-500">Address: </span>
                {selectedCust.address || 'No saved street address'}
                {selectedCust.city ? `, ${selectedCust.city}` : ''}
              </p>
              {selectedCust.phone && (
                <p className="text-slate-300">
                  <span className="text-slate-500">Phone: </span>
                  {selectedCust.phone}
                </p>
              )}
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold mb-2">
                Customer Transactions ({custOrders.length})
              </span>

              {loadingOrders ? (
                <LoadingSpinner size="sm" label="Loading customer ledger..." />
              ) : custOrders.length === 0 ? (
                <p className="p-4 text-center text-slate-500 bg-slate-950 rounded-xl border border-slate-800">
                  No orders found for this customer.
                </p>
              ) : (
                <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl overflow-hidden bg-slate-950 max-h-56 overflow-y-auto">
                  {custOrders.map((ord) => (
                    <div key={ord.id} className="p-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono font-bold text-white">
                          #{ord.id.substring(0, 10).toUpperCase()}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {new Date(ord.createdAt).toLocaleDateString()} •{' '}
                          {ord.items?.length || 0} items
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <OrderStatusBadge status={ord.status} />
                        <span className="font-mono font-bold text-white">
                          {formatCurrency(ord.total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
