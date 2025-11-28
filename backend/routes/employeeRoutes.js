// import express from 'express';
// import {
//   createEmployee,
//   getAllEmployees,
// } from '../controllers/employeeController.js';
// // Niche wali line se 'admin' ko hata dein, ya rehne dein, fark nahi padta
// import { protect, admin } from '../middleware/authMiddleware.js'; 
// import { upload } from '../controllers/employeeController.js';

// const router = express.Router();

// // Yahaan hum 'admin' middleware ko hata rahe hain
// // Ab 'protect' yeh check karega ki user login hai ya nahi
// // lekin 'admin' check nahi hoga.

// router
//   .route('/')
//   .post(protect, upload.single('profilePic'), createEmployee) // <-- Yahaan se 'admin' hata diya
//   .get(protect, getAllEmployees); // <-- Yahaan se bhi 'admin' hata diya

// export default router;


import express from 'express';
import {
  createEmployee,
  getAllEmployees,
  deleteEmployee, // <-- Ise import karein
} from '../controllers/employeeController.js';
import { protect } from '../middleware/authMiddleware.js'; // 'admin' pehle hi hata diya tha
import { upload } from '../controllers/employeeController.js';

const router = express.Router();

router
  .route('/')
  .post(protect, upload.single('profilePic'), createEmployee)
  .get(protect, getAllEmployees);

// --- YEH NAYI ROUTE ADD HUI HAI ---
router.route('/:id').delete(protect, deleteEmployee);

export default router;