import { sql, poolPromise } from '../config/db.js';

// Har product ka sabse sasta seller (jo Active ho aur stock > 0)
const BEST_SELLER_APPLY = `
  OUTER APPLY (
    SELECT TOP 1 ps.Id AS PsId, ps.Price, ps.Stock, ps.DeliveryDays,
                 s.Id AS SellerId, s.ShopName
    FROM dbo.ProductSellers ps
    JOIN dbo.Sellers s ON s.Id = ps.SellerId
    WHERE ps.ProductId = p.Id
      AND ps.IsActive = 1 AND s.IsActive = 1 AND ps.Stock > 0
    ORDER BY ps.Price ASC, ps.DeliveryDays ASC
  ) b
`;

const LIST_COLUMNS = `
  p.Id, p.Name, p.Slug, p.Brand, p.Weight, p.Mrp, p.ImageUrl, p.Emoji,
  p.Color1, p.Color2, p.IsVeg, p.IsFeatured, p.ReturnDays, p.CodAvailable,
  p.ShortDescription, c.Name AS CategoryName, c.Slug AS CategorySlug,
  b.PsId, b.Price, b.Stock, b.DeliveryDays, b.SellerId, b.ShopName
`;

export async function getCategories() {
  const pool = await poolPromise;
  const r = await pool.request().query(`
    SELECT c.Id, c.Name, c.Slug, c.ImageUrl,
      (SELECT COUNT(*) FROM dbo.Products p
        WHERE p.CategoryId = c.Id AND p.IsActive = 1) AS ProductCount
    FROM dbo.Categories c
    WHERE c.IsActive = 1
    ORDER BY c.Id
  `);
  return r.recordset;
}

export async function getProducts({ category = '', q = '', sort = 'new', featured = false, limit = 40 }) {
  const pool = await poolPromise;
  const orderBy =
    sort === 'price_asc' ? 'CASE WHEN b.Price IS NULL THEN 1 ELSE 0 END, b.Price ASC'
    : sort === 'price_desc' ? 'CASE WHEN b.Price IS NULL THEN 1 ELSE 0 END, b.Price DESC'
    : sort === 'name' ? 'p.Name ASC'
    : 'p.Id DESC';

  const r = await pool
    .request()
    .input('category', sql.VarChar(50), category)
    .input('q', sql.NVarChar(100), q)
    .input('featured', sql.Bit, featured ? 1 : 0)
    .input('limit', sql.Int, limit)
    .query(`
      SELECT TOP (@limit) ${LIST_COLUMNS}
      FROM dbo.Products p
      JOIN dbo.Categories c ON c.Id = p.CategoryId AND c.IsActive = 1
      ${BEST_SELLER_APPLY}
      WHERE p.IsActive = 1
        AND (@category = '' OR c.Slug = @category)
        AND (@q = N'' OR p.Name LIKE N'%' + @q + N'%' OR p.Brand LIKE N'%' + @q + N'%')
        AND (@featured = 0 OR p.IsFeatured = 1)
      ORDER BY ${orderBy}
    `);
  return r.recordset;
}

export async function getBySlug(slug) {
  const pool = await poolPromise;
  const r = await pool
    .request()
    .input('slug', sql.VarChar(150), slug)
    .query(`
      SELECT ${LIST_COLUMNS}, p.Description, p.Highlights, p.Ingredients,
             p.ShelfLife, p.StorageInfo, p.CategoryId
      FROM dbo.Products p
      JOIN dbo.Categories c ON c.Id = p.CategoryId AND c.IsActive = 1
      ${BEST_SELLER_APPLY}
      WHERE p.Slug = @slug AND p.IsActive = 1
    `);
  return r.recordset[0] || null;
}

export async function getGallery(productId) {
  const pool = await poolPromise;
  const r = await pool
    .request()
    .input('id', sql.Int, productId)
    .query('SELECT ImageUrl FROM dbo.ProductImages WHERE ProductId = @id ORDER BY SortOrder, Id');
  return r.recordset;
}

// Saare active sellers (commission, GST, phone yahan nahi jate)
export async function getSellers(productId) {
  const pool = await poolPromise;
  const r = await pool
    .request()
    .input('id', sql.Int, productId)
    .query(`
      SELECT ps.Id AS PsId, s.Id AS SellerId, s.ShopName, s.City,
             ps.Price, ps.Stock, ps.DeliveryDays
      FROM dbo.ProductSellers ps
      JOIN dbo.Sellers s ON s.Id = ps.SellerId
      WHERE ps.ProductId = @id AND ps.IsActive = 1 AND s.IsActive = 1
      ORDER BY CASE WHEN ps.Stock > 0 THEN 0 ELSE 1 END, ps.Price ASC
    `);
  return r.recordset;
}