export type AppEnvironment = 'DEV' | 'QA' | 'UAT';

export type UserRole = 'admin' | 'customer' | 'qa_tester' | 'developer' | 'instructor';

export interface User {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
}

export interface EnvMetadata {
  env: AppEnvironment;
  displayName: string;
  badgeColor: 'orange' | 'blue' | 'green';
  description: string;
  debugLogging: boolean;
  restrictedAdmin: boolean;
  sessionTimeoutMinutes: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  productCount: number | string;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  slug: string;
  description: string;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  brand: string;
  price: number | string;
  stock: number;
  rating: number;
  reviewCount: number;
  popularity: number;
  imageUrl: string;
}

export interface Review {
  id: number;
  authorName: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export interface CartItem {
  id: number;
  productId: number;
  sku: string;
  name: string;
  price: number;
  stock: number;
  quantity: number;
  lineTotal: number;
  imageUrl: string;
}

export interface CartResponse {
  items: CartItem[];
  couponCode: string | null;
  couponError: string | null;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingAmount: number;
  totalAmount: number;
}

export interface Address {
  id?: number;
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface OrderSummary {
  id: number;
  orderNumber: string;
  status: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  deliveryOption: string;
  createdAt: string;
  customerName?: string;
  customerEmail?: string;
}

export interface OrderDetail extends OrderSummary {
  couponCode: string | null;
  paymentReference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Address;
  billingAddress: Address;
  items: Array<{
    id: number;
    productId: number;
    productName: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  trackingEvents: Array<{
    id: number;
    status: string;
    note: string;
    createdAt: string;
  }>;
}

export interface DefectReport {
  id: number;
  defectKey: string;
  linkedBugId: string | null;
  title: string;
  environment: string;
  module: string;
  preconditions: string;
  stepsToReproduce: string;
  expectedResult: string;
  actualResult: string;
  severity: string;
  priority: string;
  screenshotUrl: string;
  status: string;
  reporterId: number;
  reporterName: string;
  assigneeName: string;
  developerNotes: string;
  qaNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface InstructorBug {
  bugId: string;
  title: string;
  category: string;
  module: string;
  severity: string;
  description: string;
  expectedBehavior: string;
  actualBehavior: string;
  environments: AppEnvironment[];
  enabled: boolean;
  fixed: boolean;
  activeInCurrentEnv: boolean;
  updatedAt: string;
}
