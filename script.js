/* ==========================================================================
   MindMate AI - Core Application Logic
   ========================================================================== */

// ── Constants ───────────────────────────────────────────────────────────────
const STORAGE_KEYS = {
  API_KEY: 'mindmate_api_key',
  HISTORY: 'mindmate_history',
  STUDENT_NAME: 'mindmate_student_name',
  STUDENT_EXAM: 'mindmate_student_exam',
};

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

const MOOD_MAP = {
  1: { emoji: '😢', label: 'Very Low / Stressed' },
  2: { emoji: '😕', label: 'Anxious / Down' },
  3: { emoji: '😐', label: 'Neutral / Tired' },
  4: { emoji: '🙂', label: 'Focused / Good' },
  5: { emoji: '😄', label: 'Energized / Motivated' },
};

const STRESS_KEYWORDS = [
  'fail', 'failure', 'failing', 'failed',
  'scared', 'afraid', 'fear', 'nervous',
  'pressure', 'anxiety', 'anxious', 'panic',
  'syllabus', 'backlog', 'behind',
  'mock test', 'mock', 'test', 'exam',
  'marks', 'rank', 'score', 'cutoff', 'cut-off',
  'jee', 'neet', 'upsc', 'cat', 'cuet',
  'physics', 'chemistry', 'math', 'maths', 'biology',
  'organic', 'inorganic', 'mechanics', 'calculus',
  'can\'t focus', 'distracted', 'overwhelmed', 'hopeless',
  'comparison', 'parents', 'expectations', 'coaching',
  'sleep', 'insomnia', 'tired', 'exhausted',
];

// ── App State ───────────────────────────────────────────────────────────────
const state = {
  selectedMood: null,
  isAnalyzing: false,
  currentAnalysis: null,
  breathingActive: false,
  breathingInterval: null,
  breathingTimeout: null,
  breathingElapsed: 0,
  breathingTimerInterval: null,
  charts: {
    stressMood: null,
    sleepStudy: null,
  },
};

// ── DOM References ──────────────────────────────────────────────────────────
const DOM = {};

function cacheDOMReferences() {
  // Form
  DOM.form = document.getElementById('wellnessForm');
  DOM.studentName = document.getElementById('studentName');
  DOM.targetExam = document.getElementById('targetExam');
  DOM.selectedMood = document.getElementById('selectedMood');
  DOM.stressLevel = document.getElementById('stressLevel');
  DOM.energyLevel = document.getElementById('energyLevel');
  DOM.studyHours = document.getElementById('studyHours');
  DOM.sleepHours = document.getElementById('sleepHours');
  DOM.journalEntry = document.getElementById('journalEntry');
  DOM.submitBtn = document.getElementById('submitBtn');
  DOM.btnText = DOM.submitBtn.querySelector('.btn-text');
  DOM.btnLoader = DOM.submitBtn.querySelector('.btn-loader');

  // Slider labels
  DOM.stressVal = document.getElementById('stressVal');
  DOM.energyVal = document.getElementById('energyVal');
  DOM.charCountLabel = document.getElementById('charCountLabel');

  // Dashboard areas
  DOM.emptyState = document.getElementById('dashboardEmptyState');
  DOM.loadingState = document.getElementById('dashboardLoadingState');
  DOM.resultsContainer = document.getElementById('dashboardResults');

  // Result Display fields
  DOM.avatarName = document.getElementById('avatarName');
  DOM.displayStudentName = document.getElementById('displayStudentName');
  DOM.displayStudentExam = document.getElementById('displayStudentExam');
  DOM.displayLogDate = document.getElementById('displayLogDate');
  DOM.displayEmotionalState = document.getElementById('displayEmotionalState');
  DOM.burnoutGaugeFill = document.getElementById('burnoutGaugeFill');
  DOM.burnoutRiskLevel = document.getElementById('burnoutRiskLevel');
  DOM.displayBurnoutExplanation = document.getElementById('displayBurnoutExplanation');
  DOM.displayStressTriggers = document.getElementById('displayStressTriggers');
  DOM.displayStudyRec = document.getElementById('displayStudyRec');
  DOM.displayStudyRecHours = document.getElementById('displayStudyRecHours');
  DOM.displayCopingStrategies = document.getElementById('displayCopingStrategies');
  DOM.displayBreathingTitle = document.getElementById('displayBreathingTitle');
  DOM.displayBreathingDesc = document.getElementById('displayBreathingDesc');
  DOM.displayEncouragement = document.getElementById('displayEncouragement');

  // Breathing
  DOM.breathBubble = document.getElementById('breathBubble');
  DOM.breathActionText = document.getElementById('breathActionText');
  DOM.breathTimer = document.getElementById('breathTimer');
  DOM.breathStatus = document.getElementById('breathStatus');
  DOM.startBreathingBtn = document.getElementById('startBreathingBtn');

  // Charts
  DOM.stressMoodCanvas = document.getElementById('stressMoodChart');
  DOM.sleepStudyCanvas = document.getElementById('sleepStudyChart');

  // History
  DOM.historyTimeline = document.getElementById('historyTimeline');
  DOM.clearHistoryBtn = document.getElementById('clearHistoryBtn');

  // Modal / Settings
  DOM.settingsBtn = document.getElementById('settingsBtn');
  DOM.engineStatusBtn = document.getElementById('engineStatusBtn');
  DOM.statusLabel = document.getElementById('statusLabel');
  DOM.settingsModal = document.getElementById('settingsModal');
  DOM.closeSettingsBtn = document.getElementById('closeSettingsBtn');
  DOM.apiSettingsForm = document.getElementById('apiSettingsForm');
  DOM.geminiApiKey = document.getElementById('geminiApiKey');
  DOM.toggleApiKeyVisibility = document.getElementById('toggleApiKeyVisibility');
  DOM.visibilityIcon = document.getElementById('visibilityIcon');
  DOM.clearApiKeyBtn = document.getElementById('clearApiKeyBtn');
  DOM.saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
  DOM.exportReportBtn = document.getElementById('exportReportBtn');
}

// ── Initialization ──────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  cacheDOMReferences();
  initLucideIcons();
  loadSavedSettings();
  updateEngineStatus();
  bindEventListeners();
  renderHistory();
  renderCharts();
});

function initLucideIcons() {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

// ── LocalStorage Helpers ────────────────────────────────────────────────────
function getApiKey() {
  return localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
}

function setApiKey(key) {
  if (key) {
    localStorage.setItem(STORAGE_KEYS.API_KEY, key.trim());
  } else {
    localStorage.removeItem(STORAGE_KEYS.API_KEY);
  }
}

function getHistory() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveHistory(history) {
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
}

function addToHistory(entry) {
  const history = getHistory();
  history.unshift(entry);
  // Keep max 30 entries
  if (history.length > 30) history.pop();
  saveHistory(history);
}

function deleteHistoryEntry(id) {
  const history = getHistory().filter(e => e.id !== id);
  saveHistory(history);
  renderHistory();
  renderCharts();
}

function clearAllHistory() {
  if (confirm('Are you sure you want to clear all wellness logs? This action cannot be undone.')) {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    renderHistory();
    renderCharts();
  }
}

function loadSavedSettings() {
  const savedName = localStorage.getItem(STORAGE_KEYS.STUDENT_NAME);
  const savedExam = localStorage.getItem(STORAGE_KEYS.STUDENT_EXAM);
  if (savedName) DOM.studentName.value = savedName;
  if (savedExam) DOM.targetExam.value = savedExam;
  if (getApiKey()) {
    DOM.geminiApiKey.value = getApiKey();
  }
}

// ── Engine Status UI ────────────────────────────────────────────────────────
function updateEngineStatus() {
  const hasKey = !!getApiKey();
  DOM.engineStatusBtn.classList.toggle('ai-active', hasKey);
  DOM.engineStatusBtn.classList.toggle('fallback', !hasKey);
  DOM.statusLabel.textContent = hasKey ? 'Gemini AI Mode' : 'Rule-Based Mode';
  DOM.submitBtn.querySelector('.btn-text').textContent = hasKey
    ? 'Analyze with Gemini AI'
    : 'Analyze Locally';
}

// ── Event Listeners ─────────────────────────────────────────────────────────
function bindEventListeners() {
  // Mood buttons
  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => selectMood(btn));
  });

  // Sliders
  DOM.stressLevel.addEventListener('input', () => {
    DOM.stressVal.textContent = `${DOM.stressLevel.value}/10`;
  });
  DOM.energyLevel.addEventListener('input', () => {
    DOM.energyVal.textContent = `${DOM.energyLevel.value}/10`;
  });

  // Counter buttons
  document.querySelectorAll('.counter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      const isInc = btn.classList.contains('inc');
      let val = parseInt(target.value) || 0;
      val = isInc ? Math.min(val + 1, 24) : Math.max(val - 1, 0);
      target.value = val;
    });
  });

  // Journal character count
  DOM.journalEntry.addEventListener('input', () => {
    DOM.charCountLabel.textContent = `${DOM.journalEntry.value.length} / 1000 characters`;
  });

  // Form submission
  DOM.form.addEventListener('submit', handleFormSubmit);

  // Settings modal
  DOM.settingsBtn.addEventListener('click', openSettingsModal);
  DOM.engineStatusBtn.addEventListener('click', openSettingsModal);
  DOM.closeSettingsBtn.addEventListener('click', closeSettingsModal);
  DOM.settingsModal.addEventListener('click', (e) => {
    if (e.target === DOM.settingsModal) closeSettingsModal();
  });

  // API key form
  DOM.apiSettingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    setApiKey(DOM.geminiApiKey.value);
    updateEngineStatus();
    closeSettingsModal();
  });
  DOM.clearApiKeyBtn.addEventListener('click', () => {
    DOM.geminiApiKey.value = '';
    setApiKey('');
    updateEngineStatus();
  });

  // Toggle API key visibility
  DOM.toggleApiKeyVisibility.addEventListener('click', () => {
    const isPassword = DOM.geminiApiKey.type === 'password';
    DOM.geminiApiKey.type = isPassword ? 'text' : 'password';
    // Swap icon by re-setting attribute
    DOM.visibilityIcon.setAttribute('data-lucide', isPassword ? 'eye-off' : 'eye');
    initLucideIcons();
  });

  // Export PDF
  DOM.exportReportBtn.addEventListener('click', () => window.print());

  // Clear history
  DOM.clearHistoryBtn.addEventListener('click', clearAllHistory);

  // Breathing
  DOM.startBreathingBtn.addEventListener('click', toggleBreathing);

  // Keyboard: Escape to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !DOM.settingsModal.classList.contains('hidden')) {
      closeSettingsModal();
    }
  });
}

// ── Mood Selection ──────────────────────────────────────────────────────────
function selectMood(btn) {
  document.querySelectorAll('.mood-btn').forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-checked', 'false');
  });
  btn.classList.add('active');
  btn.setAttribute('aria-checked', 'true');
  state.selectedMood = parseInt(btn.dataset.mood);
  DOM.selectedMood.value = state.selectedMood;
}

// ── Journal Prompt Injection ────────────────────────────────────────────────
// Global function called from HTML onclick
window.insertPrompt = function(text) {
  DOM.journalEntry.value = text;
  DOM.journalEntry.focus();
  DOM.charCountLabel.textContent = `${text.length} / 1000 characters`;
};

// ── Modal Controls ──────────────────────────────────────────────────────────
function openSettingsModal() {
  DOM.settingsModal.classList.remove('hidden');
  DOM.geminiApiKey.focus();
}

function closeSettingsModal() {
  DOM.settingsModal.classList.add('hidden');
}

// ── Form Validation ─────────────────────────────────────────────────────────
function validateForm() {
  let valid = true;

  // Reset
  document.querySelectorAll('.form-group').forEach(g => g.classList.remove('invalid'));

  // Name
  if (!DOM.studentName.value.trim()) {
    markInvalid(DOM.studentName);
    valid = false;
  }

  // Exam
  if (!DOM.targetExam.value) {
    markInvalid(DOM.targetExam);
    valid = false;
  }

  // Mood
  if (!state.selectedMood) {
    const moodGroup = document.querySelector('.mood-selector').closest('.form-group');
    moodGroup.classList.add('invalid');
    valid = false;
  }

  // Study hours
  const study = parseFloat(DOM.studyHours.value);
  if (isNaN(study) || study < 0 || study > 24) {
    markInvalid(DOM.studyHours);
    valid = false;
  }

  // Sleep hours
  const sleep = parseFloat(DOM.sleepHours.value);
  if (isNaN(sleep) || sleep < 0 || sleep > 24) {
    markInvalid(DOM.sleepHours);
    valid = false;
  }

  // Journal
  if (DOM.journalEntry.value.trim().length < 20) {
    markInvalid(DOM.journalEntry);
    valid = false;
  }

  return valid;
}

function markInvalid(input) {
  const group = input.closest('.form-group');
  if (group) group.classList.add('invalid');
}

// ── Form Submission ─────────────────────────────────────────────────────────
async function handleFormSubmit(e) {
  e.preventDefault();
  if (state.isAnalyzing) return;
  if (!validateForm()) return;

  // Save student name/exam for reload convenience
  localStorage.setItem(STORAGE_KEYS.STUDENT_NAME, DOM.studentName.value.trim());
  localStorage.setItem(STORAGE_KEYS.STUDENT_EXAM, DOM.targetExam.value);

  const formData = {
    name: DOM.studentName.value.trim(),
    exam: DOM.targetExam.value,
    mood: state.selectedMood,
    stress: parseInt(DOM.stressLevel.value),
    energy: parseInt(DOM.energyLevel.value),
    studyHours: parseFloat(DOM.studyHours.value),
    sleepHours: parseFloat(DOM.sleepHours.value),
    journal: DOM.journalEntry.value.trim(),
  };

  setLoadingState(true);

  let analysis;
  const apiKey = getApiKey();

  if (apiKey) {
    try {
      analysis = await callGeminiAPI(formData, apiKey);
    } catch (err) {
      console.error('Gemini API error, falling back:', err);
      analysis = analyzeLocally(formData);
      analysis._fallbackReason = `API Error: ${err.message}. Showing rule-based analysis instead.`;
    }
  } else {
    analysis = analyzeLocally(formData);
    analysis._fallbackReason = 'No API key configured. Showing rule-based analysis.';
  }

  state.currentAnalysis = analysis;

  // Build history record
  const record = {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
    timestamp: new Date().toISOString(),
    formData,
    analysis,
  };
  addToHistory(record);

  // Render everything
  renderDashboard(formData, analysis);
  renderHistory();
  renderCharts();

  setLoadingState(false);
  showResults();
  DOM.exportReportBtn.disabled = false;

  // Scroll dashboard into view on mobile
  if (window.innerWidth <= 1024) {
    DOM.resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function setLoadingState(loading) {
  state.isAnalyzing = loading;
  DOM.submitBtn.disabled = loading;
  DOM.btnText.classList.toggle('hidden', loading);
  DOM.btnLoader.classList.toggle('hidden', !loading);
  DOM.emptyState.classList.add('hidden');
  DOM.loadingState.classList.toggle('hidden', !loading);
  DOM.resultsContainer.classList.toggle('hidden', loading);
}

function showResults() {
  DOM.emptyState.classList.add('hidden');
  DOM.loadingState.classList.add('hidden');
  DOM.resultsContainer.classList.remove('hidden');
}

// ══════════════════════════════════════════════════════════════════════════════
// GEMINI API INTEGRATION
// ══════════════════════════════════════════════════════════════════════════════

async function callGeminiAPI(data, apiKey) {
  const systemPrompt = buildGeminiPrompt(data);

  const requestBody = {
    contents: [
      {
        parts: [{ text: systemPrompt }],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
      maxOutputTokens: 2048,
    },
  };

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `HTTP ${response.status}`);
  }

  const result = await response.json();

  // Extract JSON text from Gemini response
  const textContent = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textContent) {
    throw new Error('Empty response from Gemini API');
  }

  let parsed;
  try {
    parsed = JSON.parse(textContent);
  } catch {
    // Try extracting JSON from markdown code block
    const jsonMatch = textContent.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      parsed = JSON.parse(jsonMatch[1].trim());
    } else {
      throw new Error('Could not parse Gemini response as JSON');
    }
  }

  // Validate & normalize keys
  return normalizeGeminiResponse(parsed);
}

function buildGeminiPrompt(data) {
  const moodLabel = MOOD_MAP[data.mood]?.label || 'Unknown';

  return `You are an empathetic, clinical student wellness counselor specializing in helping aspirants preparing for highly competitive exams (JEE, NEET, CAT, UPSC, CUET).

Analyze the student's metrics and open-ended journal entry:

Student Profile:
- Name: ${data.name}
- Preparing For: ${data.exam}
- Daily Mood: ${data.mood}/5 (${moodLabel})
- Stress Level: ${data.stress}/10
- Energy Level: ${data.energy}/10
- Sleep Hours: ${data.sleepHours}
- Study Hours: ${data.studyHours}

Journal Entry:
"${data.journal}"

Analyze the input holistically and return a valid JSON object matching this exact structure:
{
  "emotional_state": "Concise 1-2 sentence summary of the student's current emotional state",
  "stress_triggers": ["Specific stress trigger 1", "Specific stress trigger 2", "Specific stress trigger 3"],
  "burnout_risk": {
    "level": "Low or Medium or High",
    "score": 30,
    "explanation": "2-3 sentence explanation of why this burnout risk level was assigned"
  },
  "emotional_patterns": "Analysis of emotional patterns observed from the journal and metrics",
  "coping_strategies": ["Specific actionable strategy 1", "Specific actionable strategy 2", "Specific actionable strategy 3", "Specific actionable strategy 4"],
  "mindfulness_exercise": {
    "title": "Name of the breathing/mindfulness exercise",
    "description": "Brief description of the exercise and its benefits",
    "inhale_seconds": 4,
    "hold_seconds": 4,
    "exhale_seconds": 4
  },
  "motivational_message": "A warm, inspiring, personalized motivational message (3-4 sentences) that directly references the student's situation",
  "tomorrow_study_plan": {
    "recommendation": "Detailed study plan recommendation for tomorrow (2-3 sentences)",
    "suggested_hours": 6
  }
}

Important rules:
- The burnout_risk.score must be a number from 0 to 100
- stress_triggers must have at least 2 items
- coping_strategies must have at least 3 items
- mindfulness_exercise breathing seconds should be realistic (2-8 seconds each)
- The motivational_message should mention the student's name and exam
- tomorrow_study_plan.suggested_hours should be a realistic number based on their current state
- Return ONLY the JSON object, no additional text`;
}

function normalizeGeminiResponse(raw) {
  return {
    emotional_state: raw.emotional_state || 'Unable to assess emotional state.',
    stress_triggers: Array.isArray(raw.stress_triggers) ? raw.stress_triggers : ['General academic pressure'],
    burnout_risk: {
      level: raw.burnout_risk?.level || 'Medium',
      score: typeof raw.burnout_risk?.score === 'number' ? raw.burnout_risk.score : 50,
      explanation: raw.burnout_risk?.explanation || 'Assessment based on provided metrics.',
    },
    emotional_patterns: raw.emotional_patterns || 'Not enough data to determine patterns.',
    coping_strategies: Array.isArray(raw.coping_strategies) ? raw.coping_strategies : ['Take regular breaks', 'Practice deep breathing', 'Stay hydrated'],
    mindfulness_exercise: {
      title: raw.mindfulness_exercise?.title || 'Box Breathing',
      description: raw.mindfulness_exercise?.description || 'A calming technique to reset your nervous system.',
      inhale_seconds: raw.mindfulness_exercise?.inhale_seconds || 4,
      hold_seconds: raw.mindfulness_exercise?.hold_seconds || 4,
      exhale_seconds: raw.mindfulness_exercise?.exhale_seconds || 4,
    },
    motivational_message: raw.motivational_message || 'Every step you take brings you closer to your goal. Keep going!',
    tomorrow_study_plan: {
      recommendation: raw.tomorrow_study_plan?.recommendation || 'Focus on revision and consolidation tomorrow.',
      suggested_hours: raw.tomorrow_study_plan?.suggested_hours || 6,
    },
    _source: 'gemini',
  };
}

// ══════════════════════════════════════════════════════════════════════════════
// LOCAL RULE-BASED FALLBACK ENGINE
// ══════════════════════════════════════════════════════════════════════════════

function analyzeLocally(data) {
  const { name, exam, mood, stress, energy, studyHours, sleepHours, journal } = data;
  const journalLower = journal.toLowerCase();

  // ── Burnout Risk Assessment ───────────────────────────────────────────
  let burnoutScore = 0;
  let burnoutLevel = 'Low';
  let burnoutReasons = [];

  if (sleepHours < 5) { burnoutScore += 30; burnoutReasons.push('critically low sleep'); }
  else if (sleepHours < 6) { burnoutScore += 20; burnoutReasons.push('insufficient sleep'); }

  if (studyHours > 12) { burnoutScore += 25; burnoutReasons.push('excessive study hours'); }
  else if (studyHours > 10) { burnoutScore += 15; burnoutReasons.push('prolonged study sessions'); }

  if (stress >= 8) { burnoutScore += 25; burnoutReasons.push('very high stress levels'); }
  else if (stress >= 6) { burnoutScore += 15; burnoutReasons.push('elevated stress'); }

  if (energy <= 3) { burnoutScore += 15; burnoutReasons.push('very low energy'); }
  if (mood <= 2) { burnoutScore += 10; burnoutReasons.push('low mood state'); }

  burnoutScore = Math.min(burnoutScore, 100);
  if (burnoutScore >= 65) burnoutLevel = 'High';
  else if (burnoutScore >= 35) burnoutLevel = 'Medium';

  const burnoutExplanation = burnoutReasons.length > 0
    ? `Your burnout risk is ${burnoutLevel.toLowerCase()} due to ${burnoutReasons.join(', ')}. ${burnoutLevel === 'High' ? 'Please prioritize rest and recovery today.' : 'Monitor these areas closely.'}`
    : `Your metrics indicate a healthy balance. Burnout risk remains low. Keep maintaining your current routine.`;

  // ── Stress Triggers Detection ─────────────────────────────────────────
  const triggers = [];

  const triggerPatterns = [
    { keywords: ['mock test', 'mock', 'test score', 'test result'], trigger: 'Mock test performance anxiety' },
    { keywords: ['physics', 'mechanics', 'calculus', 'math', 'maths'], trigger: 'Difficulty with technical subjects' },
    { keywords: ['chemistry', 'organic', 'inorganic', 'reactions'], trigger: 'Chemistry topic overwhelm' },
    { keywords: ['biology', 'botany', 'zoology', 'anatomy'], trigger: 'Biology revision pressure' },
    { keywords: ['syllabus', 'backlog', 'behind', 'incomplete'], trigger: 'Syllabus completion pressure' },
    { keywords: ['rank', 'cutoff', 'cut-off', 'competition'], trigger: 'Rank/cutoff anxiety' },
    { keywords: ['parents', 'family', 'expectations', 'pressure'], trigger: 'Family expectation pressure' },
    { keywords: ['sleep', 'insomnia', 'can\'t sleep', 'late night'], trigger: 'Sleep deprivation cycle' },
    { keywords: ['distracted', 'focus', 'concentration', 'phone'], trigger: 'Concentration difficulties' },
    { keywords: ['comparison', 'peers', 'friends', 'topper'], trigger: 'Peer comparison stress' },
    { keywords: ['coaching', 'teacher', 'lecture', 'class'], trigger: 'Coaching/teaching quality concerns' },
    { keywords: ['overwhelmed', 'too much', 'can\'t handle'], trigger: 'General overwhelm from workload' },
  ];

  triggerPatterns.forEach(({ keywords, trigger }) => {
    if (keywords.some(kw => journalLower.includes(kw))) {
      triggers.push(trigger);
    }
  });

  if (stress >= 7) triggers.push('Sustained high stress throughout the day');
  if (sleepHours < 6 && studyHours > 8) triggers.push('Imbalanced sleep-to-study ratio');
  if (triggers.length === 0) triggers.push('General academic preparation pressure');

  // ── Emotional State ───────────────────────────────────────────────────
  let emotionalState;
  if (mood <= 2 && stress >= 7) {
    emotionalState = `${name} appears significantly stressed and emotionally drained. The combination of low mood and high stress suggests acute academic anxiety that needs immediate attention.`;
  } else if (mood <= 3 && stress >= 5) {
    emotionalState = `${name} is experiencing moderate anxiety with fluctuating energy. While managing exam prep, there are signs of mental fatigue that should be addressed.`;
  } else if (mood >= 4 && stress <= 4) {
    emotionalState = `${name} is in a positive and focused state. Motivation levels are healthy, and the current study-life balance appears sustainable.`;
  } else {
    emotionalState = `${name} shows a mixed emotional profile — managing stress while maintaining some focus. It's important to monitor energy levels and take timely breaks.`;
  }

  // ── Emotional Patterns ────────────────────────────────────────────────
  const negativeWords = ['fail', 'scared', 'afraid', 'hopeless', 'overwhelmed', 'panic', 'anxiety', 'can\'t', 'never', 'worst'];
  const positiveWords = ['good', 'better', 'progress', 'completed', 'confident', 'happy', 'excited', 'productive', 'focused', 'proud'];

  const negCount = negativeWords.filter(w => journalLower.includes(w)).length;
  const posCount = positiveWords.filter(w => journalLower.includes(w)).length;

  let emotionalPatterns;
  if (negCount > posCount + 2) {
    emotionalPatterns = 'Journal language reveals predominantly negative self-talk and catastrophic thinking patterns. This may amplify exam anxiety beyond actual difficulty levels.';
  } else if (posCount > negCount + 2) {
    emotionalPatterns = 'Positive and growth-oriented language detected. This mindset is associated with better exam performance and sustained motivation.';
  } else {
    emotionalPatterns = 'Journal shows a balanced mix of concerns and confidence. This is normal during intense preparation phases. Continued self-awareness will help maintain equilibrium.';
  }

  // ── Coping Strategies ─────────────────────────────────────────────────
  const strategies = [];

  if (stress >= 7) {
    strategies.push('Practice the 5-4-3-2-1 grounding technique: notice 5 things you see, 4 you touch, 3 you hear, 2 you smell, 1 you taste');
    strategies.push('Take a 15-minute screen-free walk outside to reset your nervous system');
  }
  if (sleepHours < 6) {
    strategies.push('Set a hard study-stop time tonight — aim for at least 7 hours of sleep to consolidate memory');
    strategies.push('Create a 30-minute wind-down routine before bed: no screens, light stretching, and journaling');
  }
  if (energy <= 4) {
    strategies.push('Switch to active recall techniques (flashcards, self-quizzing) instead of passive re-reading');
    strategies.push('Study in focused 25-minute Pomodoro blocks with 5-minute active breaks');
  }
  if (studyHours > 10) {
    strategies.push('Schedule deliberate rest blocks — quality study matters more than quantity');
  }
  if (mood <= 2) {
    strategies.push('Reach out to a friend, family member, or counselor today — talking helps process stress');
    strategies.push('Write down 3 small wins from today\'s preparation to shift focus to progress');
  }

  if (strategies.length < 3) {
    strategies.push('Maintain your current healthy routine — consistency is your greatest advantage');
    strategies.push('Reward yourself after completing today\'s study targets with something enjoyable');
    strategies.push('Practice 5 minutes of gratitude journaling before sleep');
  }

  // ── Mindfulness Exercise ──────────────────────────────────────────────
  let mindfulness;
  if (stress >= 8) {
    mindfulness = {
      title: 'Emergency Calm Breathing',
      description: 'An extended breathing pattern designed to activate your parasympathetic nervous system and rapidly reduce acute stress.',
      inhale_seconds: 4,
      hold_seconds: 7,
      exhale_seconds: 8,
    };
  } else if (stress >= 5) {
    mindfulness = {
      title: 'Box Breathing Technique',
      description: 'A balanced breathing pattern used by professionals to manage moderate stress and improve focus.',
      inhale_seconds: 4,
      hold_seconds: 4,
      exhale_seconds: 4,
    };
  } else {
    mindfulness = {
      title: 'Relaxed Awareness Breathing',
      description: 'A gentle breathing exercise to maintain calm and enhance present-moment awareness.',
      inhale_seconds: 3,
      hold_seconds: 3,
      exhale_seconds: 5,
    };
  }

  // ── Motivational Message ──────────────────────────────────────────────
  const motivations = [
    `${name}, remember that every ${exam} topper once sat exactly where you are right now — unsure, tired, but still pushing forward. That persistence is what separates dreamers from achievers. You've got this.`,
    `${name}, your ${exam} journey isn't a sprint — it's a marathon of small, consistent efforts. Today's struggle is tomorrow's strength. Keep showing up, and the results will follow.`,
    `Hey ${name}, preparing for ${exam} is one of the toughest challenges, and the fact that you're still here, still trying, speaks volumes about your character. Be proud of the effort you're putting in.`,
    `${name}, don't measure your progress by comparing with others. Your ${exam} preparation path is unique. Focus on being 1% better than yesterday — that compounds into extraordinary results.`,
    `${name}, even the most brilliant ${exam} aspirants have days where nothing clicks. What matters is that you don't give up. Rest if you must, but don't quit. Tomorrow is a fresh start.`,
  ];

  const motivationalMessage = motivations[Math.floor(Math.random() * motivations.length)];

  // ── Tomorrow's Study Plan ─────────────────────────────────────────────
  let suggestedHours;
  let studyRec;

  if (burnoutLevel === 'High') {
    suggestedHours = Math.max(4, Math.round(studyHours * 0.6));
    studyRec = `Tomorrow, reduce your study load significantly. Focus on light revision of your strongest topics for ${suggestedHours} hours max. Include at least 2 outdoor breaks and prioritize 8+ hours of sleep tonight.`;
  } else if (burnoutLevel === 'Medium') {
    suggestedHours = Math.max(5, Math.round(studyHours * 0.85));
    studyRec = `Plan for ${suggestedHours} focused study hours tomorrow. Alternate between challenging and comfortable topics in 45-minute blocks. Take a proper lunch break away from your desk.`;
  } else {
    suggestedHours = Math.min(studyHours + 1, 10);
    studyRec = `You're in a good zone! Aim for ${suggestedHours} productive hours tomorrow. Tackle your weakest topic in the morning when focus is freshest, then switch to practice problems in the afternoon.`;
  }

  return {
    emotional_state: emotionalState,
    stress_triggers: triggers.slice(0, 5),
    burnout_risk: {
      level: burnoutLevel,
      score: burnoutScore,
      explanation: burnoutExplanation,
    },
    emotional_patterns: emotionalPatterns,
    coping_strategies: strategies.slice(0, 5),
    mindfulness_exercise: mindfulness,
    motivational_message: motivationalMessage,
    tomorrow_study_plan: {
      recommendation: studyRec,
      suggested_hours: suggestedHours,
    },
    _source: 'local',
  };
}

// ══════════════════════════════════════════════════════════════════════════════
// DASHBOARD RENDERING
// ══════════════════════════════════════════════════════════════════════════════

function renderDashboard(formData, analysis) {
  // ── Header Info ────────────────────────────────────────────────────────
  DOM.avatarName.textContent = formData.name.charAt(0).toUpperCase();
  DOM.displayStudentName.textContent = formData.name;
  DOM.displayStudentExam.textContent = `${formData.exam} Aspirant`;

  const now = new Date();
  DOM.displayLogDate.textContent = now.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // ── Emotional State ───────────────────────────────────────────────────
  DOM.displayEmotionalState.textContent = analysis.emotional_state;

  // ── Burnout Gauge ─────────────────────────────────────────────────────
  const burnout = analysis.burnout_risk;
  const circumference = 2 * Math.PI * 40; // r=40 from SVG
  const score = Math.max(0, Math.min(100, burnout.score));
  const offset = circumference - (score / 100) * circumference;

  DOM.burnoutGaugeFill.style.strokeDasharray = circumference;
  // Animate after a short delay
  setTimeout(() => {
    DOM.burnoutGaugeFill.style.strokeDashoffset = offset;
  }, 100);

  DOM.burnoutGaugeFill.classList.remove('low', 'medium', 'high');
  DOM.burnoutGaugeFill.classList.add(burnout.level.toLowerCase());

  DOM.burnoutRiskLevel.textContent = burnout.level.toUpperCase();
  DOM.burnoutRiskLevel.style.color = {
    Low: 'var(--color-green)',
    Medium: 'var(--color-orange)',
    High: 'var(--color-red)',
  }[burnout.level] || 'var(--color-orange)';

  DOM.displayBurnoutExplanation.textContent = burnout.explanation;

  // ── Stress Triggers ───────────────────────────────────────────────────
  DOM.displayStressTriggers.innerHTML = analysis.stress_triggers
    .map(t => `<li>${escapeHTML(t)}</li>`)
    .join('');

  // ── Tomorrow's Study Plan ─────────────────────────────────────────────
  DOM.displayStudyRec.textContent = analysis.tomorrow_study_plan.recommendation;
  DOM.displayStudyRecHours.textContent = analysis.tomorrow_study_plan.suggested_hours;

  // ── Coping Strategies (Interactive Checklist) ─────────────────────────
  DOM.displayCopingStrategies.innerHTML = analysis.coping_strategies
    .map(s => `
      <li onclick="this.classList.toggle('checked')">
        <div class="coping-checkbox">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <span>${escapeHTML(s)}</span>
      </li>
    `).join('');

  // ── Breathing Exercise ────────────────────────────────────────────────
  const breathing = analysis.mindfulness_exercise;
  DOM.displayBreathingTitle.textContent = breathing.title;
  DOM.displayBreathingDesc.textContent = breathing.description;

  // Store breathing config on the button for the controller
  DOM.startBreathingBtn.dataset.inhale = breathing.inhale_seconds;
  DOM.startBreathingBtn.dataset.hold = breathing.hold_seconds;
  DOM.startBreathingBtn.dataset.exhale = breathing.exhale_seconds;

  // Reset breathing state
  stopBreathing();

  // ── Motivational Message ──────────────────────────────────────────────
  DOM.displayEncouragement.textContent = analysis.motivational_message;

  // Re-initialize icons in dynamically rendered content
  initLucideIcons();
}

// ══════════════════════════════════════════════════════════════════════════════
// INTERACTIVE BREATHING GUIDE CONTROLLER
// ══════════════════════════════════════════════════════════════════════════════

function toggleBreathing() {
  if (state.breathingActive) {
    stopBreathing();
  } else {
    startBreathing();
  }
}

function startBreathing() {
  state.breathingActive = true;
  state.breathingElapsed = 0;

  const inhale = parseInt(DOM.startBreathingBtn.dataset.inhale) || 4;
  const hold = parseInt(DOM.startBreathingBtn.dataset.hold) || 4;
  const exhale = parseInt(DOM.startBreathingBtn.dataset.exhale) || 4;
  const cycleTime = (inhale + hold + exhale) * 1000;

  DOM.startBreathingBtn.querySelector('span').textContent = 'Stop Breathing';
  DOM.breathStatus.textContent = 'Active';
  DOM.breathStatus.style.color = 'var(--color-teal)';

  // Timer
  state.breathingTimerInterval = setInterval(() => {
    state.breathingElapsed++;
    const mins = String(Math.floor(state.breathingElapsed / 60)).padStart(2, '0');
    const secs = String(state.breathingElapsed % 60).padStart(2, '0');
    DOM.breathTimer.textContent = `${mins}:${secs}`;
  }, 1000);

  // Run breath cycle
  function runCycle() {
    if (!state.breathingActive) return;

    // INHALE
    DOM.breathBubble.className = 'breath-bubble inhale';
    DOM.breathBubble.style.transitionDuration = `${inhale}s`;
    DOM.breathActionText.textContent = 'Inhale';

    state.breathingTimeout = setTimeout(() => {
      if (!state.breathingActive) return;

      // HOLD
      DOM.breathBubble.className = 'breath-bubble hold';
      DOM.breathActionText.textContent = 'Hold';

      state.breathingTimeout = setTimeout(() => {
        if (!state.breathingActive) return;

        // EXHALE
        DOM.breathBubble.className = 'breath-bubble exhale';
        DOM.breathBubble.style.transitionDuration = `${exhale}s`;
        DOM.breathActionText.textContent = 'Exhale';

        state.breathingTimeout = setTimeout(() => {
          runCycle();
        }, exhale * 1000);

      }, hold * 1000);

    }, inhale * 1000);
  }

  runCycle();
}

function stopBreathing() {
  state.breathingActive = false;
  clearTimeout(state.breathingTimeout);
  clearInterval(state.breathingTimerInterval);

  DOM.breathBubble.className = 'breath-bubble';
  DOM.breathBubble.style.transitionDuration = '0.5s';
  DOM.breathActionText.textContent = 'Ready';
  DOM.breathStatus.textContent = 'Inactive';
  DOM.breathStatus.style.color = '';
  DOM.startBreathingBtn.querySelector('span').textContent = 'Start Guided Breath';
}

// ══════════════════════════════════════════════════════════════════════════════
// CHART.JS VISUALIZATION
// ══════════════════════════════════════════════════════════════════════════════

function renderCharts() {
  const history = getHistory().slice().reverse(); // Chronological order

  if (history.length === 0) {
    renderEmptyChart(DOM.stressMoodCanvas, 'No data yet');
    renderEmptyChart(DOM.sleepStudyCanvas, 'No data yet');
    return;
  }

  const labels = history.map(h => {
    const d = new Date(h.timestamp);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  });

  const stressData = history.map(h => h.formData.stress);
  const moodData = history.map(h => h.formData.mood);
  const sleepData = history.map(h => h.formData.sleepHours);
  const studyData = history.map(h => h.formData.studyHours);

  // Chart defaults
  const chartDefaults = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#94a3b8',
          font: { family: "'Plus Jakarta Sans'", size: 11 },
          usePointStyle: true,
          pointStyleWidth: 12,
          boxHeight: 6,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(16, 20, 38, 0.95)',
        titleColor: '#f8fafc',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 10,
        bodyFont: { family: "'Plus Jakarta Sans'" },
        titleFont: { family: "'Space Grotesk'", weight: 'bold' },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.03)', drawBorder: false },
        ticks: { color: '#64748b', font: { size: 10 } },
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.03)', drawBorder: false },
        ticks: { color: '#64748b', font: { size: 10 } },
        beginAtZero: true,
      },
    },
  };

  // Destroy old charts
  if (state.charts.stressMood) state.charts.stressMood.destroy();
  if (state.charts.sleepStudy) state.charts.sleepStudy.destroy();

  // Chart 1: Stress vs Mood
  const ctx1 = DOM.stressMoodCanvas.getContext('2d');
  state.charts.stressMood = new Chart(ctx1, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Stress Level',
          data: stressData,
          borderColor: '#f87171',
          backgroundColor: 'rgba(248, 113, 113, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#f87171',
        },
        {
          label: 'Mood (×2)',
          data: moodData.map(m => m * 2),
          borderColor: '#818cf8',
          backgroundColor: 'rgba(129, 140, 248, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#818cf8',
        },
      ],
    },
    options: {
      ...chartDefaults,
      scales: {
        ...chartDefaults.scales,
        y: { ...chartDefaults.scales.y, max: 10 },
      },
    },
  });

  // Chart 2: Sleep vs Study
  const ctx2 = DOM.sleepStudyCanvas.getContext('2d');
  state.charts.sleepStudy = new Chart(ctx2, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Sleep Hours',
          data: sleepData,
          backgroundColor: 'rgba(45, 212, 191, 0.6)',
          borderColor: '#2dd4bf',
          borderWidth: 1,
          borderRadius: 6,
          barPercentage: 0.6,
        },
        {
          label: 'Study Hours',
          data: studyData,
          backgroundColor: 'rgba(251, 146, 60, 0.6)',
          borderColor: '#fb923c',
          borderWidth: 1,
          borderRadius: 6,
          barPercentage: 0.6,
        },
      ],
    },
    options: chartDefaults,
  });
}

function renderEmptyChart(canvas, message) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#64748b';
  ctx.font = '14px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(message, canvas.width / 2, canvas.height / 2);
}

// ══════════════════════════════════════════════════════════════════════════════
// HISTORY TIMELINE RENDERING
// ══════════════════════════════════════════════════════════════════════════════

function renderHistory() {
  const history = getHistory();

  if (history.length === 0) {
    DOM.historyTimeline.innerHTML = '<p class="timeline-empty-text text-center">No logs generated yet. Submit your first wellness entry to begin tracking historical trends.</p>';
    return;
  }

  DOM.historyTimeline.innerHTML = history.map(entry => {
    const d = new Date(entry.timestamp);
    const dateStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const timeStr = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const fd = entry.formData;
    const moodInfo = MOOD_MAP[fd.mood] || { emoji: '😐', label: 'Neutral' };
    const burnoutLevel = entry.analysis?.burnout_risk?.level || 'N/A';

    const burnoutBadgeClass = {
      Low: 'bg-green-dim text-green',
      Medium: 'bg-orange-dim text-orange',
      High: 'bg-red-dim text-red',
    }[burnoutLevel] || 'bg-indigo-dim text-indigo';

    const sourceLabel = entry.analysis?._source === 'gemini' ? '✨ AI' : '🔧 Local';

    return `
      <div class="timeline-item">
        <div class="timeline-marker">${moodInfo.emoji}</div>
        <div class="timeline-content-card">
          <div class="timeline-item-header">
            <span class="timeline-item-title">${escapeHTML(fd.name)} — ${escapeHTML(fd.exam)}</span>
            <span class="timeline-item-meta">
              <span class="badge ${burnoutBadgeClass}">${burnoutLevel} Risk</span>
              <span>${sourceLabel}</span>
            </span>
          </div>
          <div class="timeline-metrics-grid">
            <span class="timeline-metric-tag">😊 Mood: ${fd.mood}/5</span>
            <span class="timeline-metric-tag">🔥 Stress: ${fd.stress}/10</span>
            <span class="timeline-metric-tag">⚡ Energy: ${fd.energy}/10</span>
            <span class="timeline-metric-tag">😴 Sleep: ${fd.sleepHours}h</span>
            <span class="timeline-metric-tag">📚 Study: ${fd.studyHours}h</span>
          </div>
          <div class="timeline-journal-text">${escapeHTML(fd.journal.substring(0, 150))}${fd.journal.length > 150 ? '...' : ''}</div>
          <div class="timeline-btn-row">
            <span style="font-size: 0.6875rem; color: var(--text-muted);">${dateStr} at ${timeStr}</span>
            <div style="display: flex; gap: 0.75rem;">
              <button class="btn-load-log" onclick="loadHistoryEntry('${entry.id}')">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                View Analysis
              </button>
              <button class="btn-delete-log" onclick="deleteHistoryEntry('${entry.id}')">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Global function for loading a past entry
window.loadHistoryEntry = function(id) {
  const history = getHistory();
  const entry = history.find(e => e.id === id);
  if (!entry) return;

  state.currentAnalysis = entry.analysis;
  renderDashboard(entry.formData, entry.analysis);
  showResults();
  DOM.exportReportBtn.disabled = false;

  // Scroll to dashboard
  DOM.resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// Make deleteHistoryEntry globally accessible from inline onclick
window.deleteHistoryEntry = deleteHistoryEntry;

// ── Utility ─────────────────────────────────────────────────────────────────
function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}
