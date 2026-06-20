const mongoose = require('mongoose');

const salesOrderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true,
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
  },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: String,
    quantity: { type: Number, required: true, min: 1 },
    deliveredQty: { type: Number, default: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    total: { type: Number, default: 0 },
  }],
  status: {
    type: String,
    enum: ['draft', 'confirmed', 'partially_delivered', 'fully_delivered', 'cancelled'],
    default: 'draft',
  },
  totalAmount: { type: Number, default: 0 },
  notes: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  confirmedAt: Date,
  deliveredAt: Date,
}, {
  timestamps: true,
});

salesOrderSchema.pre('save', function (next) {
  this.items.forEach(item => {
    item.total = item.quantity * item.unitPrice;
  });
  this.totalAmount = this.items.reduce((sum, item) => sum + item.total, 0);
  next();
});

// Auto-generate order number
salesOrderSchema.statics.generateOrderNumber = async function () {
  const count = await this.countDocuments();
  return `SO-${String(count + 1).padStart(4, '0')}`;
};

module.exports = mongoose.model('SalesOrder', salesOrderSchema);
