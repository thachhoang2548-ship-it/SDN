const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const methodOverride = require('method-override');
const { engine } = require('express-handlebars');
const session = require('express-session');
const flash = require('connect-flash');

// Load environment variables
dotenv.config();

const app = express();

// Body Parser Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session Middleware
app.use(session({
  secret: 'secret-key-quiz-bank',
  resave: false,
  saveUninitialized: true
}));

// Flash Middleware
app.use(flash());

// Expose flash messages to all templates via res.locals
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  next();
});

// Method Override to support PUT/DELETE requests from HTML forms
app.use(methodOverride('_method'));

// Serve Static Files (CSS, JS, Images)
app.use(express.static(path.join(__dirname, 'public')));

// Configure Handlebars as the main view engine
app.engine('hbs', engine({
  extname: '.hbs',
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'views/layouts'),
  partialsDir: path.join(__dirname, 'views/partials')
}));
app.set('view engine', 'hbs');

// Register EJS engine to render specific EJS pages
app.engine('ejs', require('ejs').renderFile);
app.set('views', path.join(__dirname, 'views'));

// Import UI Routes
const indexRoutes = require('./routes/index');
const quizRoutes = require('./routes/quiz');
const questionRoutes = require('./routes/question');

// Mount UI Routes
app.use('/', indexRoutes);
app.use('/quizzes', quizRoutes);
app.use('/questions', questionRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).send('Page Not Found');
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something went wrong on the UI server');
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`UI Client Server is running on port ${PORT}`);
});
