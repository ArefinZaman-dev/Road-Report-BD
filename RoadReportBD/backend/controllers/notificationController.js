const Notification = require('../models/Notification');
const timeAgo = require('../utils/timeAgo');

const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    const formatted = notifications.map((n) => ({
      id: n._id.toString(),
      title: n.title,
      body: n.body,
      type: n.type,
      read: n.read,
      report: n.report,
      time: timeAgo(n.createdAt),
    }));

    return res.json({ notifications: formatted });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    return res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getNotifications, markAllRead };
