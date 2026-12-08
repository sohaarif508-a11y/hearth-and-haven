import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Home, Instagram, Mail, MapPin, Phone, Twitter } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const Footer: React.FC = () => {
  const { categories, addToast } = useStore();
  const [email, setEmail] = useState('');

  const homeCats = categories.filter((c) => c.department === 'Home');
  const kitchenCats = categories.filter((c) => c.department === 'Kitchen');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    addToast('Subscribed! Enjoy 15% off with code WELCOME15.');
    setEmail('');
  };

  return (
    <footer className="bg-brand-charcoal text-stone-300 pt-16 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-stone-800">
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5 text-white">
              <div className="w-9 h-9 rounded-xl bg-brand-sage flex items-center justify-center">
                <Home className="w-5 h-5" />
              </div>
              <span className="font-serif text-2xl font-bold">Hearth & Haven</span>
            </Link>
            <p className="text-sm text-stone-400 max-w-sm leading-relaxed">
              Curating thoughtfully designed Home & Kitchen essentials that blend timeless
              craftsmanship, smart organization, and everyday warmth.
            </p>
            <div className="space-y-1.5 text-sm text-stone-400">
              <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-brand-terracotta" /> 420 NW Alder Street, Portland, OR 97209</p>
              <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-brand-terracotta" /> +1 (555) 892-4410</p>
              <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-brand-terracotta" /> hello@hearthandhaven.com</p>
            </div>

            <form onSubmit={handleSubscribe} className="pt-2 flex gap-2 max-w-sm">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-4 py-2.5 rounded-xl bg-stone-800 border border-stone-700 text-sm text-white focus:outline-none focus:border-brand-sage"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-brand-terracotta text-white text-sm font-semibold hover:opacity-90"
              >
                Subscribe
              </button>
            </form>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Home</h4>
            <ul className="space-y-2 text-sm">
              {homeCats.map((cat) => (
                <li key={cat.id}>
                  <Link to={`/category/${cat.slug}`} className="hover:text-white transition">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Kitchen</h4>
            <ul className="space-y-2 text-sm">
              {kitchenCats.map((cat) => (
                <li key={cat.id}>
                  <Link to={`/category/${cat.slug}`} className="hover:text-white transition">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Support & Policies</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-white transition">About Us</Link></li>
              <li><Link to="/services" className="hover:text-white transition">Our Services</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact Us</Link></li>
              <li><Link to="/account" className="hover:text-white transition">Order Tracking</Link></li>
              <li><Link to="/policy/privacy" className="hover:text-white transition">Privacy Policy</Link></li>
              <li><Link to="/policy/terms" className="hover:text-white transition">Terms & Conditions</Link></li>
              <li><Link to="/policy/shipping" className="hover:text-white transition">Shipping Policy</Link></li>
              <li><Link to="/policy/returns" className="hover:text-white transition">Return & Refund Policy</Link></li>
              <li><Link to="/admin" className="text-amber-400 hover:text-amber-300 transition">Admin Dashboard</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} Hearth & Haven Inc. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-white">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="hover:text-white">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter" className="hover:text-white">
              <Twitter className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
