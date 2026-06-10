const express = require('express');
const router = express.Router();
const axios = require('axios');
const https = require('https');

const apiUrl = process.env.API_URL || 'https://localhost:3443';

// Configure Axios instance to reject unauthorized certs for self-signed certificates
const axiosInstance = axios.create({
  httpsAgent: new https.Agent({ rejectUnauthorized: false })
});

// GET home page dashboard
router.get('/', async (req, res) => {
  try {
    const quizzesResponse = await axiosInstance.get(`${apiUrl}/quizzes`);
    const questionsResponse = await axiosInstance.get(`${apiUrl}/questions`);

    res.render('index.ejs', {
      quizzesCount: quizzesResponse.data.length,
      questionsCount: questionsResponse.data.length
    });
  } catch (err) {
    console.error('Error fetching dashboard data:', err.message);
    res.render('index.ejs', {
      quizzesCount: 0,
      questionsCount: 0
    });
  }
});

module.exports = router;
