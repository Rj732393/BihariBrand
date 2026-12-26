import { Link } from 'react-router-dom';
import { useSettings } from '../SettingsContext.jsx';

export function About() {
  const { about } = useSettings();
  return (
    <main className="wrap page">
      <h1>{about.title}</h1>
      <p>{about.text}</p>
    </main>
  );
}

export function Contact() {
  const { contact } = useSettings();
  const send = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    location.href = 'mailto:' + contact.email + '?subject=' + encodeURIComponent('Message from ' + f.get('name')) + '&body=' + encodeURIComponent(f.get('message'));
  };
  return (
    <main className="wrap page">
      <h1>Contact Us</h1>
      <p>📞 {contact.phone} &nbsp; ✉ {contact.email}</p>
      {contact.address && <p>📍 {contact.address}</p>}
      <form className="stack" onSubmit={send}>
        <input name="name" placeholder="Aapka naam" required />
        <textarea name="message" rows="5" placeholder="Aapka message" required />
        <button className="btn">Email se bhejein</button>
      </form>
    </main>
  );
}

export function NotFound() {
  return <main className="wrap page"><h1>Page nahi mila</h1><Link to="/">Home par jaayein</Link></main>;
}
