import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Shop({ onAdd }) {
  const [params, setParams] = useSearchParams();
  const [cats, setCats] = useState([]);
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const query = params.toString();
  const set = (key, value) => setParams((p) => { p.set(key, value); return p; });

  useEffect(() => { api('/categories').then(setCats).catch(() => {}); }, []);
  useEffect(() => {
    let live = true;
    setError('');
    api('/products?' + query).then((r) => live && setList(r)).catch(() => live && setError('Products load nahi hue. Server check karein.'));
    return () => { live = false; };
  }, [query]);

  return (
    <main className="wrap page">
      <h1>Shop</h1>
      <div className="filters">
        <input placeholder="Product search karein" value={params.get('q') || ''} onChange={(e) => set('q', e.target.value)} />
        <select value={params.get('category') || ''} onChange={(e) => set('category', e.target.value)}>
          <option value="">All categories</option>
          {cats.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <select value={params.get('sort') || 'new'} onChange={(e) => set('sort', e.target.value)}>
          <option value="new">Newest</option><option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option><option value="name">Name</option>
        </select>
      </div>
      {error && <p>{error}</p>}
      {list?.length === 0 && <p>Koi product nahi mila. Filter badal kar dekhein.</p>}
      <div className="grid">{list?.map((p) => <ProductCard key={p.id} p={p} onAdd={onAdd} />)}</div>
    </main>
  );
}
