import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { randomUUID } from 'crypto'
import { connectMongo } from './config/db.js'
import { Patient } from './models/Patient.js'
import { Doctor } from './models/Doctor.js'
import { Appointment } from './models/Appointment.js'

dotenv.config()

const app = express()
const port = process.env.PORT || 5000
const doctors = [
  {
    id: randomUUID(),
    name: 'Dr. Hamza Ali',
    email: 'hamza.ali@medcare.local',
    specialisation: 'Cardiology',
    available: true,
  },
  {
    id: randomUUID(),
    name: 'Dr. Zara Noor',
    email: 'zara.noor@medcare.local',
    specialisation: 'Dermatology',
    available: false,
  },
  {
    id: randomUUID(),
    name: 'Dr. Ali Raza',
    email: 'ali.raza@medcare.local',
    specialisation: 'Orthopedics',
    available: true,
  },
]

const appointments = [
  {
    id: randomUUID(),
    patientId: 'patient-001',
    patientName: 'Ayesha Khan',
    doctorId: doctors[0].id,
    doctorName: doctors[0].name,
    date: '2026-08-25',
    timeSlot: '09:00 AM - 09:30 AM',
    status: 'confirmed',
    reason: 'Regular follow-up',
  },
]

let mongoReady = false

function createHttpError(statusCode, message, details = undefined) {
  const error = new Error(message)
  error.statusCode = statusCode
  if (details !== undefined) {
    error.details = details
  }
  return error
}

function requestLogger(req, res, next) {
  console.log(`[${req.method}] ${req.path} [${new Date().toISOString()}]`)
  next()
}

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next)
  }
}

function formatMongooseError(error, fallbackMessage) {
  if (error?.name === 'ValidationError') {
    return createHttpError(
      400,
      fallbackMessage || 'Validation failed',
      Object.values(error.errors).map((entry) => entry.message),
    )
  }

  if (error?.code === 11000) {
    return createHttpError(400, 'Duplicate key error', error.keyValue)
  }

  return createHttpError(500, fallbackMessage || 'MongoDB operation failed')
}

app.use(cors())
app.use(express.json())
app.use(requestLogger)

app.get('/api/v1/doctors', (req, res) => {
  res.status(200).json({
    success: true,
    data: doctors,
  })
})

app.get('/api/v1/appointments', (req, res) => {
  res.status(200).json({
    success: true,
    data: appointments.map((appointment) => ({
      ...appointment,
      patientName: appointment.patientName || 'Walk-in Patient',
      doctorName:
        appointment.doctorName ||
        doctors.find((doctor) => doctor.id === appointment.doctorId)?.name ||
        'Assigned doctor',
    })),
  })
})

app.post('/api/v1/appointments', (req, res, next) => {
  const {
    patientId,
    patientName,
    doctorId,
    doctorName,
    date,
    timeSlot,
    status = 'pending',
    reason = '',
  } = req.body
  const allowedStatuses = ['pending', 'confirmed', 'cancelled']

  if (!patientId || !doctorId || !date || !timeSlot) {
    return next(
      createHttpError(400, 'Missing required appointment fields', {
        requiredFields: ['patientId', 'doctorId', 'date', 'timeSlot'],
      }),
    )
  }

  if (!allowedStatuses.includes(status)) {
    return next(createHttpError(400, 'Invalid appointment status', { allowedStatuses }))
  }

  const doctorExists = doctors.some((doctor) => doctor.id === doctorId)
  if (!doctorExists) {
    return next(createHttpError(404, 'Doctor not found'))
  }

  const newAppointment = {
    id: randomUUID(),
    patientId,
    patientName: patientName || 'Walk-in Patient',
    doctorId,
    doctorName: doctorName || doctors.find((doctor) => doctor.id === doctorId)?.name || 'Assigned doctor',
    date,
    timeSlot,
    status,
    reason,
  }

  appointments.push(newAppointment)

  return res.status(201).json({
    success: true,
    message: 'Appointment created successfully',
    data: newAppointment,
  })
})

app.post(
  '/api/v1/mongo/demo/seed',
  asyncHandler(async (req, res, next) => {
    if (!mongoReady || mongoose.connection.readyState !== 1) {
      throw createHttpError(503, 'MongoDB is not connected')
    }

    const patient = await Patient.findOneAndUpdate(
      { email: 'demo.patient@medcare.local' },
      {
        name: 'Demo Patient',
        email: 'demo.patient@medcare.local',
        phone: '0300-1234567',
        bloodGroup: 'O+',
        age: 29,
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    )

    const doctor = await Doctor.findOneAndUpdate(
      { email: 'demo.doctor@medcare.local' },
      {
        name: 'Dr. Demo Surgeon',
        email: 'demo.doctor@medcare.local',
        specialisation: 'General Surgery',
        available: true,
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    )

    let appointment

    try {
      appointment = await Appointment.create({
        patientId: patient._id,
        doctorId: doctor._id,
        date: new Date().toISOString().slice(0, 10),
        timeSlot: '10:00 AM - 10:30 AM',
        status: 'pending',
        reason: 'Routine checkup demo record',
      })
    } catch (error) {
      return next(formatMongooseError(error, 'Failed to create demo appointment'))
    }

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('patientId')
      .populate('doctorId')

    return res.status(201).json({
      success: true,
      message: 'MongoDB demo records created',
      data: populatedAppointment,
    })
  }),
)

app.post(
  '/api/v1/mongo/demo/invalid',
  asyncHandler(async (req, res, next) => {
    if (!mongoReady || mongoose.connection.readyState !== 1) {
      throw createHttpError(503, 'MongoDB is not connected')
    }

    try {
      await Appointment.create({
        patientId: new mongoose.Types.ObjectId(),
        doctorId: new mongoose.Types.ObjectId(),
        date: new Date().toISOString().slice(0, 10),
        timeSlot: '11:00 AM - 11:30 AM',
        status: 'scheduled',
        reason: 'x'.repeat(301),
      })
    } catch (error) {
      return next(formatMongooseError(error, 'Validation failed for demo appointment'))
    }

    return res.status(200).json({
      success: true,
      message: 'Unexpected success',
    })
  }),
)

app.use((req, res, next) => {
  next(createHttpError(404, 'Route not found'))
})

app.use((error, req, res, next) => {
  void next

  const statusCode = error.statusCode || 500
  const responseBody = {
    success: false,
    message: statusCode === 500 ? 'Internal server error' : error.message,
  }

  if (error.details !== undefined) {
    responseBody.details = error.details
  }

  if (statusCode === 500) {
    console.error(error)
  }

  res.status(statusCode).json(responseBody)
})

async function startServer() {
  if (process.env.MONGO_URI) {
    const connectionResult = await connectMongo()
    mongoReady = connectionResult.connected
    if (!mongoReady) {
      console.warn(`MongoDB connection skipped: ${connectionResult.message}`)
    }
  }

  app.listen(port, () => {
    console.log(`MedCare Plus backend is running on port ${port}`)
  })
}

startServer().catch((error) => {
  console.error('Failed to start server', error)
  process.exit(1)
})
