
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  transferMoney,
  getTransactions,
  getFlaggedTransactions
} = require("../controllers/transactionController");

router.post("/transfer", protect, transferMoney);
router.get("/", protect, getTransactions);
router.get("/flagged", protect, getFlaggedTransactions);

module.exports = router;
