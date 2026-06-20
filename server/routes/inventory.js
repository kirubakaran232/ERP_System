const router = require('express').Router();
const c = require('../controllers/inventoryController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');

router.use(authenticate);
router.get('/stock', c.getStockOverview);
router.get('/ledger', c.getLedger);
router.post('/adjust', authorize('admin', 'inventory', 'owner'), c.adjustStock);

module.exports = router;
