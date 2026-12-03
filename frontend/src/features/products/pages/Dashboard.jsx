import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useSelector } from 'react-redux';
import { useProduct } from '../hooks/useProduct';

const EMPTY_PRODUCTS = [];

const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
};

const formatPrice = (price) => {
  if (!price || price.amount === undefined || price.amount === null) {
    return '—';
  }
  const currency = price.currency || 'INR';
  const symbol = CURRENCY_SYMBOLS[currency] || `${currency} `;
  const numericAmount = Number(price.amount);
  const formatted = Number.isNaN(numericAmount)
    ? price.amount
    : numericAmount.toLocaleString('en-IN');
  return `${symbol}${formatted}`;
};

const formatDate = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const ProductCard = ({ product, onInspect }) => {
  const images = Array.isArray(product.images) ? product.images : [];
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const activeImage = images[activeImageIdx] || images[0];

  return (
    <article className="group bg-[#121215] border border-zinc-800/90 hover:border-zinc-700 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.65)] relative">
      {/* Subtle top golden rim on hover */}
      <div
        className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#facc15]/0 group-hover:via-[#facc15]/40 to-transparent transition-all duration-300 z-10"
        aria-hidden="true"
      />

      {/* Product Image Stage */}
      <div
        onClick={() => onInspect(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onInspect(product);
          }
        }}
        className="relative aspect-[3/4] bg-[#18181b] overflow-hidden cursor-pointer outline-none"
      >
        {activeImage?.url ? (
          <img
            src={activeImage.url}
            alt={product.title || 'Product preview'}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-600">
            <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span className="text-xs uppercase tracking-wider">No image</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b]/80 via-transparent to-transparent" />

        {/* Currency & Image Count Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-md bg-zinc-950/80 backdrop-blur-md border border-zinc-800 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
            {product.price?.currency || 'INR'}
          </span>

          <span className="px-2.5 py-1 rounded-md bg-zinc-950/80 backdrop-blur-md border border-zinc-800 text-[10px] font-medium text-zinc-300 flex items-center gap-1">
            <svg className="w-3 h-3 text-[#facc15]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span>{images.length}</span>
          </span>
        </div>

        {/* Multi-image mini dots selector */}
        {images.length > 1 && (
          <div
            className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {images.slice(0, 7).map((img, idx) => (
              <button
                key={img._id || idx}
                type="button"
                aria-label={`View image ${idx + 1} of ${product.title}`}
                onClick={() => setActiveImageIdx(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === activeImageIdx
                    ? 'w-5 bg-[#facc15]'
                    : 'w-2 bg-zinc-500/70 hover:bg-zinc-300'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Body */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-base sm:text-lg font-semibold text-zinc-100 leading-snug line-clamp-1">
              {product.title}
            </h2>
            <span className="text-base font-bold text-[#facc15] shrink-0">
              {formatPrice(product.price)}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-2 min-h-[2.5rem]">
            {product.description}
          </p>
        </div>

        {/* Footer Metadata */}
        <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between gap-3">
          <div className="flex flex-col text-[11px] text-zinc-500">
            <span>Listed {formatDate(product.createdAt)}</span>
            {product._id && (
              <span className="font-mono text-zinc-600">
                #{product._id.slice(-6)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onInspect(product)}
            className="px-3.5 py-2 rounded-lg bg-[#18181b] hover:bg-zinc-800 border border-zinc-800 hover:border-[#facc15]/50 text-xs font-medium text-zinc-200 hover:text-[#facc15] transition-all cursor-pointer"
          >
            Inspect
          </button>
        </div>
      </div>
    </article>
  );
};

const ProductDetailModal = ({ product, onClose }) => {
  const images = Array.isArray(product?.images) ? product.images : [];
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const activeImg = images[selectedIdx] || images[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#121215] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl relative my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#facc15]/35 to-transparent"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close product preview"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-zinc-900/90 border border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Gallery */}
          <div className="md:col-span-6 bg-[#0e0e11] p-5 flex flex-col gap-3">
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-[#18181b] border border-zinc-800/80">
              {activeImg?.url ? (
                <img
                  src={activeImg.url}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs">
                  No images uploaded
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {images.map((img, idx) => (
                  <button
                    key={img._id || idx}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border transition-all cursor-pointer ${
                      idx === selectedIdx
                        ? 'border-[#facc15] ring-1 ring-[#facc15]/50'
                        : 'border-zinc-800 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={`${product.title} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5 pr-6">
              <div className="space-y-2">
                <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#facc15]">
                  Catalog Item
                </span>
                <h3 className="text-2xl font-semibold text-zinc-50 leading-tight">
                  {product.title}
                </h3>
              </div>

              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-bold text-[#facc15]">
                  {formatPrice(product.price)}
                </span>
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  {product.price?.currency || 'INR'}
                </span>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-zinc-800/80">
                <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Description
                </span>
                <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-zinc-800/80 text-xs text-zinc-500">
              <div className="flex items-center justify-between">
                <span>Product ID</span>
                <span className="font-mono text-zinc-300">{product._id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Images</span>
                <span className="text-zinc-300">{images.length} uploaded</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Created</span>
                <span className="text-zinc-300">{formatDate(product.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Updated</span>
                <span className="text-zinc-300">{formatDate(product.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const getProductsErrorMessage = (err) => {
  const status = err.response?.status;
  if (status === 401) {
    return 'Please sign in with your seller account to view your catalog.';
  }
  if (status === 403) {
    return 'Seller access required. Please sign in with a seller account.';
  }
  if (err.code === 'ERR_NETWORK') {
    return 'Backend server is unreachable. Please ensure the server is running.';
  }
  return err.response?.data?.message || 'Failed to load seller products.';
};

const Dashboard = () => {
  const { handleGetSellerProduct } = useProduct();
  const sellerProducts =
    useSelector((state) => state.product.sellerProducts) ?? EMPTY_PRODUCTS;

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState('ALL');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleRefresh = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      await handleGetSellerProduct();
    } catch (err) {
      setError(getProductsErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [handleGetSellerProduct]);

  useEffect(() => {
    let isCancelled = false;

    const loadInitialProducts = async () => {
      try {
        await handleGetSellerProduct();
        if (!isCancelled) setError('');
      } catch (err) {
        if (!isCancelled) setError(getProductsErrorMessage(err));
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    loadInitialProducts();

    return () => {
      isCancelled = true;
    };
  }, [handleGetSellerProduct]);

  const availableCurrencies = useMemo(() => {
    const set = new Set(
      sellerProducts
        .map((p) => p?.price?.currency)
        .filter(Boolean)
    );
    return ['ALL', ...Array.from(set)];
  }, [sellerProducts]);

  const totalImagesCount = useMemo(
    () =>
      sellerProducts.reduce(
        (sum, p) => sum + (Array.isArray(p?.images) ? p.images.length : 0),
        0
      ),
    [sellerProducts]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return sellerProducts.filter((product) => {
      const matchesCurrency =
        currencyFilter === 'ALL' || product?.price?.currency === currencyFilter;
      const matchesQuery =
        !query ||
        product?.title?.toLowerCase().includes(query) ||
        product?.description?.toLowerCase().includes(query);
      return matchesCurrency && matchesQuery;
    });
  }, [sellerProducts, searchQuery, currencyFilter]);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans selection:bg-[#facc15] selection:text-zinc-950 antialiased overflow-x-hidden">
      {/* Subtle Ambient Aura */}
      <div
        className="pointer-events-none fixed -top-40 left-1/2 -translate-x-1/2 w-[680px] h-72 bg-[#facc15]/[0.06] blur-[150px] rounded-full"
        aria-hidden="true"
      />

      {/* Minimal Seller Studio Header */}
      <header className="sticky top-0 z-40 bg-[#09090b]/85 backdrop-blur-xl border-b border-zinc-800/80">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#facc15] to-[#ca8a04] flex items-center justify-center shadow-[0_0_20px_rgba(250,204,21,0.22)] transition-transform group-hover:scale-105">
                <svg className="w-4 h-4 text-zinc-950" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <span className="font-bold text-xl tracking-tight text-zinc-50">
                SNITCH<span className="text-[#facc15]">.</span>
              </span>
            </Link>

            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-md bg-[#18181b] border border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Seller Studio
            </span>
          </div>

          <nav className="flex items-center gap-4 sm:gap-6">
            <Link
              to="/"
              className="hidden sm:inline-flex text-xs sm:text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              Storefront
            </Link>

            <Link
              to="/seller/create-product"
              className="px-4 py-2 rounded-xl bg-[#facc15] hover:bg-[#eab308] text-zinc-950 font-semibold text-xs sm:text-sm tracking-wide flex items-center gap-1.5 shadow-[0_0_20px_-4px_rgba(250,204,21,0.35)] transition-all"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>New Product</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-[1200px] mx-auto px-6 lg:px-10 py-10 sm:py-14 space-y-10">
        {/* Page Header + Overview Metrics */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-2">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#facc15]">
              Inventory Overview
            </span>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">
              Seller Dashboard
            </h1>
            <p className="text-sm sm:text-base text-zinc-400 max-w-xl">
              Review all apparel pieces published to your SNITCH seller catalog.
            </p>
          </div>

          {/* Live Summary Cards (derived from sellerProducts) */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-[#121215] border border-zinc-800/90 rounded-xl px-4 py-3.5 min-w-[100px]">
              <span className="block text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                Products
              </span>
              <span className="mt-1 block text-xl sm:text-2xl font-bold text-[#facc15]">
                {sellerProducts.length}
              </span>
            </div>

            <div className="bg-[#121215] border border-zinc-800/90 rounded-xl px-4 py-3.5 min-w-[100px]">
              <span className="block text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                Photos
              </span>
              <span className="mt-1 block text-xl sm:text-2xl font-bold text-zinc-100">
                {totalImagesCount}
              </span>
            </div>

            <div className="bg-[#121215] border border-zinc-800/90 rounded-xl px-4 py-3.5 min-w-[100px]">
              <span className="block text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                Currencies
              </span>
              <span className="mt-1 block text-xl sm:text-2xl font-bold text-zinc-100">
                {Math.max(availableCurrencies.length - 1, 0)}
              </span>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
          <div className="relative w-full sm:max-w-sm">
            <svg
              className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or description..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#121215] border border-zinc-800 hover:border-zinc-700 focus:border-[#facc15] text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
            />
          </div>

          <div className="flex items-center flex-wrap gap-2">
            {availableCurrencies.map((currency) => (
              <button
                key={currency}
                type="button"
                onClick={() => setCurrencyFilter(currency)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase border transition-all cursor-pointer ${
                  currencyFilter === currency
                    ? 'bg-[#facc15] border-[#facc15] text-zinc-950'
                    : 'bg-[#121215] border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                }`}
              >
                {currency === 'ALL' ? 'All Currencies' : currency}
              </button>
            ))}

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              aria-label="Refresh products"
              className="px-3.5 py-2 rounded-xl bg-[#121215] border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              <svg
                className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#facc15]' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm text-red-400">
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-xs font-semibold text-zinc-200 hover:border-[#facc15] transition-colors"
              >
                Sign In
              </Link>
              <button
                type="button"
                onClick={handleRefresh}
                className="px-4 py-2 rounded-lg bg-red-500/20 text-xs font-semibold text-red-300 hover:bg-red-500/30 transition-colors cursor-pointer"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && sellerProducts.length === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-[#121215] border border-zinc-800/80 rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[3/4] bg-[#18181b]" />
                <div className="p-6 space-y-3">
                  <div className="h-5 bg-zinc-800 rounded w-2/3" />
                  <div className="h-4 bg-zinc-800/70 rounded w-full" />
                  <div className="h-4 bg-zinc-800/70 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty Catalog State */}
        {!isLoading && !error && sellerProducts.length === 0 && (
          <div className="bg-[#121215] border border-zinc-800/90 rounded-2xl p-12 text-center max-w-lg mx-auto space-y-5">
            <div className="w-14 h-14 rounded-full bg-[#18181b] border border-zinc-800 text-[#facc15] flex items-center justify-center mx-auto">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-zinc-100">
                No products published yet
              </h2>
              <p className="text-sm text-zinc-400">
                Upload your first clothing drop to start managing inventory in your Seller Studio.
              </p>
            </div>
            <Link
              to="/seller/create-product"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#facc15] hover:bg-[#eab308] text-zinc-950 font-semibold text-sm transition-all shadow-[0_0_20px_-4px_rgba(250,204,21,0.35)]"
            >
              <span>Create First Product</span>
            </Link>
          </div>
        )}

        {/* Empty Filter Result */}
        {!isLoading && sellerProducts.length > 0 && filteredProducts.length === 0 && (
          <div className="bg-[#121215] border border-zinc-800/90 rounded-2xl p-10 text-center space-y-4">
            <p className="text-sm text-zinc-400">
              No products match your current search or currency filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCurrencyFilter('ALL');
              }}
              className="px-4 py-2 rounded-lg bg-[#18181b] border border-zinc-700 text-xs font-semibold text-zinc-200 hover:border-[#facc15] transition-colors cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Products Grid */}
        {filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onInspect={setSelectedProduct}
              />
            ))}
          </div>
        )}
      </main>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          key={selectedProduct._id}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {/* Minimal Footer */}
      <footer className="relative z-10 w-full bg-[#09090b] border-t border-zinc-800/80 py-8 mt-auto">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <span>&copy; 2026 SNITCH. Seller Studio. All rights reserved.</span>
          <span>Luxury Streetwear Commerce</span>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
