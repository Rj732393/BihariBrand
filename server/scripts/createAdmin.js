import bcrypt from 'bcryptjs';
import { findByEmail, create } from '../models/usermodel.js';

const ADMIN_NAME = 'Admin';
const ADMIN_EMAIL = 'admin@biharibrand.com';
const ADMIN_PASSWORD = 'bihari@123';

try {
  const email = ADMIN_EMAIL.trim().toLowerCase();

  const existing = await findByEmail(email);
  if (existing) {
    console.log('⚠️  Is email ka user pehle se hai. Kuch nahi badla.');
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  await create({
    fullName: ADMIN_NAME,
    email,
    passwordHash,
    role: 'admin'
  });

  console.log('✅ Admin ban gaya: ' + email);
  process.exit(0);
} catch (err) {
  console.error('❌ Error:', err.message);
  process.exit(1);
}