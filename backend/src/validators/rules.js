const { body } = require('express-validator');

// Rules from the challenge document, written once and reused everywhere

const nameRule = (field = 'name') =>
  body(field)
    .trim()
    .isLength({ min: 20, max: 60 })
    .withMessage('Name must be between 20 and 60 characters');

const emailRule = () =>
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email')
    .toLowerCase();

const addressRule = () =>
  body('address')
    .trim()
    .notEmpty()
    .withMessage('Address is required')
    .isLength({ max: 400 })
    .withMessage('Address can be at most 400 characters');

const passwordRule = (field = 'password') =>
  body(field)
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be 8 to 16 characters')
    .matches(/[A-Z]/)
    .withMessage('Password must have at least one uppercase letter')
    .matches(/[^A-Za-z0-9]/)
    .withMessage('Password must have at least one special character');

const roleRule = () =>
  body('role')
    .isIn(['admin', 'user', 'owner'])
    .withMessage('Role must be admin, user or owner');

const ratingRule = () =>
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be a number from 1 to 5')
    .toInt();

module.exports = {
  signupRules: [nameRule(), emailRule(), addressRule(), passwordRule()],
  loginRules: [emailRule(), body('password').notEmpty().withMessage('Password is required')],
  changePasswordRules: [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    passwordRule('newPassword'),
  ],
  addUserRules: [nameRule(), emailRule(), addressRule(), passwordRule(), roleRule()],
  addStoreRules: [
    nameRule(),
    emailRule(),
    addressRule(),
    body('ownerId').optional({ values: 'falsy' }).isInt().withMessage('Owner is not valid').toInt(),
  ],
  ratingRules: [ratingRule()],
};
