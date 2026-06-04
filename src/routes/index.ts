import { Router } from 'express';
import authRoutes from './auth.routes';
import animeRoutes from './anime.routes';

const rootRouter = Router();

rootRouter.use('/auth', authRoutes);
rootRouter.use('/anime', animeRoutes);

export default rootRouter;