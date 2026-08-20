# MedCare Plus

**Author:** Abdulkadir Nursumar(24DIT032)

MedCare Plus is a hospital appointment system built for the ITUE301 internal CIE project. It combines a React frontend, an Express backend, and MongoDB/Mongoose models to manage hospital doctors, appointments, and patient records in a compact but realistic workflow.

## Frontend

The frontend is a Vite-powered React application that uses React Router to organize the user experience into three pages: Home, Doctors, and Booking. The Home page works like a clinic dashboard and shows a live overview of the current system. The Doctors page displays doctor information fetched from the backend, including specialisation and availability. The Booking page provides a controlled form for creating appointments and updates the live preview as the user types.

The interface is intentionally styled to feel like a real application. It uses reusable cards, status badges, and structured panels instead of sample-template content.

## Backend

The backend is an Express.js REST API that powers the frontend. It exposes doctor and appointment endpoints, accepts new appointment requests, and includes middleware for request logging and structured error handling. The backend also contains MongoDB demo routes so schema validation can be demonstrated clearly.

The API is designed to behave like a small hospital service layer: doctors are served from the backend, appointments can be created through `POST /api/v1/appointments`, and error responses are returned in JSON format.

## Database

MongoDB is used through Mongoose to model the core hospital data. The project includes schema definitions for `Patient`, `Doctor`, and `Appointment`. These schemas enforce rules such as required fields, allowed blood group values, appointment status limits, and a maximum reason length.

The MongoDB connection string is stored in `backend/.env` through `MONGO_URI`, keeping the database credential outside the source code. The repository includes `.env.example` as a reference file.

## APIs

The main REST API endpoints are:

- `GET /api/v1/doctors` - returns all doctors
- `GET /api/v1/appointments` - returns all appointments
- `POST /api/v1/appointments` - creates a new appointment

Additional MongoDB demo endpoints are also available:

- `POST /api/v1/mongo/demo/seed`
- `POST /api/v1/mongo/demo/invalid`

These endpoints are used to demonstrate schema validation and MongoDB interaction.

## Project Summary

MedCare Plus combines a modern React UI, an Express API, and a Mongoose-based database layer into a simple hospital appointment system. It is meant to show clean component structure, backend API integration, and practical schema design in one project.
