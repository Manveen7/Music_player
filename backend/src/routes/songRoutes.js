import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import {
  getSongs,
  uploadSong,
  deleteSong,
  togglePlaylistSong,
  getPlaylist,
} from '../controllers/songController.js';

const router = Router();

router.get('/', getSongs);
router.post('/', authMiddleware, upload.single('audio'), uploadSong);
router.delete('/:id', authMiddleware, deleteSong);
router.post('/:id/playlist', authMiddleware, togglePlaylistSong);
router.get('/playlist/me', authMiddleware, getPlaylist);

export default router;





