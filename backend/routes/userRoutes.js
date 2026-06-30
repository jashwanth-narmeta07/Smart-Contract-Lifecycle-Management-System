const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const userController = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);

// Admin and manager can list users (manager sees only their department)
router.get('/', restrictTo('admin', 'manager'), userController.getAllUsers);

// Only admin can create/add new employees or managers
router.post(
  '/',
  restrictTo('admin'),
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(['admin', 'manager', 'employee']).withMessage('Invalid role'),
  ],
  userController.createUser
);

router.get('/:id', restrictTo('admin', 'manager'), userController.getUserById);

// Only admin can edit a user's full profile (name/email/role/department/active)
router.put('/:id', restrictTo('admin'), userController.updateUser);

router.delete('/:id', restrictTo('admin'), userController.deleteUser);

router.patch('/:id/role', restrictTo('admin'), userController.changeUserRole);

module.exports = router;
