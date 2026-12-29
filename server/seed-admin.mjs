import 'dotenv/config';
import pg from 'pg';
import bcrypt from 'bcrypt';

const { Pool } = pg;

if (!process.env.DATABASE_URL || !process.env.SEED_ADMIN_PASSWORD) {
  console.error('Set DATABASE_URL and SEED_ADMIN_PASSWORD in the environment or server/.env before running this script.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function createAdmin() {
  const email = 'admin@somaiya.edu';
  const password = process.env.SEED_ADMIN_PASSWORD;
  const fullName = 'Campus Administrator';
  const studentId = 'ADMIN-001';
  const department = 'Security & Campus Administration';
  const role = 'admin';

  const passwordHash = await bcrypt.hash(password, 10);

  // Check if exists or insert
  await pool.query('DELETE FROM users WHERE email = $1 OR student_id = $2', [email, studentId]);

  const res = await pool.query(`
    INSERT INTO users (email, password_hash, full_name, student_id, department, role, avatar_url)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id, email, full_name, role
  `, [
    email,
    passwordHash,
    fullName,
    studentId,
    department,
    role,
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
  ]);

  console.log('Admin user provisioned in RDS:', res.rows[0]);
  await pool.end();
}

createAdmin().catch(err => {
  console.error('Error creating admin:', err);
  process.exit(1);
});
