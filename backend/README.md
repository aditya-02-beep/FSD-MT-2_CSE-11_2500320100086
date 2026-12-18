# Hotel Room Booking System — Backend

Modules 1 (Room Management), 2 (Customer Management), and 3 (Booking Management) for the FSD Mid-Term Assessment 2 project.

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

3. Open `.env` and set `MONGO_URI` to your MongoDB Atlas connection string. Do not commit `.env` or share its credentials.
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

Successful responses use JSON with `success: true` and a `data` value. Validation and invalid ID errors return `400`; missing records or routes return `404`; duplicate values return `409`; database availability errors return `503`; unexpected server errors return `500`.

## Customer API

Base URL: `http://localhost:5000/api/customers`

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/customers` | Register a customer |
| GET | `/api/customers` | List customers |
| GET | `/api/customers/:id` | Get a customer by MongoDB ID |
| PUT | `/api/customers/:id` | Update a customer |
| DELETE | `/api/customers/:id` | Delete a customer |

Customer JSON fields are `customerName`, `email`, `phone`, `address`, and `idProofType`. Allowed proof types are `Aadhaar`, `Passport`, and `Driving Licence`. `createdAt` is set automatically.

## Booking API

Base URL: `http://localhost:5000/api/bookings`

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/bookings` | Create a room booking |
| GET | `/api/bookings` | Retrieve all bookings |
| GET | `/api/bookings/:id` | Retrieve one booking |
| GET | `/api/bookings/customer/:customerId` | Retrieve bookings by customer |
| PUT | `/api/bookings/:id/cancel` | Cancel a booking |

POST JSON body example:

```json
{
   "customerId": "CUSTOMER_MONGODB_ID",
   "roomId": "ROOM_MONGODB_ID",
   "checkInDate": "2027-01-20",
   "checkOutDate": "2027-01-23",
   "numberOfGuests": 2
}
```

The backend calculates `totalAmount`; clients do not provide it. GET requests and cancellation need no body. Use the MongoDB IDs in the route paths where required.
