const express = require('express');
const { getLeaderboard } = require('../controllers/userController');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/leaderboard', optionalAuth, getLeaderboard);

module.exports = router;
