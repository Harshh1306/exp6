# Student Feedback System

This project implements the 2nd problem statement from Experiment 6 using a React frontend, an Express backend, and MongoDB.

## Features

- Submit student feedback
- View all feedback entries
- Delete feedback entries
- Validate form data on the frontend and backend
- Store feedback in MongoDB through Express and Mongoose

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose

## API Endpoints

- `POST /feedback` - Submit feedback
- `GET /feedback` - View all feedback
- `DELETE /feedback/:id` - Delete feedback

## Database Schema

- `studentName` - String, required
- `courseName` - String, required
- `rating` - Number, required, 1 to 5
- `comments` - String, required

## Run Locally

1. Ensure the `.env` file contains `PORT` and `MONGODB_URI`.
2. Install dependencies with `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

`npm start` first builds the React UI and then starts the Express server.

## Post-Lab Coverage

The post-lab requirement is covered by:

- React form integration with backend APIs
- Backend storage in MongoDB
- Client-side validation
- Server-side validation
- Error and success handling during submission and deletion
