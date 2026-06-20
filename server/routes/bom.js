const router = require('express').Router();
const c = require('../controllers/bomController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');

router.use(authenticate);
router.get('/', c.getAll);
router.get('/product/:productId', c.getByProduct);
router.get('/:id', c.getById);
router.post('/', authorize('admin', 'manufacturing', 'owner'), c.create);
router.put('/:id', authorize('admin', 'manufacturing', 'owner'), c.update);
router.delete('/:id', authorize('admin', 'owner'), c.remove);

module.exports = router;
