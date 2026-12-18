import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api.js';

const emptyForm = {
  id: null,
  name: '',
  shopName: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  gstNumber: '',
  commissionPercent: '0',
  isActive: true
};

export default function SellerList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [form, setForm] = useState(null); // null = modal band
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      setError('');
      setItems(await api('/admin/sellers'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((s) =>
      [s.ShopName, s.Name, s.Phone, s.City]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [items, search]);

  function openAdd() {
    setFormError('');
    setForm({ ...emptyForm });
  }

  function openEdit(s) {
    setFormError('');
    setForm({
      id: s.Id,
      name: s.Name || '',
      shopName: s.ShopName || '',
      phone: s.Phone || '',
      email: s.Email || '',
      address: s.Address || '',
      city: s.City || '',
      state: s.State || '',
      pincode: s.Pincode || '',
      gstNumber: s.GstNumber || '',
      commissionPercent: String(s.CommissionPercent ?? 0),
      isActive: !!s.IsActive
    });
  }

  function closeForm() {
    setForm(null);
  }

  const set = (field, value) => setForm({ ...form, [field]: value });

  async function handleSave(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const body = {
        name: form.name,
        shopName: form.shopName,
        phone: form.phone,
        email: form.email,
        address: form.address,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        gstNumber: form.gstNumber,
        commissionPercent: form.commissionPercent,
        isActive: form.isActive
      };
      if (form.id) {
        await api('/admin/sellers/' + form.id, { method: 'PUT', body });
      } else {
        await api('/admin/sellers', { method: 'POST', body });
      }
      closeForm();
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(s) {
    if (!window.confirm('"' + s.ShopName + '" seller delete karna hai?')) return;
    try {
      await api('/admin/sellers/' + s.Id, { method: 'DELETE' });
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <h2>Sellers</h2>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Seller</button>
      </div>

      <div className="toolbar">
        <input
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Shop, naam, phone and city..."
        />
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="card table-wrap">
        {loading ? (
          <p>Loading...</p>
        ) : filtered.length === 0 ? (
          <p className="muted">
            {items.length === 0 ? 'Abhi koi seller nahi hai.' : 'Koi seller nahi mila.'}
          </p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Shop</th>
                <th>Phone</th>
                <th>City</th>
                <th>Products</th>
                <th>Commission</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.Id}>
                  <td>{s.Id}</td>
                  <td>
                    <b>{s.ShopName}</b>
                    <div className="muted-sm">{s.Name}</div>
                  </td>
                  <td>{s.Phone}</td>
                  <td>{s.City || '-'}</td>
                  <td>{s.ProductCount}</td>
                  <td>{Number(s.CommissionPercent)}%</td>
                  <td>
                    <span className={'badge ' + (s.IsActive ? 'badge-green' : 'badge-grey')}>
                      {s.IsActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="actions">
                    <button className="btn btn-light btn-sm" onClick={() => openEdit(s)}>
                      Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {form && (
        <div className="modal-overlay" onClick={closeForm}>
          <form
            className="modal modal-wide"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
          >
            <h3>{form.id ? 'Edit Seller' : 'Add Seller'}</h3>

            {formError && <div className="alert">{formError}</div>}

            <div className="form-grid">
              <div>
                <label>Seller ka naam *</label>
                <input
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  placeholder="Jaise: Ramesh Kumar"
                  required
                />
              </div>

              <div>
                <label>Shop ka naam *</label>
                <input
                  value={form.shopName}
                  onChange={(e) => set('shopName', e.target.value)}
                  placeholder="Jaise: Kumar General Store"
                  required
                />
              </div>

              <div>
                <label>Phone (10 digit) *</label>
                <input
                  value={form.phone}
                  onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="9876543210"
                  inputMode="numeric"
                  required
                />
              </div>

              <div>
                <label>Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  placeholder="shop@example.com"
                />
              </div>

              <div className="full">
                <label>Address</label>
                <textarea
                  rows="2"
                  value={form.address}
                  onChange={(e) => set('address', e.target.value)}
                  placeholder="Dukaan ka poora pata"
                />
              </div>

              <div>
                <label>City</label>
                <input value={form.city} onChange={(e) => set('city', e.target.value)} />
              </div>

              <div>
                <label>State</label>
                <input value={form.state} onChange={(e) => set('state', e.target.value)} />
              </div>

              <div>
                <label>Pincode</label>
                <input
                  value={form.pincode}
                  onChange={(e) => set('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="800001"
                  inputMode="numeric"
                />
              </div>

              <div>
                <label>GST Number (optional)</label>
                <input
                  value={form.gstNumber}
                  onChange={(e) => set('gstNumber', e.target.value.toUpperCase().slice(0, 15))}
                  placeholder="10ABCDE1234F1Z5"
                />
              </div>

              <div>
                <label>Commission (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.commissionPercent}
                  onChange={(e) => set('commissionPercent', e.target.value)}
                />
              </div>

              <div className="full">
                <label className="check">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => set('isActive', e.target.checked)}
                  />
                  Active (Inactive seller ke products customer ko nahi dikhenge)
                </label>
              </div>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-light" onClick={closeForm}>
                Cancel
              </button>
              <button className="btn btn-primary" disabled={saving}>
                {saving ? 'Save ho raha hai...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}