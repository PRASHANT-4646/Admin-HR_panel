import User from '../models/User.js';
import multer from 'multer';
import path from 'path';

// --- Multer Storage Config (File Upload) ---
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/'); // 'uploads/' folder mein save karein
  },
  filename(req, file, cb) {
    cb(
      null,
      `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

// File filter (sirf images)
function checkFileType(file, cb) {
  const filetypes = /jpg|jpeg|png/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);
  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb('Error: Images Only!');
  }
}

// Multer upload object ko export karein
export const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});

// --- Controller Functions ---

// @desc    Create new employee
// @route   POST /api/employees
//
// !! Yahaan "export" keyword zaroori hai !!
export const createEmployee = async (req, res) => {
  const { name, email, phone, password, role = 'employee' } = req.body;

  if (!req.file) {
    return res.status(400).json({ message: 'Profile picture is required' });
  }

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Employee already exists' });
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      role,
      profilePic: req.file.path.replace(/\\/g, "/"), // File path ko save karein
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all employees
// @route   GET /api/employees
//
// !! Yahaan bhi "export" zaroori hai !!
export const getAllEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: 'employee' });
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//////

// ... (file ke upar ka saara code waisa hi rahega: upload, createEmployee, getAllEmployees)

// @desc    Delete an employee
// @route   DELETE /api/employees/:id
//
// !! YEH NAYA FUNCTION ADD KAREIN !!
export const deleteEmployee = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    
    // Sirf 'employee' role wale users ko hi delete karein (admin ko na karein)
    if (employee.role !== 'employee') {
       return res.status(400).json({ message: 'Cannot delete an admin' });
    }

    // Yahaan profile pic file ko server se delete karne ka logic bhi add kar sakte hain
    // Abhi ke liye hum sirf database se delete kar rahe hain

    await employee.deleteOne();
    res.json({ message: 'Employee removed successfully' });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


