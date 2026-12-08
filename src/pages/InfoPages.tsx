import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Facebook,
  Headphones,
  Instagram,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Twitter,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SmartImage } from '../components/common/SmartImage';

export const AboutPage: React.FC = () => (
  <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
    <div className="grid lg:grid-cols-2 gap-10 items-center">
      <div className="space-y-4">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-terracotta">
          Our Story
        </span>
        <h1 className="font-serif text-4xl font-bold text-stone-900">
          Crafted for Warm, Intentional Living
        </h1>
        <p className="text-stone-600 leading-relaxed">
          Founded in Portland, Hearth & Haven began with a simple belief: everyday home and
          kitchen tools shouldn't force a compromise between durability, thoughtful organization,
          and timeless beauty.
        </p>
        <p className="text-stone-600 leading-relaxed">
          We partner directly with certified glassworks, FSC-certified bamboo workshops, and
          heritage cookware foundries to bring enduring essentials directly to your doorstep at
          fair, transparent pricing.
        </p>
      </div>
      <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-lg">
        <SmartImage
          src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1000&q=80"
          alt="Hearth and Haven studio kitchen"
          className="w-full h-full object-cover"
        />
      </div>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      {[
        {
          title: 'Our Mission',
          text: 'To elevate daily rituals—from morning pour-overs to serene living rooms—with functional, sustainable essentials.',
        },
        {
          title: 'Our Vision',
          text: 'A clutter-free, inspiring home accessible to families everywhere without luxury markups.',
        },
        {
          title: 'Quality Promise',
          text: 'Every item undergoes multi-point material testing and ships with our 30-day satisfaction guarantee.',
        },
      ].map((card) => (
        <div key={card.title} className="bg-white p-7 rounded-2xl border border-stone-200">
          <h3 className="font-serif text-xl font-bold text-stone-900 mb-2">{card.title}</h3>
          <p className="text-sm text-stone-600 leading-relaxed">{card.text}</p>
        </div>
      ))}
    </div>
  </div>
);

export const ServicesPage: React.FC = () => (
  <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
    <div className="text-center max-w-2xl mx-auto mb-12">
      <h1 className="font-serif text-4xl font-bold text-stone-900 mb-3">Our Services</h1>
      <p className="text-stone-600">
        Designed around convenience, reliability, and peace of mind at every step of your shopping journey.
      </p>
    </div>

    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {[
        { icon: ShoppingBag, title: 'Online Shopping', desc: 'Intuitive browsing across 16 specialized Home & Kitchen categories with instant variant previews.' },
        { icon: ShieldCheck, title: 'Secure Checkout', desc: 'Encrypted multi-step checkout supporting COD, Bank Transfer, Credit/Debit Cards, and Online Gateways.' },
        { icon: Truck, title: 'Home Delivery', desc: 'Carefully cushioned packaging with Standard (3-5 day) and Express (1-2 day) doorstep delivery.' },
        { icon: Headphones, title: 'Customer Support', desc: 'Dedicated product specialists available 7 days a week via email, phone, and live support.' },
        { icon: RefreshCw, title: 'Easy Returns & Exchanges', desc: 'Hassle-free 30-day return and exchange window with instant store credit or refund processing.' },
        { icon: PackageCheck, title: 'Order Tracking', desc: 'Real-time milestone tracking from order placement to doorstep delivery in your account portal.' },
      ].map((srv) => (
        <div key={srv.title} className="bg-white p-7 rounded-2xl border border-stone-200 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-brand-sage/10 text-brand-sage flex items-center justify-center">
            <srv.icon className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-lg text-stone-900">{srv.title}</h3>
          <p className="text-sm text-stone-600 leading-relaxed">{srv.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

export const ContactPage: React.FC = () => {
  const { addToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addToast('Message sent! Our team will respond within 24 hours.');
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <h1 className="font-serif text-4xl font-bold text-stone-900 mb-3">Contact Us</h1>
      <p className="text-stone-600 mb-10">Questions about sizing, bulk orders, or delivery? We are here to help.</p>

      <div className="grid lg:grid-cols-2 gap-10">
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl border border-stone-200 space-y-4">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="w-full px-4 py-3 rounded-xl border border-stone-300 text-sm" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="w-full px-4 py-3 rounded-xl border border-stone-300 text-sm" />
          <input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="w-full px-4 py-3 rounded-xl border border-stone-300 text-sm" />
          <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="w-full px-4 py-3 rounded-xl border border-stone-300 text-sm" />
          <button type="submit" className="w-full py-3.5 rounded-xl bg-brand-sage text-white font-semibold hover:bg-brand-sage-dark">
            Send Message
          </button>
        </form>

        <div className="space-y-6">
          <div className="bg-white p-7 rounded-3xl border border-stone-200 space-y-4 text-sm text-stone-700">
            <h3 className="font-serif text-2xl font-bold text-stone-900">Get in Touch</h3>
            <p className="flex items-center gap-3"><Mail className="w-5 h-5 text-brand-sage" /> hello@hearthandhaven.com</p>
            <p className="flex items-center gap-3"><Phone className="w-5 h-5 text-brand-sage" /> +1 (555) 892-4410 (Mon-Sun, 9am-7pm PST)</p>
            <p className="flex items-center gap-3"><MapPin className="w-5 h-5 text-brand-sage" /> 420 NW Alder Street, Suite 300, Portland, OR 97209</p>
            <div className="flex gap-3 pt-2">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="p-2.5 rounded-xl bg-brand-linen hover:bg-stone-200"><Instagram className="w-5 h-5" /></a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="p-2.5 rounded-xl bg-brand-linen hover:bg-stone-200"><Facebook className="w-5 h-5" /></a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="p-2.5 rounded-xl bg-brand-linen hover:bg-stone-200"><Twitter className="w-5 h-5" /></a>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-stone-200 bg-brand-linen h-64 flex flex-col items-center justify-center text-center p-6">
            <MapPin className="w-10 h-10 text-brand-terracotta mb-2" />
            <p className="font-semibold text-stone-900">Hearth & Haven Flagship Showroom</p>
            <p className="text-xs text-stone-500 mt-1">
              420 NW Alder Street, Portland, OR · Google Maps Embed Placeholder
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const content: Record<string, { title: string; body: string[] }> = {
    privacy: {
      title: 'Privacy Policy',
      body: [
        'We respect your privacy and collect only the information necessary to fulfill your orders, personalize your shopping experience, and provide customer support.',
        'Payment details are never stored on Hearth & Haven servers; all card transactions are processed securely via PCI-compliant gateways.',
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      body: [
        'By accessing Hearth & Haven, you agree to provide accurate billing and shipping information. Promotional codes are subject to minimum spend thresholds and expiration dates.',
      ],
    },
    shipping: {
      title: 'Shipping Policy',
      body: [
        'Orders placed before 2:00 PM PST ship the same business day. Standard delivery takes 3-5 business days (free over $75). Express delivery arrives within 1-2 business days.',
      ],
    },
    returns: {
      title: 'Return & Refund Policy',
      body: [
        'Unused items in original packaging may be returned or exchanged within 30 days of delivery. Refunds are issued to your original payment method within 3-5 business days after inspection.',
      ],
    },
  };

  const doc = content[type || 'privacy'] || content.privacy;

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <div className="bg-white p-8 sm:p-10 rounded-3xl border border-stone-200 space-y-4">
        <h1 className="font-serif text-3xl font-bold text-stone-900">{doc.title}</h1>
        {doc.body.map((p, idx) => (
          <p key={idx} className="text-stone-600 leading-relaxed">{p}</p>
        ))}
      </div>
    </div>
  );
};
