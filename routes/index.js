const express = require('express');
const router = express.Router();
const { getAllCropPrices } = require('./marketData');

router.get('/', (req, res) => {
  const prices = getAllCropPrices().slice(0, 4);
  res.render('index', { title: 'Krishi Mitra — AI Farming Assistant', prices });
});

module.exports = router;
