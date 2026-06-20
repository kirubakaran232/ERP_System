const router = require('express').Router();
const c = require('../controllers/salesController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');

router.use(authenticate);
router.get('/', authorize('admin', 'sales', 'owner'), c.getAll);
router.get('/:id', authorize('admin', 'sales', 'owner'), c.getById);
router.post('/', authorize('admin', 'sales', 'owner'), c.create);
router.put('/:id', authorize('admin', 'sales', 'owner'), c.update);
router.post('/:id/confirm', authorize('admin', 'sales', 'owner'), c.confirm);
router.post('/:id/deliver', authorize('admin', 'sales', 'inventory', 'owner'), c.deliver);
router.post('/:id/cancel', authorize('admin', 'sales', 'owner'), c.cancel);

module.exports = router;
