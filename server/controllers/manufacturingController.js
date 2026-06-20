const ManufacturingOrder = require('../models/ManufacturingOrder');
const WorkOrder = require('../models/WorkOrder');
const BillOfMaterials = require('../models/BillOfMaterials');
const Product = require('../models/Product');
const { recordStockMovement, reserveStock, releaseReservation } = require('../services/inventoryService');
const { logAudit } = require('../services/auditService');

exports.getAll = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const orders = await ManufacturingOrder.find(filter)
      .populate('product', 'name sku')
      .populate('bom', 'name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const order = await ManufacturingOrder.findById(req.params.id)
      .populate('product')
      .populate('bom')
      .populate('components.product', 'name sku onHandQty')
      .populate({ path: 'workOrders', populate: { path: 'workCenter', select: 'name code' } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { product: productId, bom: bomId, quantity, assignee } = req.body;
    const bom = await BillOfMaterials.findById(bomId).populate('components.product operations.workCenter');
    if (!bom) return res.status(404).json({ message: 'BoM not found' });

    const orderNumber = await ManufacturingOrder.generateOrderNumber();
    const components = bom.components.map(c => ({
      product: c.product._id,
      productName: c.product.name,
      requiredQty: c.quantity * quantity,
      consumedQty: 0,
    }));

    const mo = await ManufacturingOrder.create({
      orderNumber, product: productId, bom: bomId, quantity, components,
      assignee: assignee || '', createdBy: req.user._id,
    });

    // Create work orders
    const workOrders = [];
    for (const op of bom.operations.sort((a, b) => a.sequence - b.sequence)) {
      const wo = await WorkOrder.create({
        manufacturingOrder: mo._id, operationName: op.name,
        workCenter: op.workCenter?._id || op.workCenter,
        sequence: op.sequence, duration: op.duration * quantity,
      });
      workOrders.push(wo._id);
    }
    mo.workOrders = workOrders;
    await mo.save();

    await logAudit({ action: 'created', module: 'manufacturing', documentId: mo._id, documentNumber: orderNumber, description: `MO ${orderNumber} created`, userId: req.user._id, userName: req.user.displayName });
    res.status(201).json(mo);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.confirm = async (req, res) => {
  try {
    const mo = await ManufacturingOrder.findById(req.params.id);
    if (!mo) return res.status(404).json({ message: 'Order not found' });
    if (mo.status !== 'draft') return res.status(400).json({ message: 'Can only confirm draft orders' });

    for (const comp of mo.components) {
      const product = await Product.findById(comp.product);
      if (!product) return res.status(404).json({ message: `Component not found: ${comp.product}` });
      if (product.onHandQty - product.reservedQty < comp.requiredQty) {
        return res.status(400).json({
          message: `${product.name} has insufficient free stock. Free: ${Math.max(0, product.onHandQty - product.reservedQty)}, required: ${comp.requiredQty}`,
        });
      }
      await reserveStock(comp.product, comp.requiredQty);
    }

    mo.status = 'confirmed';
    await mo.save();

    await logAudit({ action: 'status_changed', module: 'manufacturing', documentId: mo._id, documentNumber: mo.orderNumber, changes: [{ field: 'status', oldValue: 'draft', newValue: 'confirmed' }], userId: req.user._id, userName: req.user.displayName });
    res.json(mo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.startProduction = async (req, res) => {
  try {
    const mo = await ManufacturingOrder.findById(req.params.id);
    if (!mo) return res.status(404).json({ message: 'Order not found' });
    if (mo.status !== 'confirmed') return res.status(400).json({ message: 'Must be confirmed to start' });

    mo.status = 'in_progress';
    mo.startedAt = new Date();
    await mo.save();

    await logAudit({ action: 'status_changed', module: 'manufacturing', documentId: mo._id, documentNumber: mo.orderNumber, changes: [{ field: 'status', oldValue: 'confirmed', newValue: 'in_progress' }], userId: req.user._id, userName: req.user.displayName });
    res.json(mo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.complete = async (req, res) => {
  try {
    const mo = await ManufacturingOrder.findById(req.params.id).populate('workOrders');
    if (!mo) return res.status(404).json({ message: 'Order not found' });
    if (mo.status !== 'in_progress') return res.status(400).json({ message: 'Must be in progress to complete' });

    // Consume components
    for (const comp of mo.components) {
      comp.consumedQty = comp.requiredQty;
      await recordStockMovement({
        productId: comp.product, movementType: 'manufacturing_consume', quantity: -comp.requiredQty,
        reference: { type: 'ManufacturingOrder', orderId: mo._id, orderNumber: mo.orderNumber },
        notes: `Consumed for ${mo.orderNumber}`, userId: req.user._id,
      });
      await releaseReservation(comp.product, comp.requiredQty);
    }

    // Produce finished goods
    await recordStockMovement({
      productId: mo.product, movementType: 'manufacturing_produce', quantity: mo.quantity,
      reference: { type: 'ManufacturingOrder', orderId: mo._id, orderNumber: mo.orderNumber },
      notes: `Produced ${mo.quantity} units from ${mo.orderNumber}`, userId: req.user._id,
    });

    mo.status = 'done';
    mo.completedAt = new Date();
    await mo.save();

    // Complete all remaining work orders
    await WorkOrder.updateMany({ manufacturingOrder: mo._id, status: { $ne: 'done' } }, { status: 'done', completedAt: new Date() });

    await logAudit({ action: 'completed', module: 'manufacturing', documentId: mo._id, documentNumber: mo.orderNumber, description: `MO ${mo.orderNumber} completed - ${mo.quantity} units produced`, userId: req.user._id, userName: req.user.displayName });
    res.json(mo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.cancel = async (req, res) => {
  try {
    const mo = await ManufacturingOrder.findById(req.params.id);
    if (!mo) return res.status(404).json({ message: 'Order not found' });
    if (mo.status === 'done') return res.status(400).json({ message: 'Cannot cancel completed order' });

    if (['confirmed', 'in_progress'].includes(mo.status)) {
      for (const comp of mo.components) {
        const unreserve = comp.requiredQty - comp.consumedQty;
        if (unreserve > 0) await releaseReservation(comp.product, unreserve);
      }
    }

    const oldStatus = mo.status;
    mo.status = 'cancelled';
    await mo.save();
    await WorkOrder.updateMany({ manufacturingOrder: mo._id }, { status: 'cancelled' });

    await logAudit({ action: 'status_changed', module: 'manufacturing', documentId: mo._id, documentNumber: mo.orderNumber, changes: [{ field: 'status', oldValue: oldStatus, newValue: 'cancelled' }], userId: req.user._id, userName: req.user.displayName });
    res.json(mo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
