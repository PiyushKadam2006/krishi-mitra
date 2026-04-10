// Market price data — replace with real API (Agmarknet, data.gov.in) for production
const marketData = {
  rice: {
    currentPrice: 2240,
    unit: 'per quintal',
    trend: '+3.2%',
    trendDir: 'up',
    forecast: [2100, 2150, 2200, 2240, 2310, 2380, 2450],
    months: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
    bestTimeToSell: 'February–March',
    demandLevel: 'High',
    majorMarkets: ['Kolkata', 'Hyderabad', 'Chennai'],
  },
  wheat: {
    currentPrice: 2175,
    unit: 'per quintal',
    trend: '+1.8%',
    trendDir: 'up',
    forecast: [2050, 2100, 2175, 2200, 2240, 2280, 2250],
    months: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
    bestTimeToSell: 'March–April',
    demandLevel: 'High',
    majorMarkets: ['Delhi', 'Chandigarh', 'Indore'],
  },
  cotton: {
    currentPrice: 6900,
    unit: 'per quintal',
    trend: '+5.1%',
    trendDir: 'up',
    forecast: [6400, 6500, 6700, 6900, 7100, 7000, 6800],
    months: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
    bestTimeToSell: 'January–February',
    demandLevel: 'Very High',
    majorMarkets: ['Nagpur', 'Ahmedabad', 'Coimbatore'],
  },
  soybean: {
    currentPrice: 4850,
    unit: 'per quintal',
    trend: '+2.4%',
    trendDir: 'up',
    forecast: [4500, 4600, 4750, 4850, 4920, 4880, 4800],
    months: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
    bestTimeToSell: 'February',
    demandLevel: 'Medium',
    majorMarkets: ['Indore', 'Nagpur', 'Latur'],
  },
  sugarcane: {
    currentPrice: 355,
    unit: 'per quintal',
    trend: '+0.8%',
    trendDir: 'up',
    forecast: [340, 345, 348, 355, 360, 358, 355],
    months: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
    bestTimeToSell: 'December–January',
    demandLevel: 'Medium',
    majorMarkets: ['Pune', 'Kolhapur', 'Lucknow'],
  },
  maize: {
    currentPrice: 1920,
    unit: 'per quintal',
    trend: '-0.5%',
    trendDir: 'down',
    forecast: [1950, 1940, 1930, 1920, 1910, 1900, 1880],
    months: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
    bestTimeToSell: 'October–November',
    demandLevel: 'Medium',
    majorMarkets: ['Hyderabad', 'Bangalore', 'Patna'],
  },
  groundnut: {
    currentPrice: 5900,
    unit: 'per quintal',
    trend: '+4.2%',
    trendDir: 'up',
    forecast: [5400, 5500, 5700, 5900, 6100, 6200, 6000],
    months: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
    bestTimeToSell: 'February–March',
    demandLevel: 'High',
    majorMarkets: ['Rajkot', 'Junagadh', 'Guntur'],
  },
  tomato: {
    currentPrice: 1800,
    unit: 'per quintal',
    trend: '+12.5%',
    trendDir: 'up',
    forecast: [800, 1000, 1400, 1800, 2200, 1600, 900],
    months: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
    bestTimeToSell: 'January–February',
    demandLevel: 'Variable',
    majorMarkets: ['Nashik', 'Bangalore', 'Hyderabad'],
  },
};

function getMarketData(cropKey) {
  return marketData[cropKey] || null;
}

function getAllCropPrices() {
  return Object.entries(marketData).map(([key, data]) => ({
    key,
    name: key.charAt(0).toUpperCase() + key.slice(1),
    price: data.currentPrice,
    unit: data.unit,
    trend: data.trend,
    trendDir: data.trendDir,
    demand: data.demandLevel,
  }));
}

module.exports = { getMarketData, getAllCropPrices };
