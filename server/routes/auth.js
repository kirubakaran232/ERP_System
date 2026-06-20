const router = require('express').Router();
const { getMe, getAllUsers, updateRole } = require('../controllers/authController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');

router.get('/me', authenticate, getMe);
router.get('/users', authenticate, authorize('admin'), getAllUsers);
router.put('/users/:id/role', authenticate, authorize('admin'), updateRole);

module.exports = router;
