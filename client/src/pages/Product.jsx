import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import ProductImage from '../components/ProductImage.jsx';
import ProductSlider from '../components/ProductSlider.jsx';

export default function Product({ onAdd }) {
  const { slug } = useParams();
  const [p, setP] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    setP(null); setError(''); window.scrollTo(0, 0);
    api('/products/' + slug).then((r) => live && setP(r)).catch(() => live && setError('Product load nahi hua.'));
    return () => { live = false; };
  }, [slug]);

  if (!p) return <main className="wrap page"><p>{error || 'Loading...'}</p></main>;
  return (
    <main className="wrap page">
      <div className="detail">
        <div className="im"><ProductImage p={p} /></div>
        <div>
          <h1>{p.name}</h1>
          <p>{p.brand} {p.weight}</p>
          {p.soldBy && <p>Sold by: <b>{p.soldBy.shopName}</b></p>}
          <h2>{p.inStock ? '₹' + p.price : 'Out of stock'} {p.discountPercent > 0 && <del>₹{p.mrp}</del>}</h2>
          {p.delivery && <p>Delivery: {p.delivery.label}</p>}
          <p>{p.description || p.shortDescription}</p>
          <ul>{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
          <button className="btn" disabled={!p.inStock} onClick={() => onAdd(p)}>Add to Cart</button>
        </div>
      </div>
      <h2>Similar products</h2>
      <ProductSlider items={p.similar} onAdd={onAdd} />
    </main>
  );
}
