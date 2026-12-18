import 'dotenv/config';
import sql from 'mssql';

const config = {
  server: process.env.DB_SERVER,
  ...(process.env.DB_PORT ? { port: parseInt(process.env.DB_PORT, 10) } : {}),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: true
  }
};

const poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then((pool) => {
    console.log('✅ SQL Server connected: ' + config.database);
    return pool;
  })
  .catch((err) => {
    console.error('❌ DB connection failed:', err.message);
    process.exit(1);
  });

export { sql, poolPromise };