const AuditLog = require('../models/AuditLog');

exports.getAll = async (req, res) => {
  try {
    const { module, action, startDate, endDate } = req.query;
    const filter = {};
    if (module) filter.module = module;
    if (action) filter.action = action;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    const logs = await AuditLog.find(filter)
      .populate('performedBy', 'displayName email')
      .sort({ createdAt: -1 })
      .limit(500);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
