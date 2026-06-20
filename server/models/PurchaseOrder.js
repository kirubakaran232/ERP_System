const mongoose = require('mongoose');

const purchaseOrderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true,
  },
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vendor',
    required: true,
  },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: String,
    quantity: { type: Number, required: true, min: 1 },
    receivedQty: { type: Number, default: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    total: { type: Number, default: 0 },
  }],
  status: {
    type: String,
    enum: ['draft', 'confirmed', 'partially_received', 'fully_received'],
    default: 'draft',
  },
  totalAmount: { type: Number, default: 0 },
  triggeredBy: {
    type: String,
    enum: ['manual', 'auto'],
    default: 'manual',
  },
  sourceOrder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SalesOrder',
    default: null,
  },
  notes: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true,
});

purchaseOrderSchema.pre('save', function (next) {
  this.items.forEach(item => {
    item.total = item.quantity * item.unitPrice;
  });
  this.totalAmount = this.items.reduce((sum, item) => sum + item.total, 0);
  next();
});

purchaseOrderSchema.statics.generateOrderNumber = async function () {
  const count = await this.countDocuments();
  return `PO-${String(count + 1).padStart(4, '0')}`;
};

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
