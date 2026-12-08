export type Department = 'Home' | 'Kitchen';

export interface Category {
  id: string;
  name: string;
  slug: string;
  department: Department;
  description: string;
  imageUrl: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  label: string;
  color?: string;
  colorHex?: string;
  size?: string;
  material?: string;
  style?: string;
  price: number;
  originalPrice: number;
  stock: number;
  image?: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
  isApproved: boolean;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  categorySlug: string;
  department: Department;
  description: string;
  originalPrice: number;
  salePrice: number;
  stock: number;
  images: string[];
  specifications: Record<string, string>;
  variants: ProductVariant[];
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isTrending?: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  variantId?: string;
  name: string;
  slug: string;
  sku: string;
  variantLabel?: string;
  price: number;
  originalPrice: number;
  image: string;
  quantity: number;
  maxStock: number;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  isActive: boolean;
}

export interface SavedAddress {
  id: string;
  label: string;
  country: string;
  city: string;
  addressLine: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  savedAddresses: SavedAddress[];
  createdAt: string;
}

export type ShippingMethod = 'standard' | 'express';
export type PaymentMethod = 'cod' | 'bank_transfer' | 'card' | 'gateway';
export type PaymentStatus =
  | 'pending_cod'
  | 'awaiting_transfer'
  | 'requires_gateway_setup'
  | 'paid'
  | 'failed';
export type OrderStatus =
  | 'Placed'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerInfo: {
    fullName: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    country: string;
    city: string;
    addressLine: string;
    postalCode: string;
  };
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  shippingFee: number;
  totalAmount: number;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
