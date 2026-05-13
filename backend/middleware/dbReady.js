const mongoose = require('mongoose');

/** Block requests when MongoDB is disconnected so clients get a clear message instead of a slow timeout → 500. */
module.exports = function dbReady(req, res, next) {
  const s = mongoose.connection.readyState;
  // 0 disconnected, 1 connected, 2 connecting, 3 disconnecting
  if (s === 1 || s === 2) return next();
  res.status(503).json({
    msg:
      'Database offline. In MongoDB Atlas open Network Access and allow your current IP (or 0.0.0.0/0 for local dev). Then confirm MONGO_URI in backend/.env and restart the API.',
  });
}
