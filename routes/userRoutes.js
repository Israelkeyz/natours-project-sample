const express = require('express');
const multer = require('multer');
const userController = require('./../controllers/userController');
const authController = require('./../controllers/authController');

const router = express.Router();

router.post('/signup', authController.signup);

router.post('/login', authController.login);

router.get('/logout', authController.logout);

router.post('/forgotPassword', authController.forgotPassword);

router.patch('/resetPassword/:token', authController.resetPassword);

//this will use the protect middleware for all the routes below
router.use(authController.protect);

router.patch(
  '/updateMyPassword',
  /* authController.protect, */
  authController.updatePassword,
);

router.get(
  '/me',
  /* authController.protect, */
  userController.getMe,
  userController.getUser,
);
router.patch(
  '/updateMe',
  /* authController.protect, */ userController.uploadUserPhoto,
  userController.resizeUserPhoto,
  userController.updateMe,
); // 'photo' is the name of the form field which uploads the file(a photo in this case)
router.delete(
  '/deleteMe',
  /* authController.protect, */ userController.deleteMe,
);

//this will restrict all the routes below to the admin
router.use(authController.restrictTo('admin'));

router
  .route('/')
  .get(userController.getAllUsers)
  .post(userController.createUser);

router
  .route('/:id')
  .get(userController.getUser)
  .patch(userController.updateUser)
  .delete(userController.deleteUser);

module.exports = router;
