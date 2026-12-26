import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import ProductSlider from '../components/ProductSlider.jsx';

const features = [['🥗', 'Grocery'], ['🍲', 'Salads'], ['🛒', 'Cart Value'], ['🎧', 'Support']];

// Hero ke static packets (admin ke products se koi lena-dena nahi)
const heroPacks = [
  { c1: '#e8a317', c2: '#b87a0a', em: '🥔', name: 'CHIPS' },
  { c1: '#8b5a2b', c2: '#5e3b17', em: '🍪', name: 'COOKIES' },
  { c1: '#c0392b', c2: '#8e271c', em: '🌶️', name: 'MASALA' },
  { c1: '#2e7d32', c2: '#1b5e20', em: '🌿', name: 'MINT' },
  { c1: '#1565c0', c2: '#0d47a1', em: '🍜', name: 'NOODLES' }
];

function HeroPack({ c1, c2, em, name }) {
  return (
    <svg viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={name}>
      <rect x="14" y="6" width="92" height="14" rx="2" fill={c2} />
      <path d="M16 20H104L109 130H11Z" fill={c1} />
      <rect x="12" y="130" width="96" height="14" rx="2" fill={c2} />
      <rect x="22" y="26" width="8" height="98" fill="#fff" opacity=".22" />
      <rect x="30" y="46" width="60" height="62" rx="10" fill="#fff" opacity=".92" />
      <text x="60" y="80" fontSize="30" textAnchor="middle">{em}</text>
      <text x="60" y="98" fontSize="8.5" fontWeight="700" textAnchor="middle" fill={c1} fontFamily="Poppins,sans-serif">{name}</text>
    </svg>
  );
}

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
            {heroPacks.map((p) => (
              <span className="hp" key={p.name}><HeroPack {...p} /></span>
            ))}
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