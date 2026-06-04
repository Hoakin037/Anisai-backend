import { Pool } from 'pg';

export const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'anisai',        
  password: 'postgres',      
  port: 5432,
});

export async function initDatabase(): Promise<void> {
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      wishlist INTEGER[] DEFAULT '{}'
    );
  `;

  const createCommentsTable = `
    CREATE TABLE IF NOT EXISTS comments (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      anime_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, anime_id)
    );
  `;
  
  try {
    await pool.query(createUsersTable);
    await pool.query(createCommentsTable);
  } catch (err) {
    console.error(' Ошибка инициализации таблиц:', err);
    process.exit(1);
  }
}