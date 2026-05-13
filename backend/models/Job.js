const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  branch: { type: String, required: true },
  department: { type: String, required: true },
  type: { type: String, required: true },
  seats: { type: Number, required: true, default: 1 },
  description: { type: String, required: true },
  requirements: [{ type: String }],
  salary: { type: String },
  postedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Job', JobSchema);
