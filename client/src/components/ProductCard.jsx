import { Link } from 'react-router-dom';
import ProductImage from './ProductImage.jsx';

export default function ProductCard({ p, onAdd }) {
  return (
          <div className="prod">
            <div className="im"><ProductImage p={p} /></div>
            <small>{p.weight}</small>
            <h4><Link to={'/product/' + p.slug}>{p.name}</Link></h4>
            <div className="row">
              <span className="pr">{p.inStock ? '₹' + p.price : 'Out of stock'}</span>
              {p.discountPercent > 0 && <small>{p.discountPercent}% off</small>}
            </div>
            <button className="add" disabled={!p.inStock} onClick={() => onAdd(p)}>Add to Cart</button>
          </div>
  );
}
