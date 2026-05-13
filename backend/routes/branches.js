const express = require('express');
const router = express.Router();
const Branch = require('../models/Branch');
const { auth, adminAuth } = require('../middleware/auth');
const dbReady = require('../middleware/dbReady');

router.use(dbReady);

// Get all branches
router.get('/', async (req, res) => {
  try {
    const branches = await Branch.find().sort({ name: 1 });
    res.json(branches);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Add a new branch (Admin)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { name } = req.body;
    let branch = await Branch.findOne({ name });
    if (branch) return res.status(400).json({ msg: 'Branch already exists' });
    
    branch = new Branch({ name });
    await branch.save();
    res.json(branch);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Delete a branch (Admin)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await Branch.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Branch removed' });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;
