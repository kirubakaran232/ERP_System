const Product = require('../models/Product');
const PurchaseOrder = require('../models/PurchaseOrder');
const ManufacturingOrder = require('../models/ManufacturingOrder');
const BillOfMaterials = require('../models/BillOfMaterials');
const WorkOrder = require('../models/WorkOrder');
const { reserveStock } = require('./inventoryService');
const { logAudit } = require('./auditService');

const triggerProcurement = async (productId, shortageQty, sourceOrderId, userId) => {
  const product = await Product.findById(productId).populate('defaultVendor defaultBom');
  
  if (!product || !product.procureOnDemand) {
    return null;
  }

  if (product.procurementType === 'purchase') {
    return await createAutoPurchaseOrder(product, shortageQty, sourceOrderId, userId);
  } else if (product.procurementType === 'manufacturing') {
    return await createAutoManufacturingOrder(product, shortageQty, sourceOrderId, userId);
  }

  return null;
};

const createAutoPurchaseOrder = async (product, quantity, sourceOrderId, userId) => {
  const orderNumber = await PurchaseOrder.generateOrderNumber();
  
  const vendorId = product.defaultVendor?._id || product.defaultVendor;
  if (!vendorId) {
    console.warn(`No default vendor for product ${product.name}, skipping auto PO`);
    return null;
  }

  const po = await PurchaseOrder.create({
    orderNumber,
    vendor: vendorId,
    items: [{
      product: product._id,
      productName: product.name,
      quantity,
      unitPrice: product.costPrice,
      total: quantity * product.costPrice,
    }],
    status: 'confirmed',
    totalAmount: quantity * product.costPrice,
    triggeredBy: 'auto',
    sourceOrder: sourceOrderId,
    createdBy: userId,
  });

  await logAudit({
    action: 'auto_created',
    module: 'purchase',
    documentId: po._id,
    documentNumber: orderNumber,
    description: `Auto-created PO for ${quantity} x ${product.name} (shortage from sales order)`,
    userId,
  });

  return { type: 'purchase', order: po };
};

const createAutoManufacturingOrder = async (product, quantity, sourceOrderId, userId) => {
  const bom = product.defaultBom?._id 
    ? await BillOfMaterials.findById(product.defaultBom._id).populate('components.product operations.workCenter')
    : await BillOfMaterials.findOne({ product: product._id, isActive: true }).populate('components.product operations.workCenter');

  if (!bom) {
    console.warn(`No BoM found for product ${product.name}, skipping auto MO`);
    return null;
  }

  const orderNumber = await ManufacturingOrder.generateOrderNumber();

  const components = bom.components.map(comp => ({
    product: comp.product._id,
    productName: comp.product.name,
    requiredQty: comp.quantity * quantity,
    consumedQty: 0,
  }));

  const mo = await ManufacturingOrder.create({
    orderNumber,
    product: product._id,
    bom: bom._id,
    quantity,
    components,
    status: 'confirmed',
    triggeredBy: 'auto',
    sourceOrder: sourceOrderId,
    createdBy: userId,
  });

  // Create work orders from BoM operations
  const workOrders = [];
  for (const op of bom.operations.sort((a, b) => a.sequence - b.sequence)) {
    const wo = await WorkOrder.create({
      manufacturingOrder: mo._id,
      operationName: op.name,
      workCenter: op.workCenter?._id || op.workCenter,
      sequence: op.sequence,
      duration: op.duration * quantity,
      status: 'pending',
    });
    workOrders.push(wo._id);
  }

  mo.workOrders = workOrders;
  await mo.save();

  for (const component of components) {
    await reserveStock(component.product, component.requiredQty);
  }

  await logAudit({
    action: 'auto_created',
    module: 'manufacturing',
    documentId: mo._id,
    documentNumber: orderNumber,
    description: `Auto-created and reserved components for MO ${orderNumber}: ${quantity} x ${product.name}`,
    userId,
  });

  return { type: 'manufacturing', order: mo };
};

module.exports = { triggerProcurement };
