import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/common/ProductCard';
import { SmartImage } from '../components/common/SmartImage';

export const HomePage: React.FC = () => {
  const { categories, products, addToast } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const trending = products.filter((p) => p.isTrending).slice(0, 4);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    addToast('Welcome to the Hearth & Haven community! Use code WELCOME15.');
    setNewsletterEmail('');
  };

  return (
    <div>
      <section className="relative bg-brand-linen overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold uppercase tracking-wider text-brand-sage">
              <Sparkles className="w-3.5 h-3.5 text-brand-terracotta" />
              Curated Home & Kitchen Collection
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-stone-900 leading-[1.1]">
              Make Every Corner of Your Home Special.
            </h1>
            <p className="text-base sm:text-lg text-stone-600 max-w-xl leading-relaxed">
              Discover thoughtfully crafted cookware, smart pantry organizers, and serene living
              essentials designed for everyday convenience, lasting quality, and honest prices.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-sage text-white font-semibold hover:bg-brand-sage-dark transition shadow-lg shadow-brand-sage/20"
              >
                Shop Now <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/category/kitchen-organizers"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white border border-stone-300 text-stone-900 font-semibold hover:bg-stone-50 transition"
              >
                Explore Collection
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-4 text-sm text-stone-600">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-brand-sage" /> 30-Day Easy Returns</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-brand-sage" /> 4.9/5 Average Rating</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-brand-sage" /> Free Delivery $75+</span>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-8 border-white">
              <SmartImage
                src="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=85"
                alt="Warm modern kitchen and dining essentials"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="hidden sm:block absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-stone-100 max-w-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-terracotta">
                Seasonal Offer
              </p>
              <p className="font-serif font-bold text-stone-900 text-lg">
                Save 15% First Order
              </p>
              <p className="text-xs text-stone-500">Apply code WELCOME15 at checkout</p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-terracotta mb-1">
              Shop by Room & Function
            </p>
            <h2 className="font-serif text-3xl font-bold text-stone-900">Featured Categories</h2>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-brand-sage hover:underline flex items-center gap-1">
            View All 16 Categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-stone-200"
            >
              <SmartImage
                src={cat.imageUrl}
                alt={cat.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-[10px] uppercase tracking-widest text-stone-200">
                  {cat.department}
                </span>
                <h3 className="font-semibold text-base sm:text-lg leading-tight">{cat.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-sage mb-1">
              Customer Favorites
            </p>
            <h2 className="font-serif text-3xl font-bold text-stone-900">Best-Selling Essentials</h2>
          </div>
          <Link to="/shop?sort=popular" className="text-sm font-semibold text-brand-sage hover:underline">
            See All
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="rounded-3xl bg-brand-sage text-white p-8 sm:p-12 grid lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-semibold uppercase tracking-wider">
              Limited Time Bundle Offer
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold">
              Refresh Your Kitchen & Pantry — Take $20 Off Orders $100+
            </h2>
            <p className="text-stone-200 text-sm sm:text-base">
              Combine airtight borosilicate containers, bamboo drawer organizers, and cast iron
              cookware. Use promo code <span className="font-bold text-amber-300">HOME20</span> at checkout.
            </p>
            <Link
              to="/shop?department=Kitchen"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-brand-sage font-semibold hover:bg-stone-100 transition"
            >
              Shop Kitchen Deals <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur rounded-2xl p-5">
              <p className="text-3xl font-bold font-serif">15% OFF</p>
              <p className="text-xs text-stone-200 mt-1">Code: WELCOME15 (Min $40)</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-2xl p-5">
              <p className="text-3xl font-bold font-serif">$20 OFF</p>
              <p className="text-xs text-stone-200 mt-1">Code: HOME20 (Min $100)</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-2xl p-5">
              <p className="text-3xl font-bold font-serif">10% OFF</p>
              <p className="text-xs text-stone-200 mt-1">Code: KITCHEN10 (Min $25)</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-2xl p-5">
              <p className="text-3xl font-bold font-serif">FREE</p>
              <p className="text-xs text-stone-200 mt-1">Standard Shipping $75+</p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-terracotta mb-1">
              Just Landed
            </p>
            <h2 className="font-serif text-3xl font-bold text-stone-900">New Arrivals</h2>
          </div>
          <Link to="/shop?sort=newest" className="text-sm font-semibold text-brand-sage hover:underline">
            Explore New
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-sage mb-1">
              Most Loved This Week
            </p>
            <h2 className="font-serif text-3xl font-bold text-stone-900">Trending Products</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trending.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>

      <section className="bg-brand-linen py-16 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-serif text-3xl font-bold text-stone-900">Why Shop With Hearth & Haven</h2>
            <p className="text-stone-600 mt-2 text-sm sm:text-base">
              Every piece is tested for real daily living—combining durable materials with warm aesthetics.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Award, title: 'Artisan Materials', desc: 'FSC bamboo, borosilicate glass, enameled cast iron, and organic cotton.' },
              { icon: Truck, title: 'Fast Tracked Delivery', desc: 'Reliable standard & express shipping with live order tracking.' },
              { icon: RefreshCw, title: '30-Day Hassle-Free Returns', desc: 'Not the right fit? Easy exchanges and prompt refunds.' },
              { icon: ShieldCheck, title: 'Secure Checkout', desc: 'Encrypted checkout with Cash on Delivery, Bank Transfer, and Card support.' },
            ].map((item) => (
              <div key={item.title} className="bg-white p-6 rounded-2xl border border-stone-200/80">
                <div className="w-11 h-11 rounded-xl bg-brand-sage/10 text-brand-sage flex items-center justify-center mb-4">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-stone-900 mb-1.5">{item.title}</h3>
                <p className="text-sm text-stone-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="font-serif text-3xl font-bold text-stone-900 text-center mb-10">
          Loved in Over 25,000 Homes
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              name: 'Nadia Qureshi',
              role: 'Verified Buyer · Pantry Set',
              quote:
                'The airtight glass canisters completely transformed my kitchen shelves. Everything looks calm and stays crisp for weeks.',
            },
            {
              name: 'Marcus & Elena Cole',
              role: 'Verified Buyer · Cast Iron Dutch Oven',
              quote:
                'We bake sourdough every Sunday in the Sage Dutch Oven. The heat retention rivals brands twice the price.',
            },
            {
              name: 'Hannah Lindqvist',
              role: 'Verified Buyer · Waffle Towel Bundle',
              quote:
                'Soft, absorbent, and quick-drying. Our guest bathroom feels like a boutique Nordic spa now.',
            },
          ].map((t) => (
            <div key={t.name} className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
              <div className="flex text-amber-500 mb-3">
                {[...Array(5)].map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-stone-700 text-sm leading-relaxed mb-4">"{t.quote}"</p>
              <p className="font-semibold text-stone-900 text-sm">{t.name}</p>
              <p className="text-xs text-stone-500">{t.role}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-12 text-center shadow-sm">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mb-2">
            Join Our Home & Kitchen Journal
          </h2>
          <p className="text-stone-600 text-sm max-w-lg mx-auto mb-6">
            Get seasonal organization guides, early access to new collections, and 15% off your first order.
          </p>
          <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 px-4 py-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-brand-sage"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-brand-sage text-white text-sm font-semibold hover:bg-brand-sage-dark"
            >
              Get 15% Off
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
