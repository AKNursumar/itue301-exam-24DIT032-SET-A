import mongoose from 'mongoose'

const allowedBloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

const patientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    bloodGroup: {
      type: String,
      enum: allowedBloodGroups,
    },
    age: {
      type: Number,
    },
  },
  {
    timestamps: true,
  },
)

export const Patient = mongoose.model('Patient', patientSchema)
export const PATIENT_BLOOD_GROUPS = allowedBloodGroups
