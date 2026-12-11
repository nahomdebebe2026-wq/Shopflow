import {
  collection,
  doc,
  getDocs,
  getDoc,
  updateDoc,
  query,
  where,
  limit,
  runTransaction,
  DocumentReference,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { handleFirestoreError, OperationType } from '../config/errorHandler';
import { calculateOrderTotals } from '../config/constants';
import { Order, OrderItem, OrderStatus, Product } from '../types';

const ORDERS_COLLECTION = 'orders';
const ORDER_ITEMS_COLLECTION = 'orderItems';
const PRODUCTS_COLLECTION = 'products';
const INVENTORY_COLLECTION = 'inventory';
const MAX_ORDERS_LIMIT = 250;

export const ordersService = {
  async createOrder(
    orderData: {
      customerId: string;
      customerName: string;
      customerEmail: string;
      phone: string;
      address: string;
      city: string;
      notes?: string;
    },
    items: { product: Product; quantity: number }[]
  ): Promise<string> {
    if (!items || items.length === 0) {
      throw new Error('Cannot create an order with an empty cart.');
    }

    for (const item of items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new Error(`Invalid quantity for "${item.product.name}".`);
      }
    }

    const orderRef = doc(collection(db, ORDERS_COLLECTION));
    const orderId = orderRef.id;
    const now = new Date().toISOString();

    try {
      await runTransaction(db, async (transaction) => {
        const productUpdates: {
          ref: DocumentReference;
          newStock: number;
          product: Product;
          qty: number;
        }[] = [];

        for (const item of items) {
          const pRef = doc(db, PRODUCTS_COLLECTION, item.product.id);
          const pSnap = await transaction.get(pRef);

          if (!pSnap.exists()) {
            throw new Error(`Product "${item.product.name}" is no longer available.`);
          }

          const currentData = { id: pSnap.id, ...(pSnap.data() as Omit<Product, 'id'>) };
          if (!currentData.active) {
            throw new Error(`Product "${currentData.name}" is currently unavailable.`);
          }
          if (currentData.stock < item.quantity) {
            throw new Error(
              `Insufficient stock for "${currentData.name}". Available: ${currentData.stock}, Requested: ${item.quantity}`
            );
          }

          productUpdates.push({
            ref: pRef,
            newStock: currentData.stock - item.quantity,
            product: currentData,
            qty: item.quantity,
          });
        }

        // Compute authoritative line items and totals from server product prices
        const lineItems: OrderItem[] = productUpdates.map(({ product, qty }) => ({
          orderId,
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          price: product.price,
          quantity: qty,
          image: product.images?.[0] || '',
          subtotal: Number((product.price * qty).toFixed(2)),
        }));

        const subtotal = Number(
          lineItems.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2)
        );
        const { deliveryFee, total } = calculateOrderTotals(subtotal);

        const newOrder: Order = {
          id: orderId,
          ...orderData,
          subtotal,
          deliveryFee,
          total,
          status: 'Pending',
          items: lineItems,
          createdAt: now,
          updatedAt: now,
        };
        transaction.set(orderRef, newOrder);

        for (const update of productUpdates) {
          transaction.update(update.ref, {
            stock: update.newStock,
            updatedAt: now,
          });

          const invRef = doc(collection(db, INVENTORY_COLLECTION));
          transaction.set(invRef, {
            id: invRef.id,
            productId: update.product.id,
            productName: update.product.name,
            sku: update.product.sku,
            previousQuantity: update.product.stock,
            adjustment: -update.qty,
            newQuantity: update.newStock,
            reason: `Order Checkout #${orderId.substring(0, 8).toUpperCase()}`,
            performedBy: orderData.customerId,
            performedByEmail: orderData.customerEmail,
            createdAt: now,
          });
        }

        for (const lineItem of lineItems) {
          const itemDocRef = doc(collection(db, ORDER_ITEMS_COLLECTION));
          transaction.set(itemDocRef, { ...lineItem, id: itemDocRef.id });
        }
      });

      return orderId;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${ORDERS_COLLECTION}/${orderId}`);
    }
  },

  async getCustomerOrders(customerId: string): Promise<Order[]> {
    try {
      const q = query(
        collection(db, ORDERS_COLLECTION),
        where('customerId', '==', customerId),
        limit(MAX_ORDERS_LIMIT)
      );
      const snap = await getDocs(q);
      const orders: Order[] = [];
      snap.forEach((d) => {
        orders.push({ id: d.id, ...(d.data() as Omit<Order, 'id'>) });
      });
      return orders.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, ORDERS_COLLECTION);
    }
  },

  async getAllOrders(): Promise<Order[]> {
    try {
      const snap = await getDocs(query(collection(db, ORDERS_COLLECTION), limit(MAX_ORDERS_LIMIT)));
      const orders: Order[] = [];
      snap.forEach((d) => {
        orders.push({ id: d.id, ...(d.data() as Omit<Order, 'id'>) });
      });
      return orders.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, ORDERS_COLLECTION);
    }
  },

  async getOrderById(orderId: string): Promise<Order | null> {
    const path = `${ORDERS_COLLECTION}/${orderId}`;
    try {
      const snap = await getDoc(doc(db, ORDERS_COLLECTION, orderId));
      if (!snap.exists()) return null;
      return { id: snap.id, ...(snap.data() as Omit<Order, 'id'>) };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  async updateOrderStatus(orderId: string, newStatus: OrderStatus): Promise<void> {
    const path = `${ORDERS_COLLECTION}/${orderId}`;
    try {
      const orderRef = doc(db, ORDERS_COLLECTION, orderId);
      const currentSnap = await getDoc(orderRef);
      if (!currentSnap.exists()) {
        throw new Error('Order not found');
      }

      const current = currentSnap.data() as Order;
      if (current.status === 'Cancelled') {
        throw new Error('Cannot update an order that has already been Cancelled.');
      }
      if (current.status === 'Delivered' && newStatus !== 'Delivered') {
        throw new Error('Cannot modify the status of an already Delivered order.');
      }

      await updateDoc(orderRef, {
        status: newStatus,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },
};
