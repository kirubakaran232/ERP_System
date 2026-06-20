const SalesOrder = require('../models/SalesOrder');
const Product = require('../models/Product');
const { recordStockMovement, reserveStock, releaseReservation, getFreeToUseQty } = require('../services/inventoryService');
const { triggerProcurement } = require('../services/procurementService');
const { logAudit } = require('../services/auditService');

exports.getAll = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.orderNumber = { $regex: search, $options: 'i' };

    const orders = await SalesOrder.find(filter)
      .populate('customer', 'name')
      .populate('createdBy', 'displayName')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const order = await SalesOrder.findById(req.params.id)
      .populate('customer')
      .populate('items.product')
      .populate('createdBy', 'displayName');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const orderNumber = await SalesOrder.generateOrderNumber();
    const order = await SalesOrder.create({
      ...req.body,
      orderNumber,
      createdBy: req.user._id,
    });

    await logAudit({
      action: 'created',
      module: 'sales',
      documentId: order._id,
      documentNumber: orderNumber,
      description: `Sales Order ${orderNumber} created`,
      userId: req.user._id,
      userName: req.user.displayName,
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const order = await SalesOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'draft') {
      return res.status(400).json({ message: 'Can only edit draft orders' });
    }

    Object.assign(order, req.body);
    await order.save();
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.confirm = async (req, res) => {
  try {
    const order = await SalesOrder.findById(req.params.id).populate('items.product');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'draft') {
      return res.status(400).json({ message: 'Can only confirm draft orders' });
    }

    const procurementResults = [];

    for (const item of order.items) {
      const product = await Product.findById(item.product._id || item.product);
      if (!product) continue;

      const freeQtyBeforeReservation = getFreeToUseQty(product);
      const shortage = Math.max(0, item.quantity - freeQtyBeforeReservation);

      if (shortage > 0 && !product.procureOnDemand) {
        return res.status(400).json({
          message: `${product.name} has only ${freeQtyBeforeReservation} free units. Enable procure on demand or reduce the order quantity.`,
        });
      }

      await reserveStock(product._id, item.quantity);

      if (shortage > 0) {
        const result = await triggerProcurement(product._id, shortage, order._id, req.user._id);
        if (result) procurementResults.push(result);
      }
    }

    order.status = 'confirmed';
    order.confirmedAt = new Date();
    await order.save();

    await logAudit({
      action: 'status_changed',
      module: 'sales',
      documentId: order._id,
      documentNumber: order.orderNumber,
      changes: [{ field: 'status', oldValue: 'draft', newValue: 'confirmed' }],
      description: `Sales Order ${order.orderNumber} confirmed`,
      userId: req.user._id,
      userName: req.user.displayName,
    });

    res.json({ order, procurementResults });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deliver = async (req, res) => {
  try {
    const order = await SalesOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!['confirmed', 'partially_delivered'].includes(order.status)) {
      return res.status(400).json({ message: 'Order must be confirmed to deliver' });
    }

    const { deliveries } = req.body; // [{ itemIndex, quantity }]

    for (const delivery of deliveries) {
      const item = order.items[delivery.itemIndex];
      if (!item) continue;

      const deliverQty = Math.min(delivery.quantity, item.quantity - item.deliveredQty);
      if (deliverQty <= 0) continue;

      item.deliveredQty += deliverQty;

      // Decrease stock
      await recordStockMovement({
        productId: item.product,
        movementType: 'sale',
        quantity: -deliverQty,
        reference: { type: 'SalesOrder', orderId: order._id, orderNumber: order.orderNumber },
        notes: `Delivered ${deliverQty} units for ${order.orderNumber}`,
        userId: req.user._id,
      });

      // Release reservation
      await releaseReservation(item.product, deliverQty);
    }

    // Update order status
    const allDelivered = order.items.every(item => item.deliveredQty >= item.quantity);
    const anyDelivered = order.items.some(item => item.deliveredQty > 0);

    if (allDelivered) {
      order.status = 'fully_delivered';
      order.deliveredAt = new Date();
    } else if (anyDelivered) {
      order.status = 'partially_delivered';
    }

    await order.save();

    await logAudit({
      action: 'delivered',
      module: 'sales',
      documentId: order._id,
      documentNumber: order.orderNumber,
      description: `Delivery processed for ${order.orderNumber}`,
      userId: req.user._id,
      userName: req.user.displayName,
    });

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.cancel = async (req, res) => {
  try {
    const order = await SalesOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status === 'fully_delivered' || order.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot cancel this order' });
    }

    // Release all reservations
    for (const item of order.items) {
      const unreserve = item.quantity - item.deliveredQty;
      if (unreserve > 0) {
        await releaseReservation(item.product, unreserve);
      }
    }

    order.status = 'cancelled';
    await order.save();

    await logAudit({
      action: 'status_changed',
      module: 'sales',
      documentId: order._id,
      documentNumber: order.orderNumber,
      changes: [{ field: 'status', oldValue: 'confirmed', newValue: 'cancelled' }],
      description: `Sales Order ${order.orderNumber} cancelled`,
      userId: req.user._id,
      userName: req.user.displayName,
    });

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
