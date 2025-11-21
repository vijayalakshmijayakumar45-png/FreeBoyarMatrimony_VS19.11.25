const { spawn } = require('child_process')
const axios = require('axios')
const FormData = require('form-data')
const fs = require('fs')
const path = require('path')

jest.setTimeout(30000)

let serverProc = null
const BASE = 'http://localhost:4000'

async function waitForHealth(timeout = 20000) {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    try {
      const r = await axios.get(`${BASE}/health`, { timeout: 2000 })
      if (r.status === 200) return
    } catch (e) {
      await new Promise(r => setTimeout(r, 500))
    }
  }
  throw new Error('Server did not become healthy')
}

beforeAll(async () => {
  // Start the server in a child process
  serverProc = spawn(process.execPath, ['server.js'], { cwd: path.resolve(__dirname, '..'), env: process.env, stdio: ['ignore', 'pipe', 'pipe'] })

  // capture startup logs to help debugging on failure
  serverProc.stdout.on('data', (d) => {
    process.stdout.write('[server] ' + d.toString())
  })
  serverProc.stderr.on('data', (d) => {
    process.stderr.write('[server-err] ' + d.toString())
  })

  await waitForHealth()
})

afterAll(() => {
  if (serverProc) {
    serverProc.kill('SIGTERM')
  }
})

test('gallery upload with watermark does not crash and returns success', async () => {
  // 1) create a user via signup
  const email = `test_integ_${Date.now()}@example.com`
  const signupRes = await axios.post(`${BASE}/api/auth/signup`, {
    email,
    password: 'TestPass@123',
    full_name: 'Integration Test User'
  }, { timeout: 5000 })

  expect(signupRes.status).toBe(200)
  const token = signupRes.data.token
  expect(token).toBeTruthy()

  // 2) create a small but non-tiny image (100x100) as a JPEG buffer
  // write it to a temp file
  const imgPath = path.join(__dirname, 'tmp-test-image.jpg')
  // create a 100x100 white JPEG using sharp to ensure a valid image
  const sharp = require('sharp')
  const buf = await sharp({ create: { width: 100, height: 100, channels: 3, background: { r: 255, g: 255, b: 255 } } }).jpeg({ quality: 80 }).toBuffer()
  fs.writeFileSync(imgPath, buf)

  // 3) POST multipart/form-data to upload endpoint
  const form = new FormData()
  form.append('images', fs.createReadStream(imgPath))
  form.append('watermark', 'true')

  const headers = Object.assign({ Authorization: `Bearer ${token}` }, form.getHeaders())

  const uploadRes = await axios.post(`${BASE}/api/gallery/upload`, form, { headers, maxContentLength: Infinity, maxBodyLength: Infinity, timeout: 10000 })

  expect(uploadRes.status).toBe(200)
  expect(uploadRes.data).toHaveProperty('count')
  expect(uploadRes.data.count).toBeGreaterThanOrEqual(1)

  // cleanup
  try { fs.unlinkSync(imgPath) } catch (e) {}
})
