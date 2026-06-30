const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const contractController = require('../controllers/contractController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);

router.get('/stats', contractController.getDashboardStats);

router.get('/', contractController.getAllContracts);

// Any authenticated role (including employee) can create a contract.
// It always starts as 'draft' and is owned by the creator.
router.post(
  '/',
  upload.single('document'),
  [
    body('title').notEmpty().withMessage('Contract title is required'),
    body('type').notEmpty().withMessage('Contract type is required'),
    body('parties').notEmpty().withMessage('At least one counterparty is required'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('endDate').isISO8601().withMessage('Valid end date is required'),
  ],
  contractController.createContract
);

router.get('/:id', contractController.getContractById);

// Editing: owner (while still draft) or admin/manager (any time before active)
router.put(
  '/:id',
  upload.single('document'),
  contractController.updateContract
);

router.delete('/:id', restrictTo('admin'), contractController.deleteContract);

// Employee (owner) submits their own draft contract for review
router.patch('/:id/submit-review', contractController.submitForReview);

// Manager/Admin review actions
router.patch('/:id/approve', restrictTo('admin', 'manager'), contractController.approveContract);
router.patch('/:id/request-changes', restrictTo('admin', 'manager'), contractController.requestChanges);

module.exports = router;
