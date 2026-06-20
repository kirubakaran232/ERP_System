const StockLedger = require('../models/StockLedger');
const Product = require('../models/Product');

const recordStockMovement = async ({ productId, movementType, quantity, reference, notes = '', userId }) => {
  const product = await Product.findById(productId);
  if (!product) throw new Error('Product not found');

  const nextOnHandQty = product.onHandQty + quantity;
  if (nextOnHandQty < 0) {
    throw new Error(`Insufficient stock for ${product.name}. Available: ${product.onHandQty}, requested: ${Math.abs(quantity)}`);
  }

  product.onHandQty = nextOnHandQty;
  await product.save();

  // Create ledger entry
  const ledgerEntry = await StockLedger.create({
    product: productId,
    movementType,
    quantity,
    reference,
    balanceAfter: product.onHandQty,
    notes,
    createdBy: userId,
  });

  return ledgerEntry;
};

const reserveStock = async (productId, quantity) => {
  const product = await Product.findById(productId);
  if (!product) throw new Error('Product not found');
  if (quantity <= 0) return product;
  product.reservedQty += quantity;
  await product.save();
  return product;
};

const releaseReservation = async (productId, quantity) => {
  const product = await Product.findById(productId);
  if (!product) throw new Error('Product not found');
  if (quantity <= 0) return product;
  product.reservedQty = Math.max(0, product.reservedQty - quantity);
  await product.save();
  return product;
};

const getFreeToUseQty = (product) => Math.max(0, product.onHandQty - product.reservedQty);

module.exports = { recordStockMovement, reserveStock, releaseReservation, getFreeToUseQty };
