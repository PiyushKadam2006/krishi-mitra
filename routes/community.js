const express = require('express');
const router = express.Router();
const db = require('./db');

router.get('/', (req, res) => {
  const posts = db.prepare('SELECT * FROM community_posts ORDER BY likes DESC').all();
  res.render('community', { title: 'Kisan Community — Krishi Mitra', posts });
});

router.post('/post', (req, res) => {
  const { author, state, content } = req.body;
  if (content && content.trim()) {
    db.prepare('INSERT INTO community_posts (author, state, content) VALUES (?, ?, ?)').run(
      author || 'Anonymous Kisan', state || 'India', content.trim()
    );
  }
  res.redirect('/community');
});

router.post('/like/:id', (req, res) => {
  db.prepare('UPDATE community_posts SET likes = likes + 1 WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
