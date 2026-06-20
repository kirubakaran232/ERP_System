const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  sku: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  category: {
    type: String,
    trim: true,
    default: 'General',
  },
  description: {
    type: String,
    default: '',
  },
  salesPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  costPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  onHandQty: {
    type: Number,
    default: 0,
    min: 0,
  },
  reservedQty: {
    type: Number,
    default: 0,
    min: 0,
  },
  procurementStrategy: {
    type: String,
    enum: ['MTS', 'MTO'],
    default: 'MTS',
  },
  procureOnDemand: {
    type: Boolean,
    default: false,
  },
  procurementType: {
    type: String,
    enum: ['purchase', 'manufacturing'],
    default: 'purchase',
  },
  defaultVendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vendor',
    default: null,
  },
  defaultBom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BillOfMaterials',
    default: null,
  },
  reorderLevel: {
    type: Number,
    default: 10,
  },
  reorderQty: {
    type: Number,
    default: 50,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

productSchema.virtual('freeToUseQty').get(function () {
  return Math.max(0, this.onHandQty - this.reservedQty);
});

productSchema.index({ name: 'text', sku: 'text' });

module.exports = mongoose.model('Product', productSchema);
