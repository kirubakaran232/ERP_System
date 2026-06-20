const StockLedger = require('../models/StockLedger');
const Product = require('../models/Product');
const { recordStockMovement } = require('../services/inventoryService');
const { logAudit } = require('../services/auditService');

exports.getStockOverview = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .select('name sku category onHandQty reservedQty salesPrice costPrice reorderLevel')
      .sort({ name: 1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getLedger = async (req, res) => {
  try {
    const { product, movementType, startDate, endDate } = req.query;
    const filter = {};
    if (product) filter.product = product;
    if (movementType) filter.movementType = movementType;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    const entries = await StockLedger.find(filter)
      .populate('product', 'name sku')
      .populate('createdBy', 'displayName')
      .sort({ createdAt: -1 })
      .limit(500);
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.adjustStock = async (req, res) => {
  try {
    const { productId, quantity, notes } = req.body;
    const entry = await recordStockMovement({
      productId, movementType: 'adjustment', quantity,
      reference: { type: 'Manual', orderNumber: 'ADJ' },
      notes: notes || 'Manual stock adjustment', userId: req.user._id,
    });
    await logAudit({ action: 'stock_adjusted', module: 'inventory', documentId: productId, description: `Stock adjusted by ${quantity}`, userId: req.user._id, userName: req.user.displayName });
    res.json(entry);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
