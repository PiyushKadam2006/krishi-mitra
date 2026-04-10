const express = require('express');
const router = express.Router();
const { getMarketData, getAllCropPrices } = require('./marketData');

router.get('/', (req, res) => {
  const all = getAllCropPrices();
  const selected = req.query.crop || 'rice';
  const detail = getMarketData(selected);
  res.render('market', {
    title: 'Market Intelligence — Krishi Mitra',
    prices: all,
    selected,
    detail,
  });
});

module.exports = router;
