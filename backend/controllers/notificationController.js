const Notification = require('../models/Notification');

exports.getUserNotifications = async (req, res) => {
  console.log('GET /notifications called');
  console.log('User ID from token:', req.user._id);
  console.log('Token user type:', typeof req.userId);

  try {
    const { limit = 50 } = req.query;
    
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('relatedEvent', 'title start end category')
      .lean();

    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const notificationsWithNewFlag = notifications.map(notif => ({
      ...notif,
      isNew: new Date(notif.createdAt) > fiveMinutesAgo && !notif.isRead
    }));

    res.json({
      success: true,
      count: notifications.length,
      notifications: notificationsWithNewFlag
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    
    const notification = await Notification.findOneAndDelete({
      _id: id,
      user: req.user.id
    });

    if (!notification) {
      return res.status(404).json({ 
        success: false, 
        message: 'Notification not found' 
      });
    }

    res.json({ 
      success: true, 
      message: 'Notification deleted' 
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

exports.createNotification = async (userId, type, title, message, eventId = null) => {
  try {
    const notification = new Notification({
      user: userId,
      type,
      title,
      message,
      relatedEvent: eventId
    });

    await notification.save();
    return notification;
  } catch (error) {
    console.error('Create notification error:', error);
    return null;
  }
};