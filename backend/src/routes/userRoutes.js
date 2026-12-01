const express = require('express');
const user = require('../controllers/userController');
const validate = require('../middleware/validate');
const { requireLogin, allowRoles } = require('../middleware/auth');
const { ratingRules } = require('../validators/rules');

const router = express.Router();

// These routes are for normal users
router.use(requireLogin, allowRoles('user'));

router.get('/', user.getStores);
router.put('/:storeId/rating', ratingRules, validate, user.rateStore);

module.exports = router;
