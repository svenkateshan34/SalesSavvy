import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useRealtimeEvents } from '../hooks/useRealtime';
import { formatPrice } from '../utils/currency';

const FALLBACK_IMG = 'https://placehold.co/700x500/f3f4f6/6b7280?text=Sales+Savvy';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart, openCart } = useAuth();

  const [product, setProduct] = useState(null);
  const [activeImg, setActiveImg] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadProduct = () => {
    api.get(`/catalog/products/${id}`)
      .then((res) => {
        setProduct(res.data);
        setActiveImg((prev) => prev || res.data.imageUrls?.[0] || FALLBACK_IMG);
      })
      .catch((err) => setError(getErrorMessage(err, 'Product not found.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setLoading(true);
    setActiveImg('');
    loadProduct();
  }, [id]);

  useRealtimeEvents(
    ['PRODUCT_UPDATED', 'PRODUCT_DELETED', 'ORDER_CREATED', 'ORDER_STATUS_UPDATED'],
    loadProduct
  );

  const handleAddToCart = async () => {
    setError('');
    try {
      await addToCart(product, quantity);
      setFeedback(`Added ${quantity} × "${product.name}" to your shopping bag!`);
      openCart();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || 'Product not found.'}</div>
        <Link to="/" className="btn btn-outline-dark rounded-pill">Back to Storefront</Link>
      </div>
    );
  }

  const images = product.imageUrls?.length ? product.imageUrls : [FALLBACK_IMG];
  const outOfStock = !product.inStock || product.stockQuantity <= 0;

  return (
    <div className="container py-4">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Shop</Link></li>
          {product.categoryName && (
            <li className="breadcrumb-item">
              <Link to={`/?category=${product.categoryId}`}>{product.categoryName}</Link>
            </li>
          )}
          <li className="breadcrumb-item active">{product.name}</li>
        </ol>
      </nav>

      <div className="ss-card p-4">
        <div className="row g-4">
          <div className="col-md-6">
            <div className="rounded-4 overflow-hidden bg-light border mb-3" style={{ height: 400 }}>
              <img
                src={activeImg}
                alt={product.name}
                className="w-100 h-100"
                style={{ objectFit: 'cover' }}
              />
            </div>
            {images.length > 1 && (
              <div className="d-flex gap-2 flex-wrap">
                {images.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImg(url)}
                    className={`p-0 border rounded-3 overflow-hidden ${activeImg === url ? 'border-primary border-2' : ''}`}
                    style={{ width: 72, height: 72 }}
                  >
                    <img src={url} alt="" className="w-100 h-100" style={{ objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="col-md-6 d-flex flex-column">
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="badge bg-primary-subtle text-primary">
                {product.categoryName || 'General'}
              </span>
              <span className="text-muted small">SKU: {product.sku}</span>
            </div>

            <h2 className="fw-bold mb-2">{product.name}</h2>
            <div className="fs-2 fw-bold text-dark mb-3">{formatPrice(product.price)}</div>

            <p className="text-secondary lh-lg mb-4">{product.description}</p>

            <div className="mb-3">
              {!outOfStock ? (
                <span className="badge bg-success-subtle text-success fs-6 px-3 py-2">
                  <i className="bi bi-check-circle me-1"></i>
                  In Stock ({product.stockQuantity} available)
                </span>
              ) : (
                <span className="badge bg-danger-subtle text-danger fs-6 px-3 py-2">
                  <i className="bi bi-x-circle me-1"></i>
                  Currently Out of Stock
                </span>
              )}
            </div>

            {product.tags?.length > 0 && (
              <div className="d-flex flex-wrap gap-2 mb-4">
                {product.tags.map((tag) => (
                  <span key={tag} className="ss-tag-pill">#{tag}</span>
                ))}
              </div>
            )}

            {error && <div className="alert alert-danger">{error}</div>}
            {feedback && (
              <div className="alert alert-success d-flex justify-content-between align-items-center">
                <span><i className="bi bi-check-circle-fill me-2"></i>{feedback}</span>
                <Link to="/cart" className="btn btn-sm btn-success">View Cart</Link>
              </div>
            )}

            <div className="mt-auto d-flex align-items-center gap-3 pt-3 border-top">
              <div className="input-group" style={{ width: 135 }}>
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  -
                </button>
                <input
                  type="number"
                  className="form-control text-center"
                  min={1}
                  max={Math.max(1, product.stockQuantity)}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                />
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stockQuantity || 1, q + 1))}
                >
                  +
                </button>
              </div>

              <button
                className="btn ss-btn-primary btn-lg rounded-pill px-4 flex-grow-1"
                disabled={outOfStock}
                onClick={handleAddToCart}
              >
                <i className="bi bi-bag-plus me-2"></i>
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
