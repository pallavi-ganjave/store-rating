const express = require('express');
const admin = require('../controllers/adminController');
const validate = require('../middleware/validate');
const { requireLogin, allowRoles } = require('../middleware/auth');
const { addUserRules, addStoreRules } = require('../validators/rules');

const router = express.Router();

// Every route here is for admins only
router.use(requireLogin, allowRoles('admin'));

router.get('/dashboard', admin.getDashboard);

router.get('/users', admin.getUsers);
router.get('/users/:id', admin.getUserDetails);
router.post('/users', addUserRules, validate, admin.addUser);

router.get('/stores', admin.getStores);
router.post('/stores', addStoreRules, validate, admin.addStore);

router.get('/owners/available', admin.getAvailableOwners);

module.exports = router;
