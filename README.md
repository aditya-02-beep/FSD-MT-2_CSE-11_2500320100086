# Hotel Room Booking System

The project is organized into `backend` and `frontend` folders. Room Management, Customer Management, and Booking Management are available.

## Run the application

Start the API in one terminal:

```sh
cd backend
npm install
npm run dev
```

Set `MONGO_URI` in `backend/.env` to your MongoDB Atlas connection string first.

Start the React UI in another terminal:

```sh
cd frontend
npm install
npm run dev
```

The Vite development server prints the local URL when it starts. The UI calls `http://localhost:5000/api` by default. To change it, set `VITE_API_BASE_URL` in a frontend `.env` file.

## Booking API

Base URL: `http://localhost:5000/api/bookings`

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/bookings` | Create a room booking |
| GET | `/api/bookings` | Retrieve all bookings |
| GET | `/api/bookings/:id` | Retrieve one booking |
| GET | `/api/bookings/customer/:customerId` | Retrieve a customer's bookings |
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

`totalAmount` is calculated by the backend from the room's nightly rate and stay duration. Do not send it from the client. GET endpoints and the cancel endpoint need no request body; use the relevant MongoDB ID in the URL. Confirmed bookings for the same room cannot overlap.

## Customer API

Base URL: `http://localhost:5000/api/customers`

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/customers` | Register a customer |
| GET | `/api/customers` | Retrieve all customers |
| GET | `/api/customers/:id` | Retrieve one customer |
| PUT | `/api/customers/:id` | Update a customer |
| DELETE | `/api/customers/:id` | Delete a customer |

Create/update JSON body example:

```json
{
  "customerName": "Jordan Taylor",
  "email": "jordan.taylor@example.com",
  "phone": "9876543210",
  "address": "12 Lake Road, Pune",
  "idProofType": "Aadhaar"
}
```

For GET and DELETE, use the customer MongoDB ID in `:id`; no request body is needed. The API sets `createdAt` automatically. Valid `idProofType` values are `Aadhaar`, `Passport`, and `Driving Licence`.
