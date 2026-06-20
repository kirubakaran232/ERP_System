const router = require('express').Router();
const c = require('../controllers/productController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');

router.use(authenticate);
router.get('/', c.getAll);
router.get('/categories', c.getCategories);
router.get('/:id', c.getById);
router.post('/', authorize('admin', 'inventory', 'owner'), c.create);
router.put('/:id', authorize('admin', 'inventory', 'owner'), c.update);
router.delete('/:id', authorize('admin', 'owner'), c.remove);

module.exports = router;
