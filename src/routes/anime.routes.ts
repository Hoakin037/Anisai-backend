import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { AnimeController } from '../controllers/anime.controller';
import { CommentController } from '../controllers/comment.controller';

const router = Router();

router.use(authenticateToken as any);

router.get('/wishlist', AnimeController.getWishlist);
router.post('/wishlist', AnimeController.addToWishlist);
router.delete('/wishlist/:id', AnimeController.removeFromWishlist);

router.get('/top', AnimeController.getTopAnime); 
router.get('/', AnimeController.getAnimeList); 
router.get('/:id/full', AnimeController.getAnimeFull);

router.get('/:id/comments', CommentController.getComments);
router.post('/:id/comments', CommentController.createComment);

export default router;