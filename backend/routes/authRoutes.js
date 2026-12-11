const express = require('express');
const controller = require('../controllers/authController');
const verifyToken = require('../middleware/auth');

const router = express.Router();

router.post('/register', controller.register); // pública
router.post('/login', controller.login);       // pública
router.get('/me', verifyToken, controller.me); // protegida

module.exports = router;
