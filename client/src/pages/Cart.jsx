import { Link } from 'react-router-dom';

export default function Cart({ cart, setQty }) {
  const total = cart.reduce((n, i) => n + i.price * i.qty, 0);
  return (
    <main className="wrap page">
      <h1>Your Cart</h1>
      {!cart.length && <p>Cart khali hai. <Link to="/shop">Shopping shuru karein</Link></p>}
      {cart.map((i) => (
        <div className="line" key={i.id}>
          <b>{i.name}</b>
          <span><button onClick={() => setQty(i, i.qty - 1)}>−</button> {i.qty} <button onClick={() => setQty(i, i.qty + 1)}>+</button></span>
          <span>₹{i.price * i.qty}</span>
          <button onClick={() => setQty(i, 0)}>Remove</button>
        </div>
      ))}
      {cart.length > 0 && <h2>Total: ₹{total}</h2>}
    </main>
  );
}
