const mongoose = require('mongoose');

const contractSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Contract title is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['vendor', 'nda', 'license', 'services', 'lease', 'msa', 'sow', 'dpa', 'insurance', 'other'],
      required: [true, 'Contract type is required'],
    },
    status: {
      type: String,
      enum: ['draft', 'review', 'active', 'expired', 'terminated'],
      default: 'draft',
    },
    parties: {
      type: [String],
      required: [true, 'At least one counterparty is required'],
    },
    department: {
      type: String,
      required: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    value: {
      type: Number,
    },
    description: {
      type: String,
    },
    documentPath: {
      type: String,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    // Manager/Admin who approved or requested changes
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewComment: {
      type: String,
    },
    reviewedAt: {
      type: Date,
    },
    reminderSent: {
      type: Boolean,
      default: false,
    },
    renewalRequested: {
      type: Boolean,
      default: false,
    },
    tags: [String],
  },
  { timestamps: true }
);

contractSchema.index({ endDate: 1, status: 1 });
contractSchema.index({ createdBy: 1 });
contractSchema.index({ assignedTo: 1 });

module.exports = mongoose.model('Contract', contractSchema);
