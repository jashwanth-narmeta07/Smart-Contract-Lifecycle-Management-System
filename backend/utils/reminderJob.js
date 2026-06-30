const cron = require('node-cron');
const nodemailer = require('nodemailer');
const Contract = require('../models/Contract');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const sendReminderEmail = async (to, contractTitle, daysLeft) => {
  await transporter.sendMail({
    from: `"ContractOS" <${process.env.SMTP_USER}>`,
    to,
    subject: `Reminder: "${contractTitle}" expires in ${daysLeft} days`,
    html: `
      <p>This is an automated reminder from ContractOS.</p>
      <p>The contract <strong>${contractTitle}</strong> is expiring in <strong>${daysLeft} days</strong>.</p>
      <p>Log in to ContractOS to review and initiate renewal if needed.</p>
    `,
  });
};

const checkExpiringContracts = async () => {
  try {
    const now = new Date();
    const thresholds = [30, 14, 7];

    for (const days of thresholds) {
      const targetDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
      const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

      const contracts = await Contract.find({
        status: 'active',
        endDate: { $gte: startOfDay, $lte: endOfDay },
        reminderSent: false,
      }).populate('createdBy', 'email name').populate('assignedTo', 'email');

      for (const contract of contracts) {
        const recipients = [];
        if (contract.createdBy?.email) recipients.push(contract.createdBy.email);
        if (contract.assignedTo?.email) recipients.push(contract.assignedTo.email);

        for (const email of [...new Set(recipients)]) {
          await sendReminderEmail(email, contract.title, days);
        }

        contract.reminderSent = true;
        await contract.save();
        console.log(`Reminder sent for: ${contract.title} (${days} days)`);
      }
    }
  } catch (error) {
    console.error('Reminder job error:', error.message);
  }
};

const start = () => {
  cron.schedule('0 8 * * *', checkExpiringContracts);
  console.log('Contract expiry reminder job scheduled — runs daily at 08:00');
};

module.exports = { start };
