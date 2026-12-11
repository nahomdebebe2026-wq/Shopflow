import {
  collection,
  doc,
  getDocs,
  query,
  where,
  limit,
  runTransaction,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { handleFirestoreError, OperationType } from '../config/errorHandler';
import { InventoryLog, Product } from '../types';

const INVENTORY_COLLECTION = 'inventory';
const PRODUCTS_COLLECTION = 'products';
const MAX_LOGS_LIMIT = 300;

export const inventoryService = {
  async adjustStock(
    productId: string,
    adjustment: number,
    reason: string,
    adminId: string,
    adminEmail?: string
  ): Promise<InventoryLog> {
    if (!Number.isInteger(adjustment) || adjustment === 0) {
      throw new Error('Adjustment must be a non-zero integer.');
    }

    const productRef = doc(db, PRODUCTS_COLLECTION, productId);
    const logRef = doc(collection(db, INVENTORY_COLLECTION));

    try {
      const logEntry = await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(productRef);
        if (!snap.exists()) {
          throw new Error('Product not found.');
        }

        const product = snap.data() as Product;
        const prevQty = product.stock || 0;
        const newQty = prevQty + adjustment;
        if (newQty < 0) {
          throw new Error('Stock adjustment cannot result in negative inventory.');
        }

        const now = new Date().toISOString();
        transaction.update(productRef, {
          stock: newQty,
          updatedAt: now,
        });

        const entry: InventoryLog = {
          id: logRef.id,
          productId,
          productName: product.name,
          sku: product.sku,
          previousQuantity: prevQty,
          adjustment,
          newQuantity: newQty,
          reason: reason.trim() || 'Manual stock adjustment by administrator',
          performedBy: adminId,
          performedByEmail: adminEmail || 'Admin',
          createdAt: now,
        };

        transaction.set(logRef, entry);
        return entry;
      });

      return logEntry;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, INVENTORY_COLLECTION);
    }
  },

  async getInventoryLogs(productId?: string): Promise<InventoryLog[]> {
    try {
      const colRef = collection(db, INVENTORY_COLLECTION);
      const q = productId
        ? query(colRef, where('productId', '==', productId), limit(MAX_LOGS_LIMIT))
        : query(colRef, limit(MAX_LOGS_LIMIT));
      const snap = await getDocs(q);
      const logs: InventoryLog[] = [];
      snap.forEach((d) => {
        logs.push({ id: d.id, ...(d.data() as Omit<InventoryLog, 'id'>) });
      });
      return logs.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, INVENTORY_COLLECTION);
    }
  },

  getStockStatus(
    product: Product
  ): { label: 'In Stock' | 'Low Stock' | 'Out of Stock'; color: string } {
    if (product.stock <= 0) {
      return { label: 'Out of Stock', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' };
    }
    if (product.stock <= (product.lowStockThreshold || 5)) {
      return { label: 'Low Stock', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' };
    }
    return { label: 'In Stock', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
  },
};
