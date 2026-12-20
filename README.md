
# BankGuard – Smart Banking Transaction Monitoring System

BankGuard is a MERN-stack simulated banking application designed to monitor transactions and identify suspicious transfer patterns in real time.

It allows users to create accounts, authenticate securely, transfer demo funds, and view transaction history. Its fraud-detection mechanism flags repeated transfers to the same recipient within a short time window.

## Key Features

- User registration and login using JWT authentication.
- Password hashing using bcrypt.
- Simulated bank accounts and balances.
- Secure money transfer between registered users.
- Transaction history for sent and received transfers.
- Fraud detection for repeated transfers.
- Automatic flagging of the fourth successful transfer to the same recipient within a rolling 3-minute window.
- Input validation and error handling.
- MongoDB Atlas database integration.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT |
| Password Security | bcryptjs |
| API Testing | Browser / Postman |

## Project Structure

```text
BankGuard/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
├── screenshots/
├── .gitignore
└── README.md
```

## Application Architecture

BankGuard follows a client-server architecture.

1. React frontend provides the user interface for registration, login, transfers, and transaction history.
2. Express.js REST APIs receive frontend requests.
3. JWT middleware authenticates protected requests.
4. Controllers handle authentication and transaction operations.
5. Mongoose models interact with MongoDB Atlas.
6. The transaction controller applies the repeated-transfer detection rule and records suspicious transactions.

Frontend → Express API → Authentication Middleware → Controllers → Mongoose → MongoDB Atlas

## Fraud Detection Logic

BankGuard monitors successful transactions made by the same sender to the same recipient.

**Detection rule:**
- The first three successful transfers within three minutes are allowed normally.
- When a fourth successful transfer occurs within the same rolling three-minute window, it is flagged as suspicious.
- The transfer is completed, but the transaction is marked with a fraud alert.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |

### Transactions

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/transactions/transfer` | Transfer demo funds |
| GET | `/api/transactions` | View user transactions |
| GET | `/api/transactions/flagged` | View flagged transactions |

Protected endpoints require a JWT bearer token.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/itzjashwanth-prog/BankGuard.gitOSITORY_URL
cd BankGuard
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_unique_secret_key
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL displayed in the terminal, normally:

```text
http://localhost:5173
```

## Testing the Fraud Detection Feature

1. Register two demo accounts.
2. Log in using the first account.
3. Transfer funds to the second account.
4. Repeat the transfer four times within three minutes.
5. Verify that the fourth transaction is flagged as suspicious.
6. Check the transaction history for the fraud alert.

## Screenshots

### BankGuard Dashboard
![BankGuard Dashboard](screenshots/bankguard-dashboard.png)

### Fraud Detection Alert
![Fraud Detection Alert](screenshots/fraud-detection-alert.png)

## Security Notes

- Passwords are hashed before storage.
- JWT authentication protects transaction endpoints.
- Environment variables are used for database credentials and secrets.
- This is a simulated banking application. No real financial transactions are processed.

## AI Development Experience – Code0

Code0 was explored as an AI-assisted development tool during the BankGuard project.

### Completed Code0 Activity

- Backend Code Review: Used Code0 to review the authentication flow, JWT implementation, bcrypt password hashing, transaction handling, and fraud-detection logic. The activity focused on identifying potential issues and reviewing the existing implementation without modifying the code.

### Additional Activities

Further Code0 development activities were not completed during this assessment period.

## Future Enhancements

- Dedicated administrator dashboard.
- Advanced fraud analytics and reporting.
- Email and SMS transaction alerts.
- Improved balance synchronization.
- Automated backend and frontend tests.
- Deployment to cloud hosting.

## Author

**Bathula Jashwanth Kumar**

Computer Science Engineering – Cybersecurity
