const nodemailer = require('nodemailer');

// Настройка транспорта для Gmail
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD
    }
  });
};

// Шаблон email приглашения
const createInvitationEmail = (event, calendar, inviterName, inviteeEmail) => {
  const subject = `Приглашение на событие: ${event.title}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3788d8;">Приглашение на событие</h2>
      <p>Здравствуйте!</p>
      <p><strong>${inviterName}</strong> приглашает вас на событие:</p>
      
      <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
        <h3 style="margin-top: 0;">${event.title}</h3>
        <p><strong>Дата и время:</strong> ${new Date(event.start).toLocaleString('ru-RU')}</p>
        <p><strong>Календарь:</strong> ${calendar.name}</p>
        ${event.description ? `<p><strong>Описание:</strong> ${event.description}</p>` : ''}
        ${event.location ? `<p><strong>Место:</strong> ${event.location}</p>` : ''}
      </div>
      
      <p>Для просмотра деталей события, перейдите в приложение Chronos.</p>
      
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="color: #666; font-size: 12px;">
        Это автоматическое сообщение от системы Chronos Calendar.
      </p>
    </div>
  `;

  return { subject, html };
};

// Отправка приглашения
exports.sendEventInvitation = async (event, calendar, inviter, inviteeEmail) => {
  try {
    console.log('🔄 Попытка отправить email на:', inviteeEmail);
    console.log('📧 Используем Gmail:', process.env.GMAIL_USER);
    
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
      text: `Приглашение на событие: ${event.title}. Дата: ${event.start}. От: ${inviter.name}`
    };

    console.log('📤 Отправка через Gmail...');
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ Email отправлен! ID:', info.messageId);
    
    return { 
      success: true, 
      messageId: info.messageId
    };
    
  } catch (error) {
    console.error('❌ Ошибка отправки Gmail:', error.message);
    return { success: false, error: error.message };
  }
};