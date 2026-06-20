const Product = require('../models/Product');
const { logAudit } = require('../services/auditService');

exports.getAll = async (req, res) => {
  try {
    const { search, category, active } = req.query;
    const filter = {};
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
    if (category) filter.category = category;
    if (active !== undefined) filter.isActive = active === 'true';

    const products = await Product.find(filter)
      .populate('defaultVendor', 'name')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('defaultVendor', 'name')
      .populate('defaultBom', 'name');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    await logAudit({
      action: 'created',
      module: 'product',
      documentId: product._id,
      documentNumber: product.sku,
      description: `Product "${product.name}" created`,
      userId: req.user._id,
      userName: req.user.displayName,
    });
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const old = await Product.findById(req.params.id);
    if (!old) return res.status(404).json({ message: 'Product not found' });

    const changes = [];
    for (const key of Object.keys(req.body)) {
      if (String(old[key]) !== String(req.body[key])) {
        changes.push({ field: key, oldValue: old[key], newValue: req.body[key] });
      }
    }

    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    if (changes.length > 0) {
      await logAudit({
        action: 'updated',
        module: 'product',
        documentId: product._id,
        documentNumber: product.sku,
        changes,
        description: `Product "${product.name}" updated`,
        userId: req.user._id,
        userName: req.user.displayName,
      });
    }

    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    
    await logAudit({
      action: 'deleted',
      module: 'product',
      documentId: product._id,
      documentNumber: product.sku,
      description: `Product "${product.name}" deleted`,
      userId: req.user._id,
      userName: req.user.displayName,
    });

    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
