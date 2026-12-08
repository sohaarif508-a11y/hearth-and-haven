import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SmartImage } from '../components/common/SmartImage';
import { ShippingMethod } from '../types/ecommerce';

export const CartPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    cartDiscount,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('standard');
  const navigate = useNavigate();

  const shippingFee =
    cart.length === 0
      ? 0
      : shippingMethod === 'express'
      ? 14.99
      : cartSubtotal >= 75
      ? 0
      : 7.99;

  const finalTotal = Math.max(0, cartSubtotal - cartDiscount + shippingFee);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    setCouponMsg({ ok: res.success, text: res.message });
    if (res.success) setCouponInput('');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 text-stone-300 mx-auto mb-4" />
        <h1 className="font-serif text-3xl font-bold mb-2">Your Cart is Empty</h1>
        <p className="text-stone-600 mb-8">
          Explore our Home & Kitchen essentials to fill your space with warmth.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-sage text-white font-semibold"
        >
          Continue Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 mb-8">
        Shopping Cart
      </h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={item.cartItemId}
              className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
            >
              <SmartImage
                src={item.image}
                alt={item.name}
                className="w-24 h-24 rounded-xl object-cover bg-brand-linen shrink-0"
              />
              <div className="flex-1 min-w-0">
                <Link
                  to={`/product/${item.slug}`}
                  className="font-semibold text-stone-900 hover:text-brand-sage"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-stone-500 mt-0.5">
                  SKU: {item.sku} {item.variantLabel ? `· ${item.variantLabel}` : ''}
                </p>
                <p className="text-sm font-semibold text-brand-sage mt-1">
                  ${item.price.toFixed(2)} each
                </p>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto justify-between">
                <div className="flex items-center border border-stone-300 rounded-xl">
                  <button
                    onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                    className="p-2 hover:bg-stone-100 rounded-l-xl"
                    aria-label="Decrease"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                  <button
                    onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                    className="p-2 hover:bg-stone-100 rounded-r-xl"
                    aria-label="Increase"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <p className="font-bold text-stone-900 w-20 text-right">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>

                <button
                  onClick={() => removeFromCart(item.cartItemId)}
                  className="p-2 text-stone-400 hover:text-red-500"
                  aria-label="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-sage hover:underline pt-2"
          >
            ← Continue Shopping
          </Link>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-stone-200 h-fit space-y-5">
          <h2 className="font-serif text-xl font-bold">Order Summary</h2>

          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <label className="text-xs font-semibold text-stone-600 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5" /> Promo Code (try WELCOME15)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Enter code"
                className="flex-1 px-3.5 py-2 rounded-xl border border-stone-300 text-sm uppercase"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-stone-800"
              >
                Apply
              </button>
            </div>
            {couponMsg && (
              <p className={`text-xs ${couponMsg.ok ? 'text-emerald-700' : 'text-red-600'}`}>
                {couponMsg.text}
              </p>
            )}
            {appliedCoupon && (
              <div className="flex items-center justify-between bg-emerald-50 text-emerald-800 px-3 py-2 rounded-xl text-xs">
                <span>Applied: <strong>{appliedCoupon.code}</strong></span>
                <button type="button" onClick={removeCoupon} className="underline">Remove</button>
              </div>
            )}
          </form>

          <div className="space-y-2 pt-2 border-t border-stone-100">
            <p className="text-xs font-semibold text-stone-600">Shipping Method</p>
            <label className="flex items-center justify-between text-sm p-2.5 rounded-xl border border-stone-200 cursor-pointer">
              <span className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={shippingMethod === 'standard'}
                  onChange={() => setShippingMethod('standard')}
                  className="accent-brand-sage"
                />
                Standard (3-5 days)
              </span>
              <span className="font-semibold">
                {cartSubtotal >= 75 ? 'Free' : '$7.99'}
              </span>
            </label>
            <label className="flex items-center justify-between text-sm p-2.5 rounded-xl border border-stone-200 cursor-pointer">
              <span className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={shippingMethod === 'express'}
                  onChange={() => setShippingMethod('express')}
                  className="accent-brand-sage"
                />
                Express (1-2 days)
              </span>
              <span className="font-semibold">$14.99</span>
            </label>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-stone-200 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>${cartSubtotal.toFixed(2)}</span>
            </div>
            {cartDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Discount ({appliedCoupon?.code})</span>
                <span>-${cartDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-stone-600">
              <span>Estimated Shipping</span>
              <span>{shippingFee === 0 ? 'Free' : `$${shippingFee.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-stone-900 pt-2 border-t border-stone-200">
              <span>Total</span>
              <span>${finalTotal.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="w-full py-3.5 rounded-xl bg-brand-sage text-white font-semibold hover:bg-brand-sage-dark flex items-center justify-center gap-2"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
