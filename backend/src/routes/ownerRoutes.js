const express = require('express');
const owner = require('../controllers/ownerController');
const { requireLogin, allowRoles } = require('../middleware/auth');

const router = express.Router();

// These routes are for store owners
router.use(requireLogin, allowRoles('owner'));

router.get('/dashboard', owner.getDashboard);

module.exports = router;
