import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api.js';

const MAX_GALLERY = 5;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 2 * 1024 * 1024;

let rowCounter = 0;
const newRow = () => ({
  key: ++rowCounter,
  sellerId: '',
  price: '',
  stock: '',
  isActive: true
});

const emptyForm = {
  name: '',
  slug: '',
  categoryId: '',
  brand: '',
  weight: '',
  mrp: '',
  shortDescription: '',
  description: '',
  highlights: '',
  ingredients: '',
  shelfLife: '',
  storageInfo: '',
  emoji: '',
  color1: '',
  color2: '',
  isVeg: true,
  isFeatured: false,
  isActive: true
};

function checkFile(file) {
  if (!ALLOWED.includes(file.type)) return 'Sirf JPG, PNG ya WEBP image chuno';
  if (file.size > MAX_SIZE) return 'Har image 2MB se chhoti honi chahiye';
  return '';
}

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [allSellers, setAllSellers] = useState([]);

  // Main image
  const [mainUrl, setMainUrl] = useState(null); // pehle se saved
  const [mainFile, setMainFile] = useState(null); // nayi chuni hui
  const [mainPreview, setMainPreview] = useState(null);
  const [removeMain, setRemoveMain] = useState(false);

  // Gallery
  const [savedGallery, setSavedGallery] = useState([]); // [{Id, ImageUrl}]
  const [removeIds, setRemoveIds] = useState([]);
  const [newGallery, setNewGallery] = useState([]); // [{file, preview}]

  // Seller rows
  const [rows, setRows] = useState([newRow()]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Preview URLs yaad rakho, page chhodte time memory saaf kar do
  const urlsRef = useRef([]);
  function makePreview(file) {
    const url = URL.createObjectURL(file);
    urlsRef.current.push(url);
    return url;
  }
  useEffect(() => {
    return () => urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  // Page khulte hi: categories, sellers, (edit me) product laao
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const [cats, sellers, product] = await Promise.all([
          api('/admin/categories'),
          api('/admin/sellers'),
          isEdit ? api('/admin/products/' + id) : Promise.resolve(null)
        ]);
        if (cancelled) return;

        setCategories(cats);
        setAllSellers(sellers);

        if (product) {
          setForm({
            name: product.Name || '',
            slug: product.Slug || '',
            categoryId: String(product.CategoryId),
            brand: product.Brand || '',
            weight: product.Weight || '',
            mrp: product.Mrp != null ? String(product.Mrp) : '',
            shortDescription: product.ShortDescription || '',
            description: product.Description || '',
            highlights: product.Highlights || '',
            ingredients: product.Ingredients || '',
            shelfLife: product.ShelfLife || '',
            storageInfo: product.StorageInfo || '',
            emoji: product.Emoji || '',
            color1: product.Color1 || '',
            color2: product.Color2 || '',
            isVeg: !!product.IsVeg,
            isFeatured: !!product.IsFeatured,
            isActive: !!product.IsActive
          });
          setMainUrl(product.ImageUrl);
          setSavedGallery(product.gallery || []);
          setRows(
            product.sellers && product.sellers.length
              ? product.sellers.map((s) => ({
                  key: ++rowCounter,
                  sellerId: String(s.SellerId),
                  price: String(s.Price),
                  stock: String(s.Stock),
                  isActive: !!s.IsActive
                }))
              : [newRow()]
          );
        }
      } catch (err) {
        if (!cancelled) setLoadError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  // ----- Main image -----
  function pickMain(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const msg = checkFile(file);
    if (msg) return setError(msg);
    setError('');
    setMainFile(file);
    setMainPreview(makePreview(file));
    setRemoveMain(false);
  }

  function clearMain() {
    setMainFile(null);
    setMainPreview(null);
    if (mainUrl) setRemoveMain(true);
  }

  // ----- Gallery -----
  const keptSaved = savedGallery.filter((g) => !removeIds.includes(g.Id));
  const galleryCount = keptSaved.length + newGallery.length;

  function pickGallery(e) {
    const files = Array.from(e.target.files);
    e.target.value = '';
    if (!files.length) return;

    const room = MAX_GALLERY - galleryCount;
    if (files.length > room) {
      return setError(
        'Gallery me maximum ' + MAX_GALLERY + ' images ho sakti hain (abhi ' + room + ' aur jod sakti ho)'
      );
    }
    for (const f of files) {
      const msg = checkFile(f);
      if (msg) return setError(msg);
    }
    setError('');
    setNewGallery((g) => [...g, ...files.map((f) => ({ file: f, preview: makePreview(f) }))]);
  }

  const removeSaved = (gid) => setRemoveIds((r) => [...r, gid]);
  const removeNew = (index) => setNewGallery((g) => g.filter((_, i) => i !== index));

  // ----- Seller rows -----
  const setRow = (key, field, value) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, [field]: value } : r)));
  const addRow = () => setRows((rs) => [...rs, newRow()]);
  const removeRow = (key) => setRows((rs) => rs.filter((r) => r.key !== key));

  const usedSellerIds = rows.map((r) => r.sellerId).filter(Boolean);
  const mrpNum = Number(form.mrp);
  const shownMain = mainPreview || (removeMain ? null : mainUrl);

  // ----- Save -----
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // Bilkul khaali seller rows ko ignore karo
    const filled = rows.filter((r) => r.sellerId || r.price !== '' || r.stock !== '');

    for (const r of filled) {
      if (!r.sellerId) return fail('Har seller row me seller chuno (ya khaali row hata do)');
      if (r.price === '' || Number(r.price) < 0) return fail('Har seller ki price likho');
      if (r.stock === '' || !Number.isInteger(Number(r.stock)) || Number(r.stock) < 0) {
        return fail('Har seller ka stock poora number likho (0 ya zyada)');
      }
    }

    const body = new FormData();
    [
      'name', 'slug', 'categoryId', 'brand', 'weight', 'mrp',
      'shortDescription', 'description', 'highlights', 'ingredients',
      'shelfLife', 'storageInfo', 'emoji', 'color1', 'color2'
    ].forEach((f) => body.append(f, form[f]));

    body.append('isVeg', String(form.isVeg));
    body.append('isFeatured', String(form.isFeatured));
    body.append('isActive', String(form.isActive));

    body.append(
      'sellers',
      JSON.stringify(
        filled.map((r) => ({
          sellerId: Number(r.sellerId),
          price: Number(r.price),
          stock: Number(r.stock),
          isActive: r.isActive
        }))
      )
    );

    if (mainFile) body.append('image', mainFile);
    if (removeMain) body.append('removeImage', 'true');
    newGallery.forEach((g) => body.append('gallery', g.file));
    if (isEdit && removeIds.length) {
      body.append('removeGalleryIds', JSON.stringify(removeIds));
    }

    setSaving(true);
    try {
      const res = isEdit
        ? await api('/admin/products/' + id, { method: 'PUT', body })
        : await api('/admin/products', { method: 'POST', body });

      if (res.warnings && res.warnings.length) {
        alert(res.message + '\n\nDhyan do: ' + res.warnings.join(', '));
      }
      navigate('/products');
    } catch (err) {
      fail(err.message);
    } finally {
      setSaving(false);
    }
  }

  function fail(message) {
    setError(message);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (loading) return <p>Loading...</p>;
  if (loadError) {
    return (
      <div>
        <div className="alert">{loadError}</div>
        <Link className="btn btn-light" to="/products">← Wapas</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <h2>{isEdit ? 'Edit Product' : 'Add Product'}</h2>
        <Link className="btn btn-light" to="/products">← Wapas</Link>
      </div>

      {error && <div className="alert">{error}</div>}

      <form className="pf" onSubmit={handleSubmit}>
        {/* ---------- 1. Basic info ---------- */}
        <div className="section">
          <h3>1. Basic info</h3>
          <div className="form-grid">
            <div>
              <label>Product ka naam *</label>
              <input
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                maxLength={150}
                placeholder="Jaise: Choco Cookies"
                required
              />
            </div>

            <div>
              <label>Slug (khaali chhodo to naam se ban jayega)</label>
              <input
                value={form.slug}
                onChange={(e) => set('slug', e.target.value)}
                maxLength={150}
                placeholder="Jaise: choco-cookies"
              />
            </div>

            <div>
              <label>Category *</label>
              <select
                value={form.categoryId}
                onChange={(e) => set('categoryId', e.target.value)}
                required
              >
                <option value="">-- Category chuno --</option>
                {categories.map((c) => (
                  <option key={c.Id} value={String(c.Id)}>
                    {c.Name}{c.IsActive ? '' : ' (Inactive)'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Brand</label>
              <input
                value={form.brand}
                onChange={(e) => set('brand', e.target.value)}
                maxLength={100}
                placeholder="Jaise: BihariBrand"
              />
            </div>

            <div>
              <label>Weight / Size</label>
              <input
                value={form.weight}
                onChange={(e) => set('weight', e.target.value)}
                maxLength={30}
                placeholder="Jaise: 120g"
              />
            </div>

            <div>
              <label>MRP (₹) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.mrp}
                onChange={(e) => set('mrp', e.target.value)}
                placeholder="Packet par likha MRP"
                required
              />
            </div>
          </div>

          <div className="checks">
            <label className="check">
              <input
                type="checkbox"
                checked={form.isVeg}
                onChange={(e) => set('isVeg', e.target.checked)}
              />
              Veg
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => set('isFeatured', e.target.checked)}
              />
              Featured (home page par dikhao)
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => set('isActive', e.target.checked)}
              />
              Active (customer ko dikhega)
            </label>
          </div>
        </div>

        {/* ---------- 2. Description ---------- */}
        <div className="section">
          <h3>2. Description</h3>

          <label>Short description (card par ek line)</label>
          <input
            value={form.shortDescription}
            onChange={(e) => set('shortDescription', e.target.value)}
            maxLength={200}
            placeholder="Jaise: Crunchy chocolate chip cookies"
          />

          <label>Description (product page par)</label>
          <textarea
            rows="4"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            maxLength={2000}
          />

          <label>Highlights</label>
          <textarea
            rows="4"
            value={form.highlights}
            onChange={(e) => set('highlights', e.target.value)}
            maxLength={1000}
            placeholder={'Har line ek point:\nReal chocolate chips\nBina preservatives'}
          />
          <div className="hint">Har line ek alag point ban jayegi.</div>

          <label>Ingredients</label>
          <textarea
            rows="3"
            value={form.ingredients}
            onChange={(e) => set('ingredients', e.target.value)}
            maxLength={1000}
            placeholder="Maida, cheeni, chocolate chips..."
          />

          <div className="form-grid">
            <div>
              <label>Shelf life</label>
              <input
                value={form.shelfLife}
                onChange={(e) => set('shelfLife', e.target.value)}
                maxLength={50}
                placeholder="Jaise: 6 months"
              />
            </div>
            <div>
              <label>Storage</label>
              <input
                value={form.storageInfo}
                onChange={(e) => set('storageInfo', e.target.value)}
                maxLength={300}
                placeholder="Thanda aur sukha jagah rakhein"
              />
            </div>
          </div>
        </div>

        {/* ---------- 3. Images ---------- */}
        <div className="section">
          <h3>3. Images</h3>
          <div className="hint">JPG / PNG / WEBP, har image max 2MB. Square (1:1) photo sabse acchi dikhti hai.</div>

          <label>Main image</label>
          <div className="img-box">
            {shownMain ? (
              <>
                <img className="img-preview" src={shownMain} alt="Main" />
                <button type="button" className="btn btn-danger btn-sm" onClick={clearMain}>
                  Image hatao
                </button>
              </>
            ) : (
              <div className="img-preview img-empty">Koi image nahi</div>
            )}
          </div>
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pickMain} />

          <label>Gallery (extra photos, max {MAX_GALLERY})</label>
          <div className="gallery-grid">
            {keptSaved.map((g) => (
              <div className="gal-item" key={'s' + g.Id}>
                <img src={g.ImageUrl} alt="Gallery" />
                <button type="button" onClick={() => removeSaved(g.Id)} title="Hatao">×</button>
              </div>
            ))}
            {newGallery.map((g, i) => (
              <div className="gal-item" key={'n' + i}>
                <img src={g.preview} alt="Nayi" />
                <button type="button" onClick={() => removeNew(i)} title="Hatao">×</button>
              </div>
            ))}
            {galleryCount === 0 && <div className="muted">Abhi koi gallery image nahi.</div>}
          </div>
          {galleryCount < MAX_GALLERY && (
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={pickGallery}
            />
          )}
          <div className="hint">Abhi {galleryCount} / {MAX_GALLERY} images.</div>
        </div>

        {/* ---------- 4. Sellers ---------- */}
        <div className="section">
          <h3>4. Sellers (kaun, kis price aur stock me bech raha hai)</h3>
          <div className="hint">Ek seller ek product me ek hi baar. Seller ki price MRP se zyada ho to warning milegi.</div>

          <div className="table-wrap">
            <table className="seller-table">
              <thead>
                <tr>
                  <th>Seller</th>
                  <th>Price (₹)</th>
                  <th>Stock</th>
                  <th>Active</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const over = r.price !== '' && mrpNum > 0 && Number(r.price) > mrpNum;
                  return (
                    <tr key={r.key}>
                      <td>
                        <select
                          value={r.sellerId}
                          onChange={(e) => setRow(r.key, 'sellerId', e.target.value)}
                        >
                          <option value="">-- Seller chuno --</option>
                          {allSellers.map((s) => (
                            <option
                              key={s.Id}
                              value={String(s.Id)}
                              disabled={
                                usedSellerIds.includes(String(s.Id)) && String(s.Id) !== r.sellerId
                              }
                            >
                              {s.ShopName}{s.IsActive ? '' : ' (Inactive)'}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={r.price}
                          onChange={(e) => setRow(r.key, 'price', e.target.value)}
                        />
                        {over && <div className="warn-text">MRP se zyada</div>}
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={r.stock}
                          onChange={(e) => setRow(r.key, 'stock', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={r.isActive}
                          onChange={(e) => setRow(r.key, 'isActive', e.target.checked)}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => removeRow(r.key)}
                        >
                          Hatao
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <button type="button" className="btn btn-light" onClick={addRow} style={{ marginTop: 12 }}>
            + Seller add karo
          </button>
        </div>

        {/* ---------- 5. Fallback design ---------- */}
        <div className="section">
          <h3>5. Packet design (optional)</h3>
          <div className="hint">Product ki image na ho tabhi customer site par ye emoji wala packet dikhega.</div>
          <div className="form-grid-3">
            <div>
              <label>Emoji</label>
              <input
                value={form.emoji}
                onChange={(e) => set('emoji', e.target.value)}
                maxLength={10}
                placeholder="🍪"
              />
            </div>
            <div>
              <label>Color 1</label>
              <input
                value={form.color1}
                onChange={(e) => set('color1', e.target.value)}
                maxLength={7}
                placeholder="#8b5a2b"
              />
            </div>
            <div>
              <label>Color 2</label>
              <input
                value={form.color2}
                onChange={(e) => set('color2', e.target.value)}
                maxLength={7}
                placeholder="#5e3b17"
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <Link className="btn btn-light" to="/products">Cancel</Link>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? 'Save ho raha hai...' : isEdit ? 'Update Product' : 'Save Product'}
          </button>
        </div>
      </form>
    </div>
  );
}