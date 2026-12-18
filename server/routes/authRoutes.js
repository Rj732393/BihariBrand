import express from 'express';
import { authRequired } from '../middleware/auth.js';
import { adminLogin, me } from '../controllers/authController.js';

const router = express.Router();

router.post('/admin-login', adminLogin);
router.get('/me', authRequired, me);

export default router;