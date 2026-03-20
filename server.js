const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const twilio = require('twilio');

const app = express();
app.use(bodyParser.json());
app.use(express.static('public'));

// Simulated in-memory database
const db = new Map();

// Twilio setup
const twilioClient = twilio('TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN');

// Email setup
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'your-email@gmail.com',
        pass: 'your-email-password'
    }
});

// Generate a random 6-digit code
function generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// POST /send-verification-code
app.post('/send-verification-code', async (req, res) => {
    const { contact } = req.body;

    if (!contact) {
        return res.status(400).json({ message: 'Contact is required.' });
    }

    const verificationCode = generateCode();
    const expirationTime = Date.now() + 5 * 60 * 1000; // 5 minutes from now

    try {
        if (contact.includes('@')) {
            // Send via email
            await transporter.sendMail({
                from: 'your-email@gmail.com',
                to: contact,
                subject: 'Your Verification Code',
                text: `Your verification code is: ${verificationCode}`
            });
        } else {
            // Send via SMS
            await twilioClient.messages.create({
                body: `Your verification code is: ${verificationCode}`,
                from: 'Your_Twilio_Number',
                to: contact
            });
        }

        // Store the code and expiration in memory
        db.set(contact, { code: verificationCode, expiresAt: expirationTime });

        res.json({ message: 'Verification code sent successfully!' });
    } catch (error) {
        console.error('Error sending verification code:', error);
        res.status(500).json({ message: 'Failed to send verification code.' });
    }
});

// POST /verify-code
app.post('/verify-code', (req, res) => {
    const { contact, code } = req.body;

    if (!contact || !code) {
        return res.status(400).json({ message: 'Contact and code are required.' });
    }

    const record = db.get(contact);

    if (!record) {
        return res.status(400).json({ message: 'No code found for this contact.' });
    }

    if (record.code !== code) {
        return res.status(400).json({ message: 'Invalid code.' });
    }

    if (Date.now() > record.expiresAt) {
        db.delete(contact); // Clean up expired code
        return res.status(400).json({ message: 'Code has expired.' });
    }

    db.delete(contact); // Clean up after successful verification
    res.json({ message: 'Verification successful!' });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
