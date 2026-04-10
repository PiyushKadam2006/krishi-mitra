const express = require('express');
const router = express.Router();
const { predictCrop } = require('./cropEngine');
const { getMarketData } = require('./marketData');
const db = require('./db');

router.get('/', (req, res) => {
  res.render('crop', { title: 'Crop Prediction — Krishi Mitra', result: null, error: null });
});

router.post('/predict', (req, res) => {
  try {
    const inputs = {
      farmerName: req.body.farmerName || 'Kisan',
      ph: parseFloat(req.body.ph) || 6.5,
      nitrogen: parseInt(req.body.nitrogen) || 80,
      phosphorus: parseInt(req.body.phosphorus) || 30,
      potassium: parseInt(req.body.potassium) || 150,
      moisture: req.body.moisture || 'medium',
      season: req.body.season || 'kharif',
      soilType: req.body.soilType || 'loamy',
      state: req.body.state || 'Maharashtra',
      landSize: parseFloat(req.body.landSize) || 1,
    };

    const result = predictCrop(inputs);
    const marketInfo = getMarketData(result.recommended.key);

    // Calculate expected profit
    if (marketInfo) {
      const yieldMin = parseFloat(result.recommended.avgYield.split('–')[0]) || 2;
      const expectedRevenue = Math.round(yieldMin * inputs.landSize * marketInfo.currentPrice * 10);
      const estimatedCost = Math.round(inputs.landSize * 25000);
      result.profit = {
        revenue: expectedRevenue,
        cost: estimatedCost,
        net: expectedRevenue - estimatedCost,
        roi: Math.round(((expectedRevenue - estimatedCost) / estimatedCost) * 100),
      };
      result.marketInfo = marketInfo;
    }

    // Save to DB
    db.prepare(`INSERT INTO predictions 
      (farmer_name, soil_type, ph, nitrogen, phosphorus, potassium, moisture, season, state, recommended_crop, confidence, expected_yield)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      inputs.farmerName, inputs.soilType, inputs.ph, inputs.nitrogen,
      inputs.phosphorus, inputs.potassium, inputs.moisture, inputs.season,
      inputs.state, result.recommended.name, result.recommended.confidence,
      result.recommended.avgYield
    );

    res.render('crop', {
      title: 'Crop Prediction Result — Krishi Mitra',
      result,
      inputs,
      error: null,
    });
  } catch (err) {
    console.error(err);
    res.render('crop', { title: 'Crop Prediction', result: null, error: 'Something went wrong. Please try again.' });
  }
});

// API endpoint (for AJAX)
router.post('/api/predict', (req, res) => {
  try {
    const result = predictCrop(req.body);
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
