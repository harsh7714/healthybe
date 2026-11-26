const mongoose = require('mongoose')

const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://localhost:27017/healthybe'
    await mongoose.connect(connStr)
    console.log('MongoDB connection established.')
  } catch (err) {
    console.warn('MongoDB connection failed. Check MONGODB_URI.', err.message)
  }
}

module.exports = connectDB
