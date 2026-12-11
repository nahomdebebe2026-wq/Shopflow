import { collection, doc, getDoc, getDocs, limit, query } from 'firebase/firestore';
import { db } from '../config/firebase';
import { handleFirestoreError, OperationType } from '../config/errorHandler';
import { UserProfile, Order } from '../types';

const USERS_COLLECTION = 'users';
const ORDERS_COLLECTION = 'orders';
const MAX_RECORDS_LIMIT = 300;

export interface CustomerWithStats extends UserProfile {
  totalOrders: number;
  totalSpent: number;
  lastOrderDate?: string;
}

export const customersService = {
  async getCustomersWithStats(): Promise<CustomerWithStats[]> {
    try {
      const [usersSnap, ordersSnap] = await Promise.all([
        getDocs(query(collection(db, USERS_COLLECTION), limit(MAX_RECORDS_LIMIT))),
        getDocs(query(collection(db, ORDERS_COLLECTION), limit(MAX_RECORDS_LIMIT))),
      ]);

      const ordersByCustomer: Record<string, Order[]> = {};
      ordersSnap.forEach((d) => {
        const o = { id: d.id, ...(d.data() as Omit<Order, 'id'>) };
        if (!ordersByCustomer[o.customerId]) {
          ordersByCustomer[o.customerId] = [];
        }
        ordersByCustomer[o.customerId].push(o);
      });

      const customers: CustomerWithStats[] = [];
      usersSnap.forEach((d) => {
        const u = { id: d.id, ...(d.data() as Omit<UserProfile, 'id'>) };
        const customerOrders = ordersByCustomer[u.id] || [];
        const totalSpent = customerOrders
          .filter((o) => o.status !== 'Cancelled')
          .reduce((sum, o) => sum + (o.total || 0), 0);

        const sortedOrders = [...customerOrders].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        customers.push({
          ...u,
          totalOrders: customerOrders.length,
          totalSpent: Number(totalSpent.toFixed(2)),
          lastOrderDate: sortedOrders[0]?.createdAt,
        });
      });

      return customers.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, USERS_COLLECTION);
    }
  },

  async getCustomerById(userId: string): Promise<UserProfile | null> {
    const path = `${USERS_COLLECTION}/${userId}`;
    try {
      const snap = await getDoc(doc(db, USERS_COLLECTION, userId));
      if (!snap.exists()) return null;
      return { id: snap.id, ...(snap.data() as Omit<UserProfile, 'id'>) };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },
};
