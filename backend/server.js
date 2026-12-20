
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();
const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to BankGuard API",
    status: "Server is running successfully"
  });
});

const PORT = process.env.PORT || 5000;

// Connect database and start server
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`BankGuard server running on port ${PORT}`);
    app.use("/api/transactions", transactionRoutes);
  });
};

startServer();
