import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useRealtimeEvents } from '../hooks/useRealtime';
import { formatPrice } from '../utils/currency';

const FALLBACK_IMG = 'https://placehold.co/600x450/f3f4f6/6b7280?text=Sales+Savvy';

export default function StorefrontPage() {
  const { addToCart, openCart } = useAuth();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get('category') || '';
  const urlQuery = searchParams.get('q') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(() => location.state?.welcomeMessage || '');
  const [addingId, setAddingId] = useState(null);

  const [selectedTag, setSelectedTag] = useState('');
  const [searchInput, setSearchInput] = useState(urlQuery);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    Promise.all([
      api.get('/catalog/categories'),
      api.get('/catalog/tags')
    ])
      .then(([catRes, tagRes]) => {
        setCategories(catRes.data || []);
        setTags(tagRes.data || []);
      })
      .catch(() => {});
  }, []);

  const fetchProducts = () => {
    setLoading(true);
    setError('');
    const params = {};
    if (selectedCategory) params.categoryId = selectedCategory;
    if (selectedTag) params.tag = selectedTag;
    if (searchInput.trim()) params.query = searchInput.trim();

    api.get('/catalog/products', { params })
      .then((res) => {
        setProducts(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        setError(getErrorMessage(err, 'Unable to load products from backend API.'));
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, selectedTag, urlQuery]);

  useRealtimeEvents(
    ['PRODUCT_CREATED', 'PRODUCT_UPDATED', 'PRODUCT_DELETED', 'CATEGORY_UPDATED', 'ORDER_CREATED', 'ORDER_STATUS_UPDATED'],
    () => {
      fetchProducts();
    }
  );

  // Live filter locally as user types too, while backend query handles URL/Enter
  const displayedProducts = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    const filtered = q
      ? products.filter(
          (p) =>
            p.name?.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q) ||
            p.sku?.toLowerCase().includes(q) ||
            p.categoryName?.toLowerCase().includes(q) ||
            (p.tags || []).some((t) => t.toLowerCase().includes(q))
        )
      : [...products];

    if (sortBy === 'price-asc') {
      filtered.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      filtered.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }
    return filtered;
  }, [products, searchInput, sortBy]);

  // Dynamically derive featured products from backend data (no hardcoded products)
  const featuredProducts = useMemo(() => {
    const bestsellers = products.filter((p) => (p.tags || []).includes('bestseller') && p.inStock);
    const pool = bestsellers.length >= 2 ? bestsellers : products.filter((p) => p.inStock);
    return pool.slice(0, 4);
  }, [products]);

  const heroSpotlight = featuredProducts[0] || products[0] || null;
  const isFiltered = Boolean(selectedCategory || selectedTag || searchInput.trim());

  const handleCategorySelect = (catId) => {
    const next = new URLSearchParams(searchParams);
    if (catId) next.set('category', String(catId));
    else next.delete('category');
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setSelectedTag('');
    setSearchInput('');
    setSearchParams({});
  };

  const handleAddToCart = async (product) => {
    setAddingId(product.id);
    setToast('');
    try {
      await addToCart(product, 1);
      setToast(`Added "${product.name}" to your bag.`);
      openCart();
    } catch (err) {
      setToast(getErrorMessage(err));
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="bg-white">
      <div className="container py-4">
        {/* Hero Banner */}
        {!isFiltered && (
          <section className="ss-hero-light p-4 p-lg-5 mb-5">
            <div className="row align-items-center g-4">
              <div className="col-lg-7">
                <span className="badge ss-hero-pill rounded-pill px-3 py-2 mb-3">
                  <i className="bi bi-sparkles me-1"></i> New Season Arrivals · Curated SMB Store
                </span>
                <h1 className="display-5 fw-bold text-dark mb-3" style={{ letterSpacing: '-0.025em' }}>
                  Designed for Focus. Built for Everyday Life.
                </h1>
                <p className="lead text-secondary mb-4">
                  Explore studio-grade audio, precision workspace tools, smart home essentials, and
                  minimalist carry gear — backed by real-time stock and fast checkout.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <a href="#catalog" className="btn ss-btn-dark btn-lg rounded-pill px-4">
                    Shop All Products
                  </a>
                  <a href="#featured" className="btn btn-outline-dark btn-lg rounded-pill px-4 bg-white">
                    View Featured
                  </a>
                </div>
                <div className="d-flex flex-wrap gap-4 mt-4 pt-2 text-muted small">
                  <span><i className="bi bi-truck text-primary me-1"></i> Express &amp; Next-Day Shipping</span>
                  <span><i className="bi bi-shield-check text-success me-1"></i> Stripe · Razorpay · PayPal</span>
                  <span><i className="bi bi-arrow-repeat text-dark me-1"></i> Live Inventory Sync</span>
                </div>
              </div>

              <div className="col-lg-5">
                {heroSpotlight ? (
                  <Link to={`/products/${heroSpotlight.id}`} className="text-decoration-none">
                    <div className="ss-card p-3 bg-white">
                      <div className="rounded-3 overflow-hidden bg-light mb-3" style={{ height: 240 }}>
                        <img
                          src={heroSpotlight.imageUrls?.[0] || FALLBACK_IMG}
                          alt={heroSpotlight.name}
                          className="w-100 h-100"
                          style={{ objectFit: 'cover' }}
                        />
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <span className="badge bg-primary-subtle text-primary mb-1">
                            Spotlight · {heroSpotlight.categoryName}
                          </span>
                          <div className="fw-bold text-dark">{heroSpotlight.name}</div>
                        </div>
                        <div className="fs-5 fw-bold text-dark">
                          {formatPrice(heroSpotlight.price)}
                        </div>
                      </div>
                    </div>
                  </Link>
                ) : (
                  <div className="ss-card p-4 bg-white text-center text-muted">
                    <div className="ss-skeleton w-100 mb-3" style={{ height: 220 }} />
                    <div className="ss-skeleton w-50 mx-auto" style={{ height: 20 }} />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {toast && (
          <div className="alert alert-dark alert-dismissible fade show d-flex align-items-center justify-content-between" role="alert">
            <span><i className="bi bi-bag-check-fill text-info me-2"></i>{toast}</span>
            <button type="button" className="btn-close btn-close-white" onClick={() => setToast('')}></button>
          </div>
        )}

        {/* Featured Products Strip */}
        {!isFiltered && !loading && featuredProducts.length > 0 && (
          <section id="featured" className="mb-5">
            <div className="d-flex justify-content-between align-items-end mb-3">
              <div>
                <div className="text-primary small fw-semibold text-uppercase">Curated Highlights</div>
                <h3 className="fw-bold mb-0">Featured Products</h3>
              </div>
              <a href="#catalog" className="text-decoration-none fw-medium small">
                Explore full catalog &rarr;
              </a>
            </div>
            <div className="row g-4">
              {featuredProducts.map((product) => (
                <div key={`feat-${product.id}`} className="col-sm-6 col-lg-3">
                  <ProductCard
                    product={product}
                    adding={addingId === product.id}
                    onAddToCart={handleAddToCart}
                    featured
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Filter & Search Toolbar */}
        <section id="catalog" className="mb-4">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
            <div>
              <div className="text-muted small fw-medium">LIVE STORE CATALOG</div>
              <h3 className="fw-bold mb-0">
                {selectedCategory
                  ? categories.find((c) => String(c.id) === selectedCategory)?.name || 'Category'
                  : 'All Products'}
                {!loading && (
                  <span className="text-muted fs-6 fw-normal ms-2">
                    ({displayedProducts.length} {displayedProducts.length === 1 ? 'item' : 'items'})
                  </span>
                )}
              </h3>
            </div>
            {isFiltered && (
              <button className="btn btn-sm btn-outline-secondary rounded-pill px-3" onClick={resetAllFilters}>
                <i className="bi bi-x-circle me-1"></i>Clear Filters
              </button>
            )}
          </div>

          <div className="ss-card p-3 mb-4">
            <div className="row g-3 align-items-center">
              <div className="col-md-5">
                <div className="input-group">
                  <span className="input-group-text bg-white">
                    <i className="bi bi-search text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Filter by product name, SKU, or tag..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                  />
                  {searchInput && (
                    <button className="btn btn-outline-secondary" onClick={() => setSearchInput('')}>
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="col-md-4">
                <select
                  className="form-select"
                  value={selectedCategory}
                  onChange={(e) => handleCategorySelect(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <select
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {tags.length > 0 && (
              <div className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-3 border-top">
                <span className="small text-muted fw-medium me-1">Popular Tags:</span>
                <button
                  type="button"
                  className={`ss-tag-pill ${selectedTag === '' ? 'active' : ''}`}
                  onClick={() => setSelectedTag('')}
                >
                  All
                </button>
                {tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className={`ss-tag-pill ${selectedTag === tag ? 'active' : ''}`}
                    onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Error State */}
          {error && (
            <div className="alert alert-danger d-flex justify-content-between align-items-center">
              <span><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</span>
              <button className="btn btn-sm btn-outline-danger" onClick={fetchProducts}>
                Retry
              </button>
            </div>
          )}

          {/* Loading Skeletons */}
          {loading ? (
            <div className="row g-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="col-sm-6 col-lg-3">
                  <div className="ss-card p-3 h-100">
                    <div className="ss-skeleton w-100 mb-3" style={{ height: 210 }} />
                    <div className="ss-skeleton w-50 mb-2" style={{ height: 16 }} />
                    <div className="ss-skeleton w-75 mb-2" style={{ height: 20 }} />
                    <div className="ss-skeleton w-100 mb-3" style={{ height: 36 }} />
                    <div className="ss-skeleton w-100" style={{ height: 34 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="ss-card p-5 text-center">
              <i className="bi bi-search fs-1 text-muted"></i>
              <h4 className="mt-3">No matching products found</h4>
              <p className="text-muted">Try adjusting your category, tag, or search term.</p>
              <button className="btn ss-btn-dark rounded-pill px-4" onClick={resetAllFilters}>
                Show All Products
              </button>
            </div>
          ) : (
            <div className="row g-4">
              {displayedProducts.map((product) => (
                <div key={product.id} className="col-sm-6 col-lg-3">
                  <ProductCard
                    product={product}
                    adding={addingId === product.id}
                    onAddToCart={handleAddToCart}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ProductCard({ product, adding, onAddToCart, featured = false }) {
  const img = product.imageUrls?.[0] || FALLBACK_IMG;
  const outOfStock = !product.inStock || product.stockQuantity <= 0;

  return (
    <div className="ss-card ss-product-card h-100 d-flex flex-column">
      <Link to={`/products/${product.id}`} className="ss-product-img-wrap d-block">
        <img src={img} alt={product.name} loading="lazy" />
        {featured && (
          <span className="badge bg-dark position-absolute top-0 start-0 m-2 rounded-pill px-2 py-1">
            Featured
          </span>
        )}
      </Link>

      <div className="p-3 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center gap-1 mb-2">
          <span className="badge bg-light text-secondary border fw-normal">
            {product.categoryName || 'General'}
          </span>
          {outOfStock ? (
            <span className="badge bg-danger-subtle text-danger">Out of Stock</span>
          ) : product.stockQuantity <= 10 ? (
            <span className="badge bg-warning-subtle text-warning-emphasis">
              Only {product.stockQuantity} left
            </span>
          ) : (
            <span className="badge bg-success-subtle text-success">
              In Stock ({product.stockQuantity})
            </span>
          )}
        </div>

        <Link
          to={`/products/${product.id}`}
          className="text-decoration-none text-dark fw-bold mb-1"
          style={{ fontSize: '1.02rem' }}
        >
          {product.name}
        </Link>

        <p className="text-muted small mb-3 flex-grow-1" style={{ lineHeight: 1.45 }}>
          {product.description?.length > 90
            ? product.description.slice(0, 90) + '...'
            : product.description}
        </p>

        {product.tags?.length > 0 && (
          <div className="d-flex flex-wrap gap-1 mb-3">
            {product.tags.slice(0, 3).map((t) => (
              <span key={t} className="badge bg-light text-muted border fw-normal">
                #{t}
              </span>
            ))}
          </div>
        )}

        <div className="d-flex justify-content-between align-items-center pt-2 border-top">
          <div>
            <div className="fs-5 fw-bold text-dark">{formatPrice(product.price)}</div>
          </div>
          <button
            type="button"
            className="btn btn-sm ss-btn-primary rounded-pill px-3 py-2"
            disabled={outOfStock || adding}
            onClick={() => onAddToCart(product)}
          >
            {adding ? (
              <span className="spinner-border spinner-border-sm" />
            ) : (
              <>
                <i className="bi bi-bag-plus me-1"></i>
                {outOfStock ? 'Unavailable' : 'Add to Cart'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
