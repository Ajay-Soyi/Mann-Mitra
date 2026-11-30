# MannMitra

**Tagline:** *A little support, one step at a time.*

MannMitra is an evidence-informed, voice-first wellbeing companion prototype designed for young adults in India (ages 18–30) navigating academic pressure, career uncertainty, loneliness, and everyday struggles.

> **Prototype Disclaimer:** MannMitra is a hackathon demonstration prototype. It does not diagnose, treat, or replace professional mental-health care or emergency services.

---

## What's New: Intelligence & Evidence-Informed Knowledge Base
This version of MannMitra introduces a structured knowledge retrieval system that grounds AI responses in trustworthy wellbeing frameworks:
- **Evidence-Informed Knowledge Library**: 15+ curated entries across Categories (Empathetic Communication, Stress, Loneliness, India-specific resources).
- **Modular Retrieval Backend**: Automatically searches for relevant guidance based on user input to enrich AI prompts.
- **Communication Principles**: Strict adherence to non-clinical, empathetic communication standards (e.g., listening before advising, avoiding assumptions).
- **Enhanced Safety**: Multi-layer crisis detection (local keywords + backend check) with immediate Tele-MANAS referral.

---

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React.
- **Backend**: Node.js (Express-style native http), Groq AI (LLM).
- **Speech**: Browser Web Speech API for voice input and synthesis.
- **Retrieval**: Custom lightweight keyword/category matching for the knowledge base.
- **Containerization**: Docker Compose for easy deployment.

---

## Installation & Running Locally

### 1. Environment Configuration
Create a `.env` file in the root directory:
```bash
PORT=4173
GROQ_API_KEY=your_groq_api_key_here
```

### 2. Using Docker (Recommended)
```bash
docker-compose up --build
```
The app will be available at `http://localhost:4173`.

### 3. Manual Installation
```bash
npm install
npm run build
node server/index.mjs
```

---

## Knowledge Base Documentation
Detailed documentation is available in `docs/knowledge-base/`:
- `README.md`: Overview.
- `communication-principles.md`: How Mitra speaks.
- `knowledge-categories.md`: Information domains.
- `safety-and-limitations.md`: Safety protocols.
- `research-methodology.md`: How knowledge is gathered.

---

## Implementation Notes
- **Voice-First**: Optimized for voice input and playback.
- **Privacy**: No user data is stored on a server (only local storage). API keys remain server-side.
- **Safety**: Mitra will never diagnose or prescribe. It provides a supportive space and links to professional resources like Tele-MANAS (14416).

---

## Hackathon Requirements (Build for Bharat)
- **Zero-Config Start**: Boots even without API keys (falls back to local demo mode).
- **Voice Experience**: Full voice-to-voice interaction loop.
- **Modular Design**: Easy to extend knowledge categories or switch AI providers.
