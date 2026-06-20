const router = require('express').Router();
const c = require('../controllers/auditController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');

router.use(authenticate);
router.get('/', authorize('admin', 'owner'), c.getAll);

module.exports = router;
