import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductVariant } from '../types/ecommerce';
import { ProductCard } from '../components/common/ProductCard';
import { SmartImage } from '../components/common/SmartImage';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    products,
    reviews,
    addToCart,
    toggleWishlist,
    wishlist,
    addReview,
    currentUser,
  } = useStore();

  const product = products.find((p) => p.slug === slug);

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    product?.variants[0]
  );
  const [activeImage, setActiveImage] = useState<string>(product?.images[0] || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [reviewName, setReviewName] = useState(currentUser?.fullName || '');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    if (product) {
      const firstVar = product.variants[0];
      setSelectedVariant(firstVar);
      setActiveImage(firstVar?.image || product.images[0] || '');
      setQuantity(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [slug, product?.id]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-bold mb-4">Product Not Found</h1>
        <Link to="/shop" className="px-6 py-3 rounded-xl bg-brand-sage text-white font-medium">
          Back to Shop
        </Link>
      </div>
    );
  }

  const activePrice = selectedVariant ? selectedVariant.price : product.salePrice;
  const activeOrigPrice = selectedVariant ? selectedVariant.originalPrice : product.originalPrice;
  const activeStock = selectedVariant ? selectedVariant.stock : product.stock;
  const activeSku = selectedVariant ? selectedVariant.sku : product.sku;
  const isWishlisted = wishlist.includes(product.id);

  const productReviews = reviews.filter((r) => r.productId === product.id && r.isApproved);
  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.categorySlug === product.categorySlug || p.department === product.department))
    .slice(0, 4);

  const handleVariantSelect = (variant: ProductVariant) => {
    setSelectedVariant(variant);
    if (variant.image) {
      setActiveImage(variant.image);
    }
    setQuantity((q) => Math.min(q, Math.max(1, variant.stock)));
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, selectedVariant);
    navigate('/checkout');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;
    await addReview(product.id, reviewName.trim(), reviewRating, reviewComment.trim());
    setReviewComment('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="text-xs text-stone-500 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:underline">Home</Link>
        <span>/</span>
        <Link to={`/category/${product.categorySlug}`} className="hover:underline capitalize">
          {product.categorySlug.replace(/-/g, ' ')}
        </Link>
        <span>/</span>
        <span className="text-stone-900 font-medium">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 mb-16">
        <div className="space-y-4">
          <div className="aspect-square rounded-3xl overflow-hidden bg-brand-linen border border-stone-200">
            <SmartImage
              src={activeImage || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {Array.from(
              new Set([
                ...product.images,
                ...(product.variants.map((v) => v.image).filter(Boolean) as string[]),
              ])
            ).map((imgUrl, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(imgUrl)}
                className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 ${
                  activeImage === imgUrl ? 'border-brand-sage' : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <SmartImage src={imgUrl} alt={`${product.name} view ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
              <span className="uppercase tracking-widest font-semibold text-brand-sage">
                SKU: {activeSku}
              </span>
              <span className={`font-semibold ${activeStock > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                {activeStock > 0 ? `In Stock (${activeStock} available)` : 'Out of Stock'}
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 mb-3">
              {product.name}
            </h1>
            <div className="flex items-center gap-3">
              <div className="flex items-center text-amber-500">
                {[...Array(5)].map((_, idx) => (
                  <Star
                    key={idx}
                    className={`w-4 h-4 ${idx < Math.round(product.rating) ? 'fill-current' : 'text-stone-300'}`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-stone-700">
                {product.rating} ({productReviews.length || product.reviewCount} reviews)
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-stone-900">${activePrice.toFixed(2)}</span>
            {activeOrigPrice > activePrice && (
              <>
                <span className="text-lg text-stone-400 line-through">
                  ${activeOrigPrice.toFixed(2)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-brand-terracotta/15 text-brand-terracotta text-xs font-bold">
                  Save ${(activeOrigPrice - activePrice).toFixed(2)}
                </span>
              </>
            )}
          </div>

          <p className="text-stone-600 leading-relaxed">{product.description}</p>

          {product.variants.length > 0 && (
            <div className="space-y-3 pt-2">
              <p className="text-sm font-semibold text-stone-900">
                Option: <span className="font-normal text-stone-600">{selectedVariant?.label}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const selected = selectedVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      onClick={() => handleVariantSelect(variant)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition ${
                        selected
                          ? 'border-brand-sage bg-brand-sage/5 font-semibold text-stone-900 ring-1 ring-brand-sage'
                          : 'border-stone-300 text-stone-700 hover:border-stone-500'
                      }`}
                    >
                      {variant.colorHex && (
                        <span
                          className="w-4 h-4 rounded-full border border-stone-300"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                      )}
                      <span>{variant.label}</span>
                      {selected && <Check className="w-4 h-4 text-brand-sage" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="flex items-center border border-stone-300 rounded-xl bg-white">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-3 hover:bg-stone-100 rounded-l-xl"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 font-semibold text-stone-900">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(Math.max(1, activeStock), q + 1))}
                aria-label="Increase quantity"
                className="p-3 hover:bg-stone-100 rounded-r-xl"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              disabled={activeStock === 0}
              onClick={() => addToCart(product, quantity, selectedVariant)}
              className="flex-1 min-w-[160px] py-3.5 px-6 rounded-xl bg-brand-sage text-white font-semibold flex items-center justify-center gap-2 hover:bg-brand-sage-dark disabled:opacity-40 transition"
            >
              <ShoppingBag className="w-5 h-5" /> Add to Cart
            </button>

            <button
              disabled={activeStock === 0}
              onClick={handleBuyNow}
              className="flex-1 min-w-[140px] py-3.5 px-6 rounded-xl bg-brand-terracotta text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40 transition"
            >
              <Zap className="w-5 h-5" /> Buy Now
            </button>

            <button
              onClick={() => toggleWishlist(product.id)}
              aria-label="Save to wishlist"
              className={`p-3.5 rounded-xl border transition ${
                isWishlisted
                  ? 'border-red-500 bg-red-50 text-red-500'
                  : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="border-t border-stone-200 pt-6 space-y-5">
            <div>
              <h3 className="font-semibold text-stone-900 mb-3">Specifications</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                {Object.entries(product.specifications).map(([key, val]) => (
                  <div key={key} className="bg-brand-linen px-3.5 py-2.5 rounded-xl">
                    <dt className="text-xs text-stone-500">{key}</dt>
                    <dd className="font-medium text-stone-900">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-2.5 text-sm text-stone-600">
              <p className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-brand-sage shrink-0" />
                <span><strong>Shipping:</strong> Free standard delivery over $75 (3-5 business days); Express 1-2 day shipping available.</span>
              </p>
              <p className="flex items-center gap-2.5">
                <RefreshCw className="w-4 h-4 text-brand-sage shrink-0" />
                <span><strong>Returns:</strong> 30-day no-questions-asked returns in original packaging.</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="border-t border-stone-200 pt-12 mb-16 grid lg:grid-cols-3 gap-10">
        <div className="bg-white p-6 rounded-2xl border border-stone-200 h-fit">
          <h3 className="font-serif text-xl font-bold mb-4">Write a Review</h3>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Your Name</label>
              <input
                type="text"
                required
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                placeholder="Jane Doe"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Rating</label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>{r} Stars</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Review</label>
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                placeholder="Share your experience with quality, size, and performance..."
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-brand-sage text-white text-sm font-semibold hover:bg-brand-sage-dark"
            >
              Submit Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-serif text-2xl font-bold">Customer Reviews ({productReviews.length})</h3>
          {productReviews.length === 0 ? (
            <p className="text-stone-500 text-sm">No reviews yet. Be the first to review this item!</p>
          ) : (
            productReviews.map((rev) => (
              <div key={rev.id} className="bg-white p-5 rounded-2xl border border-stone-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-stone-900">{rev.authorName}</span>
                  <span className="text-xs text-stone-400">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex text-amber-500 mb-2">
                  {[...Array(rev.rating)].map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-stone-700">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mb-6">
          You May Also Like
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
};
