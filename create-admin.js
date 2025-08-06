
const pg = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const createAdmin = async () => {
  const name = 'Admin';
  const surname = 'admin';
  const email = 'secretariaparamed@hotmail.com';
  const birth = '1980-01-01'; // formato YYYY-MM-DD
  const rawPassword = 'paramed6532';
  const hashedPassword = await bcrypt.hash(rawPassword, 10);
  const role = 'admin';
  const phone = null; // o un string con el teléfono
const career = 'IQ'; // o nombre de la carrera
const date = new Date().toISOString(); // para guardarlo si lo usás

  try {
    await pool.query(
      'INSERT INTO users (nombre, apellido, fecha_nacimiento, email, password_hash, rol, telefono, carrera, fecha_creacion) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
      [name, surname, birth, email, hashedPassword, role, phone, career, date]
    );
    console.log('✅ Admin user created successfully');
  } catch (err) {
    console.error('❌ Error creating admin:', err.message);
  } finally {
    await pool.end();
  }
};

createAdmin();
