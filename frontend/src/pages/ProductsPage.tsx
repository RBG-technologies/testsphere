import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Filter, Heart, Search, ShoppingCart, Star } from 'lucide-react';
import { ApiError, apiRequest, formatINR, resolveAssetUrl } from '../api/client';
import { useApp } from '../context/AppContext';
import { Category, Product } from '../types';

export const ProductsPage: React.FC = () => {
  const { user, flags, showToast, refreshCartCount } = useApp();
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<Array<{ id: number; name: string; brand: string; price: number }>>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [brand, setBrand] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('popularity');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [wishlistOnly, setWishlistOnly] = useState(false);

  useEffect(() => {
    if (!user) {
      setWishlistIds([]);
      return;
    }
    apiRequest<{ items: Array<{ productId: number }> }>('/playground/wishlist', { skipAuthRedirect: true })
      .then((res) => setWishlistIds((res.items || []).map((i) => i.productId)))
      .catch(() => undefined);
  }, [user]);

  useEffect(() => {
    apiRequest<{ categories: Category[] }>('/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => undefined);
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const effectiveSearch = flags.ui_search_special_chars
        ? appliedSearch.replace(/[&+#]/g, '')
        : appliedSearch;

      const params = new URLSearchParams({
        page: String(page),
        limit: '12',
        sort,
      });
      if (effectiveSearch) params.set('search', effectiveSearch);
      if (category !== 'all') params.set('category', category);
      if (brand !== 'all') params.set('brand', brand);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);

      const res = await apiRequest<{
        items: Product[];
        brands: string[];
        pagination: { page: number; totalPages: number; total: number };
      }>(`/products?${params.toString()}`);

      setProducts(res.items);
      if (res.brands.length > 0) setBrands(res.brands);
      setTotalPages(res.pagination.totalPages);
      setTotalItems(res.pagination.total);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load products.', 'error');
    } finally {
      setLoading(false);
    }
  }, [appliedSearch, brand, category, flags.ui_search_special_chars, maxPrice, minPrice, page, showToast, sort]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const q = searchInput.trim();
    if (!q) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest<{ suggestions: Array<{ id: number; name: string; brand: string; price: number }> }>(
        `/products/suggestions?q=${encodeURIComponent(q)}`
      )
        .then((res) => setSuggestions(res.suggestions))
        .catch(() => setSuggestions([]));
    }, 150);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    setPage(1);
    setAppliedSearch(searchInput);
  };

  const handleAddToCart = async (product: Product) => {
    if (!user) {
      showToast('Please sign in to add items to your cart.', 'info');
      navigate('/login');
      return;
    }
    try {
      await apiRequest('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      await refreshCartCount();
      showToast(`Added "${product.name}" to cart.`, 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Could not add item to cart.', 'error');
    }
  };

  const handleToggleWishlist = async (product: Product) => {
    if (!user) {
      showToast('Please sign in to save items to your wishlist.', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = await apiRequest<{ wishlisted: boolean }>('/playground/wishlist/toggle', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id }),
      });
      setWishlistIds((prev) =>
        res.wishlisted ? (prev.includes(product.id) ? prev : [...prev, product.id]) : prev.filter((id) => id !== product.id)
      );
      showToast(res.wishlisted ? `Saved "${product.name}" to wishlist.` : `Removed "${product.name}" from wishlist.`, 'info');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Could not update wishlist.', 'error');
    }
  };

  const handleNextPage = () => {
    // BUG-005: In DEV, clicking Next on page 1 skips page 2 and goes to page 3
    if (flags.ui_pagination_skip_page && page === 1 && totalPages >= 3) {
      setPage(3);
      return;
    }
    setPage((p) => Math.min(totalPages, p + 1));
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setAppliedSearch('');
    setCategory('all');
    setBrand('all');
    setMinPrice('');
    setMaxPrice('');
    setSort('popularity');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Product Catalog</h1>
            <p className="text-sm text-slate-600">
              Showing <span data-testid="products-total-count">{totalItems}</span> product(s)
            </p>
          </div>
          {user && (
            <button
              type="button"
              data-testid="wishlist-filter-btn"
              onClick={() => setWishlistOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                wishlistOnly
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${wishlistOnly ? 'fill-rose-500 text-rose-500' : ''}`} />
              Wishlist ({wishlistIds.length})
            </button>
          )}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
          <div className="flex">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
              <input
                type="search"
                value={searchInput}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setShowSuggestions(true);
                }}
                data-testid="product-search"
                aria-label="Search products"
                placeholder="Search products, brands, SKU..."
                className="w-full rounded-l-lg border border-slate-300 py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              data-testid="product-search-submit"
              className="rounded-r-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Search
            </button>
          </div>

          {showSuggestions && suggestions.length > 0 && (
            <ul
              data-testid="search-suggestions"
              className="absolute z-30 mt-1 w-full rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
            >
              {suggestions.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSuggestions(false);
                      navigate(`/products/${s.id}`);
                    }}
                    className="flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-slate-50"
                  >
                    <span className="font-medium text-slate-800">{s.name}</span>
                    <span className="text-xs text-slate-500">{formatINR(s.price)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </form>
      </div>

      {/* Filters & Sorting Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 items-end">
          <div>
            <label htmlFor="filter-category" className="block text-xs font-semibold text-slate-600 mb-1">
              Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              data-testid="filter-category"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-brand" className="block text-xs font-semibold text-slate-600 mb-1">
              Brand
            </label>
            <select
              id="filter-brand"
              value={brand}
              onChange={(e) => { setBrand(e.target.value); setPage(1); }}
              data-testid="filter-brand"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="all">All Brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-min-price" className="block text-xs font-semibold text-slate-600 mb-1">
              Min Price (₹)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
              data-testid="filter-min-price"
              placeholder="0"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="filter-max-price" className="block text-xs font-semibold text-slate-600 mb-1">
              Max Price (₹)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
              data-testid="filter-max-price"
              placeholder="100000"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="sort-select" className="block text-xs font-semibold text-slate-600 mb-1">
              Sort By
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              data-testid="sort-select"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="popularity">Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Customer Rating</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            data-testid="reset-filters-button"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Filter className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center" data-testid="no-products-found">
          <p className="text-lg font-semibold text-slate-900">No products match your search or filters.</p>
          <p className="mt-1 text-sm text-slate-500">Try clearing filters or searching another keyword.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="product-grid">
          {products
            .filter((product) => !wishlistOnly || wishlistIds.includes(product.id))
            .map((product) => {
            const outOfStock = product.stock <= 0;
            const allowOrderZeroStock = Boolean(flags.func_order_zero_stock);
            const isWishlisted = wishlistIds.includes(product.id);
            return (
              <article
                key={product.id}
                data-testid={`product-card-${product.id}`}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md"
              >
                <Link to={`/products/${product.id}`} className="block">
                  <img
                    src={resolveAssetUrl(product.imageUrl)}
                    alt={product.name}
                    className="h-44 w-full rounded-xl object-cover bg-slate-100"
                  />
                </Link>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="font-medium text-indigo-600">{product.categoryName}</span>
                  <span className="text-slate-500">{product.brand}</span>
                </div>
                <Link
                  to={`/products/${product.id}`}
                  className="mt-1 font-semibold text-slate-900 hover:text-indigo-600 line-clamp-1"
                  data-testid={`product-title-${product.id}`}
                >
                  {product.name}
                </Link>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-lg font-bold text-slate-900" data-testid={`product-price-${product.id}`}>
                    {formatINR(product.price)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {product.rating.toFixed(1)}
                  </span>
                </div>
                <p className="mt-1 text-xs">
                  {outOfStock ? (
                    <span className="font-semibold text-red-600">Out of Stock</span>
                  ) : product.stock <= 5 ? (
                    <span className="font-semibold text-amber-600">Low Stock ({product.stock} left)</span>
                  ) : (
                    <span className="text-emerald-600 font-medium">In Stock ({product.stock})</span>
                  )}
                </p>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={outOfStock && !allowOrderZeroStock}
                    onClick={() => handleAddToCart(product)}
                    data-testid="add-to-cart"
                    data-product-id={product.id}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {outOfStock && !allowOrderZeroStock ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleWishlist(product)}
                    data-testid={`wishlist-toggle-${product.id}`}
                    aria-label={`Toggle wishlist for ${product.name}`}
                    className={`rounded-lg border p-2 transition ${
                      isWishlisted
                        ? 'border-rose-300 bg-rose-50 text-rose-600'
                        : 'border-slate-300 bg-white text-slate-500 hover:text-rose-600'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between border-t border-slate-200 pt-4" data-testid="pagination-controls">
        <span className="text-sm text-slate-600" data-testid="pagination-status">
          Page {page} of {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            data-testid="pagination-prev"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={handleNextPage}
            data-testid="pagination-next"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
