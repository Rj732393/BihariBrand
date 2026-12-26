import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CategoryList from './pages/categories/CategoryList.jsx';
import SellerList from './pages/sellers/SellerList.jsx';
import ProductList from './pages/products/ProductList.jsx';
import ProductForm from './pages/products/ProductForm.jsx';
import Settings from './pages/Settings.jsx';

function ComingSoon({ title }) {
  return (
    <div>
      <h2>{title}</h2>
      <p className="muted">Ye page agle step me banega.</p>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/categories" element={<CategoryList />} />
        <Route path="/products" element={<ProductList />} />
        <Route path="/products/new" element={<ProductForm />} />
        <Route path="/products/:id/edit" element={<ProductForm />} />
        <Route path="/sellers" element={<SellerList />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/orders" element={<ComingSoon title="Orders" />} />
        <Route path="/customers" element={<ComingSoon title="Customers" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}