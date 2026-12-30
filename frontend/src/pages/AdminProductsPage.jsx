import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';
import { useRealtimeEvents } from '../hooks/useRealtime';
import { formatPrice } from '../utils/currency';

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  description: '',
  price: '',
  stockQuantity: 10,
  categoryId: '',
  tagsText: '',
  imagesText: '',
  active: true
};

const EMPTY_CATEGORY = {
  name: '',
  slug: '',
  description: '',
  imageUrl: '',
  active: true
};

export default function AdminProductsPage() {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [showProductForm, setShowProductForm] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY);
  const [showCategoryForm, setShowCategoryForm] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/admin/products', { params: query.trim() ? { query: query.trim() } : {} }),
        api.get('/admin/categories')
      ]);
      setProducts(prodRes.data || []);
      setCategories(catRes.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [query]);

  useRealtimeEvents(
    ['PRODUCT_CREATED', 'PRODUCT_UPDATED', 'PRODUCT_DELETED', 'CATEGORY_UPDATED', 'ORDER_CREATED', 'ORDER_STATUS_UPDATED'],
    loadData
  );

  const openNewProduct = () => {
    setEditingProductId(null);
    setProductForm({ ...EMPTY_PRODUCT, categoryId: categories[0]?.id || '' });
    setShowProductForm(true);
  };

  const openEditProduct = (p) => {
    setEditingProductId(p.id);
    setProductForm({
      name: p.name,
      sku: p.sku,
      description: p.description || '',
      price: p.price,
      stockQuantity: p.stockQuantity,
      categoryId: p.categoryId || '',
      tagsText: (p.tags || []).join(', '),
      imagesText: (p.imageUrls || []).join('\n'),
      active: p.active
    });
    setShowProductForm(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/admin/uploads/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const existing = productForm.imagesText.trim();
      setProductForm({
        ...productForm,
        imagesText: existing ? `${existing}\n${res.data.url}` : res.data.url
      });
      setMsg('Image uploaded and attached to product.');
    } catch (err) {
      setError(getErrorMessage(err, 'Image upload failed.'));
    } finally {
      setUploading(false);
    }
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    const payload = {
      name: productForm.name,
      sku: productForm.sku,
      description: productForm.description,
      price: Number(productForm.price),
      stockQuantity: Number(productForm.stockQuantity),
      categoryId: productForm.categoryId ? Number(productForm.categoryId) : null,
      tags: productForm.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      imageUrls: productForm.imagesText
        .split(/\r?\n/)
        .map((u) => u.trim())
        .filter(Boolean),
      active: Boolean(productForm.active)
    };

    try {
      if (editingProductId) {
        await api.put(`/admin/products/${editingProductId}`, payload);
        setMsg('Product updated.');
      } else {
        await api.post('/admin/products', payload);
        setMsg('Product created.');
      }
      setShowProductForm(false);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await api.delete(`/admin/products/${id}`);
      setMsg('Product deleted.');
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const openNewCategory = () => {
    setEditingCategoryId(null);
    setCategoryForm(EMPTY_CATEGORY);
    setShowCategoryForm(true);
  };

  const openEditCategory = (c) => {
    setEditingCategoryId(c.id);
    setCategoryForm({
      name: c.name,
      slug: c.slug,
      description: c.description || '',
      imageUrl: c.imageUrl || '',
      active: c.active
    });
    setShowCategoryForm(true);
  };

  const saveCategory = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      if (editingCategoryId) {
        await api.put(`/admin/categories/${editingCategoryId}`, categoryForm);
        setMsg('Category updated.');
      } else {
        await api.post('/admin/categories', categoryForm);
        setMsg('Category created.');
      }
      setShowCategoryForm(false);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const deleteCategory = async (id) => {
    if (!window.confirm('Delete this category? Products in this category will become uncategorized.')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      setMsg('Category deleted.');
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Products &amp; Categories</h2>
          <p className="text-muted mb-0">Manage catalog inventory, pricing, categories, tags, and images</p>
        </div>
        <div className="d-flex gap-2">
          <button
            className={`btn ${tab === 'products' ? 'ss-btn-primary' : 'btn-outline-secondary'} rounded-pill`}
            onClick={() => setTab('products')}
          >
            Products ({products.length})
          </button>
          <button
            className={`btn ${tab === 'categories' ? 'ss-btn-primary' : 'btn-outline-secondary'} rounded-pill`}
            onClick={() => setTab('categories')}
          >
            Categories ({categories.length})
          </button>
        </div>
      </div>

      {msg && <div className="alert alert-success py-2">{msg}</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}

      {tab === 'products' ? (
        <>
          <div className="ss-card p-3 mb-3 d-flex flex-wrap justify-content-between gap-2">
            <input
              type="text"
              className="form-control"
              style={{ maxWidth: 340 }}
              placeholder="Search products by name, SKU, or tag..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="btn ss-btn-primary rounded-pill px-4" onClick={openNewProduct}>
              <i className="bi bi-plus-lg me-1"></i> Add Product
            </button>
          </div>

          {showProductForm && (
            <div className="ss-card p-4 mb-4 border-primary">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">{editingProductId ? 'Edit Product' : 'New Product'}</h5>
                <button className="btn-close" onClick={() => setShowProductForm(false)}></button>
              </div>
              <form onSubmit={saveProduct}>
                <div className="row g-3">
                  <div className="col-md-5">
                    <label className="form-label fw-medium">Product Name *</label>
                    <input
                      className="form-control"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-medium">SKU *</label>
                    <input
                      className="form-control"
                      required
                      value={productForm.sku}
                      onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-medium">Category</label>
                    <select
                      className="form-select"
                      value={productForm.categoryId}
                      onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                    >
                      <option value="">Uncategorized</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-medium">Price (₹) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      className="form-control"
                      required
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-medium">Stock Quantity *</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      required
                      value={productForm.stockQuantity}
                      onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-medium">Tags (comma separated)</label>
                    <input
                      className="form-control"
                      placeholder="wireless, bestseller, audio"
                      value={productForm.tagsText}
                      onChange={(e) => setProductForm({ ...productForm, tagsText: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-medium">Description</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label fw-medium">Image URLs (one per line)</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      placeholder="https://..."
                      value={productForm.imagesText}
                      onChange={(e) => setProductForm({ ...productForm, imagesText: e.target.value })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-medium">Or Upload Image File</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control"
                      disabled={uploading}
                      onChange={handleImageUpload}
                    />
                    <div className="form-check mt-3">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="prodActive"
                        checked={productForm.active}
                        onChange={(e) => setProductForm({ ...productForm, active: e.target.checked })}
                      />
                      <label className="form-check-label" htmlFor="prodActive">
                        Active in Storefront
                      </label>
                    </div>
                  </div>
                </div>
                <div className="d-flex gap-2 mt-3">
                  <button type="submit" className="btn ss-btn-primary rounded-pill px-4">
                    Save Product
                  </button>
                  <button type="button" className="btn btn-outline-secondary rounded-pill" onClick={() => setShowProductForm(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="ss-card p-3">
            {loading ? (
              <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr className="text-muted small">
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Tags</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img
                              src={p.imageUrls?.[0] || 'https://placehold.co/80x80?text=No+Img'}
                              alt=""
                              className="rounded border"
                              style={{ width: 44, height: 44, objectFit: 'cover' }}
                            />
                            <div>
                              <div className="fw-semibold">{p.name}</div>
                              <small className="text-muted">{p.sku}</small>
                            </div>
                          </div>
                        </td>
                        <td>{p.categoryName || '—'}</td>
                        <td className="fw-semibold">{formatPrice(p.price)}</td>
                        <td>
                          <span className={`badge ${p.stockQuantity <= 10 ? 'bg-warning-subtle text-warning-emphasis' : 'bg-light text-dark border'}`}>
                            {p.stockQuantity}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {(p.tags || []).slice(0, 3).map((t) => (
                              <span key={t} className="badge bg-light text-primary border">#{t}</span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${p.active ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                            {p.active ? 'Active' : 'Hidden'}
                          </span>
                        </td>
                        <td className="text-end">
                          <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEditProduct(p)}>
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => deleteProduct(p.id)}>
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="d-flex justify-content-end mb-3">
            <button className="btn ss-btn-primary rounded-pill px-4" onClick={openNewCategory}>
              <i className="bi bi-plus-lg me-1"></i> Add Category
            </button>
          </div>

          {showCategoryForm && (
            <div className="ss-card p-4 mb-4">
              <h5 className="fw-bold mb-3">{editingCategoryId ? 'Edit Category' : 'New Category'}</h5>
              <form onSubmit={saveCategory}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-medium">Name *</label>
                    <input
                      className="form-control"
                      required
                      value={categoryForm.name}
                      onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-medium">Slug (optional)</label>
                    <input
                      className="form-control"
                      value={categoryForm.slug}
                      onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-medium">Description</label>
                    <input
                      className="form-control"
                      value={categoryForm.description}
                      onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                    />
                  </div>
                </div>
                <div className="d-flex gap-2 mt-3">
                  <button type="submit" className="btn ss-btn-primary rounded-pill px-4">Save Category</button>
                  <button type="button" className="btn btn-outline-secondary rounded-pill" onClick={() => setShowCategoryForm(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="ss-card p-3">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr className="text-muted small">
                    <th>Name</th>
                    <th>Slug</th>
                    <th>Description</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((c) => (
                    <tr key={c.id}>
                      <td className="fw-semibold">{c.name}</td>
                      <td className="text-muted font-monospace small">{c.slug}</td>
                      <td className="text-muted small">{c.description}</td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEditCategory(c)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => deleteCategory(c.id)}>
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
