# MedCare Plus Hospital Appointment System

MedCare Plus is a React and Express project for the ITUE301 internal CIE exam.
It includes a routed frontend, an Express REST API, and a separate Mongoose-based database layer.

## Project Structure

- `frontend/` - React app built with Vite
- `backend/` - Express API and MongoDB/Mongoose schemas

## Frontend Setup

1. Open a terminal in `frontend/`.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

The frontend runs on the default Vite port.

## Backend Setup

1. Open a terminal in `backend/`.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the backend server:

   ```bash
   npm start
   ```

The backend runs on `http://localhost:5000` by default.

## MongoDB Setup

1. Create a MongoDB Atlas cluster.
2. Create a database user in Atlas and allow your IP in Network Access.
3. Copy `.env.example` to `backend/.env`.
4. Set `MONGO_URI` to your Atlas connection string.
5. Start the backend again.

MongoDB demo endpoints:

- `POST /api/v1/mongo/demo/seed` creates valid sample records.
- `POST /api/v1/mongo/demo/invalid` demonstrates schema validation failure.

## Environment Variables

- `PORT` - backend port, defaults to `5000`
- `MONGO_URI` - MongoDB connection string

## API Endpoints

- `GET /api/v1/appointments`
- `POST /api/v1/appointments`
- `GET /api/v1/doctors`
