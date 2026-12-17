import bcrypt from 'bcryptjs'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import jwt from 'jsonwebtoken'
import mysql from 'mysql2/promise'
import nodemailer from 'nodemailer'

dotenv.config()

const app = express()
const port = Number(process.env.PORT || 5000)

app.use(helmet())
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json({ limit: '1mb' }))
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }))

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again later.' },
})

const hasDatabaseConfig = ['DB_HOST', 'DB_USER', 'DB_NAME'].every(
  (key) => typeof process.env[key] === 'string' && process.env[key].trim().length > 0,
)

let pool = null
if (hasDatabaseConfig) {
  pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
  })
}

function adminAuthConfigured() {
  return Boolean(
    process.env.ADMIN_USERNAME &&
    process.env.ADMIN_PASSWORD_HASH &&
    process.env.ADMIN_JWT_SECRET?.length >= 32,
  )
}

function requireAdmin(req, res, next) {
  if (!adminAuthConfigured()) {
    return res.status(503).json({ message: 'Admin authentication is not configured.' })
  }

  const authorization = req.get('authorization') || ''
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1]
  if (!token) {
    return res.status(401).json({ message: 'Admin login is required.' })
  }

  try {
    const identity = jwt.verify(token, process.env.ADMIN_JWT_SECRET, {
      issuer: 'mulberry-state-api',
    })
    if (
      typeof identity !== 'object' ||
      identity.role !== 'admin' ||
      identity.sub !== process.env.ADMIN_USERNAME
    ) {
      return res.status(401).json({ message: 'Admin session is invalid.' })
    }
    next()
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: 'Admin session is invalid or expired.' })
    }
    next(error)
  }
}

async function sendBookingNotification({ bookingId, fullName, phone, email, plotType, message }) {
  const { BREVO_SMTP_USER, BREVO_SMTP_KEY, BREVO_FROM_EMAIL, INQUIRY_TO_EMAIL } = process.env
  if (!BREVO_SMTP_USER || !BREVO_SMTP_KEY || !BREVO_FROM_EMAIL || !INQUIRY_TO_EMAIL) {
    return {
      sent: false,
      message: 'Inquiry saved, but email notifications are not configured.',
    }
  }

  try {
    const port = Number(process.env.BREVO_SMTP_PORT || 587)
    const transporter = nodemailer.createTransport({
      host: process.env.BREVO_SMTP_HOST || 'smtp-relay.brevo.com',
      port,
      secure: port === 465,
      auth: { user: BREVO_SMTP_USER, pass: BREVO_SMTP_KEY },
      connectionTimeout: 10000,
      socketTimeout: 15000,
    })
    await transporter.sendMail({
      from: BREVO_FROM_EMAIL,
      to: INQUIRY_TO_EMAIL,
      subject: `New Mulberry State inquiry #${bookingId}`,
      text: [
        `Booking ID: ${bookingId}`,
        `Name: ${fullName}`,
        `Phone: ${phone}`,
        `Email: ${email}`,
        `Plot type: ${plotType === 'commercial' ? 'Commercial Plot' : 'Residential Plot'}`,
        `Message: ${message || '(No message provided)'}`,
      ].join('\n'),
    })
    return { sent: true }
  } catch (error) {
    console.error(`Email notification failed for booking ${bookingId}:`, error.message)
    return {
      sent: false,
      message: 'Inquiry saved, but the email notification could not be sent.',
    }
  }
}

app.get('/api/health', async (_req, res) => {
  if (!pool) {
    return res.status(503).json({ status: 'not-ready', database: 'not-configured' })
  }

  try {
    await pool.query('SELECT 1')
    return res.json({ status: 'ok', database: 'connected' })
  } catch (error) {
    console.error('Database health check failed:', error.message)
    return res.status(503).json({ status: 'not-ready', database: 'unavailable' })
  }
})

app.post('/api/admin/login', adminLoginLimiter, async (req, res, next) => {
  try {
    if (!adminAuthConfigured()) {
      return res.status(503).json({ message: 'Admin authentication is not configured.' })
    }

    const { username, password } = req.body ?? {}
    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(401).json({ message: 'Invalid username or password.' })
    }

    const passwordMatches = await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH)
    if (username !== process.env.ADMIN_USERNAME || !passwordMatches) {
      return res.status(401).json({ message: 'Invalid username or password.' })
    }

    const token = jwt.sign(
      { role: 'admin' },
      process.env.ADMIN_JWT_SECRET,
      { subject: process.env.ADMIN_USERNAME, issuer: 'mulberry-state-api', expiresIn: '8h' },
    )
    res.json({ token })
  } catch (error) {
    next(error)
  }
})

app.get('/api/admin/bookings', requireAdmin, async (_req, res, next) => {
  try {
    if (!pool) {
      return res.status(503).json({ message: 'Database is not configured.' })
    }
    const [rows] = await pool.query(`
      SELECT b.id, c.full_name AS fullName, c.phone, c.email,
             b.message, b.status, b.created_at AS createdAt
      FROM bookings b
      INNER JOIN customers c ON c.id = b.customer_id
      ORDER BY b.created_at DESC
      LIMIT 200
    `)
    res.json(rows)
  } catch (error) {
    next(error)
  }
})

app.get('/api/plots', async (_req, res, next) => {
  try {
    if (!pool) {
      return res.json([])
    }
    const [rows] = await pool.query(`
      SELECT p.*, b.name AS block_name, pg.object_id AS masterplan_object_id
      FROM plots p
      LEFT JOIN blocks b ON b.id = p.block_id
      LEFT JOIN plot_geometry pg ON pg.plot_id = p.id
      WHERE p.is_archived = 0
      ORDER BY p.plot_number
    `)
    res.json(rows)
  } catch (error) {
    next(error)
  }
})

app.get('/api/plots/:id', async (req, res, next) => {
  try {
    if (!pool) return res.status(404).json({ message: 'Plot data is not configured' })
    const [rows] = await pool.query('SELECT * FROM plots WHERE id = ? AND is_archived = 0', [req.params.id])
    if (!rows.length) return res.status(404).json({ message: 'Plot not found' })
    res.json(rows[0])
  } catch (error) {
    next(error)
  }
})

app.post('/api/bookings', async (req, res, next) => {
  try {
    const { fullName, phone, email, plotId, plotType, consent, message } = req.body ?? {}
    const cleanName = typeof fullName === 'string' ? fullName.trim() : ''
    const cleanPhone = typeof phone === 'string' ? phone.trim() : ''
    const cleanEmail = typeof email === 'string' ? email.trim() : ''
    const cleanMessage = typeof message === 'string' ? message.trim() : ''
    const normalizedPhone = cleanPhone.replace(/[\s().-]/g, '')

    if (!cleanName || cleanName.length > 100) {
      return res.status(400).json({ message: 'A full name of 1 to 100 characters is required' })
    }
    if (!/^\+?[\d\s().-]+$/.test(cleanPhone) || !/^\+?\d{7,15}$/.test(normalizedPhone)) {
      return res.status(400).json({ message: 'Enter a valid phone number with 7 to 15 digits' })
    }
    if (cleanEmail.length > 190 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ message: 'Enter a valid email address' })
    }
    if (!['commercial', 'residential'].includes(plotType)) {
      return res.status(400).json({ message: 'Select a valid plot type' })
    }
    if (consent !== true) {
      return res.status(400).json({ message: 'Consent is required' })
    }
    if ((message != null && typeof message !== 'string') || cleanMessage.length > 1000) {
      return res.status(400).json({ message: 'Message must be 1000 characters or fewer' })
    }
    if (!pool) {
      return res.status(503).json({ message: 'Database is not configured. This request was not saved.' })
    }

    const connection = await pool.getConnection()
    let bookingId
    try {
      await connection.beginTransaction()
      if (plotId) {
        const [plots] = await connection.query(
          'SELECT id, availability_status FROM plots WHERE id = ? AND is_archived = 0 FOR UPDATE',
          [plotId],
        )
        if (!plots.length) throw Object.assign(new Error('Plot not found'), { status: 404 })
        if (plots[0].availability_status !== 'AVAILABLE') {
          throw Object.assign(new Error('Plot is no longer available'), { status: 409 })
        }
      }
      const [customer] = await connection.query(
        `INSERT INTO customers (full_name, phone, email)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id), full_name = VALUES(full_name)`,
        [cleanName, cleanPhone, cleanEmail],
      )
      const customerId = customer.insertId
      const bookingMessage = [
        `Plot type: ${plotType === 'commercial' ? 'Commercial Plot' : 'Residential Plot'}`,
        cleanMessage,
      ].filter(Boolean).join('\n\n')
      const [booking] = await connection.query(
        `INSERT INTO bookings (customer_id, plot_id, status, message)
         VALUES (?, ?, 'Pending', ?)`,
        [customerId, plotId || null, bookingMessage],
      )
      await connection.commit()
      bookingId = booking.insertId
    } catch (error) {
      await connection.rollback()
      throw error
    } finally {
      connection.release()
    }

    const notification = await sendBookingNotification({
      bookingId,
      fullName: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      plotType,
      message: cleanMessage,
    })
    res.status(notification.sent ? 201 : 202).json({
      id: bookingId,
      status: 'Pending',
      emailNotificationSent: notification.sent,
      ...(notification.message ? { message: notification.message } : {}),
    })
  } catch (error) {
    next(error)
  }
})

app.post('/api/inquiries', async (req, res, next) => {
  try {
    if (!pool) return res.status(503).json({ message: 'Database is not configured. This request was not saved.' })
    const { fullName, phone, email, message, plotId } = req.body
    if (!fullName || !phone) return res.status(400).json({ message: 'Name and phone are required' })
    const [result] = await pool.query(
      `INSERT INTO inquiries (full_name, phone, email, message, plot_id, status)
       VALUES (?, ?, ?, ?, ?, 'New')`,
      [fullName, phone, email || null, message || null, plotId || null],
    )
    res.status(201).json({ id: result.insertId, status: 'New' })
  } catch (error) {
    next(error)
  }
})

app.post('/api/site-visits', async (req, res, next) => {
  try {
    if (!pool) return res.status(503).json({ message: 'Database is not configured. This request was not saved.' })
    const { fullName, phone, email, preferredDate, preferredTime, selectedPlot, message } = req.body
    if (!fullName || !phone || !preferredDate || !preferredTime) {
      return res.status(400).json({ message: 'Name, phone, date and time are required' })
    }
    const [result] = await pool.query(
      `INSERT INTO site_visits (full_name, phone, email, preferred_date, preferred_time, plot_id, message, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [fullName, phone, email || null, preferredDate, preferredTime, selectedPlot || null, message || null],
    )
    res.status(201).json({ id: result.insertId, status: 'Pending' })
  } catch (error) {
    next(error)
  }
})

app.use((error, _req, res, _next) => {
  const status = error.status || 500
  if (status === 500) console.error(error)
  res.status(status).json({ message: status === 500 ? 'Internal server error' : error.message })
})

app.listen(port, () => {
  console.log(`Mulberry State API listening on port ${port}`)
})
