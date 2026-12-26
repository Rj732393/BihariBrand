import { Link } from 'react-router-dom';
import { useSettings } from '../SettingsContext.jsx';

export default function Footer() {
  const { brand, footer, contact } = useSettings();
  return (
    <footer id="contact">
      <div className="wrap fgrid">
        <div>
          <h4>About Company</h4>
          <Link to="/" className="logo">{brand.icon} {brand.first}<span>{brand.second}</span></Link>
          <p>{footer.about}</p>
          <div className="soc">{footer.social.map((x) => <a key={x.label} href={x.url} target="_blank" rel="noreferrer">{x.label}</a>)}</div>
        </div>
        <div><h4>{footer.linksTitle}</h4>{footer.links.map((l) => <Link key={l.label} to={l.to}>{l.label}</Link>)}</div>
        <div>
          <h4>Contact</h4>
          <p>📞 <b>{contact.phone}</b></p>
          <p>✉ <b>{contact.email}</b></p>
          {contact.address && <p>📍 {contact.address}</p>}
        </div>
      </div>
      <div className="copy">© {new Date().getFullYear()} {footer.copyright}</div>
    </footer>
  );
}
