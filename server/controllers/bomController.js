const BillOfMaterials = require('../models/BillOfMaterials');
const { logAudit } = require('../services/auditService');

exports.getAll = async (req, res) => {
  try {
    const boms = await BillOfMaterials.find()
      .populate('product', 'name sku')
      .populate('components.product', 'name sku onHandQty')
      .populate('operations.workCenter', 'name')
      .sort({ createdAt: -1 });
    res.json(boms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const bom = await BillOfMaterials.findById(req.params.id)
      .populate('product', 'name sku')
      .populate('components.product', 'name sku onHandQty costPrice')
      .populate('operations.workCenter', 'name code');
    if (!bom) return res.status(404).json({ message: 'BoM not found' });
    res.json(bom);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const bom = await BillOfMaterials.create(req.body);
    await logAudit({ action: 'created', module: 'bom', documentId: bom._id, documentNumber: bom.name, description: `BoM "${bom.name}" created`, userId: req.user._id, userName: req.user.displayName });
    res.status(201).json(bom);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const bom = await BillOfMaterials.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!bom) return res.status(404).json({ message: 'BoM not found' });
    await logAudit({ action: 'updated', module: 'bom', documentId: bom._id, documentNumber: bom.name, description: `BoM "${bom.name}" updated`, userId: req.user._id, userName: req.user.displayName });
    res.json(bom);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const bom = await BillOfMaterials.findByIdAndDelete(req.params.id);
    if (!bom) return res.status(404).json({ message: 'BoM not found' });
    res.json({ message: 'BoM deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getByProduct = async (req, res) => {
  try {
    const boms = await BillOfMaterials.find({ product: req.params.productId, isActive: true })
      .populate('components.product', 'name sku')
      .populate('operations.workCenter', 'name');
    res.json(boms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
