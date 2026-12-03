import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useProduct } from '../hooks/useProduct';

const MAX_IMAGES = 7;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_DESCRIPTION_LENGTH = 500;

const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥)' },
];

const CreateProduct = () => {
  const { handleCreateProduct } = useProduct();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priceAmount, setPriceAmount] = useState('');
  const [priceCurrency, setPriceCurrency] = useState('INR');
  const [images, setImages] = useState([]);

  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [createdProduct, setCreatedProduct] = useState(null);

  const fileInputRef = useRef(null);
  const previewUrlsRef = useRef([]);

  useEffect(() => {
    previewUrlsRef.current = images.map((item) => item.preview);
  }, [images]);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const activeCurrency =
    CURRENCIES.find((c) => c.code === priceCurrency) || CURRENCIES[0];

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (apiError) setApiError('');
    if (createdProduct) setCreatedProduct(null);
  };

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setErrors((prev) => ({
        ...prev,
        images: `Maximum ${MAX_IMAGES} images allowed per product.`,
      }));
      return;
    }

    const nextItems = [];
    let rejectedReason = '';

    for (const file of incoming) {
      if (!file.type.startsWith('image/')) {
        rejectedReason = 'Only image files (JPG, PNG, WEBP) are supported.';
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        rejectedReason = 'Each image must be 5 MB or smaller.';
        continue;
      }
      if (nextItems.length >= remainingSlots) {
        rejectedReason = `Only ${MAX_IMAGES} images can be uploaded per product.`;
        break;
      }
      nextItems.push({
        id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        preview: URL.createObjectURL(file),
      });
    }

    if (nextItems.length > 0) {
      setImages((prev) => [...prev, ...nextItems]);
      clearFieldError('images');
    }

    if (rejectedReason) {
      setErrors((prev) => ({ ...prev, images: rejectedReason }));
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    setImages((prev) => {
      const target = prev[indexToRemove];
      if (target?.preview) {
        URL.revokeObjectURL(target.preview);
      }
      return prev.filter((_, idx) => idx !== indexToRemove);
    });
    clearFieldError('images');
  };

  const handleReset = () => {
    images.forEach((item) => URL.revokeObjectURL(item.preview));
    setTitle('');
    setDescription('');
    setPriceAmount('');
    setPriceCurrency('INR');
    setImages([]);
    setErrors({});
    setApiError('');
    setCreatedProduct(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Product title is required';
    }
    if (!description.trim()) {
      nextErrors.description = 'Description is required';
    }
    if (!priceAmount.toString().trim()) {
      nextErrors.priceAmount = 'Price amount is required';
    } else if (Number.isNaN(Number(priceAmount)) || Number(priceAmount) <= 0) {
      nextErrors.priceAmount = 'Enter a valid numeric price greater than 0';
    }
    if (!priceCurrency) {
      nextErrors.priceCurrency = 'Currency is required';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setApiError('');
    setCreatedProduct(null);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('priceAmount', priceAmount.toString().trim());
      formData.append('priceCurrency', priceCurrency);
      images.forEach((item) => {
        formData.append('images', item.file);
      });

      const product = await handleCreateProduct(formData);

      images.forEach((item) => URL.revokeObjectURL(item.preview));
      setTitle('');
      setDescription('');
      setPriceAmount('');
      setPriceCurrency('INR');
      setImages([]);
      setErrors({});
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setCreatedProduct(product || { title: title.trim() });
    } catch (err) {
      const status = err.response?.status;
      let message =
        err.response?.data?.errors?.[0]?.msg ||
        err.response?.data?.message ||
        'Unable to publish product. Please try again.';

      if (status === 401) {
        message = 'Please sign in with your seller account to publish products.';
      } else if (status === 403) {
        message = 'Seller access required. Please register or sign in as a seller.';
      } else if (err.code === 'ERR_NETWORK') {
        message = 'Backend server is unreachable. Please ensure the backend server is running.';
      }

      setApiError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans selection:bg-[#facc15] selection:text-zinc-950 antialiased overflow-x-hidden">
      {/* Subtle Ambient Aura */}
      <div
        className="pointer-events-none fixed -top-40 left-1/2 -translate-x-1/2 w-[640px] h-72 bg-[#facc15]/[0.06] blur-[150px] rounded-full"
        aria-hidden="true"
      />

      {/* Minimal Seller Studio Header */}
      <header className="sticky top-0 z-50 bg-[#09090b]/85 backdrop-blur-xl border-b border-zinc-800/80">
        <div className="max-w-[1160px] mx-auto px-6 lg:px-10 h-20 flex items-center justify-between gap-4">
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

          <div className="flex items-center gap-5">
            <Link
              to="/seller/dashboard"
              className="text-xs sm:text-sm font-medium text-zinc-400 hover:text-[#facc15] transition-colors"
            >
              Seller Dashboard
            </Link>

            <Link
              to="/"
              className="text-xs sm:text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              <span>Back to Storefront</span>
            </Link>

            <div
              className="w-8 h-8 rounded-full bg-[#facc15] text-zinc-950 flex items-center justify-center shadow-[0_0_16px_rgba(250,204,21,0.25)]"
              title="Seller Account"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-[1160px] mx-auto px-6 lg:px-10 py-10 sm:py-14 lg:py-16">
        {/* Page Header */}
        <div className="mb-10 sm:mb-12 space-y-2">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#facc15]">
            Catalog Studio
          </span>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">
            New Apparel Drop
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-xl">
            Publish a piece to the SNITCH catalog with clean pricing and up to 7 editorial product photos.
          </p>
        </div>

        {/* Status Banners */}
        {createdProduct && (
          <div className="mb-8 p-4 sm:p-5 rounded-xl bg-[#facc15]/10 border border-[#facc15]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#facc15] text-zinc-950 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-100">
                  Product published to the SNITCH catalog
                </p>
                <p className="text-xs text-zinc-400 mt-0.5">
                  <span className="text-[#facc15] font-medium">{createdProduct.title}</span> is now live in your seller inventory.
                </p>
              </div>
            </div>
            <Link
              to="/"
              className="text-xs font-semibold text-[#facc15] hover:underline shrink-0"
            >
              View Storefront &rarr;
            </Link>
          </div>
        )}

        {apiError && (
          <div className="mb-8 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs sm:text-sm text-red-400 flex items-center gap-3">
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{apiError}</span>
          </div>
        )}

        {/* Two-Column Architectural Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
        >
          {/* Left Column: Product Details */}
          <section className="lg:col-span-6 bg-[#121215] border border-zinc-800/90 rounded-2xl p-6 sm:p-8 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.7)] relative overflow-hidden space-y-7">
            {/* Top Golden Rim Light */}
            <div
              className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#facc15]/30 to-transparent"
              aria-hidden="true"
            />

            {/* 1. Product Title */}
            <div className="space-y-2">
              <label
                htmlFor="product-title"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Product Title
              </label>
              <input
                id="product-title"
                name="title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearFieldError('title');
                }}
                placeholder="Obsidian Heavyweight Boxy Hoodie"
                className={`w-full h-12 px-4 rounded-xl bg-[#18181b] text-zinc-100 placeholder:text-zinc-600 text-sm border transition-all duration-200 outline-none ${
                  errors.title
                    ? 'border-red-500/70 focus:border-red-400'
                    : 'border-zinc-800 hover:border-zinc-700 focus:border-[#facc15] focus:shadow-[0_0_0_1px_#facc15,0_0_18px_-4px_rgba(250,204,21,0.22)]'
                }`}
              />
              {errors.title && (
                <p className="text-xs text-red-400">{errors.title}</p>
              )}
            </div>

            {/* 2. Description */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="product-description"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  Description
                </label>
                <span
                  className={`text-[11px] font-medium ${
                    description.length >= MAX_DESCRIPTION_LENGTH
                      ? 'text-[#facc15]'
                      : 'text-zinc-500'
                  }`}
                >
                  {description.length} / {MAX_DESCRIPTION_LENGTH}
                </span>
              </div>
              <textarea
                id="product-description"
                name="description"
                rows={6}
                maxLength={MAX_DESCRIPTION_LENGTH}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  clearFieldError('description');
                }}
                placeholder="480gsm French terry cotton. Dropped shoulders, boxy cropped silhouette, garment-dyed obsidian wash. Cold machine wash inside out."
                className={`w-full p-4 rounded-xl bg-[#18181b] text-zinc-100 placeholder:text-zinc-600 text-sm leading-relaxed resize-none border transition-all duration-200 outline-none ${
                  errors.description
                    ? 'border-red-500/70 focus:border-red-400'
                    : 'border-zinc-800 hover:border-zinc-700 focus:border-[#facc15] focus:shadow-[0_0_0_1px_#facc15,0_0_18px_-4px_rgba(250,204,21,0.22)]'
                }`}
              />
              {errors.description && (
                <p className="text-xs text-red-400">{errors.description}</p>
              )}
            </div>

            {/* 3. Pricing Row */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              {/* Price Amount */}
              <div className="sm:col-span-7 space-y-2">
                <label
                  htmlFor="product-price"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  Price Amount
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-base font-medium text-[#facc15] select-none pointer-events-none">
                    {activeCurrency.symbol}
                  </span>
                  <input
                    id="product-price"
                    name="priceAmount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={priceAmount}
                    onChange={(e) => {
                      setPriceAmount(e.target.value);
                      clearFieldError('priceAmount');
                    }}
                    placeholder="4999"
                    className={`w-full h-12 pl-10 pr-4 rounded-xl bg-[#18181b] text-zinc-100 placeholder:text-zinc-600 text-sm border transition-all duration-200 outline-none ${
                      errors.priceAmount
                        ? 'border-red-500/70 focus:border-red-400'
                        : 'border-zinc-800 hover:border-zinc-700 focus:border-[#facc15] focus:shadow-[0_0_0_1px_#facc15,0_0_18px_-4px_rgba(250,204,21,0.22)]'
                    }`}
                  />
                </div>
                {errors.priceAmount && (
                  <p className="text-xs text-red-400">{errors.priceAmount}</p>
                )}
              </div>

              {/* Price Currency */}
              <div className="sm:col-span-5 space-y-2">
                <label
                  htmlFor="product-currency"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  Price Currency
                </label>
                <div className="relative">
                  <select
                    id="product-currency"
                    name="priceCurrency"
                    value={priceCurrency}
                    onChange={(e) => {
                      setPriceCurrency(e.target.value);
                      clearFieldError('priceCurrency');
                    }}
                    className="w-full h-12 px-4 pr-10 rounded-xl bg-[#18181b] text-zinc-100 text-sm border border-zinc-800 hover:border-zinc-700 focus:border-[#facc15] focus:shadow-[0_0_0_1px_#facc15,0_0_18px_-4px_rgba(250,204,21,0.22)] outline-none appearance-none cursor-pointer transition-all duration-200"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code} className="bg-[#18181b] text-zinc-100">
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>
              </div>
            </div>
          </section>

          {/* Right Column: Media & Actions */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* 4. Product Images Uploader */}
            <section className="bg-[#121215] border border-zinc-800/90 rounded-2xl p-6 sm:p-8 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.7)] relative overflow-hidden space-y-6">
              <div
                className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#facc15]/30 to-transparent"
                aria-hidden="true"
              />

              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Product Images
                </span>
                <span className="text-xs font-semibold text-[#facc15] tracking-wide">
                  {images.length} / {MAX_IMAGES} images
                </span>
              </div>

              {/* Drag & Drop Dropzone */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  addFiles(e.dataTransfer.files);
                }}
                className={`flex flex-col items-center justify-center gap-3 py-10 px-6 rounded-xl border border-dashed transition-all duration-200 cursor-pointer text-center outline-none focus-visible:border-[#facc15] ${
                  isDragging
                    ? 'border-[#facc15] bg-[#facc15]/[0.06]'
                    : 'border-zinc-700/80 bg-[#18181b]/70 hover:bg-[#18181b] hover:border-zinc-600'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  name="images"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
                <div className="w-12 h-12 rounded-full bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center text-[#facc15]">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-zinc-100">
                    Drop garment imagery here
                  </p>
                  <p className="text-xs text-zinc-400">
                    or click to browse &middot; up to {MAX_IMAGES} high-res photos (max 5 MB each)
                  </p>
                </div>
              </div>

              {errors.images && (
                <p className="text-xs text-red-400">{errors.images}</p>
              )}

              {/* 7-Slot Thumbnail Preview Grid */}
              <div className="grid grid-cols-4 gap-3">
                {Array.from({ length: MAX_IMAGES }).map((_, idx) => {
                  const item = images[idx];

                  if (item) {
                    return (
                      <div
                        key={item.id}
                        className="relative aspect-[3/4] rounded-xl bg-[#18181b] border border-zinc-800 overflow-hidden group"
                      >
                        <img
                          src={item.preview}
                          alt={`Product preview ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />

                        {idx === 0 && (
                          <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#facc15] text-zinc-950 text-[10px] font-bold uppercase tracking-wider shadow">
                            Cover
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage(idx);
                          }}
                          aria-label={`Remove image ${idx + 1}`}
                          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-zinc-950/85 text-zinc-200 border border-zinc-700/80 flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-red-500/90 hover:text-white hover:border-red-400"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        </button>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={`empty-slot-${idx}`}
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label={`Upload image slot ${idx + 1}`}
                      className="aspect-[3/4] rounded-xl bg-[#18181b]/60 border border-zinc-800/70 hover:border-zinc-700 hover:bg-[#18181b] flex items-center justify-center transition-colors cursor-pointer group"
                    >
                      <svg
                        className="w-5 h-5 text-zinc-700 group-hover:text-zinc-500 transition-colors"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Form Actions */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={handleReset}
                disabled={isSubmitting}
                className="h-12 px-6 rounded-xl bg-transparent border border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-[#18181b] hover:border-zinc-700 text-sm font-medium transition-all duration-200 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="h-12 px-8 rounded-xl bg-[#facc15] hover:bg-[#eab308] text-zinc-950 font-semibold text-sm tracking-wide flex items-center justify-center gap-2 shadow-[0_0_24px_-4px_rgba(250,204,21,0.35)] hover:shadow-[0_0_32px_-2px_rgba(250,204,21,0.48)] active:scale-[0.985] transition-all duration-200 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    <span>Publishing...</span>
                  </>
                ) : (
                  <span>Publish Product</span>
                )}
              </button>
            </div>
          </div>
        </form>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 w-full bg-[#09090b] border-t border-zinc-800/80 py-8 mt-auto">
        <div className="max-w-[1160px] mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <span>&copy; 2026 SNITCH. Seller Studio. All rights reserved.</span>
          <span>Luxury Streetwear Commerce</span>
        </div>
      </footer>
    </div>
  );
};

export default CreateProduct;
