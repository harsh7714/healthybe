const backblazeStorage = require('./backblaze.storage')
const localStorage = require('./local.storage')

function isBackblazeConfigured() {
  return Boolean(
    process.env.BACKBLAZE_KEY_ID &&
    process.env.BACKBLAZE_APPLICATION_KEY &&
    process.env.BACKBLAZE_BUCKET_NAME &&
    process.env.BACKBLAZE_ENDPOINT &&
    process.env.BACKBLAZE_REGION,
  )
}

function activeStorage() {
  return isBackblazeConfigured() ? backblazeStorage : localStorage
}

function save(key, buffer, mimeType, metadata) {
  return activeStorage().save(key, buffer, mimeType, metadata)
}

function read(report) {
  return localStorage.isLocalReport(report)
    ? localStorage.read(report)
    : backblazeStorage.read(report)
}

function remove(report) {
  if (localStorage.isLocalReport(report)) return localStorage.remove(report)
  if (isBackblazeConfigured()) return backblazeStorage.remove(report)
  throw new Error(
    'Cloud storage is not configured; refusing to remove report metadata while leaving the file behind.',
  )
}

function getStorageType(report) {
  if (report.s3Url === 'local') return 'local'
  return isBackblazeConfigured() ? 'cloud' : 'local'
}

module.exports = { getStorageType, read, remove, save }
