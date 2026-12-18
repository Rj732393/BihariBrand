import { sql, poolPromise } from '../config/db.js';

// Product ke saare fields ek jagah bind karo
function bindProduct(request, d) {
  return request
    .input('categoryId', sql.Int, d.categoryId)
    .input('name', sql.NVarChar(150), d.name)
    .input('slug', sql.VarChar(150), d.slug)
    .input('brand', sql.NVarChar(100), d.brand)
    .input('description', sql.NVarChar(2000), d.description)
    .input('shortDescription', sql.NVarChar(200), d.shortDescription)
    .input('highlights', sql.NVarChar(1000), d.highlights)
    .input('ingredients', sql.NVarChar(1000), d.ingredients)
    .input('shelfLife', sql.NVarChar(50), d.shelfLife)
    .input('storageInfo', sql.NVarChar(300), d.storageInfo)
    .input('weight', sql.NVarChar(30), d.weight)
    .input('mrp', sql.Decimal(10, 2), d.mrp)
    .input('imageUrl', sql.NVarChar(300), d.imageUrl)
    .input('emoji', sql.NVarChar(10), d.emoji)
    .input('color1', sql.VarChar(7), d.color1)
    .input('color2', sql.VarChar(7), d.color2)
    .input('isVeg', sql.Bit, d.isVeg)
    .input('isFeatured', sql.Bit, d.isFeatured)
    .input('isActive', sql.Bit, d.isActive);
}

function insertSeller(tx, productId, s) {
  return new sql.Request(tx)
    .input('productId', sql.Int, productId)
    .input('sellerId', sql.Int, s.sellerId)
    .input('price', sql.Decimal(10, 2), s.price)
    .input('stock', sql.Int, s.stock)
    .input('isActive', sql.Bit, s.isActive)
    .query(`
      INSERT INTO dbo.ProductSellers (ProductId, SellerId, Price, Stock, IsActive)
      VALUES (@productId, @sellerId, @price, @stock, @isActive)
    `);
}

function insertGallery(tx, productId, url, order) {
  return new sql.Request(tx)
    .input('productId', sql.Int, productId)
    .input('url', sql.NVarChar(300), url)
    .input('order', sql.Int, order)
    .query(`
      INSERT INTO dbo.ProductImages (ProductId, ImageUrl, SortOrder)
      VALUES (@productId, @url, @order)
    `);
}

// ---------- Padhne wale ----------

export async function getAll({ search = '', categoryId = 0, status = 'all' } = {}) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('search', sql.NVarChar(100), search)
    .input('categoryId', sql.Int, categoryId)
    .input('status', sql.VarChar(10), status)
    .query(`
      SELECT p.Id, p.CategoryId, c.Name AS CategoryName, p.Name, p.Slug, p.Brand,
             p.Weight, p.Mrp, p.ImageUrl, p.Emoji, p.Color1, p.Color2,
             p.IsVeg, p.IsFeatured, p.IsActive,
             (SELECT COUNT(*) FROM dbo.ProductSellers ps
               WHERE ps.ProductId = p.Id) AS SellerCount,
             (SELECT MIN(ps.Price) FROM dbo.ProductSellers ps
               WHERE ps.ProductId = p.Id AND ps.IsActive = 1) AS MinPrice,
             (SELECT MAX(ps.Price) FROM dbo.ProductSellers ps
               WHERE ps.ProductId = p.Id AND ps.IsActive = 1) AS MaxPrice,
             (SELECT ISNULL(SUM(ps.Stock), 0) FROM dbo.ProductSellers ps
               WHERE ps.ProductId = p.Id AND ps.IsActive = 1) AS TotalStock
      FROM dbo.Products p
      JOIN dbo.Categories c ON c.Id = p.CategoryId
      WHERE (@search = N'' OR p.Name LIKE N'%' + @search + N'%'
                           OR p.Brand LIKE N'%' + @search + N'%')
        AND (@categoryId = 0 OR p.CategoryId = @categoryId)
        AND (@status = 'all'
             OR (@status = 'active' AND p.IsActive = 1)
             OR (@status = 'inactive' AND p.IsActive = 0))
      ORDER BY p.Id DESC
    `);
  return result.recordset;
}

export async function getById(id) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query(`
      SELECT p.Id, p.CategoryId, c.Name AS CategoryName, p.Name, p.Slug, p.Brand,
             p.Description, p.ShortDescription, p.Highlights, p.Ingredients,
             p.ShelfLife, p.StorageInfo, p.Weight, p.Mrp, p.ImageUrl,
             p.Emoji, p.Color1, p.Color2, p.IsVeg, p.IsFeatured, p.IsActive,
             p.CreatedAt, p.UpdatedAt
      FROM dbo.Products p
      JOIN dbo.Categories c ON c.Id = p.CategoryId
      WHERE p.Id = @id
    `);
  return result.recordset[0] || null;
}

export async function getSellers(productId) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('productId', sql.Int, productId)
    .query(`
      SELECT ps.Id, ps.SellerId, s.ShopName, s.IsActive AS SellerActive,
             ps.Price, ps.Stock, ps.IsActive
      FROM dbo.ProductSellers ps
      JOIN dbo.Sellers s ON s.Id = ps.SellerId
      WHERE ps.ProductId = @productId
      ORDER BY ps.Price
    `);
  return result.recordset;
}

export async function getGallery(productId) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('productId', sql.Int, productId)
    .query(`
      SELECT Id, ImageUrl, SortOrder
      FROM dbo.ProductImages
      WHERE ProductId = @productId
      ORDER BY SortOrder, Id
    `);
  return result.recordset;
}

// ---------- Checks ----------

export async function slugExists(slug, excludeId = 0) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('slug', sql.VarChar(150), slug)
    .input('id', sql.Int, excludeId)
    .query('SELECT Id FROM dbo.Products WHERE Slug = @slug AND Id <> @id');
  return result.recordset.length > 0;
}

export async function categoryExists(id) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT Id FROM dbo.Categories WHERE Id = @id');
  return result.recordset.length > 0;
}

// Diye gaye seller ids me se kitne database me hain
export async function countSellersByIds(ids) {
  if (!ids.length) return 0;
  const pool = await poolPromise;
  const request = pool.request();
  const names = ids.map((id, i) => {
    request.input('s' + i, sql.Int, id);
    return '@s' + i;
  });
  const result = await request.query(
    `SELECT COUNT(*) AS total FROM dbo.Sellers WHERE Id IN (${names.join(',')})`
  );
  return result.recordset[0].total;
}

export async function countOrders(productId) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('id', sql.Int, productId)
    .query('SELECT COUNT(*) AS total FROM dbo.OrderItems WHERE ProductId = @id');
  return result.recordset[0].total;
}

// ---------- Likhne wale (transaction: ya sab save, ya kuch nahi) ----------

export async function create(d, sellers, galleryUrls) {
  const pool = await poolPromise;
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    const ins = await bindProduct(new sql.Request(tx), d).query(`
      INSERT INTO dbo.Products
        (CategoryId, Name, Slug, Brand, Description, ShortDescription, Highlights,
         Ingredients, ShelfLife, StorageInfo, Weight, Mrp, ImageUrl, Emoji,
         Color1, Color2, IsVeg, IsFeatured, IsActive)
      OUTPUT INSERTED.Id
      VALUES
        (@categoryId, @name, @slug, @brand, @description, @shortDescription, @highlights,
         @ingredients, @shelfLife, @storageInfo, @weight, @mrp, @imageUrl, @emoji,
         @color1, @color2, @isVeg, @isFeatured, @isActive)
    `);
    const productId = ins.recordset[0].Id;

    for (const s of sellers) {
      await insertSeller(tx, productId, s);
    }
    for (let i = 0; i < galleryUrls.length; i++) {
      await insertGallery(tx, productId, galleryUrls[i], i + 1);
    }

    await tx.commit();
    return productId;
  } catch (err) {
    try { await tx.rollback(); } catch (e) { /* ignore */ }
    throw err;
  }
}

export async function update(id, d, sellers, removeGalleryIds, newGalleryUrls) {
  const pool = await poolPromise;
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    // 1) Product ki basic info
    await bindProduct(new sql.Request(tx).input('id', sql.Int, id), d).query(`
      UPDATE dbo.Products
      SET CategoryId = @categoryId, Name = @name, Slug = @slug, Brand = @brand,
          Description = @description, ShortDescription = @shortDescription,
          Highlights = @highlights, Ingredients = @ingredients,
          ShelfLife = @shelfLife, StorageInfo = @storageInfo, Weight = @weight,
          Mrp = @mrp, ImageUrl = @imageUrl, Emoji = @emoji,
          Color1 = @color1, Color2 = @color2, IsVeg = @isVeg,
          IsFeatured = @isFeatured, IsActive = @isActive, UpdatedAt = GETDATE()
      WHERE Id = @id
    `);

    // 2) Sellers: pehle se hai to update, nahi hai to insert
    const existing = (
      await new sql.Request(tx)
        .input('pid', sql.Int, id)
        .query('SELECT Id, SellerId FROM dbo.ProductSellers WHERE ProductId = @pid')
    ).recordset;
    const rowBySeller = new Map(existing.map((r) => [r.SellerId, r.Id]));
    const keep = new Set();

    for (const s of sellers) {
      keep.add(s.sellerId);
      if (rowBySeller.has(s.sellerId)) {
        await new sql.Request(tx)
          .input('rowId', sql.Int, rowBySeller.get(s.sellerId))
          .input('price', sql.Decimal(10, 2), s.price)
          .input('stock', sql.Int, s.stock)
          .input('isActive', sql.Bit, s.isActive)
          .query(`
            UPDATE dbo.ProductSellers
            SET Price = @price, Stock = @stock, IsActive = @isActive, UpdatedAt = GETDATE()
            WHERE Id = @rowId
          `);
      } else {
        await insertSeller(tx, id, s);
      }
    }

    // 3) Jo seller form se hata diye gaye
    for (const row of existing) {
      if (keep.has(row.SellerId)) continue;

      const used = (
        await new sql.Request(tx)
          .input('rowId', sql.Int, row.Id)
          .query('SELECT COUNT(*) AS total FROM dbo.OrderItems WHERE ProductSellerId = @rowId')
      ).recordset[0].total;

      if (used > 0) {
        // Order se juda hai: delete nahi, sirf Inactive
        await new sql.Request(tx)
          .input('rowId', sql.Int, row.Id)
          .query('UPDATE dbo.ProductSellers SET IsActive = 0, UpdatedAt = GETDATE() WHERE Id = @rowId');
      } else {
        await new sql.Request(tx)
          .input('rowId', sql.Int, row.Id)
          .query('DELETE FROM dbo.ProductSellers WHERE Id = @rowId');
      }
    }

    // 4) Gallery: hataani wali images
    for (const gid of removeGalleryIds) {
      await new sql.Request(tx)
        .input('gid', sql.Int, gid)
        .input('pid', sql.Int, id)
        .query('DELETE FROM dbo.ProductImages WHERE Id = @gid AND ProductId = @pid');
    }

    // 5) Gallery: nayi images
    if (newGalleryUrls.length) {
      const max = (
        await new sql.Request(tx)
          .input('pid', sql.Int, id)
          .query('SELECT ISNULL(MAX(SortOrder), 0) AS m FROM dbo.ProductImages WHERE ProductId = @pid')
      ).recordset[0].m;
      for (let i = 0; i < newGalleryUrls.length; i++) {
        await insertGallery(tx, id, newGalleryUrls[i], max + i + 1);
      }
    }

    await tx.commit();
  } catch (err) {
    try { await tx.rollback(); } catch (e) { /* ignore */ }
    throw err;
  }
}

export async function remove(id) {
  const pool = await poolPromise;
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    await new sql.Request(tx)
      .input('id', sql.Int, id)
      .query('DELETE FROM dbo.ProductSellers WHERE ProductId = @id');
    // ProductImages apne aap delete ho jati hain (ON DELETE CASCADE)
    await new sql.Request(tx)
      .input('id', sql.Int, id)
      .query('DELETE FROM dbo.Products WHERE Id = @id');
    await tx.commit();
  } catch (err) {
    try { await tx.rollback(); } catch (e) { /* ignore */ }
    throw err;
  }
}