import { sql, poolPromise } from '../config/db.js';

// Admin ne kuch na badla ho to ye default dikhega
export const DEFAULTS = {
  brand: { icon: '🍃', first: 'Bihari', second: 'Brand' },
  topbar: { message: '35% Exclusive discount plus free next day delivery', links: [{ label: 'About Us', to: '/about' }, { label: 'Contact', to: '/contact' }] },
  menu: [{ label: 'HOME', to: '/' }, { label: 'SHOP', to: '/shop' }, { label: 'ABOUT', to: '/about' }, { label: 'CONTACT', to: '/contact' }],
  contact: { phone: '1900888123', email: 'info@groccery.com', address: '' },
  hero: { title: 'Tasty Packed', highlight: 'Snacks', text: 'Bihar ke mashhoor swaad, seedhe aapke ghar tak.', button: 'SHOP NOW' },
  features: [
    { icon: '🥗', title: 'Grocery', text: 'Fresh grocery delivered' },
    { icon: '🍲', title: 'Salads', text: 'Fresh grocery delivered' },
    { icon: '🛒', title: 'Cart Value', text: 'Fresh grocery delivered' },
    { icon: '🎧', title: 'Support', text: 'Fresh grocery delivered' }
  ],
  about: { title: 'About BihariBrand', text: 'BihariBrand Bihar ke mashhoor products ko ek jagah laata hai, taaki aap unhe ghar baithe mangwa sakein.' },
  footer: {
    about: 'Bihar ke mashhoor products, seedhe aapke ghar.',
    linksTitle: 'Links',
    links: [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: 'Cart', to: '/cart' }, { label: 'About us', to: '/about' }, { label: 'Contact us', to: '/contact' }],
    social: [],
    copyright: 'BihariBrand. All rights reserved.'
  }
};

let ready;
function ensureTable() {
  ready ??= poolPromise.then((pool) =>
    pool.request().query(`
      IF OBJECT_ID('dbo.SiteSettings') IS NULL
        CREATE TABLE dbo.SiteSettings (Id INT PRIMARY KEY, Data NVARCHAR(MAX) NOT NULL, UpdatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME())
    `)
  );
  return ready;
}

const merge = (base, saved) =>
  Object.fromEntries(Object.keys(base).map((k) => [k,
    base[k] && !Array.isArray(base[k]) && typeof base[k] === 'object' ? { ...base[k], ...(saved?.[k] || {}) } : saved?.[k] ?? base[k]]));

export async function getSettings() {
  await ensureTable();
  const pool = await poolPromise;
  const r = await pool.request().query('SELECT Data FROM dbo.SiteSettings WHERE Id = 1');
  let saved = {};
  try { saved = JSON.parse(r.recordset[0]?.Data || '{}'); } catch { saved = {}; }
  return merge(DEFAULTS, saved);
}

export async function saveSettings(data) {
  await ensureTable();
  const pool = await poolPromise;
  await pool.request().input('d', sql.NVarChar(sql.MAX), JSON.stringify(data)).query(`
    MERGE dbo.SiteSettings AS t USING (SELECT 1 AS Id) AS s ON t.Id = s.Id
    WHEN MATCHED THEN UPDATE SET Data = @d, UpdatedAt = SYSUTCDATETIME()
    WHEN NOT MATCHED THEN INSERT (Id, Data) VALUES (1, @d);
  `);
}
