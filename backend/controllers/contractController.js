const { validationResult } = require('express-validator');
const Contract = require('../models/Contract');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const roleFilter = (user) => {
  if (user.role === 'admin' || user.role === 'manager') return {};
  // employee: sees contracts they created OR are assigned to
  return { $or: [{ createdBy: user._id }, { assignedTo: user._id }] };
};

exports.getAllContracts = async (req, res, next) => {
  try {
    const filter = roleFilter(req.user);
    const { status, type, search, page = 1, limit = 20 } = req.query;

    if (status) filter.status = status;
    if (type) filter.type = type;
    if (search) {
      const searchOr = [
        { title: { $regex: search, $options: 'i' } },
        { parties: { $regex: search, $options: 'i' } },
      ];
      filter.$and = [...(filter.$or ? [{ $or: filter.$or }] : []), { $or: searchOr }];
      delete filter.$or;
    }

    const skip = (page - 1) * limit;
    const [contracts, total] = await Promise.all([
      Contract.find(filter)
        .populate('createdBy', 'name email role')
        .populate('assignedTo', 'name email role')
        .populate('reviewedBy', 'name email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Contract.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      contracts,
    });
  } catch (error) {
    next(error);
  }
};

exports.getContractById = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id, ...roleFilter(req.user) };
    const contract = await Contract.findOne(filter)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .populate('reviewedBy', 'name email role');

    if (!contract) {
      return res.status(404).json({ success: false, message: 'Contract not found or access denied' });
    }

    res.status(200).json({ success: true, contract });
  } catch (error) {
    next(error);
  }
};

exports.createContract = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    // For managers we use their own department as a default; for employees we
    // trust the submitted value but trim it to avoid stray whitespace issues.
    const department = req.user.role === 'manager'
      ? (req.user.department || '').trim()
      : (req.body.department || req.user.department || '').trim();

    const contractData = {
      ...req.body,
      createdBy: req.user._id,
      assignedTo: req.user._id, // owner starts as the creator (employee)
      department,
      status: 'draft',
    };

    if (req.file) contractData.documentPath = req.file.path;

    const contract = await Contract.create(contractData);
    await contract.populate('createdBy', 'name email role');

    res.status(201).json({ success: true, contract });
  } catch (error) {
    next(error);
  }
};

exports.updateContract = async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id);
    if (!contract) {
      return res.status(404).json({ success: false, message: 'Contract not found' });
    }

    const isOwner = contract.createdBy.toString() === req.user._id.toString();
    const isPrivileged = req.user.role === 'admin' || req.user.role === 'manager';

    if (!isOwner && !isPrivileged) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Employees may only edit their own contract, and only while it's still draft
    // (e.g. after a manager requests changes it returns to draft, then they can edit again).
    if (req.user.role === 'employee' && contract.status !== 'draft') {
      return res.status(403).json({ success: false, message: 'You can only edit contracts while in draft' });
    }

    if (contract.status === 'active' && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admins can edit active contracts' });
    }

    if (req.file) req.body.documentPath = req.file.path;
    if (req.body.department) req.body.department = req.body.department.trim();

    const updated = await Contract.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    res.status(200).json({ success: true, contract: updated });
  } catch (error) {
    next(error);
  }
};

exports.deleteContract = async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id);
    if (!contract) {
      return res.status(404).json({ success: false, message: 'Contract not found' });
    }

    await Contract.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Contract deleted' });
  } catch (error) {
    next(error);
  }
};

// Employee (owner) submits their draft contract for manager/admin review
exports.submitForReview = async (req, res, next) => {
  try {
    const contract = await Contract.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!contract) {
      return res.status(404).json({ success: false, message: 'Contract not found' });
    }
    if (contract.status !== 'draft') {
      return res.status(400).json({ success: false, message: 'Only draft contracts can be submitted for review' });
    }

    contract.status = 'review';
    await contract.save();

    res.status(200).json({ success: true, message: 'Contract submitted for review', contract });
  } catch (error) {
    next(error);
  }
};

// Manager/Admin approves a contract under review -> goes active
exports.approveContract = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };

    const contract = await Contract.findOne(filter);
    if (!contract) {
      return res.status(404).json({ success: false, message: 'Contract not found' });
    }
    if (contract.status !== 'review') {
      return res.status(400).json({ success: false, message: 'Only contracts in review can be approved' });
    }

    contract.status = 'active';
    contract.reviewedBy = req.user._id;
    contract.reviewComment = req.body.comment || '';
    contract.reviewedAt = new Date();
    await contract.save();

    res.status(200).json({ success: true, message: 'Contract approved and is now active', contract });
  } catch (error) {
    next(error);
  }
};

// Manager/Admin sends a contract under review back to the employee for changes
exports.requestChanges = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };

    const contract = await Contract.findOne(filter);
    if (!contract) {
      return res.status(404).json({ success: false, message: 'Contract not found' });
    }
    if (contract.status !== 'review') {
      return res.status(400).json({ success: false, message: 'Only contracts in review can be sent back for changes' });
    }
    if (!req.body.comment || !req.body.comment.trim()) {
      req.body.comment = 'Changes requested by manager';
    }

    contract.status = 'draft';
    contract.reviewedBy = req.user._id;
    contract.reviewComment = req.body.comment;
    contract.reviewedAt = new Date();
    await contract.save();

    res.status(200).json({ success: true, message: 'Changes requested — contract returned to draft', contract });
  } catch (error) {
    next(error);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const filter = roleFilter(req.user);
    const now = new Date();
    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const [total, active, pendingReview, expiringSoon, byStatus] = await Promise.all([
      Contract.countDocuments(filter),
      Contract.countDocuments({ ...filter, status: 'active' }),
      Contract.countDocuments({ ...filter, status: 'review' }),
      Contract.countDocuments({ ...filter, status: 'active', endDate: { $gte: now, $lte: in30Days } }),
      Contract.aggregate([
        { $match: filter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      stats: { total, active, pendingReview, expiringSoon, byStatus },
    });
  } catch (error) {
    next(error);
  }
};