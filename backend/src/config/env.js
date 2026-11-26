const path = require('path')

require('dotenv').config({ path: path.resolve(__dirname, '../../.env') })

const { DEFAULT_FRONTEND_ORIGIN, DEFAULT_PORT } = require('./constants')

const frontendOrigins = (process.env.FRONTEND_ORIGIN || DEFAULT_FRONTEND_ORIGIN)
  .split(',')
  .map(origin => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean)

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || DEFAULT_PORT),
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/healthybe',
  frontendOrigin: frontendOrigins[0],
  frontendOrigins,
}

function validateEnv() {
  if (!Number.isInteger(env.port) || env.port < 1 || env.port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.')
  }

  const backblazeKeys = [
    'BACKBLAZE_KEY_ID',
    'BACKBLAZE_APPLICATION_KEY',
    'BACKBLAZE_ENDPOINT',
    'BACKBLAZE_REGION',
    'BACKBLAZE_BUCKET_NAME',
  ]
  const configuredBackblazeKeys = backblazeKeys.filter(key => Boolean(process.env[key]))
  if (configuredBackblazeKeys.length > 0 && configuredBackblazeKeys.length < backblazeKeys.length) {
    console.warn(
      `Backblaze report storage is partially configured (${configuredBackblazeKeys.join(', ')}). Local storage will be used.`,
    )
  }

  const smtpKeys = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS']
  const configuredSmtpKeys = smtpKeys.filter(key => Boolean(process.env[key]))
  if (configuredSmtpKeys.length > 0 && configuredSmtpKeys.length < smtpKeys.length) {
    console.warn(
      `Password recovery email is partially configured (${configuredSmtpKeys.join(', ')}).`,
    )
  }

  if (!process.env.GEMINI_API_KEY)
    console.warn('GEMINI_API_KEY is missing; AI chat requests will not be available.')
}

module.exports = { env, validateEnv }
