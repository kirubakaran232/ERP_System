const PurchaseOrder = require('../models/PurchaseOrder');
const { recordStockMovement } = require('../services/inventoryService');
const { logAudit } = require('../services/auditService');

exports.getAll = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.orderNumber = { $regex: search, $options: 'i' };

    const orders = await PurchaseOrder.find(filter)
      .populate('vendor', 'name')
      .populate('createdBy', 'displayName')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const order = await PurchaseOrder.findById(req.params.id)
      .populate('vendor')
      .populate('items.product')
      .populate('createdBy', 'displayName')
      .populate('sourceOrder', 'orderNumber');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const orderNumber = await PurchaseOrder.generateOrderNumber();
    const order = await PurchaseOrder.create({
      ...req.body,
      orderNumber,
      createdBy: req.user._id,
    });

    await logAudit({
      action: 'created',
      module: 'purchase',
      documentId: order._id,
      documentNumber: orderNumber,
      description: `Purchase Order ${orderNumber} created`,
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
    const order = await PurchaseOrder.findById(req.params.id);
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
    const order = await PurchaseOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'draft') {
      return res.status(400).json({ message: 'Can only confirm draft orders' });
    }

    order.status = 'confirmed';
    await order.save();

    await logAudit({
      action: 'status_changed',
      module: 'purchase',
      documentId: order._id,
      documentNumber: order.orderNumber,
      changes: [{ field: 'status', oldValue: 'draft', newValue: 'confirmed' }],
      description: `Purchase Order ${order.orderNumber} confirmed`,
      userId: req.user._id,
      userName: req.user.displayName,
    });

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.receive = async (req, res) => {
  try {
    const order = await PurchaseOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!['confirmed', 'partially_received'].includes(order.status)) {
      return res.status(400).json({ message: 'Order must be confirmed to receive' });
    }

    const { receipts } = req.body; // [{ itemIndex, quantity }]

    for (const receipt of receipts) {
      const item = order.items[receipt.itemIndex];
      if (!item) continue;

      const receiveQty = Math.min(receipt.quantity, item.quantity - item.receivedQty);
      if (receiveQty <= 0) continue;

      item.receivedQty += receiveQty;

      // Increase stock
      await recordStockMovement({
        productId: item.product,
        movementType: 'purchase',
        quantity: receiveQty,
        reference: { type: 'PurchaseOrder', orderId: order._id, orderNumber: order.orderNumber },
        notes: `Received ${receiveQty} units from ${order.orderNumber}`,
        userId: req.user._id,
      });
    }

    // Update order status
    const allReceived = order.items.every(item => item.receivedQty >= item.quantity);
    const anyReceived = order.items.some(item => item.receivedQty > 0);

    if (allReceived) {
      order.status = 'fully_received';
    } else if (anyReceived) {
      order.status = 'partially_received';
    }

    await order.save();

    await logAudit({
      action: 'received',
      module: 'purchase',
      documentId: order._id,
      documentNumber: order.orderNumber,
      description: `Receipt processed for ${order.orderNumber}`,
      userId: req.user._id,
      userName: req.user.displayName,
    });

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
