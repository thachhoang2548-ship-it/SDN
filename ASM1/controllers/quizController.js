const Quiz = require('../models/Quiz');
const Question = require('../models/Question');

// @desc    Get all quizzes with questions populated
// @route   GET /quizzes
// @access  Public
exports.getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find().populate('questions');
    res.status(200).json(quizzes);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving quizzes', error: error.message });
  }
};

// @desc    Get single quiz with questions populated
// @route   GET /quizzes/:quizId
// @access  Public
exports.getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId).populate('questions');
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    res.status(200).json(quiz);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid Quiz ID format' });
    }
    res.status(500).json({ message: 'Error retrieving quiz', error: error.message });
  }
};

// @desc    Create a new quiz
// @route   POST /quizzes
// @access  Public
exports.createQuiz = async (req, res) => {
  try {
    const { title, description, questions } = req.body;
    if (!title) {
      return res.status(400).json({ message: 'Please provide a title' });
    }

    const quiz = await Quiz.create({
      title,
      description,
      questions: questions || []
    });

    res.status(201).json(quiz);
  } catch (error) {
    res.status(400).json({ message: 'Error creating quiz', error: error.message });
  }
};

// @desc    Delete a quiz
// @route   DELETE /quizzes/:quizId
// @access  Public
exports.deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    if (quiz.questions && quiz.questions.length > 0) {
      await Question.deleteMany({ _id: { $in: quiz.questions } });
    }

    await Quiz.findByIdAndDelete(req.params.quizId);

    res.status(200).json({ message: 'Deleted quiz' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting quiz', error: error.message });
  }
};

// @desc    Update a quiz
// @route   PUT /quizzes/:quizId
// @access  Public
exports.updateQuiz = async (req, res) => {
  try {
    const { title, description } = req.body;
    const quiz = await Quiz.findByIdAndUpdate(
      req.params.quizId,
      { title, description },
      { new: true, runValidators: true }
    );

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    res.status(200).json(quiz);
  } catch (error) {
    res.status(400).json({ message: 'Error updating quiz', error: error.message });
  }
};

// @desc    Get quiz and populate only questions containing the word "capital"
// @route   GET /quizzes/:quizId/populate
// @access  Public
exports.getQuizPopulateCapital = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId).populate({
      path: 'questions',
      match: { text: { $regex: /capital/i } }
    });

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    res.status(200).json(quiz);
  } catch (error) {
    res.status(500).json({ message: 'Error populating quiz', error: error.message });
  }
};

// @desc    Create a new question and add to quiz
// @route   POST /quizzes/:quizId/question
// @access  Public
exports.addQuestionToQuiz = async (req, res) => {
  try {
    const { text, options, keywords, correctAnswerIndex } = req.body;

    // 1. Verify quiz exists
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // 2. Create the question
    if (!text || !options) {
      return res.status(400).json({ message: 'Please provide text and options' });
    }

    const question = await Question.create({
      text,
      options,
      keywords,
      correctAnswerIndex
    });

    // 3. Associate with the quiz
    quiz.questions.push(question._id);
    await quiz.save();

    res.status(201).json(question);
  } catch (error) {
    res.status(400).json({ message: 'Error adding question to quiz', error: error.message });
  }
};

// @desc    Bulk create questions and add to quiz
// @route   POST /quizzes/:quizId/questions
// @access  Public
exports.addQuestionsToQuiz = async (req, res) => {
  try {
    const questionsArray = req.body;

    // 1. Verify quiz exists
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    if (!Array.isArray(questionsArray)) {
      return res.status(400).json({ message: 'Request body must be an array of questions' });
    }

    // 2. Create the questions
    const createdQuestions = await Question.insertMany(questionsArray);
    const questionIds = createdQuestions.map(q => q._id);

    // 3. Associate with the quiz
    quiz.questions.push(...questionIds);
    await quiz.save();

    res.status(200).json({
      message: 'Questions added successfully.'
    });
  } catch (error) {
    res.status(400).json({ message: 'Error adding questions to quiz', error: error.message });
  }
};
