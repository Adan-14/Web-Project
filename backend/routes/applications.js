const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const dbReady = require('../middleware/dbReady');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const Interview = require('../models/Interview');
const { auth, adminAuth } = require('../middleware/auth');
const { upload } = require('../utils/cloudinary');
const sendEmail = require('../utils/email');

router.use(dbReady);

// Get all applications (Admin only)
router.get('/', adminAuth, async (req, res) => {
  try {
    const apps = await Application.find().sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Get applications for a specific user (Candidate)
router.get('/my-applications', auth, async (req, res) => {
  try {
    const apps = await Application.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Apply for a job (Candidate) - Expects 'resume' and 'coverLetter' file upload
router.post('/apply', auth, upload.fields([{ name: 'resume' }, { name: 'coverLetter' }]), async (req, res) => {
  try {
    console.log('--- Apply Route Called ---');
    console.log('User:', req.user);
    console.log('Body:', req.body);
    console.log('Files:', req.files);
    
    const { jobId } = req.body;
    const userId = req.user.id;
    console.log('Application submission attempt:', { userId, jobId });
    
    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ msg: 'Valid Job ID is required' });
    }
    
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ msg: 'User ID is invalid or missing' });
    }

    if (!req.files || !req.files['resume']) {
      return res.status(400).json({ msg: 'Resume is required' });
    }

    const existingApp = await Application.findOne({ userId, jobId });
    if (existingApp) {
      return res.status(400).json({ msg: 'You have already applied for this job' });
    }

    const resumeFile = req.files['resume'][0];
    let coverLetterUrl = null;
    let coverLetterName = null;
    
    if (req.files['coverLetter'] && req.files['coverLetter'][0]) {
      coverLetterUrl = req.files['coverLetter'][0].path;
      coverLetterName = req.files['coverLetter'][0].originalname;
    }

    const newApp = new Application({
      userId,
      jobId,
      resumeUrl: resumeFile.path,
      resumeName: resumeFile.originalname,
      coverLetterUrl,
      coverLetterName,
      status: 'Submitted'
    });

    const savedApp = await newApp.save();
    console.log('Application saved successfully:', savedApp._id);
    res.json(savedApp);
  } catch (err) {
    console.error('Application submission error:', err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// Update application status (Admin)
router.put('/:id/status', adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const app = await Application.findByIdAndUpdate(req.params.id, { status }, { new: true })
                                 .populate('userId', 'email name')
                                 .populate('jobId', 'title');
    if (!app) return res.status(404).json({ msg: 'Application not found' });

    // Optionally send email based on status change
    let subject = '';
    let text = '';
    if (status === 'Shortlisted') {
      subject = `Good news! You've been shortlisted for ${app.jobId.title}`;
      text = `Hi ${app.userId.name},\n\nWe are pleased to inform you that your application for ${app.jobId.title} has been shortlisted. We will contact you soon regarding the next steps.\n\nBest,\nHR Team`;
    } else if (status === 'Rejected') {
      subject = `Update on your application for ${app.jobId.title}`;
      text = `Hi ${app.userId.name},\n\nThank you for applying for ${app.jobId.title}. Unfortunately, we have decided to move forward with other candidates at this time. We wish you the best in your job search.\n\nBest,\nHR Team`;
    } else if (status === 'Selected') {
      subject = `Congratulations! You've been selected for ${app.jobId.title}`;
      text = `Hi ${app.userId.name},\n\nWe are thrilled to offer you the position of ${app.jobId.title}. Welcome aboard!\n\nBest,\nHR Team`;
    }

    if (subject && text) {
      try {
        await sendEmail(app.userId.email, subject, text);
      } catch (emailErr) {
        console.error('Status notification email failed:', emailErr);
      }
    }

    res.json(app);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Schedule interview (Admin)
router.put('/:id/interview', adminAuth, async (req, res) => {
  try {
    const { date, time, message } = req.body;
    
    // Create Interview document to satisfy DB requirements
    const newInterview = new Interview({
      applicationId: req.params.id,
      date,
      time,
      message
    });
    await newInterview.save();

    const app = await Application.findByIdAndUpdate(
      req.params.id, 
      { interview: { date, time, message }, status: 'Interview Scheduled' }, 
      { new: true }
    )
    .populate('userId', 'email name')
    .populate('jobId', 'title');
    
    if (!app) return res.status(404).json({ msg: 'Application not found' });

    // Send interview email
    const subject = `Interview Invitation: ${app.jobId.title}`;
    const text = `Hi ${app.userId.name},\n\nWe would like to invite you for an interview for the ${app.jobId.title} position.\n\nDate: ${date}\nTime: ${time}\nDetails: ${message}\n\nPlease let us know if this works for you.\n\nBest,\nHR Team`;
    try {
      await sendEmail(app.userId.email, subject, text);
    } catch (emailErr) {
      console.error('Interview email failed:', emailErr);
    }

    res.json(app);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Send custom email (Admin)
router.post('/:id/email', adminAuth, async (req, res) => {
  try {
    const { subject, body } = req.body;
    const app = await Application.findById(req.params.id).populate('userId', 'email');
    if (!app) return res.status(404).json({ msg: 'Application not found' });

    await sendEmail(app.userId.email, subject, body);
    res.json({ msg: 'Email sent successfully' });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;
