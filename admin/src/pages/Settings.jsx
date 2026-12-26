import '../settings.css';
import { useEffect, useState } from 'react';
import { api } from '../api.js';

const blank = { link: { label: '', to: '/' }, feature: { icon: '⭐', title: '', text: '' }, social: { label: '', url: '' } };

function Field({ label, children }) {
  return <label className="sf"><span>{label}</span>{children}</label>;
}

export default function Settings() {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { api('/admin/settings').then(setS).catch((e) => setMsg(e.message)); }, []);
  if (!s) return <div><h2>Site Settings</h2><p className="muted">{msg || 'Loading...'}</p></div>;

  const set = (sec, key, val) => setS({ ...s, [sec]: { ...s[sec], [key]: val } });
  const text = (sec, key, label, area) => (
    <Field label={label}>
      {area
        ? <textarea rows="3" value={s[sec][key] ?? ''} onChange={(e) => set(sec, key, e.target.value)} />
        : <input value={s[sec][key] ?? ''} onChange={(e) => set(sec, key, e.target.value)} />}
    </Field>
  );

  // Links ya features jaisi list: add, edit, remove
  const list = (get, put, kind, cols) => (
    <div>
      {get().map((row, i) => (
        <div className="srow" key={i}>
          {cols.map(([k, ph]) => (
            <input key={k} placeholder={ph} value={row[k] ?? ''}
              onChange={(e) => put(get().map((r, j) => (j === i ? { ...r, [k]: e.target.value } : r)))} />
          ))}
          <button type="button" className="btn btn-danger btn-sm" onClick={() => put(get().filter((_, j) => j !== i))}>✕</button>
        </div>
      ))}
      <button type="button" className="btn btn-light btn-sm" onClick={() => put([...get(), { ...blank[kind] }])}>+ Add</button>
    </div>
  );

  async function save() {
    setSaving(true); setMsg('');
    try { setS(await api('/admin/settings', { method: 'PUT', body: s })); setMsg('Saved ✅ Client site refresh karne par badlav dikhega.'); }
    catch (e) { setMsg(e.message); }
    setSaving(false);
  }

  return (
    <div className="settings">
      <div className="page-head">
        <h2>Site Settings</h2>
        <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save All'}</button>
      </div>
      {msg && <div className="alert">{msg}</div>}

      <section className="card"><h3>Logo</h3><div className="sgrid">
        {text('brand', 'icon', 'Icon / emoji')}{text('brand', 'first', 'Naam (pehla hissa)')}{text('brand', 'second', 'Naam (rangeen hissa)')}
      </div></section>

      <section className="card"><h3>Top bar</h3>
        {text('topbar', 'message', 'Offer message')}
        <p className="muted-sm">Left side links</p>
        {list(() => s.topbar.links, (v) => set('topbar', 'links', v), 'link', [['label', 'Naam'], ['to', '/page']])}
      </section>

      <section className="card"><h3>Header menu</h3>
        {list(() => s.menu, (v) => setS({ ...s, menu: v }), 'link', [['label', 'Naam'], ['to', '/page']])}
      </section>

      <section className="card"><h3>Contact details</h3><div className="sgrid">
        {text('contact', 'phone', 'Phone')}{text('contact', 'email', 'Email')}{text('contact', 'address', 'Address', true)}
      </div></section>

      <section className="card"><h3>Home page hero</h3><div className="sgrid">
        {text('hero', 'title', 'Heading')}{text('hero', 'highlight', 'Heading ka rangeen shabd')}{text('hero', 'button', 'Button text')}{text('hero', 'text', 'Description', true)}
      </div></section>

      <section className="card"><h3>Home features (4 boxes)</h3>
        {list(() => s.features, (v) => setS({ ...s, features: v }), 'feature', [['icon', 'Icon'], ['title', 'Title'], ['text', 'Text']])}
      </section>

      <section className="card"><h3>About page</h3><div className="sgrid">
        {text('about', 'title', 'Title')}{text('about', 'text', 'Text', true)}
      </div></section>

      <section className="card"><h3>Footer</h3>
        {text('footer', 'about', 'Company ka chhota intro', true)}
        {text('footer', 'linksTitle', 'Links column ka title')}
        {list(() => s.footer.links, (v) => set('footer', 'links', v), 'link', [['label', 'Naam'], ['to', '/page']])}
        <p className="muted-sm">Social links (poora URL, jaise https://facebook.com/...)</p>
        {list(() => s.footer.social, (v) => set('footer', 'social', v), 'social', [['label', 'Naam (Facebook)'], ['url', 'https://...']])}
        {text('footer', 'copyright', 'Copyright text (saal apne aap lagega)')}
      </section>

      <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save All'}</button>
    </div>
  );
}
