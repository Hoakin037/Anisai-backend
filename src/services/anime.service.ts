import { pool } from '../config/db';

export class AnimeService {
  static async getWishlist(userId: number) {
    const result = await pool.query('SELECT wishlist FROM users WHERE id = $1', [userId]);
    const wishlist = result.rows[0]?.wishlist || [];
    
    if (wishlist.length === 0) return [];

    const requests = wishlist.map((id: number) => 
      fetch(`https://api.jikan.moe/v4/anime/${id}`).then(async res => {
        if (!res.ok) return { id, error: "Not found or API error" };
        return await res.json();
      })
    );
    return await Promise.all(requests);
  }

  static async addToWishlist(userId: number, animeId: number) {
    const currentResult = await pool.query('SELECT wishlist FROM users WHERE id = $1', [userId]);
    const currentWishlist = currentResult.rows[0]?.wishlist || [];
    
    if (currentWishlist.includes(animeId)) throw new Error("ALREADY_EXISTS");
    
    await pool.query('UPDATE users SET wishlist = array_append(wishlist, $1) WHERE id = $2', [animeId, userId]);
  }

  static async removeFromWishlist(userId: number, animeId: number) {
    await pool.query('UPDATE users SET wishlist = array_remove(wishlist, $1) WHERE id = $2', [animeId, userId]);
  }

  static async getAnimeFull(animeId: number, userId: number, queryString: string) {
    const [jikanResponse, userResult, commentResult] = await Promise.all([
      fetch(`https://api.jikan.moe/v4/anime/${animeId}/full${queryString ? `?${queryString}` : ''}`),
      pool.query('SELECT $1 = ANY(wishlist) as is_in_wishlist FROM users WHERE id = $2', [animeId, userId]),
      pool.query('SELECT EXISTS(SELECT 1 FROM comments WHERE anime_id = $1 AND user_id = $2) as has_commented', [animeId, userId])
    ]);
    
    const jikanData = await jikanResponse.json();
    return {
      ...jikanData,
      isInWishlist: userResult.rows[0]?.is_in_wishlist || false,
      hasCommented: commentResult.rows[0]?.has_commented || false
    };
  }
}