import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Check,
  DollarSign,
  FolderTree,
  MessageSquare,
  Package,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderStatus, Product, ProductVariant } from '../types/ecommerce';

export const AdminDashboard: React.FC = () => {
  const {
    currentUser,
    products,
    categories,
    orders,
    users,
    coupons,
    reviews,
    saveProduct,
    deleteProduct,
    saveCategory,
    updateOrderStatus,
    saveCoupon,
    toggleCouponActive,
    toggleReviewApproval,
    login,
  } = useStore();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'categories' | 'orders' | 'coupons' | 'customers' | 'reviews'
  >('overview');

  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [showProdModal, setShowProdModal] = useState(false);

  const [catName, setCatName] = useState('');
  const [catDept, setCatDept] = useState<'Home' | 'Kitchen'>('Home');

  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [couponValue, setCouponValue] = useState(10);
  const [couponMin, setCouponMin] = useState(30);

  const analytics = useMemo(() => {
    const totalRevenue = orders.reduce((s, o) => s + o.totalAmount, 0);
    const totalOrders = orders.length;
    const totalCustomers = users.filter((u) => u.role === 'customer').length;
    const lowStock = products.filter((p) => p.stock < 10).length;
    return { totalRevenue, totalOrders, totalCustomers, lowStock };
  }, [orders, users, products]);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold">Admin Access Required</h1>
        <p className="text-sm text-stone-600">
          Please sign in with an administrator account (<code>admin@hearthandhaven.com</code>).
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => login('admin@hearthandhaven.com', 'admin123')}
            className="px-5 py-2.5 rounded-xl bg-brand-sage text-white text-sm font-semibold"
          >
            Sign In as Demo Admin
          </button>
          <Link to="/account" className="px-5 py-2.5 rounded-xl border border-stone-300 text-sm font-semibold">
            Account Login
          </Link>
        </div>
      </div>
    );
  }

  const openNewProduct = () => {
    setEditingProd({
      id: `prod-${Date.now()}`,
      sku: `HH-NEW-${Math.floor(100 + Math.random() * 899)}`,
      name: '',
      slug: '',
      categorySlug: categories[0]?.slug || 'home-decor',
      department: 'Home',
      description: '',
      originalPrice: 59,
      salePrice: 45,
      stock: 20,
      images: ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80'],
      specifications: { Material: 'Natural Stoneware' },
      variants: [],
      isBestSeller: false,
      isNewArrival: true,
      isTrending: false,
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    });
    setShowProdModal(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProd) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditingProd({ ...editingProd, images: [reader.result, ...editingProd.images] });
      }
    };
    reader.readAsDataURL(file);
  };

  const addVariantRow = () => {
    if (!editingProd) return;
    const nextVar: ProductVariant = {
      id: `var-${Date.now()}`,
      sku: `${editingProd.sku}-V${editingProd.variants.length + 1}`,
      label: 'Standard / Default',
      price: editingProd.salePrice,
      originalPrice: editingProd.originalPrice,
      stock: editingProd.stock,
      colorHex: '#2D4A3E',
    };
    setEditingProd({ ...editingProd, variants: [...editingProd.variants, nextVar] });
  };

  const updateVariantField = (idx: number, field: keyof ProductVariant, val: string | number) => {
    if (!editingProd) return;
    const next = editingProd.variants.map((v, i) => (i === idx ? { ...v, [field]: val } : v));
    setEditingProd({ ...editingProd, variants: next });
  };

  const removeVariantRow = (idx: number) => {
    if (!editingProd) return;
    setEditingProd({
      ...editingProd,
      variants: editingProd.variants.filter((_, i) => i !== idx),
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProd) return;
    const slug =
      editingProd.slug ||
      editingProd.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    await saveProduct({ ...editingProd, slug });
    setShowProdModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-900">Admin Dashboard</h1>
          <p className="text-sm text-stone-500">Manage catalog, inventory, orders, coupons, and reviews</p>
        </div>
        <button
          onClick={openNewProduct}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-sage text-white text-sm font-semibold hover:bg-brand-sage-dark"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { id: 'overview', label: 'Analytics', icon: BarChart3 },
          { id: 'products', label: `Products (${products.length})`, icon: ShoppingBag },
          { id: 'categories', label: `Categories (${categories.length})`, icon: FolderTree },
          { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
          { id: 'coupons', label: 'Coupons', icon: Tag },
          { id: 'customers', label: 'Customers', icon: Users },
          { id: 'reviews', label: 'Reviews', icon: MessageSquare },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium ${
              activeTab === t.id
                ? 'bg-brand-charcoal text-white'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
            }`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: 'Total Revenue', value: `$${analytics.totalRevenue.toFixed(2)}`, icon: DollarSign },
              { label: 'Total Orders', value: analytics.totalOrders, icon: Package },
              { label: 'Total Customers', value: analytics.totalCustomers, icon: Users },
              { label: 'Low Stock Alerts', value: analytics.lowStock, icon: ShoppingBag },
            ].map((stat) => (
              <div key={stat.label} className="bg-white p-6 rounded-2xl border border-stone-200 flex items-center justify-between">
                <div>
                  <p className="text-xs text-stone-500 uppercase font-semibold">{stat.label}</p>
                  <p className="text-2xl font-bold text-stone-900 mt-1">{stat.value}</p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-brand-sage/10 text-brand-sage flex items-center justify-center">
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-200">
            <h3 className="font-semibold mb-4">Department Catalog Distribution</h3>
            <div className="space-y-3 text-sm">
              {(['Home', 'Kitchen'] as const).map((dept) => {
                const count = products.filter((p) => p.department === dept).length;
                const pct = Math.round((count / Math.max(1, products.length)) * 100);
                return (
                  <div key={dept}>
                    <div className="flex justify-between mb-1">
                      <span>{dept} Catalog ({count} items)</span>
                      <span className="font-semibold">{pct}%</span>
                    </div>
                    <div className="h-2.5 bg-stone-100 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-sage" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Category</th>
                <th className="p-4">Sale / Orig</th>
                <th className="p-4">Stock</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {products.map((prod) => (
                <tr key={prod.id} className="hover:bg-stone-50/70">
                  <td className="p-4 font-medium text-stone-900">{prod.name}</td>
                  <td className="p-4 text-stone-500">{prod.sku}</td>
                  <td className="p-4 capitalize">{prod.categorySlug.replace(/-/g, ' ')}</td>
                  <td className="p-4 font-semibold">
                    ${prod.salePrice.toFixed(2)}{' '}
                    <span className="text-xs text-stone-400 line-through">${prod.originalPrice.toFixed(2)}</span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${prod.stock > 5 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                      {prod.stock}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-3">
                    <button
                      onClick={() => {
                        setEditingProd(prod);
                        setShowProdModal(true);
                      }}
                      className="text-brand-sage font-semibold hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteProduct(prod.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-stone-200 h-fit space-y-3">
            <h3 className="font-semibold">Add Category</h3>
            <input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Category Name" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm" />
            <select value={catDept} onChange={(e) => setCatDept(e.target.value as 'Home' | 'Kitchen')} className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm">
              <option value="Home">Home</option>
              <option value="Kitchen">Kitchen</option>
            </select>
            <button
              onClick={() => {
                if (!catName.trim()) return;
                saveCategory({
                  id: `cat-${Date.now()}`,
                  name: catName,
                  slug: catName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  department: catDept,
                  description: `Curated ${catName} essentials.`,
                  imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
                });
                setCatName('');
              }}
              className="w-full py-2.5 rounded-xl bg-brand-sage text-white text-sm font-semibold"
            >
              Create Category
            </button>
          </div>
          <div className="md:col-span-2 bg-white rounded-2xl border border-stone-200 p-5 grid sm:grid-cols-2 gap-3">
            {categories.map((c) => (
              <div key={c.id} className="p-3 rounded-xl border border-stone-200 flex justify-between items-center text-sm">
                <div>
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-xs text-stone-500">{c.department} Â· /{c.slug}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div key={ord.id} className="bg-white p-5 rounded-2xl border border-stone-200 flex flex-wrap justify-between items-center gap-4">
              <div className="text-sm">
                <p className="font-bold text-stone-900">{ord.orderNumber} â€” ${ord.totalAmount.toFixed(2)}</p>
                <p className="text-stone-600">{ord.customerInfo.fullName} ({ord.customerInfo.email})</p>
                <p className="text-xs text-stone-400">
                  Payment: {ord.paymentMethod} ({ord.paymentStatus}) Â· {ord.items.length} item(s)
                </p>
              </div>
              <select
                value={ord.orderStatus}
                onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                className="px-3.5 py-2 rounded-xl border border-stone-300 text-sm font-medium"
              >
                {(['Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'] as OrderStatus[]).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'coupons' && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-3 h-fit">
            <h3 className="font-semibold">Create Coupon</h3>
            <input value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} placeholder="CODE20" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm uppercase" />
            <select value={couponType} onChange={(e) => setCouponType(e.target.value as 'percentage' | 'fixed')} className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm">
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount ($)</option>
            </select>
            <input type="number" value={couponValue} onChange={(e) => setCouponValue(Number(e.target.value))} placeholder="Value" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm" />
            <input type="number" value={couponMin} onChange={(e) => setCouponMin(Number(e.target.value))} placeholder="Min Order ($)" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm" />
            <button
              onClick={() => {
                if (!couponCode) return;
                saveCoupon({ code: couponCode, discountType: couponType, discountValue: couponValue, minOrderAmount: couponMin, isActive: true });
                setCouponCode('');
              }}
              className="w-full py-2.5 rounded-xl bg-brand-sage text-white text-sm font-semibold"
            >
              Save Coupon
            </button>
          </div>
          <div className="md:col-span-2 space-y-3">
            {coupons.map((c) => (
              <div key={c.code} className="bg-white p-4 rounded-2xl border border-stone-200 flex justify-between items-center text-sm">
                <div>
                  <p className="font-bold">{c.code}</p>
                  <p className="text-xs text-stone-500">
                    {c.discountType === 'percentage' ? `${c.discountValue}% off` : `$${c.discountValue} off`} Â· Min ${c.minOrderAmount}
                  </p>
                </div>
                <button
                  onClick={() => toggleCouponActive(c.code)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'}`}
                >
                  {c.isActive ? 'Active' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'customers' && (
        <div className="bg-white rounded-2xl border border-stone-200 divide-y divide-stone-100">
          {users.map((u) => (
            <div key={u.id} className="p-4 flex justify-between items-center text-sm">
              <div>
                <p className="font-semibold">{u.fullName}</p>
                <p className="text-xs text-stone-500">{u.email} Â· {u.phone || 'No phone'}</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-stone-100 text-xs font-semibold capitalize">{u.role}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white p-4 rounded-2xl border border-stone-200 flex justify-between items-center gap-4 text-sm">
              <div>
                <p className="font-semibold">{r.authorName} Â· {r.rating}â˜…</p>
                <p className="text-stone-600">{r.comment}</p>
              </div>
              <button
                onClick={() => toggleReviewApproval(r.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 ${
                  r.isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-700'
                }`}
              >
                {r.isApproved ? <Check className="w-3.5 h-3.5" /> : <Trash2 className="w-3.5 h-3.5" />}
                {r.isApproved ? 'Approved' : 'Hidden'}
              </button>
            </div>
          ))}
        </div>
      )}

      {showProdModal && editingProd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-serif text-2xl font-bold">Manage Product</h3>
              <button type="button" onClick={() => setShowProdModal(false)}><X className="w-5 h-5" /></button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-stone-500">Product Name</label>
                <input
                  required
                  value={editingProd.name}
                  onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })}
                  placeholder="Product Name"
                  className="w-full px-3.5
                    className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-500">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingProd.price}
                    onChange={(e) => setEditingProd({ ...editingProd, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-500">Stock</label>
                  <input
                    type="number"
                    required
                    value={editingProd.stock}
                    onChange={(e) => setEditingProd({ ...editingProd, stock: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-stone-500">Category</label>
                  <input
                    required
                    value={editingProd.category}
                    onChange={(e) => setEditingProd({ ...editingProd, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-stone-500">Image URL</label>
                  <input
                    value={editingProd.image}
                    onChange={(e) => setEditingProd({ ...editingProd, image: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-stone-500">Description</label>
                  <textarea
                    rows={3}
                    value={editingProd.description}
                    onChange={(e) => setEditingProd({ ...editingProd, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProdModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-stone-900 text-white font-medium"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
