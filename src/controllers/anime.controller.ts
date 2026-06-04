import type{ Request, Response } from 'express';
import type { AuthenticatedRequest } from '../types/express';
import { AnimeService } from '../services/anime.service';

export class AnimeController {
  static async getWishlist(req: AuthenticatedRequest, res: Response) {
    try {
      const data = await AnimeService.getWishlist(req.user!.id);
      res.json({ count: data.length, data });
    } catch (error) {
      res.status(500).json({ message: "Ошибка сервера при получении вишлиста" });
    }
  }

  static async addToWishlist(req: AuthenticatedRequest, res: Response) {
    try {
      const { wishlistId } = req.body;
      if (!wishlistId) return res.status(400).json({ message: "wishlistId обязателен" });
      
      await AnimeService.addToWishlist(req.user!.id, wishlistId);
      res.json({ message: "Добавлено в список желаний", wishlistId });
    } catch (error: any) {
      if (error.message === "ALREADY_EXISTS") return res.status(400).json({ message: "Это аниме уже в вишлисте" });
      res.status(500).json({ message: "Ошибка сервера" });
    }
  }

  static async removeFromWishlist(req: AuthenticatedRequest, res: Response) {
    try {
      const wishlistId = parseInt(String(req.params.id));
      await AnimeService.removeFromWishlist(req.user!.id, wishlistId);
      res.json({ message: "Удалено из вишлиста", wishlistId });
    } catch (error) {
      res.status(500).json({ message: "Ошибка сервера" });
    }
  }

  static async getTopAnime(req: AuthenticatedRequest, res: Response) {
    try {
      const queryString = new URLSearchParams(req.query as Record<string, string>).toString();
      const response = await fetch(`https://api.jikan.moe/v4/top/anime${queryString ? `?${queryString}` : ''}`);
      res.json(await response.json());
    } catch (error) {
      res.status(500).json({ message: "Ошибка сервера при запросе к API" });
    }
  }

  static async getAnimeList(req: AuthenticatedRequest, res: Response) {
    try {
      const queryString = new URLSearchParams(req.query as Record<string, string>).toString();
      const response = await fetch(`https://api.jikan.moe/v4/anime/${queryString ? `?${queryString}` : ''}`);
      res.json(await response.json());
    } catch (error) {
      res.status(500).json({ message: "Ошибка сервера при запросе к API" });
    }
  }

  static async getAnimeFull(req: AuthenticatedRequest, res: Response) {
    try {
       const animeId = parseInt(String(req.params.id));
      if (isNaN(animeId)) return res.status(400).json({ message: "ID аниме должен быть числом" });

      const queryString = new URLSearchParams(req.query as Record<string, string>).toString();
      const data = await AnimeService.getAnimeFull(animeId, req.user!.id, queryString);
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Ошибка сервера при запросе к API" });
    }
  }
}