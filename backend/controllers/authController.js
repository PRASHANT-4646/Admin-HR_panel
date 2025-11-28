import User from '../models/User.js';
import Attendance from '../models/Attendance.js';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });
};


// ... (file ke upar ka saara code waisa hi rahega)
// ... (loginUser function ke baad)

// @desc    Register a new user
// @route   POST /api/auth/register
export const registerUser = async (req, res) => {
  const { name, email, phone, password } = req.body;

  try {
    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create new user (role default 'employee' hoga)
    const user = await User.create({
      name,
      email,
      phone,
      password,
      // Note: Profile pic yahaan se add nahi kar rahe hain.
      // Admin baad mein add kar sakta hai.
    });

    if (user) {
      // Register hote hi login bhi karwa dein
      // *** ATTENDANCE LOGIC (REGISTER) ***
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Din ki shuruaat

      let attendance = new Attendance({
        user: user._id,
        date: today,
        status: 'Present',
        logs: [{ type: 'login', time: new Date() }],
      });
      await attendance.save();
      // **********************************

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePic: user.profilePic,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc    Auth user & get token (Login)
// @route   POST /api/auth/login
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      // *** ATTENDANCE LOGIC (LOGIN) ***
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Din ki shuruaat

      let attendance = await Attendance.findOne({
        user: user._id,
        date: today,
      });

      if (!attendance) {
        // Din ka pehla login: Naya record banayein
        attendance = new Attendance({
          user: user._id,
          date: today,
          status: 'Present',
          logs: [{ type: 'login', time: new Date() }],
        });
      } else {
        // Din ka multiple login: Sirf log push karein
        attendance.logs.push({ type: 'login', time: new Date() });
      }
      await attendance.save();
      // **********************************

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePic: user.profilePic,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Log user out
// @route   POST /api/auth/logout
export const logoutUser = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find today's attendance record
    let attendance = await Attendance.findOne({
      user: req.user._id,
      date: today,
    });

    if (attendance) {
      // Add logout time to logs
      attendance.logs.push({ type: 'logout', time: new Date() });
      await attendance.save();
    }
    // Agar record nahi hai, toh kuch na karein (ho sakta hai user ne login hi na kiya ho)

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};