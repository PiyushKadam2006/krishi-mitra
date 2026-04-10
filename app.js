require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
const indexRouter = require('./routes/index');
const cropRouter = require('./routes/crop');
const weatherRouter = require('./routes/weather');
const dashboardRouter = require('./routes/dashboard');
const marketRouter = require('./routes/market');
const communityRouter = require('./routes/community');

app.use('/', indexRouter);
app.use('/crop', cropRouter);
app.use('/weather', weatherRouter);
app.use('/dashboard', dashboardRouter);
app.use('/market', marketRouter);
app.use('/community', communityRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page Not Found' });
});

app.listen(PORT, () => {
  console.log(`🌾 Krishi Mitra running on http://localhost:${PORT}`);
});
