const mongoose = require('mongoose');

const manufacturingOrderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true,
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  bom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BillOfMaterials',
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  components: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    productName: String,
    requiredQty: Number,
    consumedQty: { type: Number, default: 0 },
  }],
  workOrders: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WorkOrder',
  }],
  status: {
    type: String,
    enum: ['draft', 'confirmed', 'in_progress', 'done', 'cancelled'],
    default: 'draft',
  },
  assignee: { type: String, default: '' },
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
  startedAt: Date,
  completedAt: Date,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true,
});

manufacturingOrderSchema.statics.generateOrderNumber = async function () {
  const count = await this.countDocuments();
  return `MO-${String(count + 1).padStart(4, '0')}`;
};

module.exports = mongoose.model('ManufacturingOrder', manufacturingOrderSchema);
