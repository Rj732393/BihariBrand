import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [status, setStatus] = useState('Checking...');

  // Test: protected admin API (/api/admin/ping) chal rahi hai ya nahi
  useEffect(() => {
    api('/admin/ping')
      .then((d) => setStatus('✅ ' + d.message))
      .catch((e) => setStatus('❌ ' + e.message));
  }, []);

  return (
    <div>
      <h2>Welcome, {user.fullName} 👋</h2>
      <div className="card">
        <b>Backend connection:</b> {status}
      </div>
      <p className="muted">
        Dashboard ke numbers (orders, sales, low stock) hum baad me jodenge.
      </p>
    </div>
  );
}