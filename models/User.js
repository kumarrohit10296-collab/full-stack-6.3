const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
  name: { type: String, required: true },
  balance: { type: Number, required: true, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
