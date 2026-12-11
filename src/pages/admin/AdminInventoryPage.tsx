import React, { useState, useEffect } from 'react';
import { productsService } from '../../services/productsService';
import { inventoryService } from '../../services/inventoryService';
import { getReadableErrorMessage } from '../../config/errorHandler';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Product, InventoryLog } from '../../types';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import { Boxes, Search, Sliders, History } from 'lucide-react';

export const AdminInventoryPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { success, error: toastError, warning } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'levels' | 'history'>('levels');
  const [search, setSearch] = useState('');

  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [adjustmentAmount, setAdjustmentAmount] = useState<string>('0');
  const [adjustmentReason, setAdjustmentReason] = useState<string>(
    'Routine warehouse count reconciliation'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const [prods, auditLogs] = await Promise.all([
        productsService.getProducts(),
        inventoryService.getInventoryLogs(),
      ]);
      setProducts(prods || []);
      setLogs(auditLogs || []);
    } catch (err: unknown) {
      console.error('Failed to load inventory:', err);
      toastError('Load Failed', getReadableErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAdjustModal = (product: Product) => {
    setSelectedProduct(product);
    setAdjustmentAmount('0');
    setAdjustmentReason('Restock order received from manufacturer');
    setAdjustModalOpen(true);
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !currentUser) return;

    const amount = parseInt(adjustmentAmount, 10);
    if (isNaN(amount) || amount === 0) {
      warning('Invalid Adjustment', 'Please specify a non-zero adjustment amount (+ or -).');
      return;
    }

    if (selectedProduct.stock + amount < 0) {
      warning('Negative Stock Denied', 'An adjustment cannot reduce total stock below zero.');
      return;
    }

    setIsSubmitting(true);
    try {
      await inventoryService.adjustStock(
        selectedProduct.id,
        amount,
        adjustmentReason,
        currentUser.uid,
        currentUser.email || 'Admin'
      );

      success(
        'Inventory Adjusted',
        `${amount > 0 ? '+' : ''}${amount} units logged for "${selectedProduct.name}".`
      );
      setAdjustModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      toastError('Adjustment Failed', getReadableErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
  });

  if (loading) {
    return <LoadingSpinner label="Auditing warehouse inventory..." />;
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Inventory & Stock Control
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Monitor SKU levels, execute adjustments, and inspect immutable audit trail logs.
          </p>
        </div>

        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl gap-1">
          <button
            onClick={() => setActiveTab('levels')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'levels'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Boxes className="w-3.5 h-3.5" />
            Stock Levels ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Audit Trail ({logs.length})
          </button>
        </div>
      </div>

      {activeTab === 'levels' ? (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by SKU or item name..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Item & SKU</th>
                    <th className="py-3.5 px-4">Current Stock</th>
                    <th className="py-3.5 px-4">Threshold</th>
                    <th className="py-3.5 px-4">Stock Health</th>
                    <th className="py-3.5 px-4">Last Updated</th>
                    <th className="py-3.5 px-4 text-right">Adjust Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-200">
                  {filteredProducts.map((p) => {
                    const status = inventoryService.getStockStatus(p);
                    const lastUpdated = p.updatedAt
                      ? new Date(p.updatedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })
                      : 'Initial';

                    return (
                      <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-white truncate max-w-[240px]">{p.name}</p>
                          <p className="text-[11px] text-slate-400 font-mono">SKU: {p.sku}</p>
                        </td>

                        <td className="py-3.5 px-4 font-mono font-extrabold text-sm text-white">
                          {p.stock}
                        </td>

                        <td className="py-3.5 px-4 font-mono text-slate-400">
                          {p.lowStockThreshold || 5}
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${status.color}`}
                          >
                            {status.label}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-slate-400 font-mono">{lastUpdated}</td>

                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => openAdjustModal(p)}
                            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white font-medium text-xs flex items-center gap-1.5 ml-auto transition-colors"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                            Adjust Stock
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Product Name</th>
                  <th className="py-3.5 px-4">Previous</th>
                  <th className="py-3.5 px-4">Adjustment</th>
                  <th className="py-3.5 px-4">New Level</th>
                  <th className="py-3.5 px-4">Reason / Event</th>
                  <th className="py-3.5 px-4">Performed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500">
                      No stock adjustments have been recorded yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => {
                    const isPositive = log.adjustment > 0;
                    return (
                      <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-slate-400 whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString(undefined, {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-white truncate max-w-[200px]">
                          {log.productName}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-400">
                          {log.previousQuantity}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold">
                          <span
                            className={
                              isPositive
                                ? 'text-emerald-400'
                                : log.adjustment < 0
                                ? 'text-rose-400'
                                : 'text-slate-400'
                            }
                          >
                            {isPositive ? `+${log.adjustment}` : log.adjustment}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-white">
                          {log.newQuantity}
                        </td>
                        <td
                          className="py-3.5 px-4 text-slate-300 max-w-[240px] truncate"
                          title={log.reason}
                        >
                          {log.reason}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 truncate max-w-[150px]">
                          {log.performedByEmail || log.performedBy}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedProduct && (
        <Modal
          isOpen={adjustModalOpen}
          onClose={() => setAdjustModalOpen(false)}
          title={`Adjust Stock: ${selectedProduct.name}`}
          subtitle={`Current Level: ${selectedProduct.stock} units • SKU: ${selectedProduct.sku}`}
          maxWidth="md"
        >
          <form onSubmit={handleAdjustSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Adjustment Amount (+ for restock, - for shrinkage/defect) *
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  required
                  value={adjustmentAmount}
                  onChange={(e) => setAdjustmentAmount(e.target.value)}
                  placeholder="+10 or -3"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
                <div className="shrink-0 text-xs text-slate-400 font-mono">
                  Result:{' '}
                  <span className="font-bold text-white">
                    {Math.max(0, selectedProduct.stock + (parseInt(adjustmentAmount, 10) || 0))} units
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Audit Reason *
              </label>
              <textarea
                rows={2}
                required
                maxLength={300}
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
                placeholder="Supplier shipment arrival, physical count discrepancy, damaged item, etc."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setAdjustModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/20"
              >
                {isSubmitting ? 'Logging...' : 'Commit Stock Audit'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
