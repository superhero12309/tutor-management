import { createRequire } from 'node:module';

const require = createRequire(new URL('../tms-backend/package.json', import.meta.url));
const sql = require('mssql');
const database = process.env.DB_NAME;
if (!['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST)) {
  throw new Error('This helper only creates a local SQL Server database.');
}
if (!database || !/^[A-Za-z][A-Za-z0-9_]*$/.test(database)) {
  throw new Error('DB_NAME must start with a letter and contain only letters, digits or underscores.');
}

const pool = await sql.connect({
  server: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 1433),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: 'master',
  options: {
    encrypt: process.env.DB_ENCRYPT !== 'false',
    trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true',
  },
});
try {
  await pool.request().query(`IF DB_ID(N'${database}') IS NULL CREATE DATABASE [${database}]`);
  console.log(`Local database ${database} is ready.`);
} finally {
  await pool.close();
}
