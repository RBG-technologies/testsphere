export interface SeedCategory {
  name: string;
  slug: string;
  description: string;
}

export interface SeedProduct {
  sku: string;
  name: string;
  slug: string;
  description: string;
  categorySlug: string;
  brand: string;
  price: number;
  stock: number;
  rating: number;
  reviewCount: number;
  popularity: number;
}

export const SEED_CATEGORIES: SeedCategory[] = [
  { name: 'Electronics', slug: 'electronics', description: 'Laptops, headphones, smart devices, and peripherals' },
  { name: 'Apparel', slug: 'apparel', description: 'Everyday technical wear, hoodies, and footwear' },
  { name: 'Home & Office', slug: 'home-office', description: 'Ergonomic desks, lamps, and productivity gear' },
  { name: 'Accessories', slug: 'accessories', description: 'Backpacks, cables, chargers, and travel organizers' },
  { name: 'Fitness & Outdoors', slug: 'fitness-outdoors', description: 'Smart bottles, yoga mats, and outdoor essentials' },
];

export const SEED_PRODUCTS: SeedProduct[] = [
  // Electronics (6) — Prices in INR (₹)
  { sku: 'TS-ELEC-001', name: 'NovaBook Pro 14 Laptop', slug: 'novabook-pro-14-laptop', description: 'Ultra-thin 14-inch developer laptop with 16GB RAM and 512GB NVMe SSD.', categorySlug: 'electronics', brand: 'NovaTech', price: 89990, stock: 18, rating: 4.8, reviewCount: 42, popularity: 98 },
  { sku: 'TS-ELEC-002', name: 'TactileKey Mechanical Keyboard', slug: 'tactilekey-mechanical-keyboard', description: 'Hot-swappable 75% wireless mechanical keyboard with PBT keycaps.', categorySlug: 'electronics', brand: 'KeyCraft', price: 7999, stock: 34, rating: 4.7, reviewCount: 29, popularity: 94 },
  { sku: 'TS-ELEC-003', name: 'AeroPulse Wireless Headphones', slug: 'aeropulse-wireless-headphones', description: 'Active noise-cancelling over-ear headphones with 40h battery life.', categorySlug: 'electronics', brand: 'AeroSound', price: 12499, stock: 22, rating: 4.6, reviewCount: 31, popularity: 91 },
  { sku: 'TS-ELEC-004', name: 'PrecisionGlide Ergonomic Mouse', slug: 'precisionglide-ergonomic-mouse', description: 'Multi-device Bluetooth mouse with silent switches and USB-C fast charge.', categorySlug: 'electronics', brand: 'KeyCraft', price: 2999, stock: 45, rating: 4.5, reviewCount: 19, popularity: 85 },
  { sku: 'TS-ELEC-005', name: 'UltraView 27 4K Monitor', slug: 'ultraview-27-4k-monitor', description: '27-inch IPS 4K UHD monitor with 99% sRGB and USB-C power delivery.', categorySlug: 'electronics', brand: 'NovaTech', price: 28999, stock: 9, rating: 4.9, reviewCount: 14, popularity: 88 },
  { sku: 'TS-ELEC-006', name: 'PulseWatch S3 Smartwatch', slug: 'pulsewatch-s3-smartwatch', description: 'AMOLED fitness & notification smartwatch (Currently Out of Stock for QA testing).', categorySlug: 'electronics', brand: 'AeroSound', price: 15999, stock: 0, rating: 4.4, reviewCount: 11, popularity: 76 },

  // Apparel (6)
  { sku: 'TS-APPR-001', name: 'CloudWeave Pullover Hoodie', slug: 'cloudweave-pullover-hoodie', description: 'Heavyweight organic cotton fleece hoodie built for all-day comfort.', categorySlug: 'apparel', brand: 'UrbanThread', price: 2499, stock: 50, rating: 4.7, reviewCount: 25, popularity: 89 },
  { sku: 'TS-APPR-002', name: 'StrideFlex Running Sneakers', slug: 'strideflex-running-sneakers', description: 'Lightweight breathable mesh running shoes with responsive foam sole.', categorySlug: 'apparel', brand: 'StrideLab', price: 4999, stock: 27, rating: 4.6, reviewCount: 18, popularity: 86 },
  { sku: 'TS-APPR-003', name: 'MetroTech Commuter Jacket', slug: 'metrotech-commuter-jacket', description: 'Water-resistant windbreaker jacket with concealed zip pockets.', categorySlug: 'apparel', brand: 'UrbanThread', price: 6499, stock: 15, rating: 4.8, reviewCount: 12, popularity: 82 },
  { sku: 'TS-APPR-004', name: 'Essential Crewneck Tee 3-Pack', slug: 'essential-crewneck-tee-3-pack', description: 'Soft combed-cotton crewneck t-shirts in slate, navy, and white.', categorySlug: 'apparel', brand: 'UrbanThread', price: 1499, stock: 80, rating: 4.5, reviewCount: 37, popularity: 92 },
  { sku: 'TS-APPR-005', name: 'FlexMove Chino Trousers', slug: 'flexmove-chino-trousers', description: '4-way stretch tailored chinos suitable for office and travel.', categorySlug: 'apparel', brand: 'StrideLab', price: 2799, stock: 31, rating: 4.4, reviewCount: 9, popularity: 71 },
  { sku: 'TS-APPR-006', name: 'ThermalKnit Merino Beanie', slug: 'thermalknit-merino-beanie', description: 'Warm itch-free merino wool cuff beanie for cold mornings.', categorySlug: 'apparel', brand: 'NordPeak', price: 999, stock: 3, rating: 4.6, reviewCount: 8, popularity: 64 },

  // Home & Office (6)
  { sku: 'TS-HOME-001', name: 'ErgoLift Standing Desk Mat', slug: 'ergolift-standing-desk-mat', description: 'High-density anti-fatigue mat engineered for standing desks.', categorySlug: 'home-office', brand: 'DeskFlow', price: 2499, stock: 40, rating: 4.7, reviewCount: 22, popularity: 79 },
  { sku: 'TS-HOME-002', name: 'LuminaBar Monitor Light', slug: 'luminabar-monitor-light', description: 'Asymmetric glare-free LED light bar with wireless dimming dial.', categorySlug: 'home-office', brand: 'DeskFlow', price: 3499, stock: 26, rating: 4.8, reviewCount: 34, popularity: 90 },
  { sku: 'TS-HOME-003', name: 'PosturePro Mesh Office Chair', slug: 'posturepro-mesh-office-chair', description: 'Lumbar-support ergonomic mesh task chair with 4D armrests.', categorySlug: 'home-office', brand: 'ErgoHaven', price: 18999, stock: 7, rating: 4.7, reviewCount: 16, popularity: 84 },
  { sku: 'TS-HOME-004', name: 'ZenBrew Ceramic Pour-Over Set', slug: 'zenbrew-ceramic-pour-over-set', description: 'Matte ceramic coffee dripper and double-wall carafe.', categorySlug: 'home-office', brand: 'NordPeak', price: 2199, stock: 35, rating: 4.6, reviewCount: 15, popularity: 73 },
  { sku: 'TS-HOME-005', name: 'QuietSpace Acoustic Desk Divider', slug: 'quietspace-acoustic-desk-divider', description: 'Felt acoustic privacy panel that absorbs ambient office noise.', categorySlug: 'home-office', brand: 'ErgoHaven', price: 4299, stock: 19, rating: 4.3, reviewCount: 7, popularity: 60 },
  { sku: 'TS-HOME-006', name: 'BambooRise Laptop Stand', slug: 'bamboorise-laptop-stand', description: 'Ventilated solid bamboo riser for 13-inch to 16-inch laptops.', categorySlug: 'home-office', brand: 'DeskFlow', price: 1699, stock: 55, rating: 4.5, reviewCount: 28, popularity: 81 },

  // Accessories (6)
  { sku: 'TS-ACCS-001', name: 'NomadPack 24L Tech Backpack', slug: 'nomadpack-24l-tech-backpack', description: 'Weatherproof laptop backpack with padded 16-inch compartment.', categorySlug: 'accessories', brand: 'NomadGear', price: 4499, stock: 29, rating: 4.8, reviewCount: 41, popularity: 95 },
  { sku: 'TS-ACCS-002', name: 'USB-C+ 100W GaN Charger', slug: 'usb-c-100w-gan-charger', description: 'Compact 4-port USB-C+ GaN fast charger for laptops and phones.', categorySlug: 'accessories', brand: 'NovaTech', price: 3299, stock: 62, rating: 4.7, reviewCount: 53, popularity: 96 },
  { sku: 'TS-ACCS-003', name: 'CableVault Travel Organizer', slug: 'cablevault-travel-organizer', description: 'Structured zip pouch for SSDs, dongles, chargers, and SD cards.', categorySlug: 'accessories', brand: 'NomadGear', price: 1199, stock: 70, rating: 4.5, reviewCount: 20, popularity: 77 },
  { sku: 'TS-ACCS-004', name: 'MagDock 3-in-1 Charging Pad', slug: 'magdock-3-in-1-charging-pad', description: 'Foldable magnetic wireless charger for phone, watch, and earbuds.', categorySlug: 'accessories', brand: 'KeyCraft', price: 4999, stock: 14, rating: 4.4, reviewCount: 13, popularity: 75 },
  { sku: 'TS-ACCS-005', name: 'ClearShield Privacy Screen 14"', slug: 'clearshield-privacy-screen-14', description: 'Magnetic 14-inch anti-glare laptop privacy filter.', categorySlug: 'accessories', brand: 'NovaTech', price: 1899, stock: 21, rating: 4.2, reviewCount: 6, popularity: 58 },
  { sku: 'TS-ACCS-006', name: 'TitanBraided USB-C Cable 2m', slug: 'titanbraided-usb-c-cable-2m', description: '240W nylon-braided USB-C to USB-C data & charging cable.', categorySlug: 'accessories', brand: 'NomadGear', price: 799, stock: 120, rating: 4.9, reviewCount: 64, popularity: 93 },

  // Fitness & Outdoors (6)
  { sku: 'TS-FITN-001', name: 'HydroTrack Insulated Bottle 1L', slug: 'hydrotrack-insulated-bottle-1l', description: 'Double-wall stainless steel bottle keeps drinks cold for 24 hours.', categorySlug: 'fitness-outdoors', brand: 'NordPeak', price: 1499, stock: 48, rating: 4.8, reviewCount: 33, popularity: 87 },
  { sku: 'TS-FITN-002', name: 'CoreGrip Pro Yoga Mat', slug: 'coregrip-pro-yoga-mat', description: 'Non-slip 6mm eco-friendly TPE yoga and mobility mat.', categorySlug: 'fitness-outdoors', brand: 'StrideLab', price: 1999, stock: 24, rating: 4.6, reviewCount: 17, popularity: 74 },
  { sku: 'TS-FITN-003', name: 'TrailBeam Rechargeable Headlamp', slug: 'trailbeam-rechargeable-headlamp', description: '600-lumen IPX6 waterproof trail running and camping headlamp.', categorySlug: 'fitness-outdoors', brand: 'NordPeak', price: 1799, stock: 19, rating: 4.7, reviewCount: 21, popularity: 78 },
  { sku: 'TS-FITN-004', name: 'AeroJump Speed Jump Rope', slug: 'aerojump-speed-jump-rope', description: 'Ball-bearing aluminum handle jump rope with adjustable steel cable.', categorySlug: 'fitness-outdoors', brand: 'StrideLab', price: 899, stock: 42, rating: 4.5, reviewCount: 11, popularity: 66 },
  { sku: 'TS-FITN-005', name: 'SummitPack Daypack 18L', slug: 'summitpack-daypack-18l', description: 'Ultralight packable hiking daypack with hydration sleeve.', categorySlug: 'fitness-outdoors', brand: 'NomadGear', price: 3299, stock: 16, rating: 4.6, reviewCount: 14, popularity: 72 },
  { sku: 'TS-FITN-006', name: 'RecoverRoll Foam Massage Roller', slug: 'recoverroll-foam-massage-roller', description: 'Textured high-density muscle recovery roller for post-workout care.', categorySlug: 'fitness-outdoors', brand: 'StrideLab', price: 1299, stock: 2, rating: 4.4, reviewCount: 10, popularity: 63 },
];

export const SEED_COUPONS = [
  { code: 'WELCOME10', discount_type: 'percent', discount_value: 10, min_order_amount: 1000, max_discount: 3000, is_active: 1, expires_at: '2028-12-31T23:59:59Z' },
  { code: 'SAVE20', discount_type: 'percent', discount_value: 20, min_order_amount: 2500, max_discount: 8000, is_active: 1, expires_at: '2028-12-31T23:59:59Z' },
  { code: 'FLAT500', discount_type: 'fixed', discount_value: 500, min_order_amount: 3000, max_discount: 500, is_active: 1, expires_at: '2028-12-31T23:59:59Z' },
  { code: 'FREESHIP', discount_type: 'fixed', discount_value: 99, min_order_amount: 999, max_discount: 99, is_active: 1, expires_at: '2028-12-31T23:59:59Z' },
  { code: 'EXPIRED50', discount_type: 'percent', discount_value: 50, min_order_amount: 500, max_discount: 5000, is_active: 0, expires_at: '2024-01-01T00:00:00Z' },
];

export interface SeedAccount {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  role: 'admin' | 'customer' | 'qa_tester' | 'developer' | 'instructor';
}

export const SEED_ACCOUNTS: SeedAccount[] = [
  { email: 'admin@testsphere.com', password: 'Admin@123', fullName: 'Vikramaditya Rao (Admin)', phone: '+91 98450 11000', role: 'admin' },
  { email: 'customer@testsphere.com', password: 'Customer@123', fullName: 'Aarav Sharma', phone: '+91 98450 11001', role: 'customer' },
  { email: 'tester@testsphere.com', password: 'Tester@123', fullName: 'Priya Nair (QA)', phone: '+91 98450 11002', role: 'qa_tester' },
  { email: 'developer@testsphere.com', password: 'Developer@123', fullName: 'Rohan Deshmukh (Dev)', phone: '+91 98450 11003', role: 'developer' },
  { email: 'instructor@testsphere.com', password: 'Instructor@123', fullName: 'Dr. Kavita Menon', phone: '+91 98450 11004', role: 'instructor' },
  // 9 additional Indian customer accounts (total 10 customer accounts)
  { email: 'customer2@testsphere.com', password: 'Customer@123', fullName: 'Ananya Iyer', phone: '+91 98450 11012', role: 'customer' },
  { email: 'customer3@testsphere.com', password: 'Customer@123', fullName: 'Siddharth Verma', phone: '+91 98450 11013', role: 'customer' },
  { email: 'customer4@testsphere.com', password: 'Customer@123', fullName: 'Meera Krishnan', phone: '+91 98450 11014', role: 'customer' },
  { email: 'customer5@testsphere.com', password: 'Customer@123', fullName: 'Arjun Kulkarni', phone: '+91 98450 11015', role: 'customer' },
  { email: 'customer6@testsphere.com', password: 'Customer@123', fullName: 'Divya Reddy', phone: '+91 98450 11016', role: 'customer' },
  { email: 'customer7@testsphere.com', password: 'Customer@123', fullName: 'Karthik Subramanian', phone: '+91 98450 11017', role: 'customer' },
  { email: 'customer8@testsphere.com', password: 'Customer@123', fullName: 'Neha Joshi', phone: '+91 98450 11018', role: 'customer' },
  { email: 'customer9@testsphere.com', password: 'Customer@123', fullName: 'Aditya Kapoor', phone: '+91 98450 11019', role: 'customer' },
  { email: 'customer10@testsphere.com', password: 'Customer@123', fullName: 'Sneha Chatterjee', phone: '+91 98450 11020', role: 'customer' },
];
