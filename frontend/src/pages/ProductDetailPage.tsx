import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, ShoppingCart, Star } from 'lucide-react';
import { ApiError, apiRequest, formatINR, resolveAssetUrl } from '../api/client';
import { useApp } from '../context/AppContext';
import { Product, Review } from '../types';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, flags, showToast, refreshCartCount } = useApp();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [wishlisted, setWishlisted] = useState(false);

  const loadDetail = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ product: Product; reviews: Review[] }>(`/products/${id}`);
      setProduct(res.product);
      setReviews(res.reviews);
      if (user && res.product) {
        apiRequest<{ items: Array<{ productId: number }> }>('/playground/wishlist', { skipAuthRedirect: true })
          .then((w) => setWishlisted((w.items || []).some((it) => it.productId === res.product.id)))
          .catch(() => undefined);
      }
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Product not found.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDetail();
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (!user) {
      showToast('Please sign in to add items to your cart.', 'info');
      navigate('/login');
      return;
    }
    try {
      await apiRequest('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id, quantity: qty }),
      });
      await refreshCartCount();
      showToast(`Added ${qty}x "${product.name}" to cart.`, 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to add to cart.', 'error');
    }
  };

  const handleToggleWishlist = async () => {
    if (!product) return;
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
      setWishlisted(res.wishlisted);
      showToast(res.wishlisted ? 'Saved to wishlist.' : 'Removed from wishlist.', 'info');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update wishlist.', 'error');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await apiRequest(`/products/${id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating, comment }),
      });
      setComment('');
      showToast('Review submitted!', 'success');
      await loadDetail();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to submit review.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <p className="text-lg font-semibold text-slate-800">Product not found.</p>
        <Link to="/products" className="mt-4 inline-block text-indigo-600 font-medium">
          &larr; Back to Products
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;
  const allowZeroStock = Boolean(flags.func_order_zero_stock);

  return (
    <div className="space-y-10">
      <Link to="/products" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600">
        <ArrowLeft className="h-4 w-4" /> Back to Catalog
      </Link>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <img
          src={resolveAssetUrl(product.imageUrl)}
          alt={product.name}
          data-testid="product-detail-image"
          className="h-80 w-full rounded-xl object-cover bg-slate-100"
        />

        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 text-xs">
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700">
                {product.categoryName}
              </span>
              <span className="font-mono text-slate-500">SKU: {product.sku}</span>
            </div>
            <h1 className="mt-3 text-3xl font-bold text-slate-900" data-testid="product-detail-name">
              {product.name}
            </h1>
            <p className="mt-1 text-sm text-slate-500">Brand: {product.brand}</p>

            <div className="mt-4 flex items-center gap-4">
              <span className="text-3xl font-extrabold text-slate-900" data-testid="product-detail-price">
                {formatINR(product.price)}
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-600">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600" data-testid="product-detail-description">
              {product.description}
            </p>

            <p className="mt-4 text-sm font-semibold" data-testid="product-detail-availability">
              {outOfStock ? (
                <span className="text-red-600">Out of Stock</span>
              ) : (
                <span className="text-emerald-600">Available in Stock: {product.stock} units</span>
              )}
            </p>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <label htmlFor="detail-qty" className="sr-only">
              Quantity
            </label>
            <input
              id="detail-qty"
              type="number"
              min={1}
              max={Math.max(1, product.stock)}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
              data-testid="detail-quantity-input"
              className="w-20 rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-center"
            />
            <button
              type="button"
              disabled={outOfStock && !allowZeroStock}
              onClick={handleAddToCart}
              data-testid="add-to-cart"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-300"
            >
              <ShoppingCart className="h-4 w-4" />
              {outOfStock && !allowZeroStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button
              type="button"
              onClick={handleToggleWishlist}
              data-testid="detail-wishlist-toggle"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
                wishlisted
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
              {wishlisted ? 'Wishlisted' : 'Wishlist'}
            </button>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
        <h2 className="text-xl font-bold text-slate-900">Customer Reviews</h2>

        {user && (
          <form onSubmit={handleReviewSubmit} className="space-y-3 rounded-xl bg-slate-50 p-4 border border-slate-200">
            <div className="flex items-center gap-4">
              <label htmlFor="review-rating" className="text-sm font-medium text-slate-700">
                Rating:
              </label>
              <select
                id="review-rating"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                data-testid="review-rating-select"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Star{r > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="review-comment" className="block text-sm font-medium text-slate-700 mb-1">
                Write a Review
              </label>
              <textarea
                id="review-comment"
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                data-testid="review-comment-input"
                placeholder="Share your experience with this product..."
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              data-testid="submit-review-button"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Post Review
            </button>
          </form>
        )}

        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-500">No reviews yet. Be the first to review!</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="border-b border-slate-100 pb-4 last:border-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{r.authorName}</span>
                  <span className="text-xs font-semibold text-amber-600">{r.rating} / 5 ★</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
