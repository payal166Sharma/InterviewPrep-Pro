# InterviewPrep Pro

A full-stack web app that helps you prepare for interviews and track job applications:
study plans, a question bank, AI interview prep, a resume analyzer, mock interviews, an application tracker, a career chat assistant, notifications and analytics.

---

## 1. Features

| Module | What you can do |
|---|---|
| Authentication | Register, log in/out, forgot & reset password, change password, protected pages |
| Dashboard | Progress, applications, upcoming interviews, pending tasks, charts, recent activity (all from your database) |
| Study Plan | Plans with daily/weekly goals, topics (add/edit/delete), deadlines, complete/pending, progress % |
| Question Bank | 50+ technical & HR questions, search, filters, favorites, add your own |
| AI Interview Prep | Pick role + level, get technical & HR questions, answers, simple explanations, tips |
| Resume Analyzer | Upload PDF/DOCX, skills, strengths, weaknesses, suggestions, job-description match, missing skills |
| Mock Interview | Generate questions, answer, get a score + feedback, history |
| Applications | Add/edit/delete, statuses, search, sort, filter, interview dates, salary, notes |
| Career Assistant | Chat for career guidance, roles, skills, learning paths |
| Notifications | Interview, study and follow-up reminders; mark read; delete |
| Analytics | Weekly / monthly reports, mock scores, topic and application statistics |
| Profile & Settings | Edit profile, profile picture, notification preferences, change password |

### About "Mock mode" for AI
If `AI_API_KEY` is empty, every AI feature still works using built-in sample logic, and each result shows an amber **"Mock response"** badge.
With a key, results show a green **"Live AI"** badge. If the AI service fails, the app falls back to mock mode and says so.

---

## 2. Technology stack

- **Frontend:** React 18, Vite, Tailwind CSS 3, React Router, Axios, Recharts, Lucide icons
- **Backend:** Node.js, Express, REST APIs, MVC structure
- **Database:** MySQL + Sequelize ORM
- **Auth:** JWT, bcrypt hashing (via `bcryptjs`, a bcrypt-compatible package that installs without a C++ compiler on Windows), express-validator, rate-limited login routes
- **Uploads:** Multer (type + size validation), `pdf-parse`, `mammoth`

---

## 3. Folder structure

```
InterviewPrep-Pro/
├── setup.bat            <- double-click once
├── start.bat            <- double-click to run
├── .env.example         <- copied to server/.env by setup.bat
├── client/              <- React app (port 5173)
│   └── src/ components/ pages/ context/ hooks/ services/ utils/ routes/
└── server/              <- API (port 5000)
    ├── config/ models/ controllers/ routes/ middleware/
    ├── services/        <- aiService, resumeService, interviewService, careerService
    ├── seeders/         <- sample questions + demo data
    ├── uploads/         <- avatars (public) and resumes (private)
    ├── app.js
    └── server.js
```

---

## 4. Prerequisites (install these first)

1. **Node.js 18 or newer (LTS)** - https://nodejs.org
2. **MySQL Server 8** - https://dev.mysql.com/downloads/installer/
   - Choose "MySQL Server" in the installer, keep port **3306**, and **remember the root password** you set.
   - After installing, MySQL runs as a Windows service named `MySQL80`. If the app cannot connect, open *Services* and start it.
3. **VS Code** (optional) and **Postman** (optional, for API testing)

`setup.bat` does **not** install MySQL for you. It only checks whether it is available.

### Creating the database
You do not need to create it by hand: the server creates `interviewprep_pro` automatically if your MySQL user is allowed to (root is). To do it manually:

```sql
CREATE DATABASE interviewprep_pro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## 5. Setup (Windows)

1. Extract the ZIP anywhere and open the folder in VS Code.
2. Double-click **`setup.bat`**.
   - First run: it creates `server\.env` and opens it in Notepad. Fill in:
     - `DB_PASSWORD` - your MySQL root password
     - `JWT_SECRET` - a long random text (generate one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
   - Save, then **double-click `setup.bat` again**. It installs dependencies (skipped if already installed), creates the tables and adds sample data.
3. Double-click **`start.bat`**. Two terminal windows open (backend + frontend) and your browser opens.

| What | URL |
|---|---|
| Application (frontend) | http://localhost:5173 |
| API (backend) | http://localhost:5000/api |
| Health check | http://localhost:5000/api/health |

**Demo login** (created by setup): `demo@interviewprep.com` / `Demo@12345`

### Running manually (macOS / Linux or without the .bat files)
```bash
cp .env.example server/.env          # then edit server/.env
cd server && npm install && npm run seed && npm start
# in a second terminal
cd client && npm install && npm run dev
```

---

## 6. Environment variables (`server/.env`)

| Variable | Meaning |
|---|---|
| `PORT` | API port (default 5000; if you change it, also change the proxy in `client/vite.config.js`) |
| `CLIENT_URL` | Frontend URL allowed by CORS (default http://localhost:5173) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | MySQL connection |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Token signing secret and lifetime |
| `AI_PROVIDER` | `anthropic` or `openai` (OpenAI-compatible APIs also work via `AI_BASE_URL`) |
| `AI_API_KEY` | Your key. **Leave empty for mock mode.** Keys stay on the server only. |
| `AI_MODEL` | Model name for your provider |

### Turning on real AI
1. Get an API key from your provider (e.g. console.anthropic.com or platform.openai.com).
2. In `server\.env` set `AI_PROVIDER`, `AI_API_KEY` and `AI_MODEL`.
3. Restart `start.bat`. The backend window prints `AI mode: live`.

---

## 7. API endpoints

All routes are under `/api`. Everything except the first four auth routes needs the header `Authorization: Bearer <token>`.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/forgot-password`, `POST /auth/reset-password/:token`, `GET /auth/me`, `PUT /auth/change-password` |
| Profile | `GET/PUT /profile`, `PUT /profile/preferences`, `POST /profile/avatar` (multipart `avatar`) |
| Dashboard / Analytics | `GET /dashboard`, `GET /analytics?period=weekly\|monthly` |
| Study | `GET/POST /study/plans`, `PUT/DELETE /study/plans/:id`, `POST /study/plans/:planId/topics`, `PUT/DELETE /study/topics/:id`, `PATCH /study/topics/:id/toggle` |
| Questions | `GET /questions?type=&category=&difficulty=&search=&favorites=true`, `POST /questions`, `DELETE /questions/:id`, `POST /questions/:id/favorite` |
| Applications | `GET/POST /applications`, `GET/PUT/DELETE /applications/:id` (`?status=&search=&sortBy=&order=`) |
| AI prep | `GET /ai/status`, `POST /ai/prep` `{role, level}` |
| Resumes | `GET/POST /resumes` (multipart `resume`, optional `jobDescription`), `GET/DELETE /resumes/:id`, `POST /resumes/:id/match` |
| Mock interview | `GET/POST /mock`, `GET/DELETE /mock/:id`, `POST /mock/:id/submit` |
| Assistant | `GET/POST/DELETE /assistant` |
| Notifications | `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/read-all`, `PATCH /notifications/:id/read`, `DELETE /notifications/:id` |

### Testing with Postman
1. `POST http://localhost:5000/api/auth/login` with JSON `{"email":"demo@interviewprep.com","password":"Demo@12345"}`.
2. Copy `token` from the response.
3. In any other request: *Authorization* tab -> *Bearer Token* -> paste the token.
4. Try `GET http://localhost:5000/api/dashboard`.

---

## 8. Security notes
- Passwords are hashed with bcrypt (cost 12); responses never contain password hashes.
- Every data query is filtered by the logged-in user's id, so users cannot read each other's data.
- Inputs are validated; uploads are limited by type and size; resumes are stored outside any public folder.
- **Forgot password:** this project has no email server. In development the reset link is printed in the backend window and shown on the page. Before real deployment, add an email service in `authController.forgotPassword` (the link is hidden automatically when `NODE_ENV=production`).
- Never commit `server/.env` (it is in `.gitignore`).

---

## 9. Troubleshooting

| Problem | Fix |
|---|---|
| `Node.js is NOT installed` | Install Node LTS from nodejs.org, then reopen the window |
| `Access denied for user 'root'` | `DB_PASSWORD` in `server\.env` is wrong |
| `ECONNREFUSED 127.0.0.1:3306` | MySQL is not running: Windows *Services* -> start `MySQL80` |
| `JWT_SECRET is missing` | Set a long `JWT_SECRET` in `server\.env` |
| Browser says "Cannot reach the server" | The backend window is closed or showing an error; run `start.bat` again |
| Port 5000 or 5173 already used | Close the other program, or change `PORT` (and the proxy in `client/vite.config.js`) |
| Resume "no readable text" | Scanned/image-only PDFs are not supported; use a text-based PDF or DOCX |
| Want a fresh database | In MySQL: `DROP DATABASE interviewprep_pro;` then run `setup.bat` again |

## 10. Pushing to GitHub
```bash
git init && git add . && git commit -m "InterviewPrep Pro" 
git remote add origin <your-repo-url> && git push -u origin main
```
`.gitignore` already excludes `node_modules` and `.env`.
