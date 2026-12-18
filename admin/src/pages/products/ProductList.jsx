import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../api.js';

const money = (n) => '₹' + Number(n);

function priceText(p) {
  if (p.MinPrice == null) return '-';
  if (Number(p.MinPrice) === Number(p.MaxPrice)) return money(p.MinPrice);
  return money(p.MinPrice) + ' – ' + money(p.MaxPrice);
}

function Thumb({ p }) {
  if (p.ImageUrl) return <img className="thumb" src={p.ImageUrl} alt={p.Name} />;
  if (p.Emoji) {
    return (
      <div className="thumb thumb-emoji" style={{ background: p.Color1 || '#f4f6f8' }}>
        {p.Emoji}
      </div>
    );
  }
  return <div className="thumb thumb-empty">No image</div>;
}

function StockBadge({ n }) {
  const stock = Number(n);
  if (stock === 0) return <span className="badge badge-red">Out of stock</span>;
  if (stock < 10) return <span className="badge badge-orange">Low: {stock}</span>;
  return <span>{stock}</span>;
}

export default function ProductList() {
  const [params, setParams] = useSearchParams();
  const categoryId = params.get('category') || ''; // URL se: /products?category=2

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [reloadKey, setReloadKey] = useState(0);

  // Dropdown badalne par URL badlo
  function changeCategory(value) {
    const next = new URLSearchParams(params);
    if (value) next.set('category', value);
    else next.delete('category');
    setParams(next, { replace: true });
  }

  // Categories filter ke liye ek baar
  useEffect(() => {
    api('/admin/categories')
      .then(setCategories)
      .catch(() => {});
  }, []);

  // Products: filter badalte hi (search me thoda ruk ke) dobara laao
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setError('');
        const qs =
          '?search=' + encodeURIComponent(search.trim()) +
          '&categoryId=' + (categoryId || 0) +
          '&status=' + status;
        setItems(await api('/admin/products' + qs));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [search, categoryId, status, reloadKey]);

  async function handleDelete(p) {
    if (!window.confirm('"' + p.Name + '" product delete karna hai?')) return;
    try {
      await api('/admin/products/' + p.Id, { method: 'DELETE' });
      setReloadKey((k) => k + 1);
    } catch (err) {
      alert(err.message);
    }
  }

  const activeCategory = categories.find((c) => String(c.Id) === categoryId);

  return (
    <div>
      <div className="page-head">
        <h2>
          Products
          {activeCategory && <span className="title-tag"> › {activeCategory.Name}</span>}
        </h2>
        <Link
          className="btn btn-primary"
          to={'/products/new' + (categoryId ? '?category=' + categoryId : '')}
        >
          + Add Product
        </Link>
      </div>

      {activeCategory && (
        <div className="filter-note">
          Sirf <b>{activeCategory.Name}</b> category ke products dikh rahe hain.{' '}
          <button className="link-btn" onClick={() => changeCategory('')}>
            Products 
          </button>
        </div>
      )}

      <div className="filters">
        <input
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Product and Brand Name..."
        />
        <select
          className="select-input"
          value={categoryId}
          onChange={(e) => changeCategory(e.target.value)}
        >
          <option value="">Product Categories</option>
          {categories.map((c) => (
            <option key={c.Id} value={String(c.Id)}>{c.Name}</option>
          ))}
        </select>
        <select
          className="select-input"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="card table-wrap">
        {loading ? (
          <p>Loading...</p>
        ) : items.length === 0 ? (
          <p className="muted">Product not Found</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>MRP</th>
                <th>Price</th>
                <th>Sellers</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.Id}>
                  <td>
                    <div className="prod-cell">
                      <Thumb p={p} />
                      <div>
                        <b>
                          <span className={'veg-dot ' + (p.IsVeg ? 'veg' : 'nonveg')} />
                          {p.IsFeatured ? '⭐ ' : ''}
                          {p.Name}
                        </b>
                        <div className="muted-sm">
                          {[p.Brand, p.Weight].filter(Boolean).join(' • ') || '-'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{p.CategoryName}</td>
                  <td>{money(p.Mrp)}</td>
                  <td>{priceText(p)}</td>
                  <td>{p.SellerCount}</td>
                  <td><StockBadge n={p.TotalStock} /></td>
                  <td>
                    <span className={'badge ' + (p.IsActive ? 'badge-green' : 'badge-grey')}>
                      {p.IsActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="actions">
                    <Link className="btn btn-light btn-sm" to={'/products/' + p.Id + '/edit'}>
                      Edit
                    </Link>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}