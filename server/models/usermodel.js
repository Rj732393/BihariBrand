import { sql, poolPromise } from '../config/db.js';

export async function findByEmail(email) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('email', sql.NVarChar(150), email)
    .query(`
      SELECT Id, FullName, Email, Phone, PasswordHash, Role, IsActive
      FROM dbo.Users
      WHERE Email = @email
    `);
  return result.recordset[0] || null;
}

export async function findById(id) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query(`
      SELECT Id, FullName, Email, Phone, Role, IsActive
      FROM dbo.Users
      WHERE Id = @id
    `);
  return result.recordset[0] || null;
}

export async function create({ fullName, email, phone, passwordHash, role }) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('fullName', sql.NVarChar(100), fullName)
    .input('email', sql.NVarChar(150), email)
    .input('phone', sql.VarChar(15), phone || null)
    .input('passwordHash', sql.NVarChar(255), passwordHash)
    .input('role', sql.VarChar(20), role || 'customer')
    .query(`
      INSERT INTO dbo.Users (FullName, Email, Phone, PasswordHash, Role)
      OUTPUT INSERTED.Id
      VALUES (@fullName, @email, @phone, @passwordHash, @role)
    `);
  return result.recordset[0].Id;
}