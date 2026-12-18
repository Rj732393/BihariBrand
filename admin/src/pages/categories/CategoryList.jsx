import { useEffect, useState } from 'react';
import { api } from '../../api.js';

const emptyForm = { id: null, name: '', slug: '', isActive: true };

export default function CategoryList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState(null); // null = modal band
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      setError('');
      const data = await api('/admin/categories');
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setFormError('');
    setForm({ ...emptyForm });
  }

  function openEdit(c) {
    setFormError('');
    setForm({ id: c.Id, name: c.Name, slug: c.Slug, isActive: !!c.IsActive });
  }

  function closeForm() {
    setForm(null);
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const body = {
        name: form.name,
        slug: form.slug,
        isActive: form.isActive
      };
      if (form.id) {
        await api('/admin/categories/' + form.id, { method: 'PUT', body });
      } else {
        await api('/admin/categories', { method: 'POST', body });
      }
      closeForm();
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(c) {
    if (!window.confirm('"' + c.Name + '" category delete karni hai?')) return;
    try {
      await api('/admin/categories/' + c.Id, { method: 'DELETE' });
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <h2>Categories</h2>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Category</button>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="card table-wrap">
        {loading ? (
          <p>Loading...</p>
        ) : items.length === 0 ? (
          <p className="muted">Abhi koi category nahi hai.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Slug</th>
                <th>Products</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.Id}>
                  <td>{c.Id}</td>
                  <td>{c.Name}</td>
                  <td>{c.Slug}</td>
                  <td>{c.ProductCount}</td>
                  <td>
                    <span className={'badge ' + (c.IsActive ? 'badge-green' : 'badge-grey')}>
                      {c.IsActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="actions">
                    <button className="btn btn-light btn-sm" onClick={() => openEdit(c)}>
                      Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c)}>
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
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
          >
            <h3>{form.id ? 'Edit Category' : 'Add Category'}</h3>

            {formError && <div className="alert">{formError}</div>}

            <label>Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Jaise: Chips & Namkeen"
              required
            />

            <label>Slug (khaali chhodo to naam se ban jayega)</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="Jaise: snack"
            />

            <label className="check">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Active (customer ko dikhegi)
            </label>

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