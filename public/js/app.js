/* ============================================================
   KRISHI MITRA — Frontend JS
   Features: Voice Input, i18n, Active Nav, Interactions
   ============================================================ */

// ---- ACTIVE NAV ----
document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname;
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && href !== '/' && path.startsWith(href)) {
      link.classList.add('active');
    } else if (href === '/' && path === '/') {
      link.classList.add('active');
    }
  });

  // Animate confidence bars on load
  document.querySelectorAll('.confidence-fill-lg').forEach(bar => {
    const width = bar.style.width;
    bar.style.width = '0%';
    setTimeout(() => { bar.style.width = width; }, 200);
  });

  // Animate mini bars
  document.querySelectorAll('.mini-fill').forEach(bar => {
    const width = bar.style.width;
    bar.style.width = '0%';
    setTimeout(() => { bar.style.width = width; }, 300);
  });
});

// ---- i18n ----
const TRANSLATIONS = {
  en: {
    'hero.badge': 'AI-Powered · Available in Hindi & Marathi',
    'hero.title': 'Transforming Agriculture with AI',
    'hero.subtitle': 'Smart crop recommendations, real-time weather insights, and market price intelligence — built for Indian farmers.',
    'hero.voicePlaceholder': 'Click mic or ask: "Which crop for black soil in kharif?"',
    'nav.predict': 'Predict My Crop',
    'nav.dashboard': 'My Dashboard',
    'feature.crop.title': 'AI Crop Predictor',
    'feature.crop.desc': 'Enter soil data to get science-backed crop recommendations with confidence scores and profit estimates.',
  },
  hi: {
    'hero.badge': 'AI-संचालित · हिंदी और मराठी में उपलब्ध',
    'hero.title': 'AI से कृषि को बदलें',
    'hero.subtitle': 'स्मार्ट फसल सिफारिशें, रीयल-टाइम मौसम जानकारी, और बाजार मूल्य — भारतीय किसानों के लिए।',
    'hero.voicePlaceholder': 'माइक दबाएं या पूछें: "काली मिट्टी में खरीफ की फसल?"',
    'nav.predict': 'फसल अनुमान लगाएं',
    'nav.dashboard': 'मेरा डैशबोर्ड',
    'feature.crop.title': 'AI फसल भविष्यवाणी',
    'feature.crop.desc': 'मिट्टी डेटा दर्ज करें और विज्ञान-आधारित फसल सिफारिशें पाएं।',
  },
  mr: {
    'hero.badge': 'AI-चालित · हिंदी आणि मराठीत उपलब्ध',
    'hero.title': 'AI सह शेतीचे रूपांतर',
    'hero.subtitle': 'स्मार्ट पीक शिफारसी, रिअल-टाइम हवामान माहिती, आणि बाजार किंमत — भारतीय शेतकऱ्यांसाठी.',
    'hero.voicePlaceholder': 'माइक दाबा किंवा विचारा: "खरीपात काळ्या मातीत कोणते पीक?"',
    'nav.predict': 'पीक अंदाज घ्या',
    'nav.dashboard': 'माझे डॅशबोर्ड',
    'feature.crop.title': 'AI पीक अंदाज',
    'feature.crop.desc': 'माती डेटा प्रविष्ट करा आणि विज्ञान-आधारित पीक शिफारसी मिळवा.',
  }
};

let currentLang = localStorage.getItem('km_lang') || 'en';

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('km_lang', lang);

  // Update active button
  document.querySelectorAll('.btn-lang').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.btn-lang').forEach(btn => {
    if (btn.textContent.trim() === { en: 'EN', hi: 'हि', mr: 'म' }[lang]) {
      btn.classList.add('active');
    }
  });

  // Apply translations
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key]) {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = t[key];
      } else {
        el.textContent = t[key];
      }
    }
  });

  // Update placeholder for voice bar
  const placeholder = document.querySelector('.voice-placeholder');
  if (placeholder && t['hero.voicePlaceholder']) {
    placeholder.textContent = t['hero.voicePlaceholder'];
  }
}

// Apply saved language on load
document.addEventListener('DOMContentLoaded', () => {
  if (currentLang !== 'en') setLang(currentLang);
});

// ---- VOICE INPUT ----
let recognition = null;
let isRecording = false;

function startVoice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    showToast('Voice input not supported in this browser. Try Chrome.', 'warning');
    return;
  }

  if (isRecording) {
    recognition && recognition.stop();
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = currentLang === 'hi' ? 'hi-IN' : currentLang === 'mr' ? 'mr-IN' : 'en-IN';
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    isRecording = true;
    document.querySelectorAll('#voiceBtn, .btn-voice').forEach(btn => btn.classList.add('recording'));
    const bar = document.getElementById('voiceBar');
    if (bar) bar.classList.add('listening');
    const placeholder = document.querySelector('.voice-placeholder');
    if (placeholder) placeholder.textContent = '🎤 Listening...';
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    processVoiceInput(transcript);
  };

  recognition.onerror = (e) => {
    showToast('Voice error: ' + e.error, 'danger');
    resetVoice();
  };

  recognition.onend = () => resetVoice();

  recognition.start();
}

function resetVoice() {
  isRecording = false;
  document.querySelectorAll('#voiceBtn, .btn-voice').forEach(btn => btn.classList.remove('recording'));
  const bar = document.getElementById('voiceBar');
  if (bar) bar.classList.remove('listening');
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const placeholder = document.querySelector('.voice-placeholder');
  if (placeholder) placeholder.textContent = t['hero.voicePlaceholder'] || 'Click mic or ask about crops...';
}

function processVoiceInput(text) {
  showToast(`Heard: "${text}"`, 'success');
  const lower = text.toLowerCase();

  // Auto-fill soil type
  if (lower.includes('black') || lower.includes('काली') || lower.includes('काळी')) {
    const sel = document.querySelector('[name=soilType]');
    if (sel) { sel.value = 'black'; highlightField(sel); }
  } else if (lower.includes('loam') || lower.includes('दोमट')) {
    const sel = document.querySelector('[name=soilType]');
    if (sel) { sel.value = 'loamy'; highlightField(sel); }
  } else if (lower.includes('red') || lower.includes('लाल')) {
    const sel = document.querySelector('[name=soilType]');
    if (sel) { sel.value = 'red'; highlightField(sel); }
  }

  // Auto-fill season
  if (lower.includes('kharif') || lower.includes('खरीफ') || lower.includes('खरीप')) {
    const sel = document.querySelector('[name=season]');
    if (sel) { sel.value = 'kharif'; highlightField(sel); }
  } else if (lower.includes('rabi') || lower.includes('रबी')) {
    const sel = document.querySelector('[name=season]');
    if (sel) { sel.value = 'rabi'; highlightField(sel); }
  }

  // Auto-fill moisture keywords
  if (lower.includes('wet') || lower.includes('गीला') || lower.includes('ओला')) {
    const sel = document.querySelector('[name=moisture]');
    if (sel) { sel.value = 'high'; highlightField(sel); }
  } else if (lower.includes('dry') || lower.includes('सूखा') || lower.includes('कोरडा')) {
    const sel = document.querySelector('[name=moisture]');
    if (sel) { sel.value = 'low'; highlightField(sel); }
  }

  // If on crop page and all filled, show submit nudge
  const form = document.getElementById('cropForm');
  if (form) {
    showToast('Form updated from voice — review and submit!', 'info');
  } else if (lower.includes('predict') || lower.includes('crop') || lower.includes('फसल') || lower.includes('पीक')) {
    setTimeout(() => window.location.href = '/crop', 1200);
  } else if (lower.includes('weather') || lower.includes('मौसम') || lower.includes('हवामान')) {
    setTimeout(() => window.location.href = '/weather', 1200);
  } else if (lower.includes('market') || lower.includes('मंडी') || lower.includes('बाजार')) {
    setTimeout(() => window.location.href = '/market', 1200);
  }
}

function highlightField(el) {
  el.style.transition = 'box-shadow 0.3s';
  el.style.boxShadow = '0 0 0 3px rgba(34,197,94,0.4)';
  setTimeout(() => { el.style.boxShadow = ''; }, 2000);
}

// ---- TOAST ----
function showToast(msg, type = 'success') {
  const colors = {
    success: { bg: 'rgba(34,197,94,0.15)', border: 'rgba(34,197,94,0.4)', color: '#86efac' },
    warning: { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.4)', color: '#fcd34d' },
    danger:  { bg: 'rgba(239,68,68,0.15)',  border: 'rgba(239,68,68,0.4)',  color: '#fca5a5' },
    info:    { bg: 'rgba(59,130,246,0.15)', border: 'rgba(59,130,246,0.4)', color: '#93c5fd' },
  };
  const c = colors[type] || colors.success;

  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 9999;
    background: ${c.bg}; border: 1px solid ${c.border}; color: ${c.color};
    padding: 0.75rem 1.25rem; border-radius: 10px;
    font-size: 0.875rem; font-family: 'Sora', sans-serif;
    backdrop-filter: blur(10px);
    animation: slideUp 0.3s ease; max-width: 320px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.4);
  `;
  toast.textContent = msg;

  const style = document.createElement('style');
  style.textContent = '@keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }';
  document.head.appendChild(style);

  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideUp 0.3s ease reverse';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ---- SMOOTH SCROLL for anchor links ----
document.addEventListener('click', (e) => {
  const anchor = e.target.closest('a[href^="#"]');
  if (anchor) {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});
