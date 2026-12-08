import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, LogOut, MapPin, Package, Search, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/common/ProductCard';

export const AccountPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'profile';

  const {
    currentUser,
    login,
    signup,
    logout,
    updateProfile,
    addAddress,
    deleteAddress,
    orders,
    products,
    wishlist,
    addToast,
  } = useStore();

  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<string>(initialTab);
  const [trackInput, setTrackInput] = useState('');

  const [editName, setEditName] = useState(currentUser?.fullName || '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone || '');

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrCountry, setAddrCountry] = useState('United States');
  const [addrCity, setAddrCity] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrPostal, setAddrPostal] = useState('');

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));
  const myOrders = orders.filter(
    (o) => o.userId === currentUser?.id || o.customerInfo.email === currentUser?.email
  );
  const trackedOrder = trackInput
    ? orders.find((o) => o.orderNumber.toLowerCase() === trackInput.trim().toLowerCase())
    : null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (authMode === 'login') {
      const res = await login(email, password);
      if (!res.success) setAuthError(res.message);
    } else if (authMode === 'signup') {
      const res = await signup(fullName, email, phone, password);
      if (!res.success) setAuthError(res.message);
    } else {
      addToast(`If ${email} exists, password reset instructions have been sent.`, 'info');
      setAuthMode('login');
    }
  };

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
          <div className="text-center">
            <h1 className="font-serif text-3xl font-bold text-stone-900">
              {authMode === 'login' ? 'Sign In' : authMode === 'signup' ? 'Create Account' : 'Reset Password'}
            </h1>
            <p className="text-xs text-stone-500 mt-2">
              Demo logins: <code>clara@example.com</code> (Customer) or{' '}
              <code>admin@hearthandhaven.com</code> (Admin) with any 4+ char password.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs">{authError}</div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'signup' && (
              <>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </>
            )}

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
            />

            {authMode !== 'forgot' && (
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
              />
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-brand-sage text-white font-semibold hover:bg-brand-sage-dark"
            >
              {authMode === 'login' ? 'Login' : authMode === 'signup' ? 'Sign Up' : 'Send Reset Link'}
            </button>
          </form>

          <div className="flex justify-between text-xs text-stone-600 pt-2">
            {authMode === 'login' ? (
              <>
                <button onClick={() => setAuthMode('forgot')} className="hover:underline">Forgot Password?</button>
                <button onClick={() => setAuthMode('signup')} className="font-semibold text-brand-sage hover:underline">Create Account</button>
              </>
            ) : (
              <button onClick={() => setAuthMode('login')} className="font-semibold text-brand-sage hover:underline">
                ← Back to Login
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-900">My Account</h1>
          <p className="text-sm text-stone-500">Welcome back, {currentUser.fullName}</p>
        </div>
        <div className="flex items-center gap-3">
          {currentUser.role === 'admin' && (
            <Link to="/admin" className="px-4 py-2 rounded-xl bg-amber-100 text-amber-900 text-sm font-semibold">
              Open Admin Dashboard
            </Link>
          )}
          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-300 text-sm font-medium hover:bg-stone-100"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { id: 'profile', label: 'My Profile', icon: User },
          { id: 'orders', label: 'My Orders', icon: Package },
          { id: 'tracking', label: 'Order Tracking', icon: Search },
          { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
          { id: 'wishlist', label: `Wishlist (${wishlistedProducts.length})`, icon: Heart },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
              tab === t.id
                ? 'bg-brand-sage text-white'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
            }`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="bg-white p-6 rounded-2xl border border-stone-200 max-w-xl space-y-4">
          <h2 className="font-serif text-xl font-bold">Profile Details</h2>
          <div>
            <label className="text-xs font-semibold text-stone-600 block mb-1">Full Name</label>
            <input
              type="text"
              value={editName || currentUser.fullName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-600 block mb-1">Email</label>
            <input
              type="email"
              disabled
              value={currentUser.email}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-600 block mb-1">Phone</label>
            <input
              type="tel"
              value={editPhone || currentUser.phone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <button
            onClick={() => updateProfile(editName || currentUser.fullName, editPhone || currentUser.phone)}
            className="px-6 py-2.5 rounded-xl bg-brand-sage text-white text-sm font-semibold"
          >
            Save Changes
          </button>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {myOrders.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center text-stone-500">
              You haven't placed any orders yet.
            </div>
          ) : (
            myOrders.map((ord) => (
              <div key={ord.id} className="bg-white p-6 rounded-2xl border border-stone-200 space-y-3">
                <div className="flex flex-wrap justify-between gap-2 items-center border-b border-stone-100 pb-3">
                  <div>
                    <p className="font-bold text-stone-900">{ord.orderNumber}</p>
                    <p className="text-xs text-stone-500">{new Date(ord.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-brand-sage/10 text-brand-sage text-xs font-semibold">
                      {ord.orderStatus}
                    </span>
                    <span className="font-bold text-stone-900">${ord.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
                <div className="text-sm text-stone-700 space-y-1">
                  {ord.items.map((item) => (
                    <p key={item.cartItemId}>{item.name} × {item.quantity}</p>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'tracking' && (
        <div className="bg-white p-6 rounded-2xl border border-stone-200 max-w-2xl space-y-5">
          <h2 className="font-serif text-xl font-bold">Track Your Order</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={trackInput}
              onChange={(e) => setTrackInput(e.target.value)}
              placeholder="Enter Order Number (e.g., HH-2026-8412)"
              className="flex-1 px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          {trackedOrder ? (
            <div className="bg-brand-linen p-5 rounded-2xl space-y-3 text-sm">
              <div className="flex justify-between font-bold">
                <span>Order {trackedOrder.orderNumber}</span>
                <span className="text-brand-sage">{trackedOrder.orderStatus}</span>
              </div>
              <div className="grid grid-cols-5 gap-1 pt-2">
                {['Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'].map((st) => {
                  const stages = ['Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
                  const reached = stages.indexOf(trackedOrder.orderStatus) >= stages.indexOf(st);
                  return (
                    <div key={st} className="text-center">
                      <div className={`h-2 rounded-full mb-1 ${reached ? 'bg-brand-sage' : 'bg-stone-300'}`} />
                      <span className="text-[10px] text-stone-600">{st}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            trackInput && <p className="text-sm text-stone-500">No matching order found.</p>
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="font-serif text-xl font-bold">Saved Addresses</h2>
            {currentUser.savedAddresses.map((addr) => (
              <div key={addr.id} className="bg-white p-4 rounded-2xl border border-stone-200 flex justify-between">
                <div className="text-sm">
                  <p className="font-bold">{addr.label}</p>
                  <p>{addr.addressLine}</p>
                  <p>{addr.city}, {addr.country} {addr.postalCode}</p>
                </div>
                <button onClick={() => deleteAddress(addr.id)} className="text-xs text-red-600 hover:underline h-fit">
                  Delete
                </button>
              </div>
            ))}
          </div>
          <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-3">
            <h3 className="font-semibold">Add New Address</h3>
            <input value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} placeholder="Label (Home/Office)" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm" />
            <input value={addrCountry} onChange={(e) => setAddrCountry(e.target.value)} placeholder="Country" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm" />
            <input value={addrCity} onChange={(e) => setAddrCity(e.target.value)} placeholder="City" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm" />
            <input value={addrLine} onChange={(e) => setAddrLine(e.target.value)} placeholder="Street Address" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm" />
            <input value={addrPostal} onChange={(e) => setAddrPostal(e.target.value)} placeholder="Postal Code" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm" />
            <button
              onClick={() => {
                if (!addrCity || !addrLine) return;
                addAddress({ label: addrLabel, country: addrCountry, city: addrCity, addressLine: addrLine, postalCode: addrPostal });
                setAddrCity('');
                setAddrLine('');
                setAddrPostal('');
              }}
              className="px-5 py-2.5 rounded-xl bg-brand-sage text-white text-sm font-semibold"
            >
              Save Address
            </button>
          </div>
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlistedProducts.length === 0 ? (
            <p className="text-stone-500 col-span-full">Your wishlist is empty.</p>
          ) : (
            wishlistedProducts.map((p) => <ProductCard key={p.id} product={p} />)
          )}
        </div>
      )}
    </div>
  );
};
