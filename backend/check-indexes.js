const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Application = require('./models/Application');

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    const indexes = await Application.collection.getIndexes();
    console.log('Application Indexes:', JSON.stringify(indexes, null, 2));
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
