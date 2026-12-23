import { Link } from 'react-router-dom';

const links = [['/', 'Home'], ['/shop', 'Shop'], ['/cart', 'Cart'], ['/about', 'About us'], ['/contact', 'Contact us']];

export default function Footer() {
  return (
    <footer id="contact">
      <div className="wrap fgrid">
        <div><h4>About Company</h4><a href="#" className="logo">🍃 Bihari<span>Brand</span></a><p>Bihar ke mashhoor products, seedhe aapke ghar.</p></div>
        <div><h4>Links</h4>{links.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</div>
        <div><h4>Contact</h4><p>📞 <b>1900888123</b></p><p>✉ <b>info@groccery.com</b></p></div>
      </div>
      <div className="copy">© {new Date().getFullYear()} BihariBrand. All rights reserved.</div>
    </footer>
  );
}
