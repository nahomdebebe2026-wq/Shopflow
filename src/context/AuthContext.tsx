import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, writeBatch } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { UserProfile, UserRole } from '../types';
import { getReadableErrorMessage } from '../config/errorHandler';

interface AdminConfigData {
  adminId: string;
  initialized: boolean;
  initializedAt: string;
}

interface AuthContextType {
  currentUser: User | null;
  profile: UserProfile | null;
  role: UserRole | null;
  isAdmin: boolean;
  isCustomer: boolean;
  loading: boolean;
  authError: string | null;
  isAdminInitialized: boolean;
  setAuthError: (err: string | null) => void;
  loginCustomer: (email: string, pass: string) => Promise<UserProfile>;
  loginAdmin: (email: string, pass: string) => Promise<UserProfile>;
  registerCustomer: (name: string, email: string, pass: string) => Promise<UserProfile>;
  initializeFixedAdmin: (name: string, email: string, pass: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateCustomerProfile: (data: Partial<UserProfile>) => Promise<void>;
  grantAdminPrivileges: (targetUserId: string, targetEmail: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchOrCreateUserProfile(user: User): Promise<UserProfile> {
  const userRef = doc(db, 'users', user.uid);
  const [snap, adminSnap] = await Promise.all([
    getDoc(userRef),
    getDoc(doc(db, 'admins', user.uid)),
  ]);

  const hasAdminRecord = adminSnap.exists();

  if (snap.exists()) {
    const data = snap.data() as UserProfile;
    if (hasAdminRecord && data.role !== 'ADMIN') {
      const updated: UserProfile = {
        ...data,
        role: 'ADMIN',
        updatedAt: new Date().toISOString(),
      };
      await updateDoc(userRef, { role: 'ADMIN', updatedAt: updated.updatedAt });
      return updated;
    }
    return data;
  }

  const role: UserRole = hasAdminRecord ? 'ADMIN' : 'CUSTOMER';
  const newProfile: UserProfile = {
    id: user.uid,
    name: user.displayName || user.email?.split('@')[0] || 'User',
    email: user.email || '',
    role,
    createdAt: new Date().toISOString(),
  };
  await setDoc(userRef, newProfile);
  return newProfile;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAdminInitialized, setIsAdminInitialized] = useState<boolean>(false);

  useEffect(() => {
    const configRef = doc(db, 'settings', 'adminConfig');
    const unsub = onSnapshot(
      configRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as AdminConfigData;
          setIsAdminInitialized(Boolean(data.initialized));
        } else {
          setIsAdminInitialized(false);
        }
      },
      (err) => {
        console.warn('Failed to listen to adminConfig:', err);
      }
    );

    return () => unsub();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          setCurrentUser(user);
          const prof = await fetchOrCreateUserProfile(user);
          setProfile(prof);
        } else {
          setCurrentUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.error('Error hydrating auth state:', err);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const loginCustomer = async (email: string, pass: string): Promise<UserProfile> => {
    setAuthError(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
      const prof = await fetchOrCreateUserProfile(cred.user);
      setProfile(prof);
      return prof;
    } catch (err) {
      const readable = getReadableErrorMessage(err);
      setAuthError(readable);
      throw new Error(readable);
    }
  };

  const loginAdmin = async (email: string, pass: string): Promise<UserProfile> => {
    setAuthError(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
      const prof = await fetchOrCreateUserProfile(cred.user);

      if (prof.role !== 'ADMIN') {
        await signOut(auth);
        setCurrentUser(null);
        setProfile(null);
        const deniedMsg = 'Access Denied: This account does not possess administrative privileges.';
        setAuthError(deniedMsg);
        throw new Error(deniedMsg);
      }

      setProfile(prof);
      return prof;
    } catch (err) {
      const readable = getReadableErrorMessage(err);
      setAuthError(readable);
      throw new Error(readable);
    }
  };

  const initializeFixedAdmin = async (
    name: string,
    email: string,
    pass: string
  ): Promise<UserProfile> => {
    setAuthError(null);

    const configRef = doc(db, 'settings', 'adminConfig');
    const configSnap = await getDoc(configRef);
    if (configSnap.exists()) {
      const data = configSnap.data() as AdminConfigData;
      if (data.initialized) {
        throw new Error(
          'A fixed administrator account has already been established for this store.'
        );
      }
    }

    try {
      const cleanEmail = email.trim().toLowerCase();
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
      const now = new Date().toISOString();

      const newProfile: UserProfile = {
        id: cred.user.uid,
        name: name.trim() || 'Store Administrator',
        email: cleanEmail,
        role: 'ADMIN',
        createdAt: now,
      };

      const batch = writeBatch(db);
      batch.set(doc(db, 'users', cred.user.uid), newProfile);
      batch.set(doc(db, 'admins', cred.user.uid), {
        userId: cred.user.uid,
        email: cleanEmail,
        createdAt: now,
      });
      batch.set(configRef, {
        adminId: cred.user.uid,
        initialized: true,
        initializedAt: now,
      });
      await batch.commit();

      setIsAdminInitialized(true);
      setProfile(newProfile);
      return newProfile;
    } catch (err) {
      const readable = getReadableErrorMessage(err);
      setAuthError(readable);
      throw new Error(readable);
    }
  };

  const registerCustomer = async (
    name: string,
    email: string,
    pass: string
  ): Promise<UserProfile> => {
    setAuthError(null);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);

      const newProfile: UserProfile = {
        id: cred.user.uid,
        name: name.trim(),
        email: cleanEmail,
        role: 'CUSTOMER',
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', cred.user.uid), newProfile);
      setProfile(newProfile);
      return newProfile;
    } catch (err) {
      const readable = getReadableErrorMessage(err);
      setAuthError(readable);
      throw new Error(readable);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setProfile(null);
      setAuthError(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const resetPassword = async (email: string) => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      const readable = getReadableErrorMessage(err);
      setAuthError(readable);
      throw new Error(readable);
    }
  };

  const updateCustomerProfile = async (data: Partial<UserProfile>) => {
    if (!currentUser) throw new Error('Not authenticated');
    try {
      const { role: _role, id: _id, email: _email, createdAt: _createdAt, ...safeData } = data;
      const updatedAt = new Date().toISOString();

      await updateDoc(doc(db, 'users', currentUser.uid), {
        ...safeData,
        updatedAt,
      });

      setProfile((prev) => (prev ? { ...prev, ...safeData, updatedAt } : null));
    } catch (err) {
      throw new Error(getReadableErrorMessage(err));
    }
  };

  const grantAdminPrivileges = async (targetUserId: string, targetEmail: string) => {
    if (profile?.role !== 'ADMIN') {
      throw new Error('Only administrators can promote users.');
    }
    const now = new Date().toISOString();
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', targetUserId), {
      role: 'ADMIN',
      updatedAt: now,
    });
    batch.set(doc(db, 'admins', targetUserId), {
      userId: targetUserId,
      email: targetEmail.trim().toLowerCase(),
      createdAt: now,
    });
    await batch.commit();
  };

  const isAdmin = profile?.role === 'ADMIN';
  const isCustomer = profile?.role === 'CUSTOMER';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        profile,
        role: profile?.role || null,
        isAdmin,
        isCustomer,
        loading,
        authError,
        isAdminInitialized,
        setAuthError,
        loginCustomer,
        loginAdmin,
        registerCustomer,
        initializeFixedAdmin,
        logout,
        resetPassword,
        updateCustomerProfile,
        grantAdminPrivileges,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
