import { sql, poolPromise } from '../config/db.js';

// Saari categories, har ek me kitne products hain wo bhi
export async function getAll() {
  const pool = await poolPromise;
  const result = await pool.request().query(`
    SELECT c.Id, c.Name, c.Slug, c.IsActive, c.CreatedAt,
           COUNT(p.Id) AS ProductCount
    FROM dbo.Categories c
    LEFT JOIN dbo.Products p ON p.CategoryId = c.Id
    GROUP BY c.Id, c.Name, c.Slug, c.IsActive, c.CreatedAt
    ORDER BY c.Id
  `);
  return result.recordset;
}

export async function getById(id) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT Id, Name, Slug, IsActive FROM dbo.Categories WHERE Id = @id');
  return result.recordset[0] || null;
}

// Ye slug kisi aur category ka to nahi? (edit karte time apni id chhod do)
export async function slugExists(slug, excludeId = 0) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('slug', sql.VarChar(50), slug)
    .input('id', sql.Int, excludeId)
    .query('SELECT Id FROM dbo.Categories WHERE Slug = @slug AND Id <> @id');
  return result.recordset.length > 0;
}

export async function create({ name, slug, isActive }) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('name', sql.NVarChar(100), name)
    .input('slug', sql.VarChar(50), slug)
    .input('isActive', sql.Bit, isActive)
    .query(`
      INSERT INTO dbo.Categories (Name, Slug, IsActive)
      OUTPUT INSERTED.Id
      VALUES (@name, @slug, @isActive)
    `);
  return result.recordset[0].Id;
}

export async function update(id, { name, slug, isActive }) {
  const pool = await poolPromise;
  await pool
    .request()
    .input('id', sql.Int, id)
    .input('name', sql.NVarChar(100), name)
    .input('slug', sql.VarChar(50), slug)
    .input('isActive', sql.Bit, isActive)
    .query(`
      UPDATE dbo.Categories
      SET Name = @name, Slug = @slug, IsActive = @isActive
      WHERE Id = @id
    `);
}

export async function countProducts(id) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT COUNT(*) AS total FROM dbo.Products WHERE CategoryId = @id');
  return result.recordset[0].total;
}

export async function remove(id) {
  const pool = await poolPromise;
  await pool
    .request()
    .input('id', sql.Int, id)
    .query('DELETE FROM dbo.Categories WHERE Id = @id');
}