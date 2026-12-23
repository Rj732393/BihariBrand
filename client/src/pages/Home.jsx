import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import ProductSlider from '../components/ProductSlider.jsx';
import ProductImage from '../components/ProductImage.jsx';

const features = [['🥗', 'Grocery'], ['🍲', 'Salads'], ['🛒', 'Cart Value'], ['🎧', 'Support']];

export default function Home({ onAdd }) {
  const [data, setData] = useState({ categories: [], featured: [], latest: [] });
  const navigate = useNavigate();
  const [filter, setFilter] = useState({ category: '' });
  const onShow = (next) => { setFilter({ category: '', ...next }); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }); };
  const [list, setList] = useState([]);
  const [error, setError] = useState('');
  const fail = () => setError('Data load nahi hua. Server (node server.js) chalu hai ya nahi, check karein.');

  useEffect(() => { api('/home').then(setData).catch(fail); }, []);
  useEffect(() => {
    let live = true;
    api('/products?' + new URLSearchParams(filter)).then((r) => live && setList(r)).catch(fail);
    return () => { live = false; };
  }, [filter]);

  return (
    <main>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <h1>Tasty Packed <em>Snacks</em></h1>
            <p>Bihar ke mashhoor swaad, seedhe aapke ghar tak.</p>
            <button className="btn" onClick={() => navigate('/shop')}>SHOP NOW</button>
          </div>
          <div className="hero-img">
            {data.latest.slice(0, 4).map((p) => <span className="hp" key={p.id}><ProductImage p={p} /></span>)}
          </div>
        </div>
        <div className="wrap"><div className="features">
          {features.map(([icon, title]) => <div key={title}><span>{icon}</span><b>{title}</b><small>Fresh grocery delivered</small></div>)}
        </div></div>
      </section>

      {error && <p className="wrap sub" style={{ paddingTop: 80 }}>{error}</p>}

      <section className="cats"><div className="wrap">
        <h2 className="title"><i>Certainly Popular</i><span>Shop By Category</span></h2>
        <div className="track">
          {data.categories.map((c) => (
            <div className="cat" key={c.id} onClick={() => onShow({ category: c.slug })}>
              <div className="im">{c.image ? <img src={c.image} alt={c.name} /> : '🛍️'}</div>
              <b>{c.name}</b><small>{c.productCount} Items</small>
            </div>
          ))}
        </div>
      </div></section>

      <section className="wrap sec" id="shop">
        <h2 className="title"><i>Certainly Popular</i><span>Our Products</span></h2>
        <div className="tabs">
          <button className={!filter.category ? 'on' : ''} onClick={() => onShow({})}>ALL</button>
          {data.categories.map((c) => (
            <button key={c.id} className={filter.category === c.slug ? 'on' : ''} onClick={() => onShow({ category: c.slug })}>{c.name}</button>
          ))}
        </div>
        <ProductSlider items={list} onAdd={onAdd} />
      </section>

      <section className="wrap sec">
        <h2 className="title"><i>Customer Favourites</i><span>Top Selling Products</span></h2>
        <ProductSlider items={data.featured} onAdd={onAdd} />
      </section>
    </main>
  );
}
