const AuditLog = require('../models/AuditLog');

const logAudit = async ({ action, module, documentId, documentNumber, changes = [], description = '', userId, userName }) => {
  try {
    await AuditLog.create({
      action,
      module,
      documentId,
      documentNumber,
      changes,
      description,
      performedBy: userId,
      performedByName: userName || 'System',
    });
  } catch (error) {
    console.error('Audit log error:', error.message);
  }
};

module.exports = { logAudit };
