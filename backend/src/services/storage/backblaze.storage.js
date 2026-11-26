const {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} = require('@aws-sdk/client-s3')

const AppError = require('../../utils/AppError')

const backblazeClient = new S3Client({
  endpoint: process.env.BACKBLAZE_ENDPOINT,
  region: process.env.BACKBLAZE_REGION,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.BACKBLAZE_KEY_ID,
    secretAccessKey: process.env.BACKBLAZE_APPLICATION_KEY,
  },
})

function translateStorageError(error, operation) {
  if (error?.Code === 'AccessDenied' || error?.name === 'AccessDenied') {
    return new AppError(
      `Backblaze denied the ${operation} operation. Verify that the application key can access bucket "${process.env.BACKBLAZE_BUCKET_NAME}" and its configured file prefix.`,
      502,
    )
  }

  return error
}

async function save(key, buffer, contentType, metadata = {}) {
  try {
    await backblazeClient.send(
      new PutObjectCommand({
        Bucket: process.env.BACKBLAZE_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        Metadata: metadata,
      }),
    )
  } catch (error) {
    throw translateStorageError(error, 'upload')
  }
  return { storage: 'backblaze', key }
}

async function read(report) {
  try {
    const response = await backblazeClient.send(
      new GetObjectCommand({
        Bucket: process.env.BACKBLAZE_BUCKET_NAME,
        Key: report.s3Key,
      }),
    )
    const chunks = []
    for await (const chunk of response.Body) chunks.push(chunk)
    return Buffer.concat(chunks)
  } catch (error) {
    throw translateStorageError(error, 'download')
  }
}

async function remove(report) {
  try {
    return await backblazeClient.send(
      new DeleteObjectCommand({
        Bucket: process.env.BACKBLAZE_BUCKET_NAME,
        Key: report.s3Key,
      }),
    )
  } catch (error) {
    throw translateStorageError(error, 'delete')
  }
}

module.exports = { read, remove, save }
