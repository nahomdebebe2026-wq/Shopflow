import React, { useState, useEffect } from 'react';
import { productsService } from '../../services/productsService';
import { storageService } from '../../services/storageService';
import { getReadableErrorMessage } from '../../config/errorHandler';
import {
  DEFAULT_PRODUCT_IMAGE,
  formatCurrency,
  isValidExternalUrl,
} from '../../config/constants';
import { Product, Category } from '../../types';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { Plus, Search, Edit, Trash2, Upload, Check, X } from 'lucide-react';

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [sku, setSku] = useState('');
  const [stock, setStock] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [categoryId, setCategoryId] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [active, setActive] = useState(true);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { success, error: toastError, warning } = useToast();

  const loadData = async () => {
    try {
      const [prods, cats] = await Promise.all([
        productsService.getProducts(),
        productsService.getCategories(),
      ]);
      setProducts(prods || []);
      setCategories(cats || []);
    } catch (err: unknown) {
      console.error('Failed to load products/categories:', err);
      toastError('Load Failed', getReadableErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setPrice('');
    setSku('');
    setStock('');
    setLowStockThreshold('5');
    setCategoryId(categories[0]?.id || '');
    setCategoryName(categories[0]?.name || '');
    setActive(true);
    setImageUrls([]);
    setImageUrlInput('');
    setIsModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setName(prod.name);
    setDescription(prod.description);
    setPrice(prod.price.toString());
    setSku(prod.sku);
    setStock(prod.stock.toString());
    setLowStockThreshold(prod.lowStockThreshold?.toString() || '5');
    setCategoryId(prod.categoryId);
    setCategoryName(prod.categoryName || '');
    setActive(prod.active);
    setImageUrls(prod.images || []);
    setImageUrlInput('');
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const downloadUrl = await storageService.uploadProductImage(file);
      setImageUrls((prev) => [...prev, downloadUrl]);
      success('Image Uploaded', 'Stored safely in Firebase Storage.');
    } catch (err: unknown) {
      toastError('Upload Warning', getReadableErrorMessage(err));
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!isValidExternalUrl(trimmed)) {
      warning('Invalid URL', 'Please enter a valid http:// or https:// image URL.');
      return;
    }
    setImageUrls((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleRemoveImage = (index: number) => {
    setImageUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !sku.trim() || !price || !stock) {
      warning('Validation Error', 'Name, SKU, Price, and Stock are required fields.');
      return;
    }

    const priceNum = parseFloat(price);
    const stockNum = parseInt(stock, 10);
    const thresholdNum = parseInt(lowStockThreshold, 10) || 5;

    if (isNaN(priceNum) || priceNum < 0) {
      warning('Invalid Price', 'Price must be a valid positive number.');
      return;
    }

    if (isNaN(stockNum) || stockNum < 0) {
      warning('Invalid Stock', 'Stock must be an integer >= 0.');
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedCat = categories.find((c) => c.id === categoryId);
      const catTitle = selectedCat?.name || categoryName || 'General';
      const finalImages = imageUrls.length > 0 ? imageUrls : [DEFAULT_PRODUCT_IMAGE];

      if (editingProduct) {
        await productsService.updateProduct(editingProduct.id, {
          name: name.trim(),
          description: description.trim(),
          price: priceNum,
          sku: sku.trim().toUpperCase(),
          stock: stockNum,
          lowStockThreshold: thresholdNum,
          categoryId,
          categoryName: catTitle,
          images: finalImages,
          active,
        });
        success('Product Updated', `"${name}" changes saved to Firestore.`);
      } else {
        await productsService.createProduct({
          name: name.trim(),
          description: description.trim(),
          price: priceNum,
          sku: sku.trim().toUpperCase(),
          stock: stockNum,
          lowStockThreshold: thresholdNum,
          categoryId,
          categoryName: catTitle,
          images: finalImages,
          active,
        });
        success('Product Created', `"${name}" added to catalog.`);
      }

      setIsModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      toastError('Operation Failed', getReadableErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDeleteProduct = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await productsService.deleteProduct(deleteTarget.id);
      success('Product Removed', `"${deleteTarget.name}" deleted from Firestore.`);
      setDeleteTarget(null);
      await loadData();
    } catch (err: unknown) {
      toastError('Delete Failed', getReadableErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleStatus = async (prod: Product) => {
    try {
      await productsService.toggleProductStatus(prod.id, prod.active);
      success('Status Changed', `Product marked as ${!prod.active ? 'Active' : 'Inactive'}.`);
      await loadData();
    } catch (err: unknown) {
      toastError('Error', getReadableErrorMessage(err));
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    try {
      await productsService.createCategory({
        name: newCatName.trim(),
        description: newCatDesc.trim(),
        active: true,
      });
      success('Category Added', `Category "${newCatName}" created.`);
      setNewCatName('');
      setNewCatDesc('');
      setCategoryModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      toastError('Failed', getReadableErrorMessage(err));
    }
  };

  const filteredProducts = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      (p.categoryName || '').toLowerCase().includes(q)
    );
  });

  if (loading) {
    return <LoadingSpinner label="Loading products repository..." />;
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Product Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Create, edit, toggle visibility, and configure catalog items.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCategoryModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 transition-colors"
          >
            Manage Categories
          </button>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
          >
            <Plus className="w-4 h-4" />
            Add New Product
          </button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by name, SKU, or category..."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Item & Image</th>
                <th className="py-3.5 px-4">SKU</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Price</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No products found matching your search.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.images?.[0] || DEFAULT_PRODUCT_IMAGE}
                          alt=""
                          className="w-10 h-10 rounded-lg object-cover bg-slate-950 shrink-0 border border-slate-800"
                        />
                        <div className="min-w-0">
                          <p
                            className="font-semibold text-white truncate max-w-[200px]"
                            title={prod.name}
                          >
                            {prod.name}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate max-w-[200px]">
                            {prod.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-300 font-medium">
                      {prod.sku}
                    </td>

                    <td className="py-3.5 px-4 text-slate-400">
                      {prod.categoryName || 'General'}
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-white">
                      {formatCurrency(prod.price)}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center font-mono font-semibold px-2 py-0.5 rounded-full text-[11px] ${
                          prod.stock === 0
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            : prod.stock <= (prod.lowStockThreshold || 5)
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}
                      >
                        {prod.stock} units
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleStatus(prod)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors ${
                          prod.active
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                            : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
                        }`}
                      >
                        {prod.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="Edit product"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(prod)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                        title="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Catalog Product' : 'Create New Product'}
        subtitle="Configure pricing, SKU allocation, and upload images to Firebase Storage."
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                maxLength={200}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ergonomic Mech Keyboard"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">SKU *</label>
              <input
                type="text"
                required
                maxLength={64}
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. KB-EM75-BLK"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white uppercase font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <textarea
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Product specifications, materials, and highlights..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Price (USD) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="149.99"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Initial Stock *
              </label>
              <input
                type="number"
                min="0"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="25"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Low Stock Threshold
              </label>
              <input
                type="number"
                min="1"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                placeholder="5"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  const found = categories.find((c) => c.id === e.target.value);
                  if (found) setCategoryName(found.name);
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="">Select Category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center pt-6">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 w-4 h-4 accent-indigo-600"
                />
                <span className="font-semibold">Active in Storefront Catalog</span>
              </label>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <label className="block text-xs font-semibold text-slate-300">
              Product Images (Firebase Storage / URL)
            </label>

            <div className="flex gap-2">
              <label className="cursor-pointer px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors shrink-0">
                <Upload className="w-3.5 h-3.5 text-indigo-400" />
                <span>{isUploading ? 'Uploading...' : 'Upload Image File'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>

              <div className="flex-1 flex gap-2">
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Or enter direct image URL (https://...)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-xl font-medium"
                >
                  Add URL
                </button>
              </div>
            </div>

            {imageUrls.length > 0 && (
              <div className="flex gap-2 flex-wrap pt-2">
                {imageUrls.map((url, i) => (
                  <div
                    key={i}
                    className="relative group w-16 h-16 rounded-xl overflow-hidden border border-slate-700"
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(i)}
                      className="absolute top-1 right-1 p-0.5 bg-rose-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  {editingProduct ? 'Save Product Changes' : 'Create Product'}
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        title="Add Catalog Category"
        subtitle="Group equipment for easier browsing in the storefront."
        maxWidth="md"
      >
        <form onSubmit={handleCreateCategory} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Category Name *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="e.g. Ergonomics & Deskware"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <textarea
              rows={2}
              maxLength={500}
              value={newCatDesc}
              onChange={(e) => setNewCatDesc(e.target.value)}
              placeholder="Brief summary for catalog headers..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCategoryModalOpen(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
            >
              Save Category
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Product"
        subtitle="This action permanently removes the product from Firestore."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Are you sure you want to delete{' '}
            <span className="font-semibold text-white">{deleteTarget?.name}</span> (
            <span className="font-mono text-indigo-400">{deleteTarget?.sku}</span>)?
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDeleteProduct}
              disabled={isDeleting}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-xl disabled:opacity-60"
            >
              {isDeleting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
