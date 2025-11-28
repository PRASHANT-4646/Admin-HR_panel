import Attendance from '../models/Attendance.js';
import mongoose from 'mongoose';

// @desc    Get attendance records (by month)
// @route   GET /api/attendance
export const getAttendance = async (req, res) => {
  try {
    const { month, year } = req.query; // e.g., month=10 (November), year=2025

    if (!month || !year) {
      return res.status(400).json({ message: 'Month and year are required' });
    }

    // JavaScript mein month 0-indexed hota hai
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, parseInt(month) + 1, 0);
    endDate.setHours(23, 59, 59, 999); // Din ke end tak

    const attendanceRecords = await Attendance.find({
      date: {
        $gte: startDate,
        $lte: endDate,
      },
    }).populate('user', 'name email'); // User ki details bhi fetch karein

    res.json(attendanceRecords);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};