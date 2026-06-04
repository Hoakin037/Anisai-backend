import { pool } from '../config/db';

export class CommentService {
  static async checkIfExists(userId: number, animeId: number): Promise<boolean> {
    const result = await pool.query(
      'SELECT EXISTS(SELECT 1 FROM comments WHERE user_id = $1 AND anime_id = $2) as exists',
      [userId, animeId]
    );
    return result.rows[0].exists;
  }

  static async addComment(userId: number, animeId: number, text: string) {
    const result = await pool.query(
      'INSERT INTO comments (user_id, anime_id, text) VALUES ($1, $2, $3) RETURNING id, text, created_at',
      [userId, animeId, text]
    );
    return result.rows[0];
  }

  static async getCommentsByAnimeId(animeId: number) {
    const query = `
      SELECT c.id, c.text, c.created_at, u.username, c.user_id
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.anime_id = $1
      ORDER BY c.created_at DESC
    `;
    const result = await pool.query(query, [animeId]);
    return result.rows;
  }
}