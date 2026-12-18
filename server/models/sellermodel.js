import { sql, poolPromise } from '../config/db.js';

const FIELDS = `
  s.Id, s.Name, s.ShopName, s.Phone, s.Email, s.Address, s.City, s.State,
  s.Pincode, s.GstNumber, s.CommissionPercent, s.IsActive, s.CreatedAt
`;

// Saare sellers, har ek ke kitne products jude hain wo bhi
export async function getAll() {
  const pool = await poolPromise;
  const result = await pool.request().query(`
    SELECT ${FIELDS},
      (SELECT COUNT(*) FROM dbo.ProductSellers ps WHERE ps.SellerId = s.Id) AS ProductCount
    FROM dbo.Sellers s
    ORDER BY s.Id
  `);
  return result.recordset;
}

export async function getById(id) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query(`SELECT ${FIELDS} FROM dbo.Sellers s WHERE s.Id = @id`);
  return result.recordset[0] || null;
}

function bindFields(request, d) {
  return request
    .input('name', sql.NVarChar(100), d.name)
    .input('shopName', sql.NVarChar(150), d.shopName)
    .input('phone', sql.VarChar(15), d.phone)
    .input('email', sql.NVarChar(150), d.email)
    .input('address', sql.NVarChar(300), d.address)
    .input('city', sql.NVarChar(100), d.city)
    .input('state', sql.NVarChar(100), d.state)
    .input('pincode', sql.VarChar(10), d.pincode)
    .input('gstNumber', sql.VarChar(20), d.gstNumber)
    .input('commissionPercent', sql.Decimal(5, 2), d.commissionPercent)
    .input('isActive', sql.Bit, d.isActive);
}

export async function create(d) {
  const pool = await poolPromise;
  const result = await bindFields(pool.request(), d).query(`
    INSERT INTO dbo.Sellers
      (Name, ShopName, Phone, Email, Address, City, State, Pincode, GstNumber, CommissionPercent, IsActive)
    OUTPUT INSERTED.Id
    VALUES
      (@name, @shopName, @phone, @email, @address, @city, @state, @pincode, @gstNumber, @commissionPercent, @isActive)
  `);
  return result.recordset[0].Id;
}

export async function update(id, d) {
  const pool = await poolPromise;
  await bindFields(pool.request().input('id', sql.Int, id), d).query(`
    UPDATE dbo.Sellers
    SET Name = @name, ShopName = @shopName, Phone = @phone, Email = @email,
        Address = @address, City = @city, State = @state, Pincode = @pincode,
        GstNumber = @gstNumber, CommissionPercent = @commissionPercent,
        IsActive = @isActive, UpdatedAt = GETDATE()
    WHERE Id = @id
  `);
}

// Seller kitne products aur orders se juda hai
export async function countLinks(id) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query(`
      SELECT
        (SELECT COUNT(*) FROM dbo.ProductSellers WHERE SellerId = @id) AS products,
        (SELECT COUNT(*) FROM dbo.OrderItems     WHERE SellerId = @id) AS orders
    `);
  return result.recordset[0];
}

export async function remove(id) {
  const pool = await poolPromise;
  await pool
    .request()
    .input('id', sql.Int, id)
    .query('DELETE FROM dbo.Sellers WHERE Id = @id');
}