import express from 'express';
import {
  loginUser,
  logoutUser,
  registerUser, // <-- Ise import karein
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser); // <-- Yeh nayi line add karein
router.post('/login', loginUser);
router.post('/logout', protect, logoutUser);

export default router;