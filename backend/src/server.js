const { env, validateEnv } = require('./config/env')
const connectDB = require('./config/db')
const app = require('./app')

async function startServer() {
  validateEnv()
  await connectDB()

  const server = app.listen(env.port, () => {
    console.log(`\nHealthyBe API started at http://localhost:${env.port}`)
    console.log('Health endpoint: GET /health')
    console.log('API endpoint: /api/v1/* (legacy /api paths remain available)')
  })

  return server
}

startServer()
