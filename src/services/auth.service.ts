import { pool } from '../config/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { SECRET_KEY } from '../config/env';

export class AuthService {
  static async register(username: string, passwordRaw: string) {
    const existingUser = await pool.query('SELECT id FROM users WHERE username = $1', [username]);
    if (existingUser.rows.length > 0) throw new Error("CONFLICT");

    const hashedPassword = await bcrypt.hash(passwordRaw, 10);
    const result = await pool.query(
      `INSERT INTO users (username, password, wishlist) VALUES ($1, $2, $3) RETURNING id, username`,
      [username, hashedPassword, []]
    );
    
    const newUser = result.rows[0];
    const token = jwt.sign({ id: newUser.id, username: newUser.username }, SECRET_KEY, { expiresIn: '1h' });
    
    return { token, user: newUser };
  }

  static async login(username: string, passwordRaw: string) {
    const result = await pool.query('SELECT id, username, password, wishlist FROM users WHERE username = $1', [username]);
    const user = result.rows[0];
    
    if (!user) throw new Error("NOT_FOUND");
    
    const validPass = await bcrypt.compare(passwordRaw, user.password);
    if (!validPass) throw new Error("INVALID_PASS");

    const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '1h' });
    return { token };
  }

  static async getProfile(userId: number) {
    const result = await pool.query('SELECT id, username, wishlist FROM users WHERE id = $1', [userId]);
    const user = result.rows[0];
    if (!user) throw new Error("NOT_FOUND");
    return user;
  }
}