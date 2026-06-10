const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Please add the text of the question'],
    trim: true
  },
  options: {
    type: [String],
    required: [true, 'Please add answer options for the question'],
    validate: {
      validator: function(v) {
        return v && v.length > 0;
      },
      message: 'A question must have at least one option'
    }
  },
  keywords: {
    type: [String],
    default: []
  },
  correctAnswerIndex: {
    type: Number,
    required: [true, 'Please specify the index of the correct answer'],
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Question', questionSchema);
