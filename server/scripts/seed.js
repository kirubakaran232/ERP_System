require('dotenv').config();
const mongoose = require('mongoose');

const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const Customer = require('../models/Customer');
const WorkCenter = require('../models/WorkCenter');
const BillOfMaterials = require('../models/BillOfMaterials');

const upsertBy = async (Model, filter, data) => {
  return Model.findOneAndUpdate(filter, { $set: data }, { new: true, upsert: true, runValidators: true });
};

const seed = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required. Copy .env.example to .env first.');
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const vendor = await upsertBy(Vendor, { name: 'Global Supply Co.' }, {
    name: 'Global Supply Co.',
    email: 'orders@globalsupply.example',
    phone: '+91 98765 10001',
    address: 'Industrial Area, Bengaluru',
    isActive: true,
  });

  await upsertBy(Customer, { name: 'Acme Retail Group' }, {
    name: 'Acme Retail Group',
    email: 'buying@acmeretail.example',
    phone: '+91 98765 20002',
    address: 'MG Road, Bengaluru',
    isActive: true,
  });

  const assembly = await upsertBy(WorkCenter, { code: 'ASM' }, {
    name: 'Assembly Line',
    code: 'ASM',
    description: 'Primary product assembly station',
    isActive: true,
  });

  const paint = await upsertBy(WorkCenter, { code: 'PNT' }, {
    name: 'Paint Floor',
    code: 'PNT',
    description: 'Finishing and painting area',
    isActive: true,
  });

  const pack = await upsertBy(WorkCenter, { code: 'PKG' }, {
    name: 'Packaging Unit',
    code: 'PKG',
    description: 'Final inspection and packaging',
    isActive: true,
  });

  const frame = await upsertBy(Product, { sku: 'FRAME-STD' }, {
    name: 'Standard Frame',
    sku: 'FRAME-STD',
    category: 'Component',
    salesPrice: 0,
    costPrice: 180,
    onHandQty: 160,
    reservedQty: 0,
    procurementStrategy: 'MTS',
    procureOnDemand: true,
    procurementType: 'purchase',
    defaultVendor: vendor._id,
    reorderLevel: 40,
    reorderQty: 100,
    isActive: true,
  });

  const panel = await upsertBy(Product, { sku: 'PANEL-STD' }, {
    name: 'Standard Panel',
    sku: 'PANEL-STD',
    category: 'Component',
    salesPrice: 0,
    costPrice: 850,
    onHandQty: 40,
    reservedQty: 0,
    procurementStrategy: 'MTS',
    procureOnDemand: true,
    procurementType: 'purchase',
    defaultVendor: vendor._id,
    reorderLevel: 12,
    reorderQty: 30,
    isActive: true,
  });

  const screws = await upsertBy(Product, { sku: 'SCR-12' }, {
    name: 'Screw Set',
    sku: 'SCR-12',
    category: 'Component',
    salesPrice: 0,
    costPrice: 8,
    onHandQty: 800,
    reservedQty: 0,
    procurementStrategy: 'MTS',
    procureOnDemand: true,
    procurementType: 'purchase',
    defaultVendor: vendor._id,
    reorderLevel: 200,
    reorderQty: 500,
    isActive: true,
  });

  const finishedGood = await upsertBy(Product, { sku: 'FG-1000' }, {
    name: 'Finished Assembly',
    sku: 'FG-1000',
    category: 'Finished Goods',
    description: 'Standard made-to-order finished product',
    salesPrice: 7500,
    costPrice: 3100,
    onHandQty: 5,
    reservedQty: 0,
    procurementStrategy: 'MTO',
    procureOnDemand: true,
    procurementType: 'manufacturing',
    defaultVendor: null,
    reorderLevel: 2,
    reorderQty: 10,
    isActive: true,
  });

  const bom = await upsertBy(BillOfMaterials, { name: 'Finished Assembly v1', product: finishedGood._id }, {
    name: 'Finished Assembly v1',
    product: finishedGood._id,
    components: [
      { product: frame._id, quantity: 2 },
      { product: panel._id, quantity: 1 },
      { product: screws._id, quantity: 12 },
    ],
    operations: [
      { name: 'Assembly', workCenter: assembly._id, duration: 60, sequence: 1 },
      { name: 'Painting', workCenter: paint._id, duration: 30, sequence: 2 },
      { name: 'Packing', workCenter: pack._id, duration: 20, sequence: 3 },
    ],
    isActive: true,
    version: 1,
  });

  finishedGood.defaultBom = bom._id;
  await finishedGood.save();

  console.log('Seed complete: demo products, BoM, vendor, customer, and work centers are ready.');
};

seed()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
