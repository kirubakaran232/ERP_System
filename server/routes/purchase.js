const router = require('express').Router();
const c = require('../controllers/purchaseController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');

router.use(authenticate);
router.get('/', authorize('admin', 'purchase', 'owner'), c.getAll);
router.get('/:id', authorize('admin', 'purchase', 'owner'), c.getById);
router.post('/', authorize('admin', 'purchase', 'owner'), c.create);
router.put('/:id', authorize('admin', 'purchase', 'owner'), c.update);
router.post('/:id/confirm', authorize('admin', 'purchase', 'owner'), c.confirm);
router.post('/:id/receive', authorize('admin', 'purchase', 'inventory', 'owner'), c.receive);

module.exports = router;
