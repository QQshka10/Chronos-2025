const { Calendar, Event, User } = require('../models');
const { ObjectId } = require('mongoose').Types;

exports.getUserCalendars = async (req, res) => {
  try {
    const userIdString = req.user._id.toString();

    const calendars = await Calendar.find({
      $or: [
        { owner: userIdString },
        { 'participants.user': userIdString }
      ]
    })
    .populate('owner', 'name email')
    .populate('participants.user', 'name email')
    .sort({ isDefault: -1, createdAt: -1 });

    res.json({
      success: true,
      count: calendars.length,
      data: calendars
    });

  } catch (error) {
    console.error('Get calendars error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching calendars',
      error: error.message
    });
  }
};

exports.createCalendar = async (req, res) => {
  try {
    const { name, description, color } = req.body;
    const userId = req.user._id;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Calendar name is required'
      });
    }

    let calendar = new Calendar({
      name,
      description,
      color: color || '#3788d8',
      owner: userId,
      participants: []
    });

    calendar = await calendar.save();

    await calendar.populate('owner', 'name email');
    await calendar.populate('participants.user', 'name email');

    res.status(201).json({
      success: true,
      message: 'Calendar created successfully',
      data: calendar
    });

  } catch (error) {
    console.error('Create calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating calendar',
      error: error.message
    });
  }
};

exports.updateCalendar = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, color } = req.body;
    const userId = req.user._id;

    const calendar = await Calendar.findById(id);
    
    if (!calendar) {
      return res.status(404).json({
        success: false,
        message: 'Calendar not found'
      });
    }

    if (!calendar.canEdit(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No permission to edit this calendar'
      });
    }

    if (name !== undefined) calendar.name = name;
    if (description !== undefined) calendar.description = description;
    if (color !== undefined) calendar.color = color;

    await calendar.save();
    await calendar.populate('owner', 'name email');
    await calendar.populate('participants.user', 'name email');

    res.json({
      success: true,
      message: 'Calendar updated successfully',
      calendar
    });

  } catch (error) {
    console.error('Update calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating calendar',
      error: error.message
    });
  }
};

exports.deleteCalendar = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const calendar = await Calendar.findById(id);
    
    if (!calendar) {
      return res.status(404).json({
        success: false,
        message: 'Calendar not found'
      });
    }

    if (!calendar.owner.equals(userId)) {
      return res.status(403).json({
        success: false,
        message: 'Only calendar owner can delete calendar'
      });
    }

    await Calendar.deleteOne({ _id: id });

    res.json({
      success: true,
      message: 'Calendar deleted successfully'
    });

  } catch (error) {
    console.error('Delete calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting calendar',
      error: error.message
    });
  }
};

exports.shareCalendar = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, role = 'viewer' } = req.body;
    const userId = req.user._id;

    const calendar = await Calendar.findById(id);
    
    if (!calendar) {
      return res.status(404).json({
        success: false,
        message: 'Calendar not found'
      });
    }

    if (!calendar.owner.equals(userId)) {
      return res.status(403).json({
        success: false,
        message: 'Only calendar owner can share calendar'
      });
    }

    const userToShare = await User.findOne({ email });
    
    if (!userToShare) {
      return res.status(404).json({
        success: false,
        message: 'User with this email not found'
      });
    }

    if (userToShare._id.equals(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot share calendar with yourself'
      });
    }

    const alreadyParticipant = calendar.participants.find(
      p => p.user.equals(userToShare._id)
    );
    
    if (alreadyParticipant) {
      return res.status(400).json({
        success: false,
        message: 'User is already a participant'
      });
    }

    calendar.participants.push({
      user: userToShare._id,
      role
    });

    await calendar.save();
    await calendar.populate('participants.user', 'name email');

    res.json({
      success: true,
      message: `Calendar shared with ${email} successfully`,
      calendar
    });

  } catch (error) {
    console.error('Share calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sharing calendar',
      error: error.message
    });
  }
};

exports.removeParticipant = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const currentUserId = req.user._id;

    const calendar = await Calendar.findById(id);
    
    if (!calendar) {
      return res.status(404).json({
        success: false,
        message: 'Calendar not found'
      });
    }

    if (!calendar.owner.equals(currentUserId)) {
      return res.status(403).json({
        success: false,
        message: 'Only calendar owner can remove participants'
      });
    }

    const participantIndex = calendar.participants.findIndex(
      p => p.user.toString() === userId
    );

    if (participantIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Participant not found in this calendar'
      });
    }

    calendar.participants.splice(participantIndex, 1);
    await calendar.save();
    await calendar.populate('participants.user', 'name email');

    res.json({
      success: true,
      message: 'Participant removed successfully',
      calendar
    });

  } catch (error) {
    console.error('Remove participant error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing participant',
      error: error.message
    });
  }
};