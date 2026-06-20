const mongoose = require('mongoose');

const stockLedgerSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  movementType: {
    type: String,
    enum: ['sale', 'purchase', 'manufacturing_consume', 'manufacturing_produce', 'adjustment'],
    required: true,
  },
  quantity: {
    type: Number,
    required: true, // positive = in, negative = out
  },
  reference: {
    type: { type: String }, // 'SalesOrder', 'PurchaseOrder', 'ManufacturingOrder', 'Manual'
    orderId: { type: mongoose.Schema.Types.ObjectId },
    orderNumber: String,
  },
  balanceAfter: {
    type: Number,
    required: true,
  },
  notes: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true,
});

stockLedgerSchema.index({ product: 1, createdAt: -1 });

module.exports = mongoose.model('StockLedger', stockLedgerSchema);
