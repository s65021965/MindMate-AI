# MindMate AI 🧠✨
> **Generative AI-Powered Mental Wellness Tracker for Competitive Exam Aspirants**

MindMate AI is a responsive, glassmorphic student wellness companion built specifically for aspirants preparing for intense examinations like **JEE, NEET, CAT, UPSC, and CUET**. By combining daily wellness metrics tracking with open-ended journal analysis, it acts as a mental health mirror, using the **Gemini AI API** to provide deep emotional insights, detect hidden stress triggers, assess burnout risk, and offer personalized coping strategies.

---

## 🌟 Key Features

- **Gemini AI Deep Analysis**: Empathic assessment of daily logs and open-ended text journals returning structured wellness dashboards.
- **Local Rule-Based Fallback**: Seamless, fully functional local assessment algorithm if a Gemini API Key is not supplied.
- **Glassmorphism Interface**: A visual system with rich radial background glow, backdrop filters, responsive layout cards, and dark theme design.
- **Interactive Breathing Visualizer**: A custom mindfulness training widget with step-by-step breath guide loops.
- **Historical Trend Analytics**: Dynamic charts mapping mood, stress levels, sleep indices, and study hours over time via Chart.js.
- **Interactive Mood & Slider Inputs**: Fully validated, visual entry form supporting exam profiles, slider logs, and rich text areas.
- **High-Fidelity PDF Export**: Beautiful print layout formatted to export complete student wellness records.
- **Privacy First**: All credentials and journal logs are stored directly in the browser's `localStorage` and never sent to external servers (except to the Gemini API).

---

## 🛠️ Technology Stack

- **Core**: HTML5, CSS3, ES6+ Javascript
- **AI Integrations**: Gemini Developer API (`gemini-1.5-flash`)
- **Charts**: Chart.js (via CDN)
- **Icons**: Lucide Icons (via CDN)

---

## 🚀 Getting Started

### 1. Requirements
You only need a modern web browser (Google Chrome, Firefox, Microsoft Edge, Safari) to run the application. No server installation, Node.js, or local setup packages are required.

### 2. Launching the App
Open the `index.html` file directly in your web browser, or serve it using a local development server:
```bash
# Example serving locally via Python
python -m http.server 8000

# Example serving via Node.js
npx live-server
```

### 3. API Key Configuration
1. Click the **API Key** settings button (gear/key icon) on the top dashboard.
2. Paste your Google AI Studio Gemini API Key.
3. Click **Save Settings**. The status indicator will transition to **AI Mode Active**.
4. If you do not have an API key, get one from [Google AI Studio](https://aistudio.google.com/). The app will run in **Local Mode** by default.

---

## 🔒 Privacy & Security

All inputs, settings, and journal databases are stored completely client-side in the user's browser using `localStorage`. No user credentials or personal information are tracked.
