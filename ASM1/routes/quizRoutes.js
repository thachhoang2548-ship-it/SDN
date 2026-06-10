const express = require('express');
const router = express.Router();
const {
  getQuizzes,
  getQuizById,
  createQuiz,
  deleteQuiz,
  getQuizPopulateCapital,
  addQuestionToQuiz,
  addQuestionsToQuiz,
  updateQuiz
} = require('../controllers/quizController');

// Routes prefixed with /quizzes
router.route('/')
  .get(getQuizzes)
  .post(createQuiz);

router.route('/:quizId')
  .get(getQuizById)
  .put(updateQuiz)
  .delete(deleteQuiz);

router.route('/:quizId/populate')
  .get(getQuizPopulateCapital);

router.route('/:quizId/question')
  .post(addQuestionToQuiz);

router.route('/:quizId/questions')
  .post(addQuestionsToQuiz);

module.exports = router;
