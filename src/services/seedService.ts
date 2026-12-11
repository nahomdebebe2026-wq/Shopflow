import { collection, doc, writeBatch } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { Category } from '../types';

export const SEED_CATEGORIES: Omit<Category, 'id' | 'createdAt'>[] = [
  {
    name: 'Workspace Electronics',
    description: 'High-performance monitors, mechanical keyboards, precision docks, and studio peripherals.',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
    active: true,
  },
  {
    name: 'Acoustic & Audio',
    description: 'Studio-grade planar headphones, DACs, acoustic desktop soundbars, and reference monitors.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    active: true,
  },
  {
    name: 'Ergonomics & Deskware',
    description: 'Precision engineered monitor arms, solid walnut desk shelves, and ergonomic support accessories.',
    image: 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=800&q=80',
    active: true,
  },
  {
    name: 'Bags & EDC Gear',
    description: 'Weatherproof technical packs, ballistic nylon sleeves, and magnetic organization gear.',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    active: true,
  },
  {
    name: 'Lighting & Power',
    description: 'Auto-dimming monitor screenbars, ambient backlights, and high-wattage GaN desktop stations.',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    active: true,
  },
];

export const SEED_PRODUCTS_RAW = [
  {
    name: 'FlowCraft Pro 75% Mechanical Keyboard',
    description: 'Anodized CNC aluminum casing with hot-swappable tactile switches, per-key RGB backlighting, screw-in stabilizers, and tri-mode Bluetooth 5.2 / 2.4GHz connectivity.',
    price: 189.0,
    categoryName: 'Workspace Electronics',
    sku: 'KB-FC75-AL',
    stock: 24,
    lowStockThreshold: 5,
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: true,
  },
  {
    name: 'AeroGlide Ultra Wireless Mouse',
    description: 'Ergonomic 59-gram ultralight productivity mouse with 26K DPI optical sensor, pure PTFE glides, and 90-hour battery life with USB-C quick charging.',
    price: 89.5,
    categoryName: 'Workspace Electronics',
    sku: 'MS-AGU-01',
    stock: 42,
    lowStockThreshold: 8,
    images: [
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: true,
  },
  {
    name: 'ThunderPort Pro 14-in-1 Dual 4K Dock',
    description: 'Thunderbolt 4 docking station supporting dual 4K 144Hz displays, 100W Power Delivery pass-through, UHS-II SD slot, and 2.5Gbps Gigabit Ethernet.',
    price: 249.0,
    categoryName: 'Workspace Electronics',
    sku: 'DK-TP14-TB4',
    stock: 14,
    lowStockThreshold: 4,
    images: [
      'https://images.unsplash.com/photo-1544652478-6653e09f18a2?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: true,
  },
  {
    name: 'Apex Magnetic Charging Dock Trio',
    description: 'Machined aerospace aluminum 3-in-1 fast wireless charging station for Qi2 smartphones, smartwatches, and wireless earbuds with weighted base.',
    price: 109.0,
    categoryName: 'Workspace Electronics',
    sku: 'PW-APX-3X',
    stock: 31,
    lowStockThreshold: 10,
    images: [
      'https://images.unsplash.com/photo-1622445268462-337f1688724d?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'StreamClear 4K HDR Workspace Webcam',
    description: 'Sony STARVIS CMOS sensor with auto framing, dual omnidirectional noise-reducing mics, and physical magnetic privacy shutter.',
    price: 169.99,
    categoryName: 'Workspace Electronics',
    sku: 'WC-SC4K-HDR',
    stock: 19,
    lowStockThreshold: 5,
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'Custom Coiled Aviator USB-C Cable',
    description: 'Double-sleeved braided paracord cable with heavy-duty zinc alloy 4-pin GX16 aviator connector for mechanical keyboards.',
    price: 34.0,
    categoryName: 'Workspace Electronics',
    sku: 'CB-AV16-BLK',
    stock: 48,
    lowStockThreshold: 10,
    images: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'Harmonic Studio ANC Headphones',
    description: 'Planar magnetic wireless headphones featuring hybrid active noise cancellation, lossless LDAC codec, and 45-hour continuous playback.',
    price: 349.0,
    categoryName: 'Acoustic & Audio',
    sku: 'AU-HS-ANC',
    stock: 12,
    lowStockThreshold: 4,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: true,
  },
  {
    name: 'SonicBar Desktop Hi-Fi Soundbar',
    description: 'Dual neodymium drivers with dual passive radiators, built-in USB-C 24-bit DAC, and knurled analog aluminum volume dial.',
    price: 139.99,
    categoryName: 'Acoustic & Audio',
    sku: 'AU-SBAR-20',
    stock: 18,
    lowStockThreshold: 5,
    images: [
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'Auditor Reference Desktop Studio Monitors',
    description: 'Pair of bi-amped 4-inch Kevlar woofers with silk dome tweeters, acoustic room-correction tuning switches, and balanced TRS inputs.',
    price: 299.0,
    categoryName: 'Acoustic & Audio',
    sku: 'AU-REF-40M',
    stock: 6,
    lowStockThreshold: 3,
    images: [
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: true,
  },
  {
    name: 'SoundStage Headphone DAC & Amp',
    description: 'ESS Sabre ES9038Q2M high-resolution audio converter supporting 32-bit/768kHz and DSD512 with balanced 4.4mm output.',
    price: 179.0,
    categoryName: 'Acoustic & Audio',
    sku: 'AU-DAC-90',
    stock: 15,
    lowStockThreshold: 5,
    images: [
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'Horizon Dual Gas-Spring Monitor Arm',
    description: 'Heavy-duty aircraft-grade aluminum dual monitor mount supporting ultrawide displays up to 34 inches with integrated internal cable channels.',
    price: 159.0,
    categoryName: 'Ergonomics & Deskware',
    sku: 'ERG-ARM-D2',
    stock: 8,
    lowStockThreshold: 5,
    images: [
      'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: true,
  },
  {
    name: 'Solid Walnut Minimalist Desk Shelf',
    description: 'Handcrafted solid American walnut monitor riser with matte black textured steel legs and felt-lined desk protection pads.',
    price: 119.0,
    categoryName: 'Ergonomics & Deskware',
    sku: 'DS-WLN-01',
    stock: 4,
    lowStockThreshold: 5,
    images: [
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'ErgoRest Contour Keyboard Wrist Rest',
    description: 'Premium slow-rebound memory foam core wrapped in breathable waterproof silicone leather with non-slip natural rubber base.',
    price: 29.5,
    categoryName: 'Ergonomics & Deskware',
    sku: 'ERG-WR-01',
    stock: 35,
    lowStockThreshold: 10,
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'Merino Wool Felt Extra-Large Desk Pad',
    description: '900x400mm thick organic merino wool felt mat providing soft acoustic damping, smooth cursor tracking, and heat insulation.',
    price: 49.0,
    categoryName: 'Ergonomics & Deskware',
    sku: 'DP-WOL-XL',
    stock: 28,
    lowStockThreshold: 6,
    images: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'Kinetics Dynamic Tilt Footrest',
    description: 'Heavy gauge steel rockable ergonomic foot rocker with textured massage grip surface for improved leg circulation during sitting.',
    price: 64.0,
    categoryName: 'Ergonomics & Deskware',
    sku: 'ERG-FT-RCK',
    stock: 16,
    lowStockThreshold: 5,
    images: [
      'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'Under-Desk Magnetic Cable Tray System',
    description: 'Mesh steel cord organizer with heavy-duty clamp mounts and magnetic cable clips to conceal brick power supplies and cables.',
    price: 45.0,
    categoryName: 'Ergonomics & Deskware',
    sku: 'DS-CBL-TRY',
    stock: 22,
    lowStockThreshold: 5,
    images: [
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'Nomad Tech Commuter Backpack 22L',
    description: 'Cordura 500D weatherproof ballistic pack with dedicated 16-inch fleece laptop sleeve and magnetic Fidlock sternum clasps.',
    price: 195.0,
    categoryName: 'Bags & EDC Gear',
    sku: 'BG-NMD-22',
    stock: 0,
    lowStockThreshold: 6,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'Sentry Leather Laptop Sleeve 14-16"',
    description: 'Full-grain vegetable-tanned Italian leather portfolio with magnetic flap closure and interior microfiber protective lining.',
    price: 88.0,
    categoryName: 'Bags & EDC Gear',
    sku: 'BG-SLV-16L',
    stock: 11,
    lowStockThreshold: 4,
    images: [
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'Transit Tech Pouch Organizer',
    description: 'Accordion-style water-repellent cord organizer with elastic loops, zip pockets for SSDs, chargers, and stylus pens.',
    price: 42.0,
    categoryName: 'Bags & EDC Gear',
    sku: 'BG-PCH-ORG',
    stock: 33,
    lowStockThreshold: 8,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: true,
  },
  {
    name: 'Apex MagSafe Slim Card Wallet',
    description: 'Machined aerospace aluminum cardholder with integrated money clip, RFID blocking, and strong neodymium phone array.',
    price: 38.0,
    categoryName: 'Bags & EDC Gear',
    sku: 'EDC-WLT-MG',
    stock: 50,
    lowStockThreshold: 12,
    images: [
      'https://images.unsplash.com/photo-1622445268462-337f1688724d?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'Lumina ScreenBar Pro Monitor Light',
    description: 'Auto-dimming glare-free asymmetric optical task light with wireless desktop touch dial, CRI 97 rating, and ambient backlight.',
    price: 129.0,
    categoryName: 'Lighting & Power',
    sku: 'LT-SCRN-PRO',
    stock: 26,
    lowStockThreshold: 6,
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: true,
  },
  {
    name: 'Aura Linear RGB Ambient Lightbar Kit',
    description: 'Dual vertical magnetic lightbars with circadian rhythm syncing, desktop software control, and sound-reactive music visualization.',
    price: 79.5,
    categoryName: 'Lighting & Power',
    sku: 'LT-AURA-RGB',
    stock: 17,
    lowStockThreshold: 5,
    images: [
      'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'VoltHub 160W 5-Port GaN Desktop Charger',
    description: 'Advanced GaN III fast charging station with 3x USB-C 100W PD ports, 2x USB-A ports, real-time power display, and smart thermal control.',
    price: 94.0,
    categoryName: 'Lighting & Power',
    sku: 'PW-VOLT-160',
    stock: 3,
    lowStockThreshold: 5,
    images: [
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: true,
  },
  {
    name: 'Orbit Clamp-On Desk Power Strip',
    description: 'Edge-mounted aluminum surge protector with 4 tamper-resistant AC outlets, 2x 30W USB-C PD ports, and heavy-duty 8ft braided cord.',
    price: 52.0,
    categoryName: 'Lighting & Power',
    sku: 'PW-CLMP-4AC',
    stock: 20,
    lowStockThreshold: 5,
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
  {
    name: 'Solaris Warm Desk Lamp with Wireless Qi',
    description: 'Minimalist gooseneck anodized steel desk lamp with 5 color temperatures, step-less dimming touch slider, and integrated 15W Qi charging pad.',
    price: 68.0,
    categoryName: 'Lighting & Power',
    sku: 'LT-SOL-W15',
    stock: 14,
    lowStockThreshold: 4,
    images: [
      'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=800&q=80',
    ],
    active: true,
    featured: false,
  },
];

export const seedService = {
  async seedCatalogData(): Promise<{ productsCount: number; categoriesCount: number }> {
    const batch = writeBatch(db);
    const now = new Date().toISOString();
    const actorUid = auth.currentUser?.uid || 'system';
    const actorEmail = auth.currentUser?.email || 'Admin';

    const categoryMap: Record<string, string> = {};
    for (const cat of SEED_CATEGORIES) {
      const catRef = doc(collection(db, 'categories'));
      batch.set(catRef, {
        id: catRef.id,
        ...cat,
        createdAt: now,
      });
      categoryMap[cat.name] = catRef.id;
    }

    let productIndex = 0;
    for (const item of SEED_PRODUCTS_RAW) {
      const prodRef = doc(collection(db, 'products'));
      const catId = categoryMap[item.categoryName] || '';
      batch.set(prodRef, {
        id: prodRef.id,
        name: item.name,
        description: item.description,
        price: item.price,
        categoryId: catId,
        categoryName: item.categoryName,
        sku: item.sku,
        stock: item.stock,
        lowStockThreshold: item.lowStockThreshold,
        images: item.images,
        active: item.active,
        featured: item.featured,
        createdAt: new Date(Date.now() - productIndex * 1800000).toISOString(),
        updatedAt: now,
      });

      const invRef = doc(collection(db, 'inventory'));
      batch.set(invRef, {
        id: invRef.id,
        productId: prodRef.id,
        productName: item.name,
        sku: item.sku,
        previousQuantity: 0,
        adjustment: item.stock,
        newQuantity: item.stock,
        reason: 'Initial catalog inventory ingestion',
        performedBy: actorUid,
        performedByEmail: actorEmail,
        createdAt: now,
      });

      productIndex++;
    }

    await batch.commit();
    return {
      productsCount: SEED_PRODUCTS_RAW.length,
      categoriesCount: SEED_CATEGORIES.length,
    };
  },
};
