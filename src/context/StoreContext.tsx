import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { repository } from '../services/repository';
import {
  CartItem,
  Category,
  Coupon,
  Order,
  OrderStatus,
  Product,
  ProductReview,
  ProductVariant,
  SavedAddress,
  ToastMessage,
  UserProfile,
} from '../types/ecommerce';

interface StoreContextValue {
  loading: boolean;
  categories: Category[];
  products: Product[];
  reviews: ProductReview[];
  coupons: Coupon[];
  orders: Order[];
  users: UserProfile[];
  currentUser: UserProfile | null;
  cart: CartItem[];
  wishlist: string[];
  appliedCoupon: Coupon | null;
  isCartOpen: boolean;
  toasts: ToastMessage[];
  setIsCartOpen: (open: boolean) => void;
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  addToCart: (product: Product, quantity?: number, variant?: ProductVariant) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  applyCouponCode: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  cartSubtotal: number;
  cartDiscount: number;
  cartItemCount: number;
  toggleWishlist: (productId: string) => void;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  signup: (fullName: string, email: string, phone: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updateProfile: (fullName: string, phone: string) => Promise<void>;
  addAddress: (address: Omit<SavedAddress, 'id'>) => Promise<void>;
  deleteAddress: (addressId: string) => Promise<void>;
  placeOrder: (order: Order) => Promise<void>;
  addReview: (productId: string, authorName: string, rating: number, comment: string) => Promise<void>;
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  saveCategory: (category: Category) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  saveCoupon: (coupon: Coupon) => Promise<void>;
  toggleCouponActive: (code: string) => Promise<void>;
  toggleReviewApproval: (reviewId: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('hh_cart_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('hh_wishlist_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const loadInitial = async () => {
      setLoading(true);
      const [cats, prods, revs, coups, ords, usrs] = await Promise.all([
        repository.getCategories(),
        repository.getProducts(),
        repository.getReviews(),
        repository.getCoupons(),
        repository.getOrders(),
        repository.getUsers(),
      ]);
      setCategories(cats);
      setProducts(prods);
      setReviews(revs);
      setCoupons(coups);
      setOrders(ords);
      setUsers(usrs);
      setCurrentUser(repository.getCurrentUser());
      setLoading(false);
    };
    loadInitial();
  }, []);

  useEffect(() => {
    localStorage.setItem('hh_cart_v1', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('hh_wishlist_v1', JSON.stringify(wishlist));
  }, [wishlist]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addToCart = (product: Product, quantity = 1, variant?: ProductVariant) => {
    const activeVariant = variant || product.variants[0];
    const cartItemId = `${product.id}::${activeVariant ? activeVariant.id : 'default'}`;
    const unitPrice = activeVariant ? activeVariant.price : product.salePrice;
    const origPrice = activeVariant ? activeVariant.originalPrice : product.originalPrice;
    const maxStock = activeVariant ? activeVariant.stock : product.stock;
    const itemImage = activeVariant?.image || product.images[0];
    const itemSku = activeVariant?.sku || product.sku;

    if (maxStock <= 0) {
      addToast('This item is currently out of stock.', 'error');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.cartItemId === cartItemId);
      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + quantity);
        return prev.map((i) => (i.cartItemId === cartItemId ? { ...i, quantity: nextQty } : i));
      }
      return [
        ...prev,
        {
          cartItemId,
          productId: product.id,
          variantId: activeVariant?.id,
          name: product.name,
          slug: product.slug,
          sku: itemSku,
          variantLabel: activeVariant?.label,
          price: unitPrice,
          originalPrice: origPrice,
          image: itemImage,
          quantity: Math.min(quantity, maxStock),
          maxStock,
        },
      ];
    });
    addToast(`Added "${product.name}" to your cart`);
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
  };

  const updateCartQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId
          ? { ...item, quantity: Math.min(quantity, item.maxStock) }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartDiscount = useMemo(() => {
    if (!appliedCoupon || !appliedCoupon.isActive) return 0;
    if (cartSubtotal < appliedCoupon.minOrderAmount) return 0;
    if (appliedCoupon.discountType === 'percentage') {
      return Number(((cartSubtotal * appliedCoupon.discountValue) / 100).toFixed(2));
    }
    return Math.min(cartSubtotal, appliedCoupon.discountValue);
  }, [appliedCoupon, cartSubtotal]);

  const applyCouponCode = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    const match = coupons.find((c) => c.code.toUpperCase() === code && c.isActive);
    if (!match) {
      return { success: false, message: 'Invalid or expired promo code.' };
    }
    if (cartSubtotal < match.minOrderAmount) {
      return {
        success: false,
        message: `Minimum order of $${match.minOrderAmount.toFixed(2)} required for ${match.code}.`,
      };
    }
    setAppliedCoupon(match);
    addToast(`Coupon ${match.code} applied!`);
    return { success: true, message: `Coupon ${match.code} applied!` };
  };

  const removeCoupon = () => setAppliedCoupon(null);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      addToast(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const login = async (email: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { success: false, message: error.message };
      if (data.user) {
        const profile: UserProfile = {
          id: data.user.id,
          fullName: data.user.user_metadata?.full_name || email.split('@')[0],
          email: data.user.email || email,
          phone: data.user.user_metadata?.phone || '',
          role: email.includes('admin') ? 'admin' : 'customer',
          savedAddresses: [],
          createdAt: new Date().toISOString(),
        };
        setCurrentUser(profile);
        repository.setCurrentUser(profile);
        addToast(`Welcome back, ${profile.fullName}!`);
        return { success: true, message: 'Logged in successfully.' };
      }
    }

    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found || password.length < 4) {
      return {
        success: false,
        message: 'Invalid credentials. Demo tip: use clara@example.com or admin@hearthandhaven.com with any 4+ char password.',
      };
    }
    setCurrentUser(found);
    repository.setCurrentUser(found);
    addToast(`Welcome back, ${found.fullName}!`);
    return { success: true, message: 'Signed in successfully.' };
  };

  const signup = async (fullName: string, email: string, phone: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, phone } },
      });
      if (error) return { success: false, message: error.message };
      if (data.user) {
        const profile: UserProfile = {
          id: data.user.id,
          fullName,
          email,
          phone,
          role: 'customer',
          savedAddresses: [],
          createdAt: new Date().toISOString(),
        };
        setCurrentUser(profile);
        repository.setCurrentUser(profile);
        return { success: true, message: 'Account created successfully!' };
      }
    }

    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, message: 'An account with this email already exists.' };
    }
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      fullName,
      email,
      phone,
      role: 'customer',
      savedAddresses: [],
      createdAt: new Date().toISOString(),
    };
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    await repository.saveUsers(updatedUsers);
    setCurrentUser(newUser);
    repository.setCurrentUser(newUser);
    addToast('Account created! Welcome to Hearth & Haven.');
    return { success: true, message: 'Account created!' };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    repository.setCurrentUser(null);
    addToast('Signed out successfully.', 'info');
  };

  const updateProfile = async (fullName: string, phone: string) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, fullName, phone };
    setCurrentUser(updatedUser);
    repository.setCurrentUser(updatedUser);
    const updatedUsers = users.map((u) => (u.id === updatedUser.id ? updatedUser : u));
    setUsers(updatedUsers);
    await repository.saveUsers(updatedUsers);
    addToast('Profile updated');
  };

  const addAddress = async (address: Omit<SavedAddress, 'id'>) => {
    if (!currentUser) return;
    const newAddr: SavedAddress = { ...address, id: `addr-${Date.now()}` };
    const updatedUser = {
      ...currentUser,
      savedAddresses: [...currentUser.savedAddresses, newAddr],
    };
    setCurrentUser(updatedUser);
    repository.setCurrentUser(updatedUser);
    const updatedUsers = users.map((u) => (u.id === updatedUser.id ? updatedUser : u));
    setUsers(updatedUsers);
    await repository.saveUsers(updatedUsers);
    addToast('Address saved');
  };

  const deleteAddress = async (addressId: string) => {
    if (!currentUser) return;
    const updatedUser = {
      ...currentUser,
      savedAddresses: currentUser.savedAddresses.filter((a) => a.id !== addressId),
    };
    setCurrentUser(updatedUser);
    repository.setCurrentUser(updatedUser);
    const updatedUsers = users.map((u) => (u.id === updatedUser.id ? updatedUser : u));
    setUsers(updatedUsers);
    await repository.saveUsers(updatedUsers);
    addToast('Address removed', 'info');
  };

  const placeOrder = async (order: Order) => {
    const updatedOrders = await repository.createOrder(order);
    setOrders(updatedOrders);
    const updatedProducts = products.map((prod) => {
      const matchingItems = order.items.filter((i) => i.productId === prod.id);
      if (matchingItems.length === 0) return prod;
      const totalOrdered = matchingItems.reduce((s, i) => s + i.quantity, 0);
      const updatedVariants = prod.variants.map((v) => {
        const vItem = matchingItems.find((i) => i.variantId === v.id);
        return vItem ? { ...v, stock: Math.max(0, v.stock - vItem.quantity) } : v;
      });
      return {
        ...prod,
        stock: Math.max(0, prod.stock - totalOrdered),
        variants: updatedVariants,
      };
    });
    setProducts(updatedProducts);
    clearCart();
  };

  const saveProduct = async (product: Product) => {
    const updated = await repository.upsertProduct(product);
    setProducts(updated);
    addToast(`Saved "${product.name}"`);
  };

  const deleteProduct = async (productId: string) => {
    const updated = await repository.deleteProduct(productId);
    setProducts(updated);
    addToast('Product deleted', 'info');
  };

  const addReview = async (
    productId: string,
    authorName: string,
    rating: number,
    comment: string
  ) => {
    const newReview: ProductReview = {
      id: `rev-${Date.now()}`,
      productId,
      authorName,
      rating,
      comment,
      createdAt: new Date().toISOString(),
      isApproved: true,
    };
    const updatedReviews = [newReview, ...reviews];
    setReviews(updatedReviews);
    await repository.saveReviews(updatedReviews);

    const prodReviews = updatedReviews.filter((r) => r.productId === productId && r.isApproved);
    const avg =
      prodReviews.reduce((s, r) => s + r.rating, 0) / Math.max(1, prodReviews.length);
    const target = products.find((p) => p.id === productId);
    if (target) {
      await saveProduct({
        ...target,
        rating: Number(avg.toFixed(1)),
        reviewCount: prodReviews.length,
      });
    }
    addToast('Thank you for your review!');
  };

  const saveCategory = async (category: Category) => {
    const updated = await repository.saveCategory(category);
    setCategories(updated);
    addToast(`Category "${category.name}" saved`);
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const updated = await repository.updateOrderStatus(orderId, status);
    setOrders(updated);
    addToast(`Order status updated to ${status}`);
  };

  const saveCoupon = async (coupon: Coupon) => {
    const exists = coupons.some((c) => c.code === coupon.code);
    const updated = exists
      ? coupons.map((c) => (c.code === coupon.code ? coupon : c))
      : [coupon, ...coupons];
    setCoupons(updated);
    await repository.saveCoupons(updated);
    addToast(`Coupon ${coupon.code} saved`);
  };

  const toggleCouponActive = async (code: string) => {
    const updated = coupons.map((c) =>
      c.code === code ? { ...c, isActive: !c.isActive } : c
    );
    setCoupons(updated);
    await repository.saveCoupons(updated);
  };

  const toggleReviewApproval = async (reviewId: string) => {
    const updated = reviews.map((r) =>
      r.id === reviewId ? { ...r, isApproved: !r.isApproved } : r
    );
    setReviews(updated);
    await repository.saveReviews(updated);
    addToast('Review visibility updated');
  };

  return (
    <StoreContext.Provider
      value={{
        loading,
        categories,
        products,
        reviews,
        coupons,
        orders,
        users,
        currentUser,
        cart,
        wishlist,
        appliedCoupon,
        isCartOpen,
        toasts,
        setIsCartOpen,
        addToast,
        removeToast,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        applyCouponCode,
        removeCoupon,
        cartSubtotal,
        cartDiscount,
        cartItemCount,
        toggleWishlist,
        login,
        signup,
        logout,
        updateProfile,
        addAddress,
        deleteAddress,
        placeOrder,
        addReview,
        saveProduct,
        deleteProduct,
        saveCategory,
        updateOrderStatus,
        saveCoupon,
        toggleCouponActive,
        toggleReviewApproval,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
