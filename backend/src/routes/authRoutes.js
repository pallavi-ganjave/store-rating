const express = require('express');
const auth = require('../controllers/authController');
const validate = require('../middleware/validate');
const { requireLogin } = require('../middleware/auth');
const { signupRules, loginRules, changePasswordRules } = require('../validators/rules');

const router = express.Router();

router.post('/signup', signupRules, validate, auth.signup);
router.post('/login', loginRules, validate, auth.login);
router.put('/password', requireLogin, changePasswordRules, validate, auth.changePassword);

module.exports = router;
