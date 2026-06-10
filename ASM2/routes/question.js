const express = require('express');
const router = express.Router();
const axios = require('axios');
const https = require('https');

const apiUrl = process.env.API_URL || 'https://localhost:3443';
const axiosInstance = axios.create({
  httpsAgent: new https.Agent({ rejectUnauthorized: false })
});

// GET all questions
router.get('/', async (req, res) => {
  try {
    const response = await axiosInstance.get(`${apiUrl}/questions`);
    res.render('questions/list.ejs', { questions: response.data });
  } catch (err) {
    console.error('Error fetching questions:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// GET create question page
router.get('/create', (req, res) => {
  res.render('questions/create.ejs');
});

// POST create question (standalone)
router.post('/', async (req, res) => {
  try {
    const { text, options, correctAnswerIndex, keywords } = req.body;
    
    // Parse options and keywords from comma separated strings to arrays
    const optionsArray = options.split(',').map(o => o.trim()).filter(Boolean);
    const keywordsArray = keywords ? keywords.split(',').map(k => k.trim()).filter(Boolean) : [];

    await axiosInstance.post(`${apiUrl}/questions`, {
      text,
      options: optionsArray,
      correctAnswerIndex: parseInt(correctAnswerIndex),
      keywords: keywordsArray
    });

    req.flash('success_msg', 'Question created successfully!');
    res.redirect('/questions');
  } catch (err) {
    console.error('Error creating question:', err.message);
    req.flash('error_msg', 'Error creating question: ' + err.message);
    res.redirect('/questions');
  }
});

// GET question details
router.get('/:questionId', async (req, res) => {
  try {
    const response = await axiosInstance.get(`${apiUrl}/questions/${req.params.questionId}`);
    res.render('questions/details.ejs', { question: response.data });
  } catch (err) {
    console.error('Error fetching question details:', err.message);
    res.status(404).send('Question Not Found');
  }
});

// GET edit question page
router.get('/:questionId/edit', async (req, res) => {
  try {
    const response = await axiosInstance.get(`${apiUrl}/questions/${req.params.questionId}`);
    res.render('questions/edit.ejs', { 
      question: response.data,
      redirectQuiz: req.query.redirectQuiz || null
    });
  } catch (err) {
    console.error('Error fetching question for edit:', err.message);
    res.status(404).send('Question Not Found');
  }
});

// PUT update question
router.put('/:questionId', async (req, res) => {
  try {
    const { text, options, correctAnswerIndex, keywords, redirectQuiz } = req.body;

    // Parse options and keywords from comma separated strings to arrays
    const optionsArray = options.split(',').map(o => o.trim()).filter(Boolean);
    const keywordsArray = keywords ? keywords.split(',').map(k => k.trim()).filter(Boolean) : [];

    await axiosInstance.put(`${apiUrl}/questions/${req.params.questionId}`, {
      text,
      options: optionsArray,
      correctAnswerIndex: parseInt(correctAnswerIndex),
      keywords: keywordsArray
    });

    req.flash('success_msg', 'Question updated successfully!');
    if (redirectQuiz) {
      res.redirect(`/quizzes/${redirectQuiz}`);
    } else {
      res.redirect('/questions');
    }
  } catch (err) {
    console.error('Error updating question:', err.message);
    req.flash('error_msg', 'Error updating question: ' + err.message);
    if (req.body.redirectQuiz) {
      res.redirect(`/quizzes/${req.body.redirectQuiz}`);
    } else {
      res.redirect('/questions');
    }
  }
});

// DELETE question
router.delete('/:questionId', async (req, res) => {
  try {
    await axiosInstance.delete(`${apiUrl}/questions/${req.params.questionId}`);
    req.flash('success_msg', 'Question deleted successfully!');
    
    if (req.query.redirectQuiz) {
      res.redirect(`/quizzes/${req.query.redirectQuiz}`);
    } else {
      res.redirect('/questions');
    }
  } catch (err) {
    console.error('Error deleting question:', err.message);
    req.flash('error_msg', 'Error deleting question: ' + err.message);
    if (req.query.redirectQuiz) {
      res.redirect(`/quizzes/${req.query.redirectQuiz}`);
    } else {
      res.redirect('/questions');
    }
  }
});

module.exports = router;
