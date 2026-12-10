const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect, authorizeRoles } = require('../middleware/auth');

router.post('/login', authController.login);
router.post('/register', authController.registerViewer);
router.get('/me', protect, authController.me);

router.get('/users', protect, authorizeRoles('Administrator'), authController.listUsers);
router.post('/users', protect, authorizeRoles('Administrator'), authController.createUser);
router.put('/users/:id', protect, authorizeRoles('Administrator'), authController.updateUser);
router.delete('/users/:id', protect, authorizeRoles('Administrator'), authController.deleteUser);

module.exports = router;
