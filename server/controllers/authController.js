const User = require('../models/User');
const { logAudit } = require('../services/auditService');

exports.getMe = async (req, res) => {
  try {
    res.json(req.user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const oldRole = user.role;
    user.role = role;
    await user.save();

    await logAudit({
      action: 'role_changed',
      module: 'user',
      documentId: user._id,
      changes: [{ field: 'role', oldValue: oldRole, newValue: role }],
      description: `Role changed from ${oldRole} to ${role}`,
      userId: req.user._id,
      userName: req.user.displayName,
    });

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
