import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['Present', 'Absent'], // 'Present'
    default: 'Present',
  },
  // Yahaan hum multiple login/logout track karenge
  logs: [
    {
      type: { type: String, enum: ['login', 'logout'] },
      time: { type: Date, default: Date.now },
    },
  ],
});

// User aur Date ka combination unique hona chahiye
attendanceSchema.index({ user: 1, date: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;