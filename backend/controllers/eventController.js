const { Event, Calendar } = require('../models');
const { sendEventInvitation } = require('../services/emailService');

const generateRecurringEvents = async (mainEvent, recurringData) => {
  const generatedEvents = [];
  const { days, endDate } = recurringData;
  
  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);
  
  const endGenerationDate = endDate || 
    new Date(startDate.getFullYear(), startDate.getMonth() + 1, startDate.getDate());
  
  console.log(`Generating from ${startDate.toISOString()} to ${endGenerationDate.toISOString()}`);
  console.log(`Days: ${days}`);
  
  for (let week = 0; week < 4; week++) {
    for (const dayOfWeek of days) {
      const eventDate = new Date(startDate);
      const daysToAdd = (dayOfWeek - eventDate.getDay() + 7) % 7 + (week * 7);
      eventDate.setDate(eventDate.getDate() + daysToAdd);
      
      const mainEventDate = new Date(mainEvent.start);
      mainEventDate.setHours(0, 0, 0, 0);
      const compareDate = new Date(eventDate);
      compareDate.setHours(0, 0, 0, 0);
      if (compareDate.getTime() === mainEventDate.getTime()) {
        console.log(`Skipping duplicate for main event date`);
        continue;
      }
      
      if (eventDate > endGenerationDate) continue;
      
      const eventStart = new Date(eventDate);
      eventStart.setHours(mainEvent.start.getHours(), mainEvent.start.getMinutes(), 0, 0);
      
      const eventEnd = new Date(eventDate);
      eventEnd.setHours(mainEvent.end.getHours(), mainEvent.end.getMinutes(), 0, 0);
      
      const eventCopy = {
        title: mainEvent.title,
        description: mainEvent.description,
        start: eventStart,
        end: eventEnd,
        type: mainEvent.type,
        calendar: mainEvent.calendar,
        creator: mainEvent.creator,
        location: mainEvent.location,
        reminderTime: mainEvent.reminderTime,
        invitedEmails: mainEvent.invitedEmails,
        recurring: {
          days: days,
          endDate: endDate,
          originalEvent: mainEvent._id,
          generateUntil: endGenerationDate
        }
      };
      
      try {
        const generatedEvent = await Event.create(eventCopy);
        generatedEvents.push(generatedEvent);
        console.log(`Generated event for ${eventDate.toISOString()} (day ${dayOfWeek}, week ${week})`);
      } catch (error) {
        console.error('Error generating recurring event:', error);
      }
    }
  }
  
  console.log(`Generated ${generatedEvents.length} recurring events`);
  return generatedEvents;
};

exports.getEvents = async (req, res) => {
  try {
    const userId = req.user._id;
    const userEmail = req.user.email;
    const { 
      calendar, 
      type, 
      startDate, 
      endDate, 
      search,
      page = 1,
      limit = 50
    } = req.query;

    const userIdString = userId.toString();

    const userCalendars = await Calendar.find({
      $or: [
        { owner: userId },
        { owner: userIdString },
        { 'participants.user': userId },
        { 'participants.user': userIdString }
      ]
    }).select('_id');

    const calendarIds = userCalendars.map(c => c._id);

    let filter = {
      $or: [
        { calendar: { $in: calendarIds } },
        { invitedEmails: userEmail } 
      ]
    };

    filter.$or = [
        { calendar: { $in: calendarIds } },
        { invitedEmails: userEmail } 
    ];

    if (calendar) {
      const hasAccess = calendarIds.some(id => id.toString() === calendar);
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'No access to this calendar'
        });
      }
      filter.calendar = calendar;
    }

    if (type) {
      filter.type = type;
    }

    if (startDate || endDate) {
      filter.start = {};
      if (startDate) filter.start.$gte = new Date(startDate);
      if (endDate) filter.start.$lte = new Date(endDate);
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    const events = await Event.find(filter)
      .populate('calendar', 'name color')
      .populate('creator', 'name email')
      .sort({ start: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Event.countDocuments(filter);

    res.json({
      success: true,
      count: events.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      events
    });

  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching events',
      error: error.message
    });
  }
};

exports.getEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const event = await Event.findById(id)
      .populate('calendar', 'name color')
      .populate('creator', 'name email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    const calendar = await Calendar.findById(event.calendar);
    if (!calendar.hasAccess(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No access to this event'
      });
    }

    res.json({
      success: true,
      data: event
    });

  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching event',
      error: error.message
    });
  }
};

exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      start,
      end,
      type,
      calendar,
      location,
      reminderTime,
      invitedEmails,
      recurrence,
      recurring
    } = req.body;

    const userId = req.user._id;

    if (!title || !start || !type || !calendar) {
      return res.status(400).json({
        success: false,
        message: 'Title, start date, type and calendar are required'
      });
    }

    const calendarDoc = await Calendar.findById(calendar);
    if (!calendarDoc) {
      return res.status(404).json({
        success: false,
        message: 'Calendar not found'
      });
    }

    if (!calendarDoc.canEdit(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No permission to create events in this calendar'
      });
    }

    let startDate = new Date(start);
    const endDate = end ? new Date(end) : null;

    if (startDate < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Start date must be in the future'
      });
    }

    if (endDate && endDate <= startDate) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after start date'
      });
    }

    if (recurring && recurring.days) {
      if (!Array.isArray(recurring.days)) {
        return res.status(400).json({
          success: false,
          message: 'Recurring days must be an array'
        });
      }
      
      for (const day of recurring.days) {
        if (day < 0 || day > 6 || !Number.isInteger(day)) {
          return res.status(400).json({
            success: false,
            message: 'Recurring days must be numbers 0-6 (0=Sunday, 1=Monday...)'
          });
        }
      }
      
      const findClosestDay = (fromDate, daysArray) => {
        const result = new Date(fromDate);
        const currentDay = result.getDay();
        
        for (let i = 0; i < 7; i++) {
          const checkDay = (currentDay + i) % 7;
          if (daysArray.includes(checkDay)) {
            result.setDate(result.getDate() + i);
            return result;
          }
        }
        return result;
      };

      if (recurring.days.length > 0) {
        const closestDay = findClosestDay(startDate, recurring.days);
        console.log(`Original start: ${startDate.toISOString()}, Adjusted to: ${closestDay.toISOString()}`);
        startDate = closestDay;
      }
      
      if (recurring.endDate) {
        const recurringEndDate = new Date(recurring.endDate);
        if (recurringEndDate <= startDate) {
          return res.status(400).json({
            success: false,
            message: 'Recurring end date must be after start date'
          });
        }
      }
    }

    const eventData = {
      title,
      description,
      start: startDate,
      end: endDate,
      type,
      calendar,
      creator: userId,
      location,
      reminderTime: reminderTime ? new Date(reminderTime) : undefined,
      invitedEmails,
      recurrence
    };

    if (recurring && recurring.days && recurring.days.length > 0) {
      eventData.recurring = {
        days: recurring.days,
        endDate: recurring.endDate ? new Date(recurring.endDate) : null
      };
    }

    const mainEvent = await Event.create(eventData);
    
    let generatedCount = 0;
    if (recurring && recurring.days && recurring.days.length > 0) {
      const generatedEvents = await generateRecurringEvents(mainEvent, recurring);
      generatedCount = generatedEvents.length;
    }

    await mainEvent.populate('calendar', 'name color');
    await mainEvent.populate('creator', 'name email');

    res.status(201).json({
      success: true,
      message: generatedCount > 0 
        ? `Event created with ${generatedCount} recurring instances` 
        : 'Event created successfully',
      data: mainEvent,
      generatedEventsCount: generatedCount
    });

  } catch (error) {
    console.error('Create event error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating event',
      error: error.message
    });
  }
};

exports.createQuickEvent = async (req, res) => {
  try {
    const { title, start, end, calendar } = req.body;
    const userId = req.user._id;

    const eventData = {
      title: title || 'New event',
      start: new Date(start),
      end: end ? new Date(end) : new Date(new Date(start).getTime() + 60 * 60 * 1000),
      type: 'arrangement',
      calendar,
      creator: userId
    };

    const calendarDoc = await Calendar.findById(calendar);
    if (!calendarDoc || !calendarDoc.canEdit(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No permission to create events in this calendar'
      });
    }

    const event = await Event.create(eventData);
    await event.populate('calendar', 'name color');

    res.status(201).json({
      success: true,
      message: 'Quick event created successfully',
      event
    });

  } catch (error) {
    console.error('Create quick event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating quick event',
      error: error.message
    });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const updateData = req.body;
    const { updateAllRecurring = false } = req.body;

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    const calendar = await Calendar.findById(event.calendar);
    if (!calendar.canEdit(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No permission to edit this event'
      });
    }

    if (updateData.start) {
      const startDate = new Date(updateData.start);
      if (startDate < new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Start date must be in the future'
        });
      }
    }

    if (updateData.end) {
      const endDate = new Date(updateData.end);
      const startDate = updateData.start ? new Date(updateData.start) : event.start;
      
      if (endDate <= startDate) {
        return res.status(400).json({
          success: false,
          message: 'End date must be after start date'
        });
      }
    }

    if (updateAllRecurring && 
        event.recurring && 
        event.recurring.days && 
        event.recurring.days.length > 0) {
      
      const mainEventId = event.recurring.originalEvent || event._id;
      
      let mainEvent = event;
      if (event.recurring.originalEvent) {
        mainEvent = await Event.findById(mainEventId);
        if (!mainEvent) {
          return res.status(404).json({
            success: false,
            message: 'Main recurring event not found'
          });
        }
      }

      console.log(`Regenerating recurring queue for event ${mainEventId}`);

      const deleteResult = await Event.deleteMany({
        'recurring.originalEvent': mainEventId
      });
      console.log(`Deleted ${deleteResult.deletedCount} recurring events`);

      Object.keys(updateData).forEach(key => {
        if (key !== '_id' && key !== 'creator' && key !== 'calendar') {
          mainEvent[key] = updateData[key];
        }
      });
      await mainEvent.save();

      let regeneratedCount = 0;
      if (updateData.recurring && 
          updateData.recurring.days && 
          updateData.recurring.days.length > 0) {
        
        const generatedEvents = await generateRecurringEvents(mainEvent, updateData.recurring);
        regeneratedCount = generatedEvents.length;
        console.log(`Regenerated ${regeneratedCount} recurring events`);
      }

      await mainEvent.populate('calendar', 'name color');
      await mainEvent.populate('creator', 'name email');

      return res.json({
        success: true,
        message: `Recurring queue regenerated with ${regeneratedCount} new events`,
        data: mainEvent,
        regeneratedCount
      });
    }

    Object.keys(updateData).forEach(key => {
      if (key !== '_id' && key !== 'creator' && key !== 'calendar') {
        event[key] = updateData[key];
      }
    });

    await event.save();
    await event.populate('calendar', 'name color');
    await event.populate('creator', 'name email');

    res.json({
      success: true,
      message: 'Event updated successfully',
      data: event
    });

  } catch (error) {
    console.error('UPDATE EVENT ERROR:');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating event',
      error: error.message
    });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    const calendar = await Calendar.findById(event.calendar);
    
    const canDelete = event.creator.equals(userId) || 
                     calendar.owner.equals(userId) || 
                     calendar.canEdit(userId);

    if (!canDelete) {
      return res.status(403).json({
        success: false,
        message: 'No permission to delete this event'
      });
    }

    let deletedCount = 1;
    if (!event.recurring || !event.recurring.originalEvent) {
      const recurringEvents = await Event.find({
        'recurring.originalEvent': event._id
      });
      
      if (recurringEvents.length > 0) {
        await Event.deleteMany({
          $or: [
            { _id: event._id },
            { 'recurring.originalEvent': event._id }
          ]
        });
        deletedCount = recurringEvents.length + 1;
      } else {
        await Event.deleteOne({ _id: id });
      }
    } else {
      await Event.deleteOne({ _id: id });
    }

    res.json({
      success: true,
      message: `Event${deletedCount > 1 ? ' and ' + (deletedCount - 1) + ' recurring instances' : ''} deleted successfully`,
      deletedCount
    });

  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting event',
      error: error.message
    });
  }
};

exports.toggleEventCompletion = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (event.type !== 'task') {
      return res.status(400).json({
        success: false,
        message: 'Only tasks can be marked as completed'
      });
    }

    const calendar = await Calendar.findById(event.calendar);
    if (!calendar.canEdit(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No permission to edit this event'
      });
    }

    event.isCompleted = !event.isCompleted;
    await event.save();

    res.json({
      success: true,
      message: `Task marked as ${event.isCompleted ? 'completed' : 'incomplete'}`,
      event
    });

  } catch (error) {
    console.error('Toggle completion error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating task status',
      error: error.message
    });
  }
};

exports.inviteToEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { emails } = req.body;
    const userId = req.user._id;

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Emails array is required'
      });
    }

    const event = await Event.findById(id)
      .populate('calendar')
      .populate('creator', 'name email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    const calendar = await Calendar.findById(event.calendar);
    if (!calendar.canEdit(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No permission to invite to this event'
      });
    }

    const newEmails = emails.filter(email => 
      !event.invitedEmails.includes(email)
    );

    if (newEmails.length > 0) {
      event.invitedEmails.push(...newEmails);
      await event.save();
    }

    const invitationResults = [];
    
    for (const email of newEmails) {
      const result = await sendEventInvitation(
        event, 
        calendar, 
        event.creator, 
        email
      );
      
      invitationResults.push({
        email,
        success: result.success,
        messageId: result.messageId,
        previewUrl: result.previewUrl
      });
    }

    res.json({
      success: true,
      message: `Invitations sent to ${newEmails.length} email(s)`,
      event: await event.populate('calendar', 'name color'),
      invitationResults
    });

  } catch (error) {
    console.error('Invite to event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending invitations',
      error: error.message
    });
  }
};