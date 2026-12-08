import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Zap } from 'lucide-react';
import { Product } from '../../types/ecommerce';
import { useStore } from '../../context/StoreContext';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const navigate = useNavigate();

  const isWishlisted = wishlist.includes(product.id);
  const discountPct =
    product.originalPrice > product.salePrice
      ? Math.round(((product.originalPrice - product.salePrice) / product.originalPrice) * 100)
      : 0;

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(product, 1, product.variants[0]);
    navigate('/checkout');
  };

  return (
    <div className="group bg-white rounded-2xl border border-stone-200/80 overflow-hidden flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className="relative aspect-[4/3] bg-brand-linen overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <SmartImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="bg-brand-terracotta text-white text-xs font-semibold px-2.5 py-1 rounded-full">
              -{discountPct}%
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-brand-sage text-white text-xs font-semibold px-2.5 py-1 rounded-full">
              New
            </span>
          )}
        </div>

        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-md transition ${
            isWishlisted
              ? 'bg-red-500 text-white'
              : 'bg-white/90 text-stone-700 hover:bg-white hover:text-red-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-xs text-stone-500 mb-1.5">
          <span className="uppercase tracking-wider font-medium text-brand-sage">
            {product.department}
          </span>
          <span
            className={`font-medium ${
              product.stock > 5
                ? 'text-emerald-700'
                : product.stock > 0
                ? 'text-amber-600'
                : 'text-red-600'
            }`}
          >
            {product.stock > 5
              ? 'In Stock'
              : product.stock > 0
              ? `Only ${product.stock} left`
              : 'Out of Stock'}
          </span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="font-semibold text-stone-900 hover:text-brand-sage transition line-clamp-2 mb-2 min-h-[2.75rem]"
        >
          {product.name}
        </Link>

        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex items-center text-amber-500">
            <Star className="w-4 h-4 fill-current" />
          </div>
          <span className="text-sm font-semibold text-stone-800">{product.rating}</span>
          <span className="text-xs text-stone-500">({product.reviewCount} reviews)</span>
        </div>

        <div className="flex items-baseline gap-2 mb-4 mt-auto">
          <span className="text-lg font-bold text-stone-900">
            ${product.salePrice.toFixed(2)}
          </span>
          {product.originalPrice > product.salePrice && (
            <span className="text-sm text-stone-400 line-through">
              ${product.originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            disabled={product.stock === 0}
            onClick={() => addToCart(product, 1, product.variants[0])}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-brand-sage text-white text-xs sm:text-sm font-medium hover:bg-brand-sage-dark disabled:opacity-40 transition"
          >
            <ShoppingBag className="w-4 h-4" />
            Add to Cart
          </button>
          <button
            disabled={product.stock === 0}
            onClick={handleBuyNow}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-stone-300 text-stone-800 text-xs sm:text-sm font-medium hover:bg-stone-100 disabled:opacity-40 transition"
          >
            <Zap className="w-4 h-4 text-brand-terracotta" />
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};
