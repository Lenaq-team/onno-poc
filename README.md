# MercadoPago POC

POC para cobros con tarjetas almacenadas en MercadoPago

## Prerequisites

- Node.js (v18 or higher)
- npm

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

## Database Setup

This project uses SQLite with Knex.js as the query builder.

### Initial Setup

1. **Install database dependencies** (already included in package.json):
```bash
npm install knex sqlite3
```

2. **Run migrations** to create the database tables:
```bash
npm run migrate:latest
```

### Database Management

#### Creating New Migrations

To create a new migration file:
```bash
npm run migrate:make migration_name
```

This will create a new migration file in `src/migrations/` with a timestamp prefix.

#### Running Migrations

To apply all pending migrations:
```bash
npm run migrate:latest
```

#### Rolling Back Migrations

To rollback the last batch of migrations:
```bash
npm run migrate:rollback
```

### Database Seeding

#### Running Seeders

To populate the database with sample data:
```bash
npm run seed:run
```

This will run all seeders in the `src/seeds/` directory. Currently includes:
- **Batteries seeder**: Creates 30 mock battery records with random statuses and values

#### Creating New Seeders

To create a new seeder file:
```bash
npm run seed:make seeder_name
```

This will create a new seeder file in `src/seeds/` with a timestamp prefix.

### Database Schema

#### Users Table
- `uuid` (string, primary key)
- `email` (string, unique, not null)
- `name` (string, not null)
- `phone` (string, not null)
- `customerId` (string, nullable)
- `hasCard` (boolean, default: false)
- `createdAt` (timestamp, auto-generated)

#### Cards Table
- `uuid` (string, primary key)
- `userId` (string, foreign key to users.uuid)
- `cardId` (string, not null)
- `token` (string, nullable)
- `customerId` (string, not null)
- `lastFourDigits` (string, not null)
- `expirationMonth` (string, not null)
- `expirationYear` (string, not null)
- `paymentMethod` (string, not null)
- `cardholderName` (string, not null)
- `cardholderEmail` (string, not null)
- `identificationNumber` (string, not null)
- `identificationType` (string, not null)
- `createdAt` (timestamp, auto-generated)

#### Batteries Table
- `uuid` (string, primary key)
- `name` (string, not null)
- `status` (string, not null, default: 'available')
- `value` (float, not null)
- `createdAt` (timestamp, auto-generated)

## Development

### Running the Application

Start the development server:
```bash
npm run dev
```

Build the application:
```bash
npm run build
```

Start the production server:
```bash
npm start
```

### Project Structure

```
src/
├── components/          # Feature modules
│   └── user/           # User management
│       ├── controllers/ # Request handlers
│       └── router.ts   # Route definitions
├── config/             # Configuration files
│   ├── database.ts     # Database connection
│   └── index.ts        # App configuration
├── middlewares/        # Express middlewares
├── migrations/         # Database migrations
├── repositories/       # Data access layer
├── routes/            # Legacy route files
├── services/          # Business logic
└── shared/            # Shared interfaces and types
    └── interfaces/    # TypeScript interfaces
```

## API Integration Guide

This section provides a complete integration guide for developers who want to integrate with this API or create their own implementation.

### Complete API Flow

The following sequence demonstrates the complete user journey from registration to payment processing:

#### Phase 1: User Registration
```http
POST /api/v1/users/register
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "Juan Pérez",
  "phone": "3001234567"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "uuid": "user-uuid-here",
    "email": "user@example.com",
    "name": "Juan Pérez",
    "phone": "3001234567",
    "hasCard": false,
    "customerId": null
  }
}
```

#### Phase 2: Create MercadoPago Customer
```http
PATCH /api/v1/customers/{userId}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "customerId": "customer-id-from-mercadopago",
    "userId": "user-uuid-here"
  }
}
```

#### Phase 3: Get Available Batteries
```http
GET /api/v1/batteries
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "uuid": "battery-uuid-1",
      "name": "Battery Model A",
      "status": "available",
      "value": 150.00
    }
  ]
}
```

#### Phase 4: Credit Card Registration (Frontend Integration)

After creating the customer, you need to redirect the user to register their credit card:

**Frontend URL:**
```
http://localhost:3000/?userId={userId}&customerId={customerId}
```

**Test Card Data:**
- Number: `5254 1336 7440 3564`
- Expiry: `11/2025`
- CVV: `123`
- Name: `JUAN PEREZ`
- Email: `test@test.com`
- Document: `1234567890`

**Verify Card Registration:**
```http
GET /api/v1/users/{userId}
```

**Response (with card):**
```json
{
  "success": true,
  "data": {
    "uuid": "user-uuid-here",
    "email": "user@example.com",
    "hasCard": true,
    "customerId": "customer-id-from-mercadopago",
    "card": {
      "cardId": "card-id-from-mercadopago",
      "lastFourDigits": "3564",
      "expirationMonth": "11",
      "expirationYear": "2025"
    }
  }
}
```

#### Phase 5: Start Rental
```http
POST /api/v1/rentals/start
Content-Type: application/json

{
  "userId": "user-uuid-here",
  "batteryUuid": "battery-uuid-1"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "uuid": "rental-uuid-here",
    "userId": "user-uuid-here",
    "batteryUuid": "battery-uuid-1",
    "startTime": "2024-01-01T10:00:00.000Z",
    "status": "active"
  }
}
```

#### Phase 6: Complete Rental (Normal Return)
```http
POST /api/v1/rentals/complete
Content-Type: application/json

{
  "rentalId": "rental-uuid-here",
  "batteryId": "battery-uuid-1"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "rent": {
      "uuid": "rental-uuid-here",
      "totalAmount": 25.50,
      "hoursUsed": 2.5,
      "status": "completed"
    },
    "payment": {
      "id": "payment-id-from-mercadopago",
      "status": "approved",
      "amount": 25.50
    }
  }
}
```

#### Phase 7: Handle Missing Battery (Non-Return Scenario)
```http
POST /api/v1/rentals/missing-battery/{rentalId}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalAmount": 175.50,
    "batteryValue": 150.00,
    "penaltyAmount": 25.50,
    "daysOverdue": 3,
    "payment": {
      "id": "payment-id-from-mercadopago",
      "status": "approved",
      "amount": 175.50
    }
  }
}
```

### Integration Examples

#### JavaScript/Node.js Example
```javascript
const axios = require('axios');
const API_BASE = 'http://localhost:3000/api/v1';

async function completeRentalFlow() {
  try {
    // 1. Register user
    const user = await axios.post(`${API_BASE}/users/register`, {
      email: 'test@example.com',
      name: 'Test User',
      phone: '3001234567'
    });
    const userId = user.data.data.uuid;

    // 2. Create MercadoPago customer
    const customer = await axios.patch(`${API_BASE}/customers/${userId}`);
    const customerId = customer.data.data.customerId;

    // 3. Get available batteries
    const batteries = await axios.get(`${API_BASE}/batteries`);
    const availableBattery = batteries.data.data.find(b => b.status === 'available');

    // 4. Redirect user to card registration
    const cardRegistrationUrl = `http://localhost:3000/?userId=${userId}&customerId=${customerId}`;
    console.log('Redirect user to:', cardRegistrationUrl);

    // 5. Start rental (after card registration)
    const rental = await axios.post(`${API_BASE}/rentals/start`, {
      userId: userId,
      batteryUuid: availableBattery.uuid
    });
    const rentalId = rental.data.data.uuid;

    // 6. Complete rental
    const completedRental = await axios.post(`${API_BASE}/rentals/complete`, {
      rentalId: rentalId,
      batteryId: availableBattery.uuid
    });

    console.log('Rental completed:', completedRental.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}
```

#### cURL Examples
```bash
# Register user
curl -X POST http://localhost:3000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User","phone":"3001234567"}'

# Create customer
curl -X PATCH http://localhost:3000/api/v1/customers/{userId}

# Get batteries
curl -X GET http://localhost:3000/api/v1/batteries

# Start rental
curl -X POST http://localhost:3000/api/v1/rentals/start \
  -H "Content-Type: application/json" \
  -d '{"userId":"user-uuid","batteryUuid":"battery-uuid"}'

# Complete rental
curl -X POST http://localhost:3000/api/v1/rentals/complete \
  -H "Content-Type: application/json" \
  -d '{"rentalId":"rental-uuid","batteryId":"battery-uuid"}'
```

### Error Handling

All API endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error message",
  "details": "Additional error details"
}
```

Common HTTP status codes:
- `200` - Success
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `500` - Internal Server Error

### Testing

Use the provided test script to verify the complete flow:

```bash
node test-complete-flow.js
```

This script will:
1. Register a test user
2. Create a MercadoPago customer
3. Show you the card registration URL
4. Simulate the complete rental flow
5. Test both normal return and missing battery scenarios

## API Endpoints

### Users

- `GET /users/:userId` - Get user by ID
- `POST /users/register` - Register new user

### Customers

- `PATCH /customers/:userId` - Create MercadoPago customer

### Batteries

- `GET /batteries` - Get all batteries
- `GET /batteries/:batteryId` - Get specific battery

### Rentals

- `POST /rentals/start` - Start a new rental
- `POST /rentals/complete` - Complete a rental (normal return)
- `POST /rentals/missing-battery/:rentalId` - Handle missing battery scenario
- `GET /users/:userId/rents` - Get user's rental history

## Database Configuration

The database configuration is located in:
- `knexfile.js` - Knex configuration for different environments
- `src/config/database.ts` - Database connection utility

The SQLite database file (`database.sqlite`) will be created automatically when you run the first migration.

## Technologies Used

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type-safe JavaScript
- **Knex.js** - SQL query builder
- **SQLite** - Database
- **MercadoPago SDK** - Payment processing
