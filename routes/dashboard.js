const express = require('express');
const router = express.Router();
const db = require('./db');

router.get('/', (req, res) => {
  const predictions = db.prepare('SELECT * FROM predictions ORDER BY created_at DESC LIMIT 20').all();
  const stats = db.prepare(`
    SELECT 
      COUNT(*) as total,
      AVG(confidence) as avgConfidence,
      MAX(confidence) as maxConfidence
    FROM predictions
  `).get();

  // Crop frequency for chart
  const cropFreq = db.prepare(`
    SELECT recommended_crop, COUNT(*) as count 
    FROM predictions 
    GROUP BY recommended_crop 
    ORDER BY count DESC 
    LIMIT 5
  `).all();

  res.render('dashboard', {
    title: 'Farmer Dashboard — Krishi Mitra',
    predictions,
    stats,
    cropFreq,
  });
});

module.exports = router;
