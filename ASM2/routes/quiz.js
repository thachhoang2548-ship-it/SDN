const express = require('express');
const router = express.Router();
const axios = require('axios');
const https = require('https');

const apiUrl = process.env.API_URL || 'https://localhost:3443';
const axiosInstance = axios.create({
  httpsAgent: new https.Agent({ rejectUnauthorized: false })
});

// GET all quizzes
router.get('/', async (req, res) => {
  try {
    const response = await axiosInstance.get(`${apiUrl}/quizzes`);
    res.render('quiz/list.ejs', { quizzes: response.data });
  } catch (err) {
    console.error('Error fetching quizzes:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// GET create quiz page
router.get('/create', (req, res) => {
  res.render('quiz/create.ejs');
});

// POST create quiz
router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body;
    await axiosInstance.post(`${apiUrl}/quizzes`, { title, description });
    req.flash('success_msg', 'Quiz created successfully!');
    res.redirect('/quizzes');
  } catch (err) {
    console.error('Error creating quiz:', err.message);
    req.flash('error_msg', 'Error creating quiz: ' + err.message);
    res.redirect('/quizzes');
  }
});

// GET quiz details (including populated questions)
router.get('/:quizId', async (req, res) => {
  try {
    const response = await axiosInstance.get(`${apiUrl}/quizzes/${req.params.quizId}`);
    res.render('quiz/details.ejs', { quiz: response.data });
  } catch (err) {
    console.error('Error fetching quiz details:', err.message);
    res.status(404).send('Quiz Not Found');
  }
});

// GET edit quiz page
router.get('/:quizId/edit', async (req, res) => {
  try {
    const response = await axiosInstance.get(`${apiUrl}/quizzes/${req.params.quizId}`);
    res.render('quiz/edit.ejs', { quiz: response.data });
  } catch (err) {
    console.error('Error fetching quiz for edit:', err.message);
    res.status(404).send('Quiz Not Found');
  }
});

// PUT update quiz
router.put('/:quizId', async (req, res) => {
  try {
    const { title, description } = req.body;
    await axiosInstance.put(`${apiUrl}/quizzes/${req.params.quizId}`, { title, description });
    req.flash('success_msg', 'Quiz updated successfully!');
    res.redirect(`/quizzes/${req.params.quizId}`);
  } catch (err) {
    console.error('Error updating quiz:', err.message);
    req.flash('error_msg', 'Error updating quiz: ' + err.message);
    res.redirect(`/quizzes/${req.params.quizId}`);
  }
});

// DELETE quiz
router.delete('/:quizId', async (req, res) => {
  try {
    await axiosInstance.delete(`${apiUrl}/quizzes/${req.params.quizId}`);
    req.flash('success_msg', 'Quiz deleted successfully!');
    res.redirect('/quizzes');
  } catch (err) {
    console.error('Error deleting quiz:', err.message);
    req.flash('error_msg', 'Error deleting quiz: ' + err.message);
    res.redirect('/quizzes');
  }
});

// POST add question to quiz
router.post('/:quizId/question', async (req, res) => {
  try {
    const { text, options, correctAnswerIndex, keywords } = req.body;
    
    // Parse options and keywords from comma separated strings to arrays
    const optionsArray = options.split(',').map(o => o.trim()).filter(Boolean);
    const keywordsArray = keywords ? keywords.split(',').map(k => k.trim()).filter(Boolean) : [];

    await axiosInstance.post(`${apiUrl}/quizzes/${req.params.quizId}/question`, {
      text,
      options: optionsArray,
      correctAnswerIndex: parseInt(correctAnswerIndex),
      keywords: keywordsArray
    });

    req.flash('success_msg', 'Question added to quiz successfully!');
    res.redirect(`/quizzes/${req.params.quizId}`);
  } catch (err) {
    console.error('Error adding question to quiz:', err.message);
    req.flash('error_msg', 'Error adding question: ' + err.message);
    res.redirect(`/quizzes/${req.params.quizId}`);
  }
});

module.exports = router;
