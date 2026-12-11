import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, firebaseConfig } from '../../config/firebase';
import { seedService } from '../../services/seedService';
import { getReadableErrorMessage } from '../../config/errorHandler';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DEVELOPER_PROFILE, APP_VERSION } from '../../config/developer';
import {
  Database,
  ShieldCheck,
  Building,
  RefreshCw,
  UserPlus,
  Code2,
} from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const { grantAdminPrivileges } = useAuth();
  const { success, error: toastError, warning } = useToast();

  const [storeName, setStoreName] = useState('ShopFlow Workspace Gear');
  const [supportEmail, setSupportEmail] = useState('support@shopflow.dev');
  const [deliveryFee, setDeliveryFee] = useState('15.00');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState('150.00');
  const [isSavingStore, setIsSavingStore] = useState(false);

  const [promoteUserId, setPromoteUserId] = useState('');
  const [promoteEmail, setPromoteEmail] = useState('');
  const [isPromoting, setIsPromoting] = useState(false);

  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    let active = true;
    getDoc(doc(db, 'settings', 'store'))
      .then((snap) => {
        if (!active || !snap.exists()) return;
        const data = snap.data();
        if (typeof data.storeName === 'string') setStoreName(data.storeName);
        if (typeof data.supportEmail === 'string') setSupportEmail(data.supportEmail);
        if (typeof data.deliveryFee === 'number') setDeliveryFee(data.deliveryFee.toFixed(2));
        if (typeof data.freeDeliveryThreshold === 'number') {
          setFreeShippingThreshold(data.freeDeliveryThreshold.toFixed(2));
        }
      })
      .catch((err) => console.warn('Could not load store settings:', err));

    return () => {
      active = false;
    };
  }, []);

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    const fee = parseFloat(deliveryFee);
    const threshold = parseFloat(freeShippingThreshold);
    if (isNaN(fee) || fee < 0 || isNaN(threshold) || threshold < 0) {
      warning('Invalid Values', 'Delivery fee and threshold must be non-negative numbers.');
      return;
    }

    setIsSavingStore(true);
    try {
      await setDoc(
        doc(db, 'settings', 'store'),
        {
          storeName: storeName.trim(),
          supportEmail: supportEmail.trim(),
          deliveryFee: Number(fee.toFixed(2)),
          freeDeliveryThreshold: Number(threshold.toFixed(2)),
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      success('Settings Saved', 'Store configuration preferences persisted to Firestore.');
    } catch (err: unknown) {
      toastError('Save Failed', getReadableErrorMessage(err));
    } finally {
      setIsSavingStore(false);
    }
  };

  const handleSeedCatalog = async () => {
    setIsSeeding(true);
    try {
      const res = await seedService.seedCatalogData();
      success(
        'Catalog Populated',
        `Successfully added ${res.productsCount} products and ${res.categoriesCount} categories with inventory receipts.`
      );
    } catch (err: unknown) {
      toastError('Seeding Failed', getReadableErrorMessage(err));
    } finally {
      setIsSeeding(false);
    }
  };

  const handlePromoteAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoteUserId.trim() || !promoteEmail.trim()) {
      warning('Missing Information', 'User ID and User Email are required.');
      return;
    }

    setIsPromoting(true);
    try {
      await grantAdminPrivileges(promoteUserId.trim(), promoteEmail.trim());
      success(
        'Admin Promoted',
        `User ${promoteEmail} has been granted verified administrative privileges.`
      );
      setPromoteUserId('');
      setPromoteEmail('');
    } catch (err: unknown) {
      toastError('Promotion Error', getReadableErrorMessage(err));
    } finally {
      setIsPromoting(false);
    }
  };

  return (
    <div className="space-y-8 pb-16 max-w-4xl">
      <div className="pb-4 border-b border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Store & System Configuration
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Storefront operations, shipping parameters, and catalog administration utilities.
        </p>
      </div>

      <form
        onSubmit={handleSaveStore}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-slate-800 text-white font-bold text-sm">
          <Building className="w-4 h-4 text-indigo-400" />
          <span>Storefront Branding & Logistics</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Store Name</label>
            <input
              type="text"
              required
              maxLength={120}
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Support Contact Email
            </label>
            <input
              type="email"
              required
              maxLength={120}
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Standard Delivery Fee ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Free Delivery Threshold ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={freeShippingThreshold}
              onChange={(e) => setFreeShippingThreshold(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="pt-3">
          <button
            type="submit"
            disabled={isSavingStore}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20"
          >
            {isSavingStore ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>

      <form
        onSubmit={handlePromoteAdmin}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-slate-800 text-white font-bold text-sm">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>Administrator Access Promotion</span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          Elevate a registered user to administrative status. This writes an entry to both the user
          profile and the trusted <code className="text-amber-400">/admins</code> collection to
          enforce Firestore ABAC security rules.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Target User ID (UID)
            </label>
            <input
              type="text"
              required
              value={promoteUserId}
              onChange={(e) => setPromoteUserId(e.target.value)}
              placeholder="e.g. z9X7qL4a1vC..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Target Email</label>
            <input
              type="email"
              required
              value={promoteEmail}
              onChange={(e) => setPromoteEmail(e.target.value)}
              placeholder="operator@company.com"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isPromoting}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-amber-600/20"
          >
            <UserPlus className="w-3.5 h-3.5" />
            {isPromoting ? 'Promoting...' : 'Promote to Admin'}
          </button>
        </div>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-800 text-white font-bold text-sm">
          <Database className="w-4 h-4 text-emerald-400" />
          <span>Catalog Data Seeding</span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          Populate this Firestore instance with starter catalog products (Electronics, Audio,
          Ergonomics, EDC Gear) and initial stock inventory logs.
        </p>

        <div className="pt-2 flex items-center gap-3">
          <button
            onClick={handleSeedCatalog}
            disabled={isSeeding}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-emerald-600/20"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSeeding ? 'animate-spin' : ''}`} />
            {isSeeding ? 'Ingesting Catalog Data...' : 'Seed Catalog & Inventory'}
          </button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Firebase Configuration
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Project ID</span>
            <span className="font-mono text-white">{firebaseConfig.projectId}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">
              Firestore Database ID
            </span>
            <span className="font-mono text-white">{firebaseConfig.firestoreDatabaseId}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">
              Storage Bucket
            </span>
            <span className="font-mono text-white">{firebaseConfig.storageBucket}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">
              Authentication Mode
            </span>
            <span className="font-mono text-emerald-400">Email & Password</span>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-white font-bold text-sm">
          <Code2 className="w-4 h-4 text-indigo-400" />
          <span>Developer Information</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Developer</span>
            <span className="font-semibold text-white">{DEVELOPER_PROFILE.name}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Role</span>
            <span className="text-indigo-400 font-medium">{DEVELOPER_PROFILE.title}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Brand</span>
            <span className="text-slate-200">{DEVELOPER_PROFILE.brand}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Project</span>
            <span className="font-semibold text-white">{DEVELOPER_PROFILE.project.name}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Version</span>
            <span className="font-mono text-emerald-400">{APP_VERSION}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
