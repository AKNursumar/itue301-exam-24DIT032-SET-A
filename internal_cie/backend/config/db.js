import mongoose from 'mongoose'

export async function connectMongo() {
  const uri = process.env.MONGO_URI

  if (!uri) {
    return { connected: false, message: 'MONGO_URI is not set' }
  }

  try {
    await mongoose.connect(uri)
    return { connected: true, message: 'MongoDB connected' }
  } catch (error) {
    return { connected: false, message: error.message }
  }
}
