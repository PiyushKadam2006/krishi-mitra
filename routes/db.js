// Lightweight in-memory store (replace with SQLite/Postgres in production)
// better-sqlite3 requires native compilation — use this for hackathon/Replit

let predictions = [];
let communityPosts = [
  { id: 1, author: 'Raju Patil', state: 'Maharashtra', content: 'इस साल मैंने sonamasoori लगाई — पानी कम, मुनाफा ज्यादा! 🌾', likes: 42, created_at: new Date().toISOString() },
  { id: 2, author: 'Suresh Yadav', state: 'Uttar Pradesh', content: 'OpenWeather API से पता चला बारिश आने वाली है — सही समय पर बुवाई की।', likes: 28, created_at: new Date().toISOString() },
  { id: 3, author: 'Kaveri Devi', state: 'Punjab', content: 'Mitti ka pH 6.2 tha, lime dala — ab wheat ki crop zabardast hai! KrishiMitra ne sahi sujhav diya.', likes: 61, created_at: new Date().toISOString() },
  { id: 4, author: 'Manoj Tiwari', state: 'Madhya Pradesh', content: 'Market prediction feature ne bataya soybean ka bhav badhega — wait kiya aur 18% zyada mila! 💰', likes: 89, created_at: new Date().toISOString() },
];
let nextPredId = 1;
let nextPostId = 5;

const db = {
  prepare: (sql) => ({
    run: (...args) => {
      if (sql.includes('INSERT INTO predictions')) {
        predictions.push({
          id: nextPredId++,
          farmer_name: args[0], soil_type: args[1], ph: args[2],
          nitrogen: args[3], phosphorus: args[4], potassium: args[5],
          moisture: args[6], season: args[7], state: args[8],
          recommended_crop: args[9], confidence: args[10], expected_yield: args[11],
          created_at: new Date().toISOString()
        });
      } else if (sql.includes('INSERT INTO community_posts')) {
        communityPosts.push({ id: nextPostId++, author: args[0], state: args[1], content: args[2], likes: 0, created_at: new Date().toISOString() });
      } else if (sql.includes('UPDATE community_posts SET likes')) {
        const id = parseInt(args[0]);
        const post = communityPosts.find(p => p.id === id);
        if (post) post.likes++;
      }
    },
    get: (...args) => {
      if (sql.includes('COUNT(*) as total')) {
        const avg = predictions.length ? Math.round(predictions.reduce((s,p) => s + p.confidence, 0) / predictions.length) : null;
        const max = predictions.length ? Math.max(...predictions.map(p => p.confidence)) : null;
        return { total: predictions.length, avgConfidence: avg, maxConfidence: max };
      }
      if (sql.includes('COUNT(*) as cnt')) return { cnt: 0 };
      return null;
    },
    all: (...args) => {
      if (sql.includes('FROM predictions ORDER BY created_at DESC')) return [...predictions].reverse().slice(0, 20);
      if (sql.includes('recommended_crop, COUNT(*)')) {
        const freq = {};
        predictions.forEach(p => { freq[p.recommended_crop] = (freq[p.recommended_crop] || 0) + 1; });
        return Object.entries(freq).map(([k, v]) => ({ recommended_crop: k, count: v })).sort((a,b) => b.count-a.count).slice(0,5);
      }
      if (sql.includes('FROM community_posts ORDER BY likes')) return [...communityPosts].sort((a,b) => b.likes-a.likes);
      return [];
    }
  }),
  exec: () => {},
};

module.exports = db;
