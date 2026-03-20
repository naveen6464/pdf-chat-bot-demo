import { Router } from 'express';
import { login, verifyToken } from '../controllers/auth';
import { requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/login', login);
router.get('/verify', requireAdmin, verifyToken);

export default router;
