const SalesOrder = require('../models/SalesOrder');
const PurchaseOrder = require('../models/PurchaseOrder');
const ManufacturingOrder = require('../models/ManufacturingOrder');
const Product = require('../models/Product');

exports.getStats = async (req, res) => {
  try {
    const [totalSO, pendingSO, delayedSO, totalPO, partialPO, totalMO, inProgressMO, delayedMO, lowStock, recentSO, recentPO, recentMO] = await Promise.all([
      SalesOrder.countDocuments(),
      SalesOrder.countDocuments({ status: { $in: ['confirmed', 'partially_delivered'] } }),
      SalesOrder.countDocuments({ status: { $in: ['confirmed', 'partially_delivered'] }, updatedAt: { $lte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }),
      PurchaseOrder.countDocuments(),
      PurchaseOrder.countDocuments({ status: 'partially_received' }),
      ManufacturingOrder.countDocuments(),
      ManufacturingOrder.countDocuments({ status: 'in_progress' }),
      ManufacturingOrder.countDocuments({ status: { $in: ['confirmed', 'in_progress'] }, updatedAt: { $lte: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) } }),
      Product.countDocuments({ $expr: { $lte: ['$onHandQty', '$reorderLevel'] }, isActive: true }),
      SalesOrder.find().populate('customer', 'name').sort({ createdAt: -1 }).limit(5).lean(),
      PurchaseOrder.find().populate('vendor', 'name').sort({ createdAt: -1 }).limit(5).lean(),
      ManufacturingOrder.find().populate('product', 'name').sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    res.json({
      salesOrders: { total: totalSO, pending: pendingSO },
      delayedOrders: { sales: delayedSO, manufacturing: delayedMO, total: delayedSO + delayedMO },
      purchaseOrders: { total: totalPO, partialReceipts: partialPO },
      manufacturingOrders: { total: totalMO, inProgress: inProgressMO },
      lowStockAlerts: lowStock,
      recentSalesOrders: recentSO,
      recentPurchaseOrders: recentPO,
      recentManufacturingOrders: recentMO,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
