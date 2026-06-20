const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true, // 'created', 'updated', 'status_changed', 'delivered', 'received', etc.
  },
  module: {
    type: String,
    required: true, // 'product', 'sales', 'purchase', 'manufacturing', 'inventory', 'user'
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  documentNumber: String,
  changes: [{
    field: String,
    oldValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed,
  }],
  description: { type: String, default: '' },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  performedByName: String,
}, {
  timestamps: true,
});

auditLogSchema.index({ module: 1, createdAt: -1 });
auditLogSchema.index({ documentId: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
