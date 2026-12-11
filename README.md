# ShopFlow — E-commerce & Inventory Management

**Developed by Nahom Debebe**  
*Full-Stack & Mobile Developer* • **Ramoda Technologies**

ShopFlow is a full-stack e-commerce and real-time inventory management application built with React, TypeScript, Tailwind CSS, and Firebase. It connects a responsive customer storefront with an authenticated administrative operations console for catalog, stock, order, and customer management.

---

## Features

### Customer Storefront
- **Product Catalog**: Real-time Firestore product sync, keyword search, category filtering, price range slider, in-stock filter, and sorting.
- **Product Details**: Image gallery, SKU details, real-time stock status, and quantity selection capped at available inventory.
- **Persistent Cart**: `localStorage`-persisted cart with automatic subtotal, estimated tax, and shipping calculations.
- **Transactional Checkout**: Atomic Firestore transactions validate active product availability, compute authoritative totals from stored prices, deduct inventory, and create immutable inventory audit records.
- **Order Tracking**: Multi-stage fulfillment timeline (`Pending` → `Confirmed` → `Processing` → `Shipped` → `Delivered`) and detailed order receipts.
- **Customer Account**: Email/password registration and login, shipping profile management, order history, and password reset email flow.

### Administrator Console
- **Dashboard**: Real-time revenue, order volume, customer totals, low-stock alerts, 7-day sales chart, and order status distribution powered by Recharts.
- **Product & Category Management**: Create, edit, activate/archive, and delete products and categories, with image upload to Firebase Storage or validated external image URLs.
- **Inventory Ledger**: Stock status monitoring (`In Stock`, `Low Stock`, `Out of Stock`), atomic stock adjustments, and audit trail history.
- **Order Fulfillment Pipeline**: Order inspection, customer details, line-item breakdown, and status progression with terminal-state safeguards.
- **Customer Directory**: Customer profiles, order counts, and lifetime spend calculations.
- **Analytics**: Average order value (AOV), top-selling products, and category revenue performance.
- **Store Settings & Seeding**: Persistent storefront settings (`settings/store`), admin privilege promotion, and starter catalog/inventory seeding.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS v4
- **Backend & Persistence**: Cloud Firestore, Firebase Authentication (Email & Password), Firebase Storage
- **Charts & Icons**: Recharts, Lucide React
- **Hosting**: Netlify (SPA routing via `netlify.toml` and `public/_redirects`)

---

## Project Structure

```text
src/
├── components/
│   ├── auth/                # AuthModal (Customer Login/Register, Admin Portal, Password Reset)
│   ├── customer/            # ProductCard, OrderTimeline, OrderStatusBadge
│   ├── layout/              # Navbar, AdminLayout, Footer
│   └── ui/                  # ErrorBoundary, Modal, LoadingSpinner, EmptyState
├── config/
│   ├── constants.ts         # Shared pricing, currency formatting, and URL validation helpers
│   ├── developer.ts         # Developer profile and attribution configuration
│   ├── errorHandler.ts      # Readable Firebase/Firestore error mapping
│   └── firebase.ts          # Firebase app, Auth, Firestore, and Storage initialization
├── context/
│   ├── AuthContext.tsx      # Email/password authentication and role hydration
│   ├── CartContext.tsx      # Persistent cart state and stock caps
│   └── ToastContext.tsx     # Toast notifications
├── pages/
│   ├── admin/               # Admin dashboard, products, inventory, orders, customers, analytics, settings
│   ├── customer/            # Storefront home, catalog, product detail, cart, checkout, orders, profile
│   └── DeveloperPage.tsx    # Developer profile route (/developer)
├── services/                # Firestore & Storage service modules
└── types/                   # Shared TypeScript interfaces
```

---

## Authentication & Security Model

- **Email & Password Only**: Authentication uses Firebase Email/Password authentication exclusively.
- **Role-Based Access Control (RBAC)**:
  - Customer registration always assigns the `CUSTOMER` role.
  - Administrative access is verified server-side via Firestore Security Rules against `/admins/{uid}`.
  - On first setup, when no administrator exists, the Admin Portal prompts to establish a single fixed administrator account in `/settings/adminConfig` and `/admins/{uid}` atomically. Once initialized, self-initialization is permanently locked.
- **Hardened Firestore Rules (`firestore.rules`)**:
  - Default-deny catch-all rule (`allow read, write: if false`).
  - Document schema, field size, and immutable-field validation on writes.
  - Customer reads/writes isolated to owned user profiles, orders, and notifications.
  - Customers can only decrement product stock during checkout transactions; catalog metadata and order fulfillment statuses are admin-protected.

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure Firebase:
   - Create a Firebase project and enable **Authentication (Email/Password)**, **Cloud Firestore**, and **Firebase Storage**.
   - Provide your Firebase configuration via `firebase-applet-config.json` or environment variables based on `.env.example`:
     ```env
     VITE_FIREBASE_API_KEY=""
     VITE_FIREBASE_AUTH_DOMAIN=""
     VITE_FIREBASE_PROJECT_ID=""
     VITE_FIREBASE_STORAGE_BUCKET=""
     VITE_FIREBASE_MESSAGING_SENDER_ID=""
     VITE_FIREBASE_APP_ID=""
     VITE_FIRESTORE_DATABASE_ID=""
     ```

3. Deploy Firestore Security Rules:
   ```bash
   firebase deploy --only firestore:rules
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

---

## Deployment on Netlify

This repository includes `netlify.toml`, `public/_redirects`, and `.node-version`:

- **Build command**: `npm run build`
- **Publish directory**: `dist`

### Deploy via Git
1. Push the repository to your Git provider.
2. Import the project in Netlify (build settings are auto-detected from `netlify.toml`).
3. Configure the `VITE_FIREBASE_*` environment variables in Netlify Site Configuration if `firebase-applet-config.json` is not committed.
4. Deploy the site.

### Deploy via CLI
```bash
npm run build
netlify deploy --prod --dir=dist
```
