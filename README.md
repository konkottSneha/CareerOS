# CareerOS — From Career Confusion to Career Clarity

CareerOS is an AI-powered career guidance and development platform designed for school and college students. It unifies career exploration, AI career assessments, personalized roadmaps, curated free learning resources, skill tracking, portfolio management, AI-assisted resume building with PDF export, and a context-aware AI career mentor.

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, jsPDF
- **Backend:** Node.js, Express.js, Firebase Admin Auth (`verifyIdToken`)
- **AI:** Google Gemini API (`@google/genai`, `gemini-4-hydrogen`) executed strictly server-side
- **Database & Auth:** Firebase Authentication (Google Sign-In & Email/Password) and Cloud Firestore

## Core Modules

1. **Dashboard & Readiness Analysis:** Personalized student welcome, profile completion meter, transparent 6-pillar career readiness breakdown, weekly study activity chart, upcoming milestones, and mentor suggestions.
2. **Discover My Career:** Structured exploration across 11 career categories with required skills, qualifications, tools, roles, beginner learning paths, and saving to Firestore.
3. **AI Career Assessment:** Guided 8-part reflection analyzed by Gemini AI (with explicit non-psychometric disclaimer) producing strengths, growth areas, recommended career matches, and next steps.
4. **My Career Roadmap:** Personalized visual timeline covering short/medium/long-term goals, technical skills, languages, tools, recommended projects, certifications, internship prep, and placement prep.
5. **Learn & Upskill:** Verified free resources across 12 core CS/tech subjects plus clearly labeled AI-generated resource recommendations.
6. **Skill Tracker:** Proficiency tracking (`Beginner` to `Expert`), logged study hours, and automatic skill-gap detection against the student's target career and roadmap.
7. **Projects & Portfolio:** Full project CRUD, portfolio showcase view, and Gemini AI project idea suggestions.
8. **AI Resume Builder:** Structured resume editor synced with student profile/skills/projects, Gemini AI review & bullet improvement, live preview, and downloadable PDF export.
9. **AI Career Mentor:** Context-aware chat mentor with persistent Firestore conversation history.
10. **Achievements & Settings:** Milestone badges, certifications, chronological timeline, profile editing, and password reset.

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create a `.env` file (or configure secrets in your hosting environment) based on `.env.example`:
- `GEMINI_API_KEY`: Your Google Gemini API key (server-side only; never exposed to the browser).
- `APP_URL`: Public URL of the deployed application.

### 3. Firebase Configuration
- Client Firebase configuration is stored in `firebase-applet-config.json` (using `firestoreDatabaseId` when targeting a named Firestore database).
- **Google Sign-In** is enabled automatically for the provisioned project.
- **Email/Password Sign-In & Password Reset:** If you use email/password registration, ensure the **Email/Password** sign-in provider is enabled in the Firebase Console under **Authentication > Sign-in method**.
- **Firestore Security Rules:** Defined in `firestore.rules` and modeled in `firebase-blueprint.json`. All 11 collections (`users`, `assessments`, `career_recommendations`, `roadmaps`, `skills`, `learning_resources`, `projects`, `resumes`, `chat_history`, `achievements`, `progress`) enforce strict `request.auth.uid == userId` ownership and schema validation.

### 4. Running Locally
Development mode (Express API + Vite middleware on port 3000):
```bash
npm run dev
```

Type-check & build production bundle:
```bash
npm run lint
npm run build
```

Production start:
```bash
NODE_ENV=production npm start
```

## Deployment (Google Cloud Run)
1. Build the frontend bundle: `npm run build`
2. Ensure `GEMINI_API_KEY` is configured as a Cloud Run secret/environment variable.
3. Deploy the container or source using `npm start` (`node server.ts`) listening on `process.env.PORT || 3000`.
