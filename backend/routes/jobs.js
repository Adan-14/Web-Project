const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { auth, adminAuth } = require('../middleware/auth');
const dbReady = require('../middleware/dbReady');

router.use(dbReady);

function mongoErrMsg(err) {
  if (err.name === 'MongooseError' || err.name === 'MongoServerSelectionError') {
    return 'Cannot reach MongoDB. Check Atlas Network Access (IP whitelist) and MONGO_URI.';
  }
  return err.message || 'Server error';
}

// Get all jobs (Public)
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find().sort({ postedAt: -1 });
    res.json(jobs);
  } catch (err) {
    console.error(err);
    res.status(503).json({ msg: mongoErrMsg(err) });
  }
});

// Get a single job by ID (Public)
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ msg: 'Job not found' });
    res.json(job);
  } catch (err) {
    console.error(err);
    res.status(503).json({ msg: mongoErrMsg(err) });
  }
});

// Create a job (Admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const newJob = new Job(req.body);
    const job = await newJob.save();
    res.json(job);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Update a job (Admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!job) return res.status(404).json({ msg: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Delete a job (Admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ msg: 'Job not found' });
    res.json({ msg: 'Job removed' });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;
