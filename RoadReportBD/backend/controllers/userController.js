const User = require('../models/User');

const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ role: 'citizen', is_active: true })
      .select('name points total_reports approved_reports badges')
      .sort({ points: -1, approved_reports: -1, total_reports: -1 })
      .limit(20);

    const rankBadges = ['🥇', '🥈', '🥉'];
    const leaderboard = users.map((u, index) => ({
      id: u._id.toString(),
      rank: index + 1,
      name: u.name,
      points: u.points || 0,
      reports: u.total_reports || 0,
      approved_reports: u.approved_reports || 0,
      badge: rankBadges[index] || (u.points > 500 ? '⭐' : u.points > 200 ? '🔥' : '👍'),
      badges: u.badges || [],
      isUser: req.user?._id?.toString() === u._id.toString(),
    }));

    return res.json({ leaderboard });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to load leaderboard' : error.message });
  }
};

module.exports = { getLeaderboard };
