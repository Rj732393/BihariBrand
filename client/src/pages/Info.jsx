import { Link } from 'react-router-dom';

export function About() {
  return (
    <main className="wrap page">
      <h1>About BihariBrand</h1>
      <p>BihariBrand Bihar ke mashhoor products ko ek jagah laata hai, taaki aap unhe ghar baithe mangwa sakein.</p>
    </main>
  );
}

export function Contact() {
  const send = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    location.href = 'mailto:info@groccery.com?subject=' + encodeURIComponent('Message from ' + f.get('name')) + '&body=' + encodeURIComponent(f.get('message'));
  };
  return (
    <main className="wrap page">
      <h1>Contact Us</h1>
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
