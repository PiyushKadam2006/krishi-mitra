/**
 * Krishi Mitra — Crop Prediction Engine
 * Rule-based now, structured for ML plug-in later.
 * Each rule returns { crop, confidence, yield, tips[], warnings[] }
 */

const CROP_DB = {
  rice: {
    name: 'Rice (Chawal)',
    nameHi: 'चावल',
    nameMr: 'तांदूळ',
    emoji: '🌾',
    ph: [5.5, 7.0],
    moisture: ['high', 'very_high'],
    nitrogen: [80, 200],
    seasons: ['kharif'],
    soils: ['clay', 'loamy', 'alluvial'],
    avgYield: '3–5 tonnes/hectare',
    marketPrice: 2200,
    waterNeeded: 'High (1200–1800 mm)',
    duration: '120–150 days',
    tips: ['Transplant when seedlings are 20–25 days old', 'Maintain 5cm water level during flowering', 'Use SRI method to reduce water by 40%'],
  },
  wheat: {
    name: 'Wheat (Gehun)',
    nameHi: 'गेहूँ',
    nameMr: 'गहू',
    emoji: '🌿',
    ph: [6.0, 7.5],
    moisture: ['medium', 'low'],
    nitrogen: [100, 180],
    seasons: ['rabi'],
    soils: ['loamy', 'clay', 'black'],
    avgYield: '4–6 tonnes/hectare',
    marketPrice: 2100,
    waterNeeded: 'Medium (450–650 mm)',
    duration: '110–125 days',
    tips: ['Sow between Nov 1–15 for best results', 'First irrigation at Crown Root Initiation stage', 'Watch for yellow rust after rains'],
  },
  cotton: {
    name: 'Cotton (Kapas)',
    nameHi: 'कपास',
    nameMr: 'कापूस',
    emoji: '🤍',
    ph: [6.0, 8.0],
    moisture: ['medium', 'low'],
    nitrogen: [60, 120],
    seasons: ['kharif'],
    soils: ['black', 'loamy', 'red'],
    avgYield: '2–3 tonnes/hectare',
    marketPrice: 6800,
    waterNeeded: 'Medium (700–1200 mm)',
    duration: '150–180 days',
    tips: ['Plant at 60×30cm spacing for Bt cotton', 'Scout for bollworm weekly', 'Stop irrigation 3 weeks before picking'],
  },
  soybean: {
    name: 'Soybean (Soya)',
    nameHi: 'सोयाबीन',
    nameMr: 'सोयाबीन',
    emoji: '🫘',
    ph: [6.0, 7.5],
    moisture: ['medium', 'high'],
    nitrogen: [20, 80],
    seasons: ['kharif'],
    soils: ['loamy', 'black', 'red'],
    avgYield: '1.5–2.5 tonnes/hectare',
    marketPrice: 4800,
    waterNeeded: 'Medium (500–700 mm)',
    duration: '90–120 days',
    tips: ['Inoculate seeds with Rhizobium before sowing', 'Needs well-drained soil — avoid waterlogging', 'Harvest when 95% pods turn yellow-brown'],
  },
  sugarcane: {
    name: 'Sugarcane (Ganna)',
    nameHi: 'गन्ना',
    nameMr: 'ऊस',
    emoji: '🎋',
    ph: [6.0, 7.5],
    moisture: ['high', 'very_high'],
    nitrogen: [150, 250],
    seasons: ['kharif', 'rabi'],
    soils: ['loamy', 'alluvial', 'black'],
    avgYield: '70–100 tonnes/hectare',
    marketPrice: 350,
    waterNeeded: 'Very High (1500–2500 mm)',
    duration: '12–18 months',
    tips: ['Use ratoon cropping to save cost', 'Drip irrigation reduces water by 50%', 'Apply trash mulching to conserve moisture'],
  },
  maize: {
    name: 'Maize (Makka)',
    nameHi: 'मक्का',
    nameMr: 'मका',
    emoji: '🌽',
    ph: [5.8, 7.0],
    moisture: ['medium', 'high'],
    nitrogen: [100, 160],
    seasons: ['kharif', 'rabi', 'zaid'],
    soils: ['loamy', 'sandy_loam', 'red'],
    avgYield: '4–8 tonnes/hectare',
    marketPrice: 1900,
    waterNeeded: 'Medium (500–750 mm)',
    duration: '80–95 days',
    tips: ['Critical irrigation at tasseling and silking stages', 'Plant at 60×20cm spacing', 'Use hybrid seeds for 30% higher yield'],
  },
  groundnut: {
    name: 'Groundnut (Moongfali)',
    nameHi: 'मूंगफली',
    nameMr: 'भुईमूग',
    emoji: '🥜',
    ph: [6.0, 7.0],
    moisture: ['low', 'medium'],
    nitrogen: [15, 40],
    seasons: ['kharif', 'rabi'],
    soils: ['sandy_loam', 'red', 'loamy'],
    avgYield: '1.5–2.5 tonnes/hectare',
    marketPrice: 5800,
    waterNeeded: 'Low (500–600 mm)',
    duration: '100–130 days',
    tips: ['Apply gypsum at 500kg/ha at pegging stage', 'Sandy loam is ideal for pod development', 'Inoculate with Rhizobium for 20% yield boost'],
  },
  tomato: {
    name: 'Tomato (Tamatar)',
    nameHi: 'टमाटर',
    nameMr: 'टोमॅटो',
    emoji: '🍅',
    ph: [5.5, 7.0],
    moisture: ['medium', 'high'],
    nitrogen: [100, 150],
    seasons: ['rabi', 'zaid'],
    soils: ['loamy', 'sandy_loam', 'red'],
    avgYield: '25–40 tonnes/hectare',
    marketPrice: 1500,
    waterNeeded: 'Medium (600–800 mm)',
    duration: '70–90 days',
    tips: ['Use drip + mulch to prevent soil-borne disease', 'Stake plants at 30cm height', 'Watch for late blight during humid months'],
  },
};

function predictCrop(inputs) {
  const { ph, nitrogen, phosphorus, potassium, moisture, season, soilType, state } = inputs;
  const scores = [];

  for (const [key, crop] of Object.entries(CROP_DB)) {
    let score = 0;
    const warnings = [];

    // pH score (0–30)
    if (ph >= crop.ph[0] && ph <= crop.ph[1]) {
      score += 30;
    } else {
      const dist = Math.min(Math.abs(ph - crop.ph[0]), Math.abs(ph - crop.ph[1]));
      score += Math.max(0, 30 - dist * 15);
      if (dist > 0.5) warnings.push(`pH ${ph} is outside optimal range ${crop.ph[0]}–${crop.ph[1]}`);
    }

    // Moisture (0–25)
    if (crop.moisture.includes(moisture)) score += 25;
    else score += 5;

    // Nitrogen (0–20)
    if (nitrogen >= crop.nitrogen[0] && nitrogen <= crop.nitrogen[1]) {
      score += 20;
    } else {
      score += Math.max(0, 20 - Math.abs(nitrogen - (crop.nitrogen[0] + crop.nitrogen[1]) / 2) / 5);
    }

    // Season (0–15)
    if (crop.seasons.includes(season)) score += 15;

    // Soil type (0–10)
    if (crop.soils.includes(soilType)) score += 10;

    scores.push({ key, crop, score: Math.round(score), warnings });
  }

  scores.sort((a, b) => b.score - a.score);
  const top3 = scores.slice(0, 3);
  const best = top3[0];
  const confidence = Math.min(98, Math.round((best.score / 100) * 110));

  return {
    recommended: {
      ...best.crop,
      key: best.key,
      confidence,
      warnings: best.warnings,
    },
    alternatives: top3.slice(1).map(s => ({
      ...s.crop,
      key: s.key,
      confidence: Math.min(90, Math.round((s.score / 100) * 110)),
    })),
    soilHealth: computeSoilHealth({ ph, nitrogen, phosphorus, potassium, moisture }),
    irrigationSchedule: generateIrrigation(best.key, moisture),
  };
}

function computeSoilHealth({ ph, nitrogen, phosphorus, potassium, moisture }) {
  let score = 0;
  // pH optimal: 6.0–7.0
  if (ph >= 6.0 && ph <= 7.0) score += 25;
  else if (ph >= 5.5 && ph <= 7.5) score += 15;
  else score += 5;

  // Nutrients
  if (nitrogen >= 80 && nitrogen <= 150) score += 25;
  else if (nitrogen >= 40) score += 12;

  if (phosphorus >= 20 && phosphorus <= 50) score += 25;
  else if (phosphorus >= 10) score += 12;

  if (potassium >= 150 && potassium <= 280) score += 15;
  else if (potassium >= 80) score += 8;

  if (moisture === 'medium' || moisture === 'high') score += 10;

  return {
    score,
    label: score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Poor',
    color: score >= 80 ? '#22c55e' : score >= 60 ? '#84cc16' : score >= 40 ? '#f59e0b' : '#ef4444',
    recommendations: getSoilRecs({ ph, nitrogen, phosphorus, potassium }),
  };
}

function getSoilRecs({ ph, nitrogen, phosphorus, potassium }) {
  const recs = [];
  if (ph < 6.0) recs.push('Apply agricultural lime to raise pH');
  if (ph > 7.5) recs.push('Apply sulfur or gypsum to lower pH');
  if (nitrogen < 60) recs.push('Apply urea (46-0-0) at 50 kg/hectare');
  if (phosphorus < 15) recs.push('Apply DAP (18-46-0) at 100 kg/hectare');
  if (potassium < 100) recs.push('Apply MOP (0-0-60) at 50 kg/hectare');
  if (recs.length === 0) recs.push('Soil nutrients are well balanced — maintain with compost');
  return recs;
}

function generateIrrigation(cropKey, currentMoisture) {
  const schedules = {
    rice: ['Day 1–10: Maintain 2–5cm flooding', 'Day 11–30: Alternate wet-dry cycles', 'Flowering: Keep flooded', 'Maturity: Drain 2 weeks before harvest'],
    wheat: ['Pre-sowing: One irrigation (Crown Root)', 'Day 20–25: Tillering stage', 'Day 65–70: Jointing stage', 'Day 90: Grain filling — critical!'],
    cotton: ['Pre-sowing: Deep irrigation', 'Germination to square: Once every 12 days', 'Boll development: Once every 8–10 days', 'Stop 3 weeks before picking'],
    default: ['Week 1–2: Daily irrigation (establishment)', 'Week 3–6: Every 3–4 days', 'Flowering: Every 2 days (critical)', 'Maturity: Reduce irrigation'],
  };
  return schedules[cropKey] || schedules.default;
}

module.exports = { predictCrop, CROP_DB };
