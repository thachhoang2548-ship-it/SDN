const Question = require('../models/Question');
const Quiz = require('../models/Quiz');

// @desc    Get all questions
// @route   GET /question
// @access  Public
exports.getQuestions = async (req, res) => {
  try {
    const questions = await Question.find();
    res.status(200).json(questions);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving questions', error: error.message });
  }
};

// @desc    Create a new question
// @route   POST /question
// @access  Public
exports.createQuestion = async (req, res) => {
  try {
    const { text, options, keywords, correctAnswerIndex } = req.body;
    
    // Validation
    if (!text || !options || correctAnswerIndex === undefined) {
      return res.status(400).json({ message: 'Please provide text, options, and correctAnswerIndex' });
    }

    const question = await Question.create({
      text,
      options,
      keywords,
      correctAnswerIndex
    });

    res.status(201).json(question);
  } catch (error) {
    res.status(400).json({ message: 'Error creating question', error: error.message });
  }
};

// @desc    Update a question
// @route   PUT /question/:questionId
// @access  Public
exports.updateQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndUpdate(
      req.params.questionId,
      req.body,
      { new: true, runValidators: true }
    );

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.status(200).json(question);
  } catch (error) {
    res.status(400).json({ message: 'Error updating question', error: error.message });
  }
};

// @desc    Delete a question
// @route   DELETE /question/:questionId
// @access  Public
exports.deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.questionId);

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    await Quiz.updateMany(
      { questions: req.params.questionId },
      { $pull: { questions: req.params.questionId } }
    );

    res.status(200).json({ message: 'Question deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting question', error: error.message });
  }
};

// @desc    Get a single question by ID
// @route   GET /question/:questionId
// @access  Public
exports.getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.status(200).json(question);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid Question ID format' });
    }
    res.status(500).json({ message: 'Error retrieving question', error: error.message });
  }
};

