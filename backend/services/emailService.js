const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD
    }
  });
};

const createInvitationEmail = (event, calendar, inviterName, inviteeEmail) => {
  const subject = `Event invitation: ${event.title}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3788d8;">Event invitation</h2>
      <p>Hello!</p>
      <p><strong>${inviterName}</strong> invites you to the event:</p>
      
      <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
        <h3 style="margin-top: 0;">${event.title}</h3>
        <p><strong>Date and time:</strong> ${new Date(event.start).toLocaleString()}</p>
        <p><strong>Calendar:</strong> ${calendar.name}</p>
        ${event.description ? `<p><strong>Description:</strong> ${event.description}</p>` : ''}
        ${event.location ? `<p><strong>Location:</strong> ${event.location}</p>` : ''}
      </div>
      
      <p>To view event details, go to the Chronos application.</p>
      
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="color: #666; font-size: 12px;">
        This is an automated message from the Chronos Calendar system.
      </p>
    </div>
  `;

  return { subject, html };
};

exports.sendEventInvitation = async (event, calendar, inviter, inviteeEmail) => {
  try {
    console.log('Attempting to send email to:', inviteeEmail);
    console.log('Using Gmail:', process.env.GMAIL_USER);
    
    const transporter = createTransporter();
    
    const { subject, html } = createInvitationEmail(
      event, 
      calendar, 
      inviter.name, 
      inviteeEmail
    );

    const mailOptions = {
      from: `"Chronos Calendar" <${process.env.GMAIL_USER}>`,
      to: inviteeEmail,
      subject: subject,
      html: html,
      text: `Event invitation: ${event.title}. Date: ${event.start}. From: ${inviter.name}`
    };

    console.log('Sending via Gmail...');
    const info = await transporter.sendMail(mailOptions);
    
    console.log('Email sent! ID:', info.messageId);
    
    return { 
      success: true, 
      messageId: info.messageId
    };
    
  } catch (error) {
    console.error('Gmail sending error:', error.message);
    return { success: false, error: error.message };
  }
};