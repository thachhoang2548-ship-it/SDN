const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const quizRoutes = require('./routes/quizRoutes');
const questionRoutes = require('./routes/questionRoutes');

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser middleware to handle JSON body requests
app.use(express.json());

// Mount routes
app.use('/quizzes', quizRoutes);
app.use('/question', questionRoutes);
app.use('/questions', questionRoutes); // Support plural route for ASM2

// Basic home route
app.get('/', (req, res) => {
  res.send('SimpleQuiz Backend API is running...');
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong on the server',
    error: err.message
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
