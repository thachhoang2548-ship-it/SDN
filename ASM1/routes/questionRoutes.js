const express = require('express');
const router = express.Router();
const {
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getQuestionById
} = require('../controllers/questionController');

// Routes prefixed with /question
router.route('/')
  .get(getQuestions)
  .post(createQuestion);

router.route('/:questionId')
  .get(getQuestionById)
  .put(updateQuestion)
  .delete(deleteQuestion);

module.exports = router;
