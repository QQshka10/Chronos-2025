const Event = require('../models/Event');
const Notification = require('../models/Notification');

const NOTIFICATION_SCAN_INTERVAL = 30 * 1000; 
let scanInterval;

const scanEventsForNotifications = async () => {
  try {
    const now = new Date();
    const in15Minutes = new Date(now.getTime() + 15 * 60 * 1000);
    
    const upcomingEvents = await Event.find({
      start: {
        $gte: now,           
        $lte: in15Minutes       
      }
    }).populate('creator', 'name email');

    upcomingEvents.forEach(event => {
      const minsLeft = Math.round((event.start - now) / 60000);
    });

    for (const event of upcomingEvents) {
      const existingNotification = await Notification.findOne({
        relatedEvent: event._id,
        type: 'event_soon'
      });

      if (!existingNotification) {
        const minsLeft = Math.round((event.start - now) / 60000);
        await Notification.create({
          user: event.creator._id,
          type: 'event_soon',
          title: `Event starting soon: ${event.title}`,
          message: `"${event.title}" starts in ${minsLeft} minutes`,
          relatedEvent: event._id,
          isRead: false
        });
        
      }
    }

    const overdueTasks = await Event.find({
      type: 'task',
      isCompleted: false,
      end: { $lt: now }
    }).populate('creator', 'name email');

    
    for (const task of overdueTasks) {
      const existingNotification = await Notification.findOne({
        relatedEvent: task._id,
        type: 'overdue'
      });

      if (!existingNotification) {
        await Notification.create({
          user: task.creator._id,
          type: 'overdue',
          title: `Task overdue: ${task.title}`,
          message: `Task "${task.title}" is overdue!`,
          relatedEvent: task._id,
          isRead: false
        });
        
      }
    }


  } catch (error) {
    console.error('Error:', error.message);
  }
};

const startNotificationScanner = () => {
  if (scanInterval) {
    clearInterval(scanInterval);
  }
  
  
  scanEventsForNotifications();
  
  scanInterval = setInterval(scanEventsForNotifications, NOTIFICATION_SCAN_INTERVAL);
  
  return scanInterval;
};

const stopNotificationScanner = () => {
  if (scanInterval) {
    clearInterval(scanInterval);
    scanInterval = null;
  }
};

module.exports = {
  startNotificationScanner,
  stopNotificationScanner,
  scanEventsForNotifications
};