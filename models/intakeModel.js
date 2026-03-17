const mongoose = require('mongoose');

const IntakeSchema = new mongoose.Schema({
userId:
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
quantity: Number,
date: Date
}, { timestamps: true });

const Intake = mongoose.model('Intake', IntakeSchema);

module.exports = Intake;