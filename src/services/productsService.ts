import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { handleFirestoreError, OperationType } from '../config/errorHandler';
import { Product, Category } from '../types';

const PRODUCTS_COLLECTION = 'products';
const CATEGORIES_COLLECTION = 'categories';
const MAX_QUERY_LIMIT = 200;

export const productsService = {
  subscribeProducts(
    onSuccess: (products: Product[]) => void,
    onError: (err: unknown) => void,
    onlyActive = false
  ) {
    const colRef = collection(db, PRODUCTS_COLLECTION);
    const q = onlyActive
      ? query(colRef, where('active', '==', true), limit(MAX_QUERY_LIMIT))
      : query(colRef, orderBy('createdAt', 'desc'), limit(MAX_QUERY_LIMIT));

    return onSnapshot(
      q,
      (snapshot) => {
        const list: Product[] = [];
        snapshot.forEach((d) => {
          list.push({ id: d.id, ...(d.data() as Omit<Product, 'id'>) });
        });
        onSuccess(list);
      },
      (error) => {
        onError(error);
      }
    );
  },

  async getProducts(onlyActive = false): Promise<Product[]> {
    try {
      const colRef = collection(db, PRODUCTS_COLLECTION);
      const q = onlyActive
        ? query(colRef, where('active', '==', true), limit(MAX_QUERY_LIMIT))
        : query(colRef, limit(MAX_QUERY_LIMIT));
      const snap = await getDocs(q);
      const list: Product[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...(d.data() as Omit<Product, 'id'>) });
      });
      return list;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, PRODUCTS_COLLECTION);
    }
  },

  async getProductById(id: string): Promise<Product | null> {
    const path = `${PRODUCTS_COLLECTION}/${id}`;
    try {
      const snap = await getDoc(doc(db, PRODUCTS_COLLECTION, id));
      if (!snap.exists()) return null;
      return { id: snap.id, ...(snap.data() as Omit<Product, 'id'>) };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const colRef = collection(db, PRODUCTS_COLLECTION);
    const newDoc = doc(colRef);
    const now = new Date().toISOString();
    const payload = {
      id: newDoc.id,
      ...productData,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await setDoc(newDoc, payload);
      return newDoc.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${PRODUCTS_COLLECTION}/${newDoc.id}`);
    }
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<void> {
    const path = `${PRODUCTS_COLLECTION}/${id}`;
    try {
      const { id: _id, createdAt: _createdAt, ...cleanUpdates } = updates;
      await updateDoc(doc(db, PRODUCTS_COLLECTION, id), {
        ...cleanUpdates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteProduct(id: string): Promise<void> {
    const path = `${PRODUCTS_COLLECTION}/${id}`;
    try {
      await deleteDoc(doc(db, PRODUCTS_COLLECTION, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async toggleProductStatus(id: string, currentStatus: boolean): Promise<void> {
    await this.updateProduct(id, { active: !currentStatus });
  },

  async getCategories(onlyActive = false): Promise<Category[]> {
    try {
      const colRef = collection(db, CATEGORIES_COLLECTION);
      const q = onlyActive
        ? query(colRef, where('active', '==', true), limit(100))
        : query(colRef, limit(100));
      const snap = await getDocs(q);
      const list: Category[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...(d.data() as Omit<Category, 'id'>) });
      });
      return list;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, CATEGORIES_COLLECTION);
    }
  },

  async createCategory(cat: Omit<Category, 'id' | 'createdAt'>): Promise<string> {
    const colRef = collection(db, CATEGORIES_COLLECTION);
    const newDoc = doc(colRef);
    try {
      await setDoc(newDoc, {
        id: newDoc.id,
        ...cat,
        createdAt: new Date().toISOString(),
      });
      return newDoc.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${CATEGORIES_COLLECTION}/${newDoc.id}`);
    }
  },
};
