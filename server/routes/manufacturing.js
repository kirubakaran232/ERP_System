const router = require('express').Router();
const c = require('../controllers/manufacturingController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');

router.use(authenticate);
router.get('/', authorize('admin', 'manufacturing', 'owner'), c.getAll);
router.get('/:id', authorize('admin', 'manufacturing', 'owner'), c.getById);
router.post('/', authorize('admin', 'manufacturing', 'owner'), c.create);
router.post('/:id/confirm', authorize('admin', 'manufacturing', 'owner'), c.confirm);
router.post('/:id/start', authorize('admin', 'manufacturing', 'owner'), c.startProduction);
router.post('/:id/complete', authorize('admin', 'manufacturing', 'owner'), c.complete);
router.post('/:id/cancel', authorize('admin', 'manufacturing', 'owner'), c.cancel);

module.exports = router;
