import { useState } from 'react';
import { useSettings } from '../SettingsContext.jsx';
import { Link, NavLink, useNavigate } from 'react-router-dom';

export default function Header({ cart }) {
  const s = useSettings();
  const logo = <>{s.brand.icon} {s.brand.first}<span>{s.brand.second}</span></>;
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const search = (e) => { e.preventDefault(); navigate('/shop?' + new URLSearchParams({ q })); };

  return (
    <>
      <div className="topbar"><div className="wrap">
        <div>{s.topbar.links.map((l) => <Link key={l.label} to={l.to}>{l.label}</Link>)}</div>
        <div className="promo-msg">{s.topbar.message}</div>
        <div />
      </div></div>
      <header className="header">
        <div className="wrap">
          <Link to="/" className="logo">{logo}</Link>
          <form className="search" onSubmit={search}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." />
            <button aria-label="Search">🔍</button>
          </form>
          <div className="hicons"><Link to="/cart">🛒 Cart (<b>{cart}</b>)</Link></div>
        </div>
        <nav className="nav"><div className="wrap">
          <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
          <ul id="menu" className={open ? 'open' : ''} onClick={() => setOpen(false)}>
            {s.menu.map(({ to, label }) => <li key={to}><NavLink to={to}>{label}</NavLink></li>)}
          </ul>
          <div className="phone">📞 {s.contact.phone}</div>
        </div></nav>
      </header>
    </>
  );
}
