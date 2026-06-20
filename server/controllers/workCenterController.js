const WorkCenter = require('../models/WorkCenter');
const WorkOrder = require('../models/WorkOrder');

exports.getAllCenters = async (req, res) => {
  try {
    const centers = await WorkCenter.find().sort({ name: 1 });
    res.json(centers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createCenter = async (req, res) => {
  try {
    const center = await WorkCenter.create(req.body);
    res.status(201).json(center);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateCenter = async (req, res) => {
  try {
    const center = await WorkCenter.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!center) return res.status(404).json({ message: 'Work Center not found' });
    res.json(center);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteCenter = async (req, res) => {
  try {
    await WorkCenter.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.startWorkOrder = async (req, res) => {
  try {
    const wo = await WorkOrder.findById(req.params.id);
    if (!wo) return res.status(404).json({ message: 'Work Order not found' });
    wo.status = 'in_progress';
    wo.startedAt = new Date();
    wo.assignee = req.body.assignee || req.user.displayName;
    await wo.save();
    res.json(wo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.completeWorkOrder = async (req, res) => {
  try {
    const wo = await WorkOrder.findById(req.params.id);
    if (!wo) return res.status(404).json({ message: 'Work Order not found' });
    wo.status = 'done';
    wo.completedAt = new Date();
    if (wo.startedAt) {
      wo.actualDuration = Math.round((new Date() - wo.startedAt) / 60000);
    }
    await wo.save();
    res.json(wo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
