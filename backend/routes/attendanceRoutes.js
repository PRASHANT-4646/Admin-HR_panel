import express from 'express';
import { getAttendance } from '../controllers/attendanceController.js';
import { protect, admin } from '../middleware/authMiddleware.js'; // 'admin' import ko hata bhi sakte hain

const router = express.Router();

// Yahaan se 'admin' middleware ko hata dein
// Ab yeh route sirf 'protect' (login) check karega
router.route('/').get(protect, getAttendance);

export default router;