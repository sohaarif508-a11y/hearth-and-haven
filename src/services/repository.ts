import {
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_USERS,
} from '../data/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  Category,
  Coupon,
  Order,
  OrderStatus,
  Product,
  ProductReview,
  UserProfile,
} from '../types/ecommerce';

const STORAGE_KEYS = {
  PRODUCTS: 'hh_products_v1',
  CATEGORIES: 'hh_categories_v1',
  ORDERS: 'hh_orders_v1',
  COUPONS: 'hh_coupons_v1',
  REVIEWS: 'hh_reviews_v1',
  USERS: 'hh_users_v1',
  CURRENT_USER: 'hh_current_user_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const repository = {
  async getCategories(): Promise<Category[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('categories').select('*');
      if (!error && data && data.length > 0) {
        return data.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          department: c.department,
          description: c.description || '',
          imageUrl: c.image_url || '',
        }));
      }
    }
    return readLocal<Category[]>(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  },

  async saveCategory(cat: Category): Promise<Category[]> {
    const list = await this.getCategories();
    const exists = list.some((c) => c.id === cat.id);
    const updated = exists ? list.map((c) => (c.id === cat.id ? cat : c)) : [cat, ...list];
    if (isSupabaseConfigured && supabase) {
      await supabase.from('categories').upsert({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        department: cat.department,
        description: cat.description,
        image_url: cat.imageUrl,
      });
    }
    writeLocal(STORAGE_KEYS.CATEGORIES, updated);
    return updated;
  },

  async getProducts(): Promise<Product[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return data.map((p) => ({
          id: p.id,
          sku: p.sku,
          name: p.name,
          slug: p.slug,
          categorySlug: p.category_slug,
          department: p.department,
          description: p.description,
          originalPrice: Number(p.original_price),
          salePrice: Number(p.sale_price),
          stock: p.stock,
          images: p.images || [],
          specifications: p.specifications || {},
          variants: p.variants || [],
          isBestSeller: p.is_best_seller,
          isNewArrival: p.is_new_arrival,
          isTrending: p.is_trending,
          rating: Number(p.rating),
          reviewCount: p.review_count,
          createdAt: p.created_at,
        }));
      }
    }
    return readLocal<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
  },

  async upsertProduct(product: Product): Promise<Product[]> {
    const list = await this.getProducts();
    const exists = list.some((p) => p.id === product.id);
    const updated = exists
      ? list.map((p) => (p.id === product.id ? product : p))
      : [product, ...list];
    if (isSupabaseConfigured && supabase) {
      await supabase.from('products').upsert({
        id: product.id,
        sku: product.sku,
        name: product.name,
        slug: product.slug,
        category_slug: product.categorySlug,
        department: product.department,
        description: product.description,
        original_price: product.originalPrice,
        sale_price: product.salePrice,
        stock: product.stock,
        images: product.images,
        specifications: product.specifications,
        variants: product.variants,
        is_best_seller: product.isBestSeller,
        is_new_arrival: product.isNewArrival,
        is_trending: product.isTrending,
        rating: product.rating,
        review_count: product.reviewCount,
      });
    }
    writeLocal(STORAGE_KEYS.PRODUCTS, updated);
    return updated;
  },

  async deleteProduct(productId: string): Promise<Product[]> {
    const list = await this.getProducts();
    const updated = list.filter((p) => p.id !== productId);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('products').delete().eq('id', productId);
    }
    writeLocal(STORAGE_KEYS.PRODUCTS, updated);
    return updated;
  },

  async getReviews(): Promise<ProductReview[]> {
    return readLocal<ProductReview[]>(STORAGE_KEYS.REVIEWS, SEED_REVIEWS);
  },

  async saveReviews(reviews: ProductReview[]): Promise<void> {
    writeLocal(STORAGE_KEYS.REVIEWS, reviews);
  },

  async getCoupons(): Promise<Coupon[]> {
    return readLocal<Coupon[]>(STORAGE_KEYS.COUPONS, SEED_COUPONS);
  },

  async saveCoupons(coupons: Coupon[]): Promise<void> {
    writeLocal(STORAGE_KEYS.COUPONS, coupons);
  },

  async getOrders(): Promise<Order[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((o) => ({
          id: o.id,
          orderNumber: o.order_number,
          userId: o.user_id,
          customerInfo: o.customer_info,
          shippingAddress: o.shipping_address,
          shippingMethod: o.shipping_method,
          paymentMethod: o.payment_method,
          paymentStatus: o.payment_status,
          orderStatus: o.order_status,
          items: o.items,
          subtotal: Number(o.subtotal),
          discountAmount: Number(o.discount_amount),
          couponCode: o.coupon_code,
          shippingFee: Number(o.shipping_fee),
          totalAmount: Number(o.total_amount),
          createdAt: o.created_at,
        }));
      }
    }
    return readLocal<Order[]>(STORAGE_KEYS.ORDERS, SEED_ORDERS);
  },

  async createOrder(order: Order): Promise<Order[]> {
    const list = await this.getOrders();
    const updated = [order, ...list];
    if (isSupabaseConfigured && supabase) {
      await supabase.functions.invoke('create-order', { body: order });
    }
    writeLocal(STORAGE_KEYS.ORDERS, updated);
    return updated;
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order[]> {
    const list = await this.getOrders();
    const updated = list.map((o) => (o.id === orderId ? { ...o, orderStatus: status } : o));
    if (isSupabaseConfigured && supabase) {
      await supabase.from('orders').update({ order_status: status }).eq('id', orderId);
    }
    writeLocal(STORAGE_KEYS.ORDERS, updated);
    return updated;
  },

  async getUsers(): Promise<UserProfile[]> {
    return readLocal<UserProfile[]>(STORAGE_KEYS.USERS, SEED_USERS);
  },

  async saveUsers(users: UserProfile[]): Promise<void> {
    writeLocal(STORAGE_KEYS.USERS, users);
  },

  getCurrentUser(): UserProfile | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch {
      return null;
    }
  },

  setCurrentUser(user: UserProfile | null): void {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },
};
