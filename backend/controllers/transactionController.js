
const mongoose = require("mongoose");
const User = require("../models/User");
const Transaction = require("../models/Transaction");

// Transfer money and detect suspicious activity
exports.transferMoney = async (req, res) => {
  const { recipientAccount, amount } = req.body;
  const value = Number(amount);

  if (!recipientAccount || !Number.isFinite(value) || value <= 0) {
    return res.status(400).json({
      message: "Enter a valid recipient and amount"
    });
  }

  if (value > 1000000) {
    return res.status(400).json({
      message: "Transfer limit exceeded"
    });
  }

  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      const sender = await User.findById(req.user._id).session(session);

      const recipient = await User.findOne({
        accountNumber: recipientAccount.trim()
      }).session(session);

      if (!recipient) {
        throw new Error("Recipient account not found");
      }

      if (sender._id.equals(recipient._id)) {
        throw new Error("Cannot transfer to your own account");
      }

      if (sender.balance < value) {
        throw new Error("Insufficient balance");
      }

      // Count previous successful transfers in the last 3 minutes
      const threeMinutesAgo = new Date(Date.now() - 3 * 60 * 1000);

      const previousTransfers = await Transaction.countDocuments({
        sender: sender._id,
        recipient: recipient._id,
        status: "success",
        createdAt: { $gte: threeMinutesAgo }
      }).session(session);

      // Flag the 4th and subsequent transfers
      const flagged = previousTransfers >= 3;

      // Debit sender only if sufficient balance remains
      const debit = await User.updateOne(
        {
          _id: sender._id,
          balance: { $gte: value }
        },
        { $inc: { balance: -value } },
        { session }
      );

      if (debit.modifiedCount !== 1) {
        throw new Error("Insufficient balance");
      }

      await User.updateOne(
        { _id: recipient._id },
        { $inc: { balance: value } },
        { session }
      );

      const transactions = await Transaction.create(
        [{
          sender: sender._id,
          recipient: recipient._id,
          amount: value,
          status: "success",
          flagged,
          flagReason: flagged
            ? "More than 3 transfers to the same recipient within 3 minutes"
            : ""
        }],
        { session }
      );

      result = {
        transaction: transactions[0],
        flagged,
        message: flagged
          ? "Transfer successful but flagged as suspicious"
          : "Transfer successful"
      };
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  } finally {
    await session.endSession();
  }
};

// Get logged-in user's transactions
exports.getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      $or: [
        { sender: req.user._id },
        { recipient: req.user._id }
      ]
    })
      .populate("sender", "name accountNumber")
      .populate("recipient", "name accountNumber")
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Get flagged transactions
exports.getFlaggedTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ flagged: true })
      .populate("sender", "name email accountNumber")
      .populate("recipient", "name email accountNumber")
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
