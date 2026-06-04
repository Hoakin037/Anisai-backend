import type { Response } from 'express';
import type { AuthenticatedRequest } from '../types/express';
import { CommentService } from '../services/comment.service';

export class CommentController {
  static async getComments(req: AuthenticatedRequest, res: Response) {
    try {
      const animeId = parseInt(String(req.params.id));
      const userId = req.user!.id;
      if (isNaN(animeId)) return res.status(400).json({ message: "Некорректный ID аниме" });

      const rawComments = await CommentService.getCommentsByAnimeId(animeId);
      const hasCommented = rawComments.some(c => c.user_id === userId);
      const comments = rawComments.map(({ user_id, ...rest }) => rest);

      res.json({ hasCommented, comments });
    } catch (error) {
      res.status(500).json({ message: "Ошибка при получении комментариев" });
    }
  }

  static async createComment(req: AuthenticatedRequest, res: Response) {
    try {
      const animeId = parseInt(String(req.params.id));
      const userId = req.user!.id;
      const { text } = req.body;

      if (isNaN(animeId)) return res.status(400).json({ message: "Некорректный ID аниме" });
      if (!text || text.trim() === '') return res.status(400).json({ message: "Текст комментария обязателен" });

      const alreadyCommented = await CommentService.checkIfExists(userId, animeId);
      if (alreadyCommented) return res.status(400).json({ message: "Вы уже оставили комментарий" });

      const comment = await CommentService.addComment(userId, animeId, text);
      res.status(201).json({ message: "Комментарий успешно добавлен", comment });
    } catch (error) {
      res.status(500).json({ message: "Ошибка при добавлении комментария" });
    }
  }
}