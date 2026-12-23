import { useRef } from 'react';
import ProductCard from './ProductCard.jsx';

export default function ProductSlider({ items, onAdd }) {
  const track = useRef(null);
  const move = (dir) => track.current.scrollBy({ left: dir * track.current.clientWidth * 0.6, behavior: 'smooth' });
  if (!items.length) return <p className="sub">Is section me abhi koi product nahi hai.</p>;

  return (
    <div className="slider-wrap">
      <button className="arrow l" onClick={() => move(-1)}>‹</button>
      <div className="track products" ref={track}>
        {items.map((p) => (
          <ProductCard key={p.id} p={p} onAdd={onAdd} />
        ))}
      </div>
      <button className="arrow r" onClick={() => move(1)}>›</button>
    </div>
  );
}
