const router = require('express').Router();
const c = require('../controllers/workCenterController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');

router.use(authenticate);
router.get('/', c.getAllCenters);
router.post('/', authorize('admin', 'manufacturing'), c.createCenter);
router.put('/:id', authorize('admin', 'manufacturing'), c.updateCenter);
router.delete('/:id', authorize('admin'), c.deleteCenter);
router.post('/work-orders/:id/start', authorize('admin', 'manufacturing'), c.startWorkOrder);
router.post('/work-orders/:id/complete', authorize('admin', 'manufacturing'), c.completeWorkOrder);

module.exports = router;
