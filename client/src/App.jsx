import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import { SettingsProvider } from './SettingsContext.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';
import { About, Contact, NotFound } from './pages/Info.jsx';

const load = () => {
  try { return JSON.parse(localStorage.getItem('bb_cart')) || []; } catch { return []; }
};

export default function App() {
  const [cart, setCart] = useState(load);
  const [toast, setToast] = useState('');
  useEffect(() => localStorage.setItem('bb_cart', JSON.stringify(cart)), [cart]);

  const setQty = (item, qty) => setCart((c) => {
    if (qty < 1) return c.filter((i) => i.id !== item.id);
    return c.some((i) => i.id === item.id) ? c.map((i) => (i.id === item.id ? { ...i, qty } : i)) : [...c, { ...item, qty }];
  });
  const add = (p) => {
    setQty({ id: p.id, name: p.name, price: p.price }, (cart.find((i) => i.id === p.id)?.qty || 0) + 1);
    setToast(p.name + ' added to cart');
    setTimeout(() => setToast(''), 2000);
  };

  return (
    <SettingsProvider>
    <BrowserRouter>
      <Header cart={cart.reduce((n, i) => n + i.qty, 0)} />
      <Routes>
        <Route path="/" element={<Home onAdd={add} />} />
        <Route path="/shop" element={<Shop onAdd={add} />} />
        <Route path="/product/:slug" element={<Product onAdd={add} />} />
        <Route path="/cart" element={<Cart cart={cart} setQty={setQty} />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      <div className={'toast' + (toast ? ' show' : '')}>{toast}</div>
    </BrowserRouter>
    </SettingsProvider>
  );
}
