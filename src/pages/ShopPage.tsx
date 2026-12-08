import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/common/ProductCard';

export const ShopPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, products } = useStore();

  const initialQuery = searchParams.get('q') || '';
  const initialDept = searchParams.get('department') || 'All';
  const initialSort = searchParams.get('sort') || 'popular';

  const [department, setDepartment] = useState<string>(initialDept);
  const [sortBy, setSortBy] = useState<string>(initialSort);
  const [maxPrice, setMaxPrice] = useState<number>(300);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [mobileFilters, setMobileFilters] = useState(false);

  const activeCategory = categories.find((c) => c.slug === slug);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (slug) {
      list = list.filter((p) => p.categorySlug === slug);
    } else if (department !== 'All') {
      list = list.filter((p) => p.department === department);
    }

    if (initialQuery) {
      const q = initialQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categorySlug.replace(/-/g, ' ').includes(q)
      );
    }

    list = list.filter((p) => p.salePrice <= maxPrice);
    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.salePrice - b.salePrice);
        break;
      case 'price-desc':
        list.sort((a, b) => b.salePrice - a.salePrice);
        break;
      case 'newest':
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      default:
        list.sort((a, b) => b.reviewCount - a.reviewCount);
    }

    return list;
  }, [products, slug, department, initialQuery, maxPrice, inStockOnly, sortBy]);

  const clearSearch = () => {
    searchParams.delete('q');
    setSearchParams(searchParams);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-brand-linen rounded-3xl p-8 mb-8 border border-stone-200/70">
        <div className="text-xs text-stone-500 mb-2 flex items-center gap-2">
          <Link to="/" className="hover:underline">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:underline">Shop</Link>
          {activeCategory && (
            <>
              <span>/</span>
              <span className="text-stone-800 font-medium">{activeCategory.name}</span>
            </>
          )}
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
          {activeCategory ? activeCategory.name : 'All Home & Kitchen Essentials'}
        </h1>
        <p className="text-stone-600 mt-2 max-w-2xl text-sm sm:text-base">
          {activeCategory
            ? activeCategory.description
            : 'Browse curated collections across all 16 Home and Kitchen categories.'}
        </p>
        {initialQuery && (
          <div className="mt-4 inline-flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-full text-xs font-medium border border-stone-200">
            Search results for: <span className="font-bold">"{initialQuery}"</span>
            <button onClick={clearSearch} aria-label="Clear search"><X className="w-3.5 h-3.5" /></button>
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <button
          onClick={() => setMobileFilters(!mobileFilters)}
          className="lg:hidden flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-stone-300 bg-white text-sm font-semibold"
        >
          <Filter className="w-4 h-4" /> Filters & Categories
        </button>

        <aside
          className={`${
            mobileFilters ? 'block' : 'hidden'
          } lg:block w-full lg:w-64 shrink-0 space-y-6`}
        >
          {!slug && (
            <div className="bg-white p-5 rounded-2xl border border-stone-200">
              <h3 className="font-semibold text-sm text-stone-900 mb-3">Department</h3>
              <div className="space-y-2 text-sm">
                {['All', 'Home', 'Kitchen'].map((dept) => (
                  <label key={dept} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="department"
                      checked={department === dept}
                      onChange={() => setDepartment(dept)}
                      className="accent-brand-sage"
                    />
                    <span>{dept}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white p-5 rounded-2xl border border-stone-200">
            <h3 className="font-semibold text-sm text-stone-900 mb-3">Categories</h3>
            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1 text-sm">
              <Link
                to="/shop"
                className={`block py-1 px-2 rounded-lg ${
                  !slug ? 'bg-brand-sage text-white font-medium' : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                All Products
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className={`block py-1 px-2 rounded-lg ${
                    slug === cat.slug
                      ? 'bg-brand-sage text-white font-medium'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 space-y-4">
            <div>
              <div className="flex justify-between text-sm font-semibold mb-2">
                <span>Max Price</span>
                <span>${maxPrice}</span>
              </div>
              <input
                type="range"
                min={20}
                max={300}
                step={5}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-brand-sage"
              />
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-brand-sage rounded"
              />
              In Stock Only
            </label>
          </div>
        </aside>

        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <p className="text-sm text-stone-600">
              Showing <span className="font-semibold text-stone-900">{filteredProducts.length}</span> products
            </p>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-stone-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="text-sm bg-white border border-stone-300 rounded-xl px-3 py-2 focus:outline-none focus:border-brand-sage"
              >
                <option value="popular">Popularity</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
              <p className="text-stone-600 mb-4">
                No products matched your current filters.
              </p>
              <Link
                to="/shop"
                onClick={() => {
                  setMaxPrice(300);
                  setInStockOnly(false);
                  setDepartment('All');
                }}
                className="inline-block px-5 py-2.5 rounded-xl bg-brand-sage text-white text-sm font-medium"
              >
                Reset Filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
