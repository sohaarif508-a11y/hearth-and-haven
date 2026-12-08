import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { isPaymentGatewayConfigured } from '../lib/supabase';
import { Order, PaymentMethod, PaymentStatus, ShippingMethod } from '../types/ecommerce';

const STEPS = [
  'Customer Info',
  'Shipping Address',
  'Shipping Method',
  'Payment Method',
  'Order Review',
  'Confirmation',
];

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    cartDiscount,
    appliedCoupon,
    currentUser,
    placeOrder,
    addToast,
  } = useStore();

  const [step, setStep] = useState<number>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');

  const [country, setCountry] = useState(currentUser?.savedAddresses[0]?.country || 'United States');
  const [city, setCity] = useState(currentUser?.savedAddresses[0]?.city || '');
  const [addressLine, setAddressLine] = useState(currentUser?.savedAddresses[0]?.addressLine || '');
  const [postalCode, setPostalCode] = useState(currentUser?.savedAddresses[0]?.postalCode || '');

  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');

  const shippingFee =
    shippingMethod === 'express' ? 14.99 : cartSubtotal >= 75 ? 0 : 7.99;
  const finalTotal = Math.max(0, cartSubtotal - cartDiscount + shippingFee);

  const validateStep = (currentStep: number): boolean => {
    const errs: Record<string, string> = {};
    if (currentStep === 1) {
      if (fullName.trim().length < 2) errs.fullName = 'Please enter your full name.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Please enter a valid email address.';
      if (phone.trim().length < 7) errs.phone = 'Please enter a valid phone number.';
    }
    if (currentStep === 2) {
      if (!country.trim()) errs.country = 'Country is required.';
      if (!city.trim()) errs.city = 'City is required.';
      if (addressLine.trim().length < 5) errs.addressLine = 'Please enter your complete street address.';
      if (postalCode.trim().length < 3) errs.postalCode = 'Postal / ZIP code is required.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) setStep((s) => Math.min(5, s + 1));
  };

  const handlePlaceOrder = async () => {
    if ((paymentMethod === 'card' || paymentMethod === 'gateway') && !isPaymentGatewayConfigured) {
      addToast(
        'Gateway key not configured; order recorded as "Requires Gateway Setup".',
        'info'
      );
    }

    const paymentStatus: PaymentStatus =
      paymentMethod === 'cod'
        ? 'pending_cod'
        : paymentMethod === 'bank_transfer'
        ? 'awaiting_transfer'
        : isPaymentGatewayConfigured
        ? 'paid'
        : 'requires_gateway_setup';

    const order: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `HH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: currentUser?.id,
      customerInfo: { fullName, email, phone },
      shippingAddress: { country, city, addressLine, postalCode },
      shippingMethod,
      paymentMethod,
      paymentStatus,
      orderStatus: 'Placed',
      items: cart,
      subtotal: cartSubtotal,
      discountAmount: cartDiscount,
      couponCode: appliedCoupon?.code,
      shippingFee,
      totalAmount: Number(finalTotal.toFixed(2)),
      createdAt: new Date().toISOString(),
    };

    await placeOrder(order);
    setConfirmedOrder(order);
    setStep(6);
  };

  if (cart.length === 0 && step !== 6) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold mb-3">Your Cart is Empty</h1>
        <p className="text-stone-600 mb-6">Add products before proceeding to checkout.</p>
        <Link to="/shop" className="px-6 py-3 rounded-xl bg-brand-sage text-white font-semibold">
          Browse Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-3xl font-bold text-stone-900 mb-6">Checkout</h1>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-8">
        {STEPS.map((label, idx) => {
          const num = idx + 1;
          const active = step === num;
          const done = step > num;
          return (
            <div
              key={label}
              className={`p-2.5 rounded-xl border text-center text-xs font-medium ${
                active
                  ? 'border-brand-sage bg-brand-sage text-white'
                  : done
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-stone-200 bg-white text-stone-400'
              }`}
            >
              <span className="block font-bold">Step {num}</span>
              <span className="truncate block">{label}</span>
            </div>
          );
        })}
      </div>

      {step === 1 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 space-y-4">
          <h2 className="font-serif text-2xl font-bold">1. Customer Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-600 mb-1">Full Name *</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                placeholder="Clara Bennett"
              />
              {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Email Address *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                placeholder="clara@example.com"
              />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Phone Number *</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                placeholder="+1 (555) 234-8910"
              />
              {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
            </div>
          </div>
          <div className="flex justify-end pt-4">
            <button onClick={nextStep} className="px-6 py-3 rounded-xl bg-brand-sage text-white font-semibold">
              Continue to Shipping Address →
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 space-y-4">
          <h2 className="font-serif text-2xl font-bold">2. Shipping Address</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Country *</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
              />
              {errors.country && <p className="text-xs text-red-600 mt-1">{errors.country}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">City *</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                placeholder="Seattle"
              />
              {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-600 mb-1">Complete Street Address *</label>
              <input
                type="text"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                placeholder="1842 Pinecrest Ave, Apt 4B"
              />
              {errors.addressLine && <p className="text-xs text-red-600 mt-1">{errors.addressLine}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Postal / ZIP Code *</label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                placeholder="98101"
              />
              {errors.postalCode && <p className="text-xs text-red-600 mt-1">{errors.postalCode}</p>}
            </div>
          </div>
          <div className="flex justify-between pt-4">
            <button onClick={() => setStep(1)} className="px-5 py-3 rounded-xl border border-stone-300 text-sm font-semibold">
              ← Back
            </button>
            <button onClick={nextStep} className="px-6 py-3 rounded-xl bg-brand-sage text-white font-semibold">
              Continue to Shipping Method →
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 space-y-4">
          <h2 className="font-serif text-2xl font-bold">3. Select Shipping Method</h2>
          <div className="space-y-3">
            <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer ${shippingMethod === 'standard' ? 'border-brand-sage bg-brand-sage/5' : 'border-stone-200'}`}>
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  checked={shippingMethod === 'standard'}
                  onChange={() => setShippingMethod('standard')}
                  className="accent-brand-sage"
                />
                <div>
                  <p className="font-semibold text-stone-900">Standard Delivery (3-5 Business Days)</p>
                  <p className="text-xs text-stone-500">Tracked ground courier · Free on orders over $75</p>
                </div>
              </div>
              <span className="font-bold">{cartSubtotal >= 75 ? 'FREE' : '$7.99'}</span>
            </label>

            <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer ${shippingMethod === 'express' ? 'border-brand-sage bg-brand-sage/5' : 'border-stone-200'}`}>
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  checked={shippingMethod === 'express'}
                  onChange={() => setShippingMethod('express')}
                  className="accent-brand-sage"
                />
                <div>
                  <p className="font-semibold text-stone-900">Express Delivery (1-2 Business Days)</p>
                  <p className="text-xs text-stone-500">Priority air dispatch & SMS alerts</p>
                </div>
              </div>
              <span className="font-bold">$14.99</span>
            </label>
          </div>
          <div className="flex justify-between pt-4">
            <button onClick={() => setStep(2)} className="px-5 py-3 rounded-xl border border-stone-300 text-sm font-semibold">
              ← Back
            </button>
            <button onClick={() => setStep(4)} className="px-6 py-3 rounded-xl bg-brand-sage text-white font-semibold">
              Continue to Payment →
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 space-y-5">
          <h2 className="font-serif text-2xl font-bold">4. Select Payment Method</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { id: 'cod' as const, label: 'Cash on Delivery (COD)', sub: 'Pay with cash upon doorstep arrival', icon: Banknote },
              { id: 'bank_transfer' as const, label: 'Bank Transfer', sub: 'Direct IBAN / Wire transfer instructions', icon: Building2 },
              { id: 'card' as const, label: 'Credit / Debit Card', sub: 'Visa, Mastercard, Amex via Stripe', icon: CreditCard },
              { id: 'gateway' as const, label: 'Online Payment Gateway', sub: 'Apple Pay / PayPal / Local Wallet', icon: Globe },
            ].map((pm) => (
              <label
                key={pm.id}
                className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer ${
                  paymentMethod === pm.id ? 'border-brand-sage bg-brand-sage/5' : 'border-stone-200'
                }`}
              >
                <input
                  type="radio"
                  checked={paymentMethod === pm.id}
                  onChange={() => setPaymentMethod(pm.id)}
                  className="accent-brand-sage mt-1"
                />
                <div>
                  <div className="flex items-center gap-2 font-semibold text-stone-900 text-sm">
                    <pm.icon className="w-4 h-4 text-brand-sage" /> {pm.label}
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">{pm.sub}</p>
                </div>
              </label>
            ))}
          </div>

          {paymentMethod === 'bank_transfer' && (
            <div className="bg-brand-linen p-4 rounded-xl text-xs text-stone-700 space-y-1">
              <p className="font-semibold">Bank Transfer Instructions:</p>
              <p>Account Title: Hearth & Haven Inc. · Bank: Pacific Commerce Bank</p>
              <p>Account / IBAN: US89-HHAV-0049-8821 · Reference your Order Number after submission.</p>
            </div>
          )}

          {(paymentMethod === 'card' || paymentMethod === 'gateway') && !isPaymentGatewayConfigured && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex gap-3 text-xs text-amber-900">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="font-semibold">Payment Gateway Not Connected Yet</p>
                <p>
                  No live Stripe/gateway key is configured (`VITE_STRIPE_PUBLISHABLE_KEY`). We never
                  simulate fake card charges—if you proceed, the order is recorded as{' '}
                  <strong>Requires Gateway Setup</strong> until live API credentials are configured.
                </p>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-4">
            <button onClick={() => setStep(3)} className="px-5 py-3 rounded-xl border border-stone-300 text-sm font-semibold">
              ← Back
            </button>
            <button onClick={() => setStep(5)} className="px-6 py-3 rounded-xl bg-brand-sage text-white font-semibold">
              Review Order →
            </button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 space-y-6">
          <h2 className="font-serif text-2xl font-bold">5. Review Your Order</h2>

          <div className="grid sm:grid-cols-2 gap-4 text-sm bg-brand-linen p-4 rounded-2xl">
            <div>
              <p className="text-xs uppercase font-bold text-stone-500">Deliver To</p>
              <p className="font-semibold text-stone-900">{fullName}</p>
              <p>{addressLine}, {city}, {country} {postalCode}</p>
              <p>{phone} · {email}</p>
            </div>
            <div>
              <p className="text-xs uppercase font-bold text-stone-500">Shipping & Payment</p>
              <p className="capitalize">Shipping: <strong>{shippingMethod} Delivery</strong></p>
              <p className="capitalize">Payment: <strong>{paymentMethod.replace('_', ' ')}</strong></p>
            </div>
          </div>

          <div className="divide-y divide-stone-100">
            {cart.map((item) => (
              <div key={item.cartItemId} className="py-3 flex justify-between text-sm">
                <div>
                  <p className="font-medium text-stone-900">{item.name} × {item.quantity}</p>
                  {item.variantLabel && <p className="text-xs text-stone-500">{item.variantLabel}</p>}
                </div>
                <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-stone-200 pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>${cartSubtotal.toFixed(2)}</span></div>
            {cartDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({appliedCoupon?.code})</span><span>-${cartDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span><span>{shippingFee === 0 ? 'Free' : `$${shippingFee.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-stone-900 pt-2 border-t border-stone-200">
              <span>Final Payable Amount</span><span>${finalTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button onClick={() => setStep(4)} className="px-5 py-3 rounded-xl border border-stone-300 text-sm font-semibold">
              ← Back
            </button>
            <button
              onClick={handlePlaceOrder}
              className="px-7 py-3.5 rounded-xl bg-brand-terracotta text-white font-semibold flex items-center gap-2 hover:opacity-90"
            >
              <ShieldCheck className="w-5 h-5" /> Place Order
            </button>
          </div>
        </div>
      )}

      {step === 6 && confirmedOrder && (
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-stone-200 text-center space-y-5">
          <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
          <h2 className="font-serif text-3xl font-bold text-stone-900">
            Thank You, {confirmedOrder.customerInfo.fullName}!
          </h2>
          <p className="text-stone-600">
            Your order <span className="font-bold text-stone-900">{confirmedOrder.orderNumber}</span> has been recorded.
          </p>

          <div className="max-w-lg mx-auto bg-brand-linen rounded-2xl p-5 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-stone-500">Order Number:</span>
              <span className="font-bold">{confirmedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Payment Status:</span>
              <span className="font-semibold uppercase text-xs px-2 py-0.5 rounded bg-white">
                {confirmedOrder.paymentStatus.replace(/_/g, ' ')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Delivery Method:</span>
              <span className="capitalize">{confirmedOrder.shippingMethod} Delivery</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Total Amount:</span>
              <span className="font-bold">${confirmedOrder.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Link
              to="/account?tab=orders"
              className="px-6 py-3 rounded-xl bg-brand-sage text-white font-semibold"
            >
              Track Order
            </Link>
            <Link
              to="/shop"
              className="px-6 py-3 rounded-xl border border-stone-300 font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
