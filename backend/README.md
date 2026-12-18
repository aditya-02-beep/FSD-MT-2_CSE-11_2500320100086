# Hotel Room Booking System — Backend

Module 1 (Room Management) for the FSD Mid-Term Assessment 2 project. This backend provides a REST API to create, read, update, and delete hotel rooms. Customer Management and Booking Management are intentionally not included.

## Technology

- Node.js and Express
- MongoDB Atlas with Mongoose
- dotenv for environment variables
- cors
- nodemon for development

## Setup

1. Install Node.js (version 18 or newer) and create a MongoDB Atlas cluster.
2. From this `backend` directory, install dependencies:

   ```sh
   npm install
   ```

3. Open `.env` and set `MONGO_URI` to your MongoDB Atlas connection string. Replace the username, password, and cluster placeholders with your own values. Do not commit `.env` or share its credentials.
4. Start the development server:

   ```sh
   npm run dev
   ```

   Or run the production-style start command:

   ```sh
   npm start
   ```

The API uses port `5000` by default. Set `PORT` in `.env` to use another port. The root endpoint is `GET /`.

## Room API

Base URL: `http://localhost:5000/api/rooms`

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/rooms` | Create a room |
| GET | `/api/rooms` | List all rooms |
| GET | `/api/rooms/:id` | Get a room by MongoDB ID |
| PUT | `/api/rooms/:id` | Update supplied room fields |
| DELETE | `/api/rooms/:id` | Delete a room by MongoDB ID |

### Create room example

Send `Content-Type: application/json` with a body such as:

```json
{
  "roomNumber": "101",
  "roomType": "Double",
  "pricePerNight": 120,
  "capacity": 2,
  "amenities": ["Wi-Fi", "TV", "Air conditioning"],
  "status": "Available"
}
```

`roomType` must be `Single`, `Double`, or `Deluxe`. `status` must be `Available` or `Maintenance` and defaults to `Available`. `amenities` defaults to an empty list. `createdAt` is set automatically and cannot be changed.

### Responses and errors

Successful responses use JSON with `success: true` and a `data` value. Validation and invalid ID errors return `400`; missing rooms or routes return `404`; duplicate room numbers return `409`; database availability errors return `503`; unexpected server errors return `500`.
