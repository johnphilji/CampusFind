import 'dotenv/config';
import pg from 'pg';
import bcrypt from 'bcrypt';
const { Pool } = pg;

if (!process.env.DATABASE_URL || !process.env.SEED_STUDENT_PASSWORD) {
  console.error('Set DATABASE_URL and SEED_STUDENT_PASSWORD in the environment or server/.env before running this script.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function run() {
  const hash = await bcrypt.hash(process.env.SEED_STUDENT_PASSWORD, 10);
  const res = await pool.query(
    "INSERT INTO users (email, password_hash, full_name, student_id, department, role) " +
    "VALUES ('rahul.patil@somaiya.edu', $1, 'Rahul Patil', '2023-IT-044', 'Information Technology', 'student') " +
    "ON CONFLICT (email) DO UPDATE SET password_hash = $1 " +
    "RETURNING id, email, full_name;",
    [hash]
  );
  console.log('Seeded student:', res.rows[0]);
  await pool.end();
}
run().catch(console.error);
