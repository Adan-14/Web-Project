const express = require('express');
const crypto = require('crypto');
const util = require('util');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const sendEmail = require('../utils/email');
const { upload } = require('../utils/cloudinary');
const dbReady = require('../middleware/dbReady');

const signJwt = util.promisify(jwt.sign);

router.use(dbReady);

function mongoErrMsg(err) {
  if (err.name === 'MongooseError' || err.name === 'MongoServerSelectionError') {
    return 'Cannot reach MongoDB. Check Atlas Network Access (IP whitelist) and MONGO_URI.';
  }
  return err.message || 'Server error';
}

/** @type {Map<string, { otp: string, expiresAt: number, name: string, passwordHash: string, phone?: string }>} */
const pendingRegistration = new Map();

const OTP_TTL_MS = 10 * 60 * 1000;

// Send OTP for registration (verify email before account is created)
router.post('/register/request-otp', async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ msg: 'Name, email, and password are required' });
  }
  try {
    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) return res.status(400).json({ msg: 'User already exists' });

    const otp = String(crypto.randomInt(100000, 1000000));
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    pendingRegistration.set(normalizedEmail, {
      otp,
      expiresAt: Date.now() + OTP_TTL_MS,
      name: String(name).trim(),
      passwordHash,
      phone: phone ? String(phone).trim() : '',
      role: 'candidate',
      branch: undefined,
    });

    try {
      await sendEmail(
        normalizedEmail,
        'Your HireFlow verification code',
        `Your verification code is: ${otp}\n\nThis code expires in 10 minutes.\n\nIf you did not request this, ignore this email.`
      );
    } catch (emailErr) {
      pendingRegistration.delete(normalizedEmail);
      console.error(emailErr);
      return res.status(500).json({
        msg:
          emailErr.message ||
          'Could not send email. Check GMAIL_USER / GMAIL_APP_PASSWORD in .env',
      });
    }

    res.json({ ok: true, message: 'Verification code sent to your email.' });
  } catch (err) {
    console.error(err);
    res.status(503).json({ msg: mongoErrMsg(err) });
  }
});

// Complete registration after OTP is verified
router.post('/register/complete', async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ msg: 'Email and verification code are required' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const pending = pendingRegistration.get(normalizedEmail);
  if (!pending) {
    return res.status(400).json({ msg: 'No pending registration. Request a new code from the sign-up form.' });
  }
  if (Date.now() > pending.expiresAt) {
    pendingRegistration.delete(normalizedEmail);
    return res.status(400).json({ msg: 'Code expired. Request a new verification code.' });
  }
  if (String(otp).trim() !== pending.otp) {
    return res.status(400).json({ msg: 'Invalid verification code' });
  }

  try {
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      pendingRegistration.delete(normalizedEmail);
      return res.status(400).json({ msg: 'User already exists' });
    }

    const user = new User({
      name: pending.name,
      email: normalizedEmail,
      password: pending.passwordHash,
      role: pending.role || 'candidate',
      branch: pending.branch,
      phone: pending.phone || undefined,
    });
    await user.save();
    pendingRegistration.delete(normalizedEmail);

    const payload = { id: user.id, role: user.role };
    const token = await signJwt(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        branch: user.branch,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(503).json({ msg: mongoErrMsg(err) });
  }
});

// Register (legacy: no OTP — kept for scripts/tests)
router.post('/register', async (req, res) => {
  const { name, email, password, role, branch } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    user = new User({ name, email, password, role, branch });
    
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    
    await user.save();

    const payload = { id: user.id, role: user.role };
    const token = await signJwt(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, branch: user.branch },
    });
  } catch (err) {
    console.error(err);
    res.status(503).json({ msg: mongoErrMsg(err) });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

    const payload = { id: user.id, role: user.role };
    const token = await signJwt(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, branch: user.branch },
    });
  } catch (err) {
    console.error(err);
    res.status(503).json({ msg: mongoErrMsg(err) });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(503).json({ msg: mongoErrMsg(err) });
  }
});

// Get all users (Admin only) - needed for ATS UI
router.get('/users', auth, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(503).json({ msg: mongoErrMsg(err) });
  }
});

// Update profile (Candidate)
router.put('/profile', auth, upload.single('profileImage'), async (req, res) => {
  try {
    const { name, phone } = req.body;
    let updateData = {};
    if (name) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    
    if (req.file) {
      updateData.profileImage = req.file.path;
    }

    const user = await User.findByIdAndUpdate(req.user.id, updateData, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
