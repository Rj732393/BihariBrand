import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { poolPromise } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import shopRoutes from './routes/shopRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(cors());
app.use(express.json());

// Upload hui images browser me dikhane ke liye: /uploads/categories/xyz.jpg
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// DB test: har table me kitni rows hain
app.get('/api/db-test', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT
        (SELECT COUNT(*) FROM dbo.Categories)     AS categories,
        (SELECT COUNT(*) FROM dbo.Products)       AS products,
        (SELECT COUNT(*) FROM dbo.Sellers)        AS sellers,
        (SELECT COUNT(*) FROM dbo.ProductSellers) AS productSellers,
        (SELECT COUNT(*) FROM dbo.Users)          AS users
    `);
    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/shop', shopRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('🚀 API running on http://localhost:' + PORT));