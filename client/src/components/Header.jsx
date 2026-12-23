import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

export default function Header({ cart }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const search = (e) => { e.preventDefault(); navigate('/shop?' + new URLSearchParams({ q })); };

  return (
    <>
      <div className="topbar"><div className="wrap">
        <div><Link to="/about">About Us</Link><Link to="/contact">Contact</Link></div>
        <div className="promo-msg">35% Exclusive discount plus free next day delivery</div>
        <div />
      </div></div>
      <header className="header">
        <div className="wrap">
          <Link to="/" className="logo">🍃 Bihari<span>Brand</span></Link>
          <form className="search" onSubmit={search}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." />
            <button aria-label="Search">🔍</button>
          </form>
          <div className="hicons"><Link to="/cart">🛒 Cart (<b>{cart}</b>)</Link></div>
        </div>
        <nav className="nav"><div className="wrap">
          <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
          <ul id="menu" className={open ? 'open' : ''} onClick={() => setOpen(false)}>
            {[['/', 'HOME'], ['/shop', 'SHOP'], ['/about', 'ABOUT'], ['/contact', 'CONTACT']].map(([to, label]) => <li key={to}><NavLink to={to}>{label}</NavLink></li>)}
          </ul>
          <div className="phone">📞 1900888123</div>
        </div></nav>
      </header>
    </>
  );
}
