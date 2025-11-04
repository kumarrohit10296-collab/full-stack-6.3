const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const User = require('./models/User');
const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/nimbus_transfer';

app.use(bodyParser.json());

// Connect to MongoDB
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('Connected to MongoDB');
}).catch(err => {
  console.error('MongoDB connection error:', err.message);
});

// Create sample users endpoint
app.post('/create-users', async (req, res) => {
  try {
    const usersData = req.body.users;
    if (!Array.isArray(usersData) || usersData.length === 0) {
      return res.status(400).json({ message: 'Provide an array of users: [{ name, balance }, ...]' });
    }

    const created = await User.insertMany(usersData.map(u => ({
      name: u.name,
      balance: Number(u.balance) || 0
    })));
    res.status(201).json({ message: 'Users created', users: created });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Transfer endpoint - no DB transactions used; updates performed sequentially
app.post('/transfer', async (req, res) => {
  const { fromUserId, toUserId, amount } = req.body;
  const amt = Number(amount);

  if (!fromUserId || !toUserId || isNaN(amt) || amt <= 0) {
    return res.status(400).json({ message: 'Invalid input. Provide fromUserId, toUserId and positive amount.' });
  }

  try {
    // Find sender and receiver
    const sender = await User.findById(fromUserId);
    const receiver = await User.findById(toUserId);

    if (!sender || !receiver) {
      return res.status(400).json({ message: 'One or both accounts do not exist.' });
    }

    if (sender.balance < amt) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Deduct from sender and save
    sender.balance = Number(sender.balance) - amt;
    await sender.save();

    // Add to receiver and save
    receiver.balance = Number(receiver.balance) + amt;
    await receiver.save();

    return res.json({
      message: `Transferred $${amt} from ${sender.name} to ${receiver.name}`,
      senderBalance: sender.balance,
      receiverBalance: receiver.balance
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Simple get users route for convenience
app.get('/users', async (req, res) => {
  const users = await User.find();
  res.json(users);
});

app.use((req, res) => {
  res.status(404).json({ message: 'Not Found' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
