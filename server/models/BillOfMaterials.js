const mongoose = require('mongoose');

const bomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  components: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1 },
  }],
  operations: [{
    name: { type: String, required: true },
    workCenter: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkCenter' },
    duration: { type: Number, required: true, min: 1 }, // in minutes
    sequence: { type: Number, required: true },
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
  version: {
    type: Number,
    default: 1,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('BillOfMaterials', bomSchema);
