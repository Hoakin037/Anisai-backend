import type { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import type { AuthenticatedRequest } from '../types/express';

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const { username, password } = req.body;
      if (!username || !password) return res.status(400).json({ message: "Username и password обязательны" });
      if (username.length < 3) return res.status(400).json({ message: "Username должен быть не менее 3 символов" });
      if (password.length < 6) return res.status(400).json({ message: "Пароль должен быть не менее 6 символов" });

      const data = await AuthService.register(username, password);
      res.status(201).json({ message: "Регистрация прошла успешно", ...data });
    } catch (error: any) {
      if (error.message === "CONFLICT") return res.status(409).json({ message: "Пользователь с таким именем уже существует" });
      res.status(500).json({ message: "Внутренняя ошибка сервера" });
    }
  }

  static async login(req: Request, res: Response) {
    try {
      const { username, password } = req.body;
      if (!username || !password) return res.status(400).json({ message: "Username и password обязательны" });

      const data = await AuthService.login(username, password);
      res.json(data);
    } catch (error: any) {
      if (error.message === "NOT_FOUND") return res.status(404).json({ message: "Пользователь не найден" });
      if (error.message === "INVALID_PASS") return res.status(403).json({ message: "Неверный пароль" });
      res.status(500).json({ message: "Ошибка сервера" });
    }
  }

  static async getProfile(req: AuthenticatedRequest, res: Response) {
    try {
      const user = await AuthService.getProfile(req.user!.id);
      res.json({ message: "Добро пожаловать!", user: { id: user.id, username: user.username }, wishlist: user.wishlist || [] });
    } catch (error) {
      res.status(500).json({ message: "Ошибка сервера" });
    }
  }
}