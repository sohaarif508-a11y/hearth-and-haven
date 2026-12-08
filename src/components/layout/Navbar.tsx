import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  Home,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const Navbar: React.FC = () => {
  const { categories, cartItemCount, wishlist, currentUser, setIsCartOpen } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [shopMegaOpen, setShopMegaOpen] = useState(false);
  const navigate = useNavigate();

  const homeCats = categories.filter((c) => c.department === 'Home');
  const kitchenCats = categories.filter((c) => c.department === 'Kitchen');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition hover:text-brand-sage ${
      isActive ? 'text-brand-sage font-semibold' : 'text-stone-700'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200">
      <div className="bg-brand-sage text-white text-xs py-2 px-4 text-center">
        Free Standard Delivery on orders over $75 · Use code{' '}
        <span className="font-semibold underline">WELCOME15</span> for 15% off
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20 gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-stone-700 hover:bg-stone-100"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-brand-sage text-white flex items-center justify-center">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif text-xl font-bold tracking-tight text-stone-900 block leading-none">
                  Hearth & Haven
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-stone-500">
                  Home & Kitchen
                </span>
              </div>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-6">
            <NavLink to="/" className={navLinkClass}>
              Home
            </NavLink>

            <div
              className="relative"
              onMouseEnter={() => setShopMegaOpen(true)}
              onMouseLeave={() => setShopMegaOpen(false)}
            >
              <NavLink
                to="/shop"
                className="flex items-center gap-1 text-sm font-medium text-stone-700 hover:text-brand-sage py-2"
              >
                Shop <ChevronDown className="w-4 h-4" />
              </NavLink>

              {shopMegaOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-[640px] bg-white border border-stone-200 rounded-2xl shadow-2xl p-6 grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-brand-sage mb-3">
                      Home Collection
                    </h4>
                    <ul className="space-y-2">
                      {homeCats.map((cat) => (
                        <li key={cat.id}>
                          <Link
                            to={`/category/${cat.slug}`}
                            onClick={() => setShopMegaOpen(false)}
                            className="text-sm text-stone-700 hover:text-brand-terracotta transition block"
                          >
                            {cat.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-brand-sage mb-3">
                      Kitchen Collection
                    </h4>
                    <ul className="space-y-2">
                      {kitchenCats.map((cat) => (
                        <li key={cat.id}>
                          <Link
                            to={`/category/${cat.slug}`}
                            onClick={() => setShopMegaOpen(false)}
                            className="text-sm text-stone-700 hover:text-brand-terracotta transition block"
                          >
                            {cat.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/about" className={navLinkClass}>
              About Us
            </NavLink>
            <NavLink to="/services" className={navLinkClass}>
              Services
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact Us
            </NavLink>
            <NavLink to="/account" className={navLinkClass}>
              My Account
            </NavLink>
            <NavLink to="/cart" className={navLinkClass}>
              Cart ({cartItemCount})
            </NavLink>
            {currentUser?.role === 'admin' && (
              <NavLink
                to="/admin"
                className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 hover:bg-amber-200"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Admin
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <form onSubmit={handleSearch} className="hidden md:flex items-center relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cookware, vases..."
                className="w-44 xl:w-60 pl-9 pr-3 py-2 text-sm bg-brand-linen rounded-full border border-stone-200 focus:outline-none focus:border-brand-sage"
              />
              <Search className="w-4 h-4 text-stone-500 absolute left-3" />
            </form>

            <Link
              to="/account"
              aria-label="My Account"
              className="p-2 rounded-full hover:bg-stone-100 text-stone-700 transition"
            >
              <User className="w-5 h-5" />
            </Link>

            <Link
              to="/account?tab=wishlist"
              aria-label="Wishlist"
              className="relative p-2 rounded-full hover:bg-stone-100 text-stone-700 transition"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-terracotta text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping cart"
              className="relative p-2 rounded-full hover:bg-stone-100 text-stone-700 transition"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-brand-sage text-white text-[10px] font-bold flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-stone-200 px-4 py-5 space-y-4 max-h-[80vh] overflow-y-auto">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Home & Kitchen..."
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-brand-linen rounded-xl border border-stone-200"
            />
            <Search className="w-4 h-4 text-stone-500 absolute left-3 top-3" />
          </form>
          <div className="grid grid-cols-2 gap-2 text-sm font-medium">
            <Link to="/" onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-stone-100">Home</Link>
            <Link to="/shop" onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-stone-100">Shop All</Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-stone-100">About Us</Link>
            <Link to="/services" onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-stone-100">Services</Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-stone-100">Contact Us</Link>
            <Link to="/account" onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-stone-100">My Account</Link>
            <Link to="/cart" onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-stone-100">Cart ({cartItemCount})</Link>
            <Link to="/admin" onClick={() => setMobileOpen(false)} className="p-2 rounded-lg bg-amber-50 text-amber-900">Admin Portal</Link>
          </div>
        </div>
      )}
    </header>
  );
};
