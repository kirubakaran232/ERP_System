const mongoose = require('mongoose');

const workOrderSchema = new mongoose.Schema({
  manufacturingOrder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ManufacturingOrder',
    required: true,
  },
  operationName: { type: String, required: true },
  workCenter: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkCenter' },
  sequence: { type: Number, required: true },
  duration: { type: Number, required: true }, // planned duration in minutes
  actualDuration: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'done', 'cancelled'],
    default: 'pending',
  },
  assignee: { type: String, default: '' },
  startedAt: Date,
  completedAt: Date,
}, {
  timestamps: true,
});

module.exports = mongoose.model('WorkOrder', workOrderSchema);
