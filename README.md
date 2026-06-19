# SmartSchedule AI 🗓️🤖

An elite, full-stack, AI-powered Daily Schedule Planner. SmartSchedule AI organizes daily tasks, fits focus blocks, incorporates regular breaks, and handles smart rescheduling of unfinished tasks using Google Gemini AI and priority-balancing constraints.

Suitable as a final-year CSE AI project or portfolio showcase.

---

## 🚀 Features

1. **JWT Authentication & Profile**: Secure register, login, profile management with custom wake-up and sleep constraints.
2. **AI Schedule Generator**: Selects active tasks and maps them into an optimized daily timetable, respecting fixed commitments and scheduling restorative breaks.
3. **Smart Rescheduling**: Detects overdue, unfinished tasks and automatically requests the AI to re-schedule them into upcoming slots without overlaps.
4. **Interactive AI Productivity Coach**: A dedicated chatbot conversation panel loaded with quick actions (e.g. workload review, exam study plans).
5. **Kanban Task Workspace**: CRUD operations for tasks across Todo, In-Progress, and Completed columns.
6. **Fixed Commitments Lock**: Lock meetings, lectures, or classes directly onto the Calendar so they are protected from AI shifts.
7. **Productivity Index & Analytics**: Computes completion metrics and charts daily progress scores over a 7-day period.

---

## 🛠️ Tech Stack

* **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Zustand, Recharts, Axios, Lucide Icons.
* **Backend**: Spring Boot 3.3.0, Java 21, Spring Security (JWT), Spring Data JPA, Java HttpClient.
* **Database**: PostgreSQL.
* **AI Engine**: Google Gemini API (`gemini-1.5-flash`).

---

## 📁 Repository Structure

```
d:/ai smart scheduler/
├── backend/                  # Spring Boot 3 API
│   ├── src/main/java/        # Controllers, services, JPA entities, JWT filters
│   ├── src/main/resources/   # application.yml configuration
│   └── pom.xml               # Maven configuration
├── frontend/                 # Next.js 15 client
│   ├── src/app/              # Next.js Pages (dashboard, tasks, calendar, ai-coach, settings)
│   ├── src/components/       # Reusable components (Sidebar, Navbar, Loader)
│   ├── src/store/            # Zustand global state (auth, tasks, schedules)
│   └── package.json          # Frontend packages
└── README.md                 # Setup and deployment guides
```

---

## ⚙️ Configuration & Run Instructions

### 1. Database Setup
Create a PostgreSQL database named `smartschedule`:
```sql
CREATE DATABASE smartschedule;
```
By default, the backend connects using `jdbc:postgresql://localhost:5432/smartschedule` with username `postgres` and password `postgres`. If yours differs, configure these environment variables:
* `DB_URL`
* `DB_USERNAME`
* `DB_PASSWORD`

### 2. Backend Setup & Run
Configure your **Gemini API Key** as an environment variable:
* **Windows (Command Prompt)**: `set GEMINI_API_KEY=your_gemini_api_key_here`
* **Windows (PowerShell)**: `$env:GEMINI_API_KEY="your_gemini_api_key_here"`
* **Linux/macOS**: `export GEMINI_API_KEY="your_gemini_api_key_here"`

Navigate to the `backend/` directory and run:
```bash
mvn spring-boot:run
```
The server will start on port `8080`.

### 3. Frontend Setup & Run
Navigate to the `frontend/` directory, install packages, and start the development server:
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📊 Verification Plan

### Manual Checklist
1. **User Sign Up & Login**: Create a profile, enter settings, and verify redirect flows.
2. **Manage Backlog**: Add 3 tasks (e.g. "Draft CSE Thesis" [HIGH, 60m], "Gym Workout" [LOW, 45m], "Review PRs" [MEDIUM, 30m]).
3. **Calendar Commitments**: Add a fixed meeting at `11:00 AM - 12:00 PM` for today.
4. **Optimization Trigger**: Click "Optimize Today" on the dashboard. The AI should generate a timeline with focus blocks and a 10m break, avoiding the `11:00 AM` meeting.
5. **Chat Assistant**: Ask "Create a study plan for an operating systems exam next Tuesday."
6. **Smart Reschedule**: Let a task pass its end time without checking it off. Click "Smart Reschedule" and verify that it shifts the task to a future slot.
