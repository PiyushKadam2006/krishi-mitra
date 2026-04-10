const express = require('express');
const router = express.Router();
const axios = require('axios');

const WEATHER_API_KEY = process.env.OPENWEATHER_API_KEY || 'demo';

// Indian farming cities
const INDIAN_CITIES = [
  { name: 'Pune', state: 'Maharashtra' },
  { name: 'Nagpur', state: 'Maharashtra' },
  { name: 'Nashik', state: 'Maharashtra' },
  { name: 'Indore', state: 'Madhya Pradesh' },
  { name: 'Lucknow', state: 'Uttar Pradesh' },
  { name: 'Chandigarh', state: 'Punjab' },
  { name: 'Hyderabad', state: 'Telangana' },
  { name: 'Bangalore', state: 'Karnataka' },
  { name: 'Jaipur', state: 'Rajasthan' },
  { name: 'Patna', state: 'Bihar' },
  { name: 'Bhopal', state: 'Madhya Pradesh' },
  { name: 'Ahmedabad', state: 'Gujarat' },
];

function getMockWeather(city) {
  // Realistic mock data when no API key
  const weathers = [
    { temp: 28, humidity: 72, description: 'Partly cloudy', rainfall: 0, wind: 14, icon: '⛅', suitability: 'Good for irrigation planning', advisory: 'Optimal conditions for sowing kharif crops.' },
    { temp: 34, humidity: 45, description: 'Hot and dry', rainfall: 0, wind: 22, icon: '☀️', suitability: 'High irrigation needed', advisory: 'Avoid field work during 12–3 PM. Irrigate early morning.' },
    { temp: 22, humidity: 88, description: 'Overcast with rain', rainfall: 12, wind: 8, icon: '🌧️', suitability: 'No irrigation needed', advisory: 'Avoid pesticide application. Watch for fungal disease.' },
    { temp: 18, humidity: 60, description: 'Clear and cool', rainfall: 0, wind: 10, icon: '🌤️', suitability: 'Perfect for rabi sowing', advisory: 'Excellent conditions for wheat and mustard sowing.' },
  ];
  const seed = city.charCodeAt(0) % weathers.length;
  return { ...weathers[seed], city, feels_like: weathers[seed].temp - 2, uvi: Math.floor(Math.random() * 8) + 2 };
}

router.get('/', async (req, res) => {
  const city = req.query.city || 'Pune';
  let weatherData = null;
  let forecast = null;
  let error = null;

  try {
    if (WEATHER_API_KEY && WEATHER_API_KEY !== 'demo') {
      const [currentRes, forecastRes] = await Promise.all([
        axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city},IN&appid=${WEATHER_API_KEY}&units=metric`),
        axios.get(`https://api.openweathermap.org/data/2.5/forecast?q=${city},IN&appid=${WEATHER_API_KEY}&units=metric&cnt=7`),
      ]);
      const w = currentRes.data;
      weatherData = {
        city,
        temp: Math.round(w.main.temp),
        feels_like: Math.round(w.main.feels_like),
        humidity: w.main.humidity,
        description: w.weather[0].description,
        rainfall: w.rain ? w.rain['1h'] || 0 : 0,
        wind: Math.round(w.wind.speed * 3.6),
        icon: `https://openweathermap.org/img/wn/${w.weather[0].icon}@2x.png`,
        suitability: getSuitability(w.main.temp, w.main.humidity, w.rain),
        advisory: getAdvisory(w.main.temp, w.main.humidity, w.rain),
        uvi: 5,
      };
      forecast = forecastRes.data.list.map(f => ({
        time: new Date(f.dt * 1000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }),
        temp: Math.round(f.main.temp),
        humidity: f.main.humidity,
        description: f.weather[0].description,
        rain: f.rain ? f.rain['3h'] || 0 : 0,
      }));
    } else {
      weatherData = getMockWeather(city);
      forecast = Array.from({ length: 5 }, (_, i) => ({
        time: new Date(Date.now() + i * 86400000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }),
        temp: weatherData.temp + Math.floor(Math.random() * 6 - 3),
        humidity: weatherData.humidity + Math.floor(Math.random() * 20 - 10),
        description: ['Clear', 'Partly cloudy', 'Overcast', 'Light rain'][Math.floor(Math.random() * 4)],
        rain: Math.random() > 0.7 ? Math.round(Math.random() * 15) : 0,
      }));
    }
  } catch (err) {
    weatherData = getMockWeather(city);
    error = 'Using simulated data (add OPENWEATHER_API_KEY to .env for live data)';
  }

  res.render('weather', {
    title: 'Weather Intelligence — Krishi Mitra',
    weatherData,
    forecast,
    cities: INDIAN_CITIES,
    selectedCity: city,
    error,
  });
});

function getSuitability(temp, humidity, rain) {
  if (rain && rain['1h'] > 10) return 'Heavy rain — avoid field work';
  if (temp > 38) return 'Too hot — schedule irrigation';
  if (temp < 15) return 'Cool — good for rabi crops';
  if (humidity > 85) return 'High humidity — watch for disease';
  return 'Favorable farming conditions';
}

function getAdvisory(temp, humidity, rain) {
  if (rain && rain['1h'] > 10) return 'Avoid spraying chemicals. Check drainage in fields.';
  if (temp > 38) return 'Irrigate in the early morning or evening to reduce evaporation.';
  if (humidity > 85) return 'Spray fungicides preventively. Check for blight symptoms.';
  return 'Good day for field work, fertilizer application, and scouting.';
}

module.exports = router;
