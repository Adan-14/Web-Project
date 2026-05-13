const mongoose = require('mongoose');

const InterviewSchema = new mongoose.Schema({
  applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  message: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Interview', InterviewSchema);
