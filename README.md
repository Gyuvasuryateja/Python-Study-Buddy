# Python Study Buddy — AI Smart Notes & Quiz Generator

**Python Study Buddy** is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) + **Google Gemini** learning application built specifically for mastering Python. Learners can paste raw Python snippets, docs, or topic prompts to generate structured Smart Notes with runnable code examples, review active-recall flashcards, take graded Python quizzes, and ask a grounded Python AI Tutor follow-up questions.

---

## Practical Problem Solved

Students mastering Data Structures and Algorithms in Python often struggle to move sequentially from basics to trees, graphs, DP, and competitive algorithms. Python Study Buddy provides a structured 19-module Python DSA curriculum paired with active-recall tools:
1. **Structured 19-Module Python DSA Learning Path**: Covers Programming Fundamentals, Time & Space Complexity, Arrays, Strings, Searching, Sorting, Hashing, Two Pointers & Sliding Window, Linked Lists, Stack & Queue, Recursion & Backtracking, Trees, BST, Heap & Priority Queue, Trie, Graphs, Greedy Algorithms, Dynamic Programming, and Advanced DSA Topics—click any topic for in-depth examples or launch an **End-of-Module Programming Assessment**.
2. **Python Smart Notes, Examples & Inline Topic Quizzes**: Generating Smart Notes produces runnable Python code examples, worked examples, flashcards, and an immediate **5-option (A–E) programming objective quiz** exposed right inside the note studio.
3. **Programming Quiz, Concept of the Day & Module Assessment Runner**: Take 5-option code-based topic quizzes, daily DSA challenges, or comprehensive end-of-module assessments (`Foundations`, `Intermediate`, `Exam Ready`), graded server-side with detailed explanations.
4. **Python Error-Finding Flashcards & Grounded Python AI Tutor**: Flip debugging flashcards (`>=10` per module) to spot Python/DSA bugs and reveal fixes, plus ask follow-up Python questions saved right alongside each note.

---

## Technologies Used

| Layer | Technology |
| --- | --- |
| **Database** | MongoDB with Mongoose ODM (schemas, text & topic indexes, plus automatic local JSON persistence fallback when `MONGODB_URI` is unset) |
| **AI Model** | Google Gemini (`gemini-4-hydrogen`) via `@google/genai` server-side SDK with structured JSON `responseSchema` |
| **Backend** | Node.js, Express.js, TypeScript, Zod validation, JWT Bearer auth, `crypto.scryptSync` password hashing |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Vite |
| **Testing** | Node.js built-in test runner (`node:test`) + `tsx` |

---

## Application Architecture

```text
├── server.ts                       # Express + Vite/static server entry point (port 3000)
├── server/
│   ├── app.ts                      # Express API router factory
│   ├── config/
│   │   ├── db.ts                   # Mongoose connection manager & local fallback
│   │   └── env.ts                  # Environment & ephemeral JWT secret configuration
│   ├── services/
│   │   └── geminiService.ts        # Server-side @google/genai integration (notes, quizzes, tutor)
│   ├── models/
│   │   ├── User.ts                 # Python learner profile schema + scrypt password helpers
│   │   ├── StudyNote.ts            # Python StudyNote schema (codeExample, concepts, takeaways, flashcards, tutorThread)
│   │   └── Quiz.ts                 # Python Quiz schema (questions + graded attempt history)
│   ├── repositories/
│   │   └── studyStore.ts           # Unified MongoDB / local persistence repository
│   ├── middleware/
│   │   ├── auth.ts                 # JWT Bearer verification middleware
│   │   ├── validate.ts             # Zod validation + NoSQL operator injection guard
│   │   └── errorHandler.ts         # Centralized 404 & JSON error middleware
│   ├── routes/
│   │   ├── authRoutes.ts           # /api/auth/register, /api/auth/login, /api/auth/me
│   │   ├── noteRoutes.ts           # /api/notes/* (CRUD, Gemini Smart Notes, manual notes, Tutor Q&A)
│   │   ├── quizRoutes.ts           # /api/quizzes/* (Gemini Quiz Generator, grading)
│   │   └── analyticsRoutes.ts      # /api/analytics/summary, /api/health
│   └── seed/
│       └── seedStudyData.ts        # Starter Python reference notes & practice quizzes (no fake users or scores)
├── src/
│   ├── api/client.ts               # Typed REST client
│   ├── types/study.ts              # Shared TypeScript interfaces & PYTHON_TOPICS
│   └── components/                 # NotesView, QuizzesView, FlashcardsView, ProgressView, Modals
└── tests/
    └── api.test.ts                 # Automated API & repository integration tests
```

---

## Setup & Installation

### Prerequisites
- **Node.js** `v20+` (tested on `v22.23.5`)
- **MongoDB** (local `mongod` on `mongodb://127.0.0.1:27017/python-studybuddy` or MongoDB Atlas URI)
- **Gemini API Key** configured via environment secret (`GEMINI_API_KEY`)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` (never commit `.env` or API keys to GitHub):
```bash
cp .env.example .env
```
Set your secrets in `.env` (or in AI Studio **Settings > Secrets**):
```env
GEMINI_API_KEY="your-gemini-api-key"
MONGODB_URI="mongodb://127.0.0.1:27017/python-studybuddy"
```

---

## Running the Application & Tests

### Development Mode
```bash
npm run dev
```
Open `http://localhost:3000`.

### Production Build & Start
```bash
npm run build
NODE_ENV=production npm start
```

### Type-Check & Automated API Tests
```bash
npm run lint
npm test
```

---

## Known Limitations

1. **In-Memory Session Persistence**: Access tokens are stored in React memory rather than `localStorage`, so refreshing the browser requires signing back in with your registered account.
2. **Embedded Fallback Mode**: When `MONGODB_URI` is unset and no local `mongod` daemon is running on port `27017`, the server persists records to `.data/python-studybuddy.json`. Configure `MONGODB_URI` to connect to a live MongoDB database.
3. **Server-Side API Key Requirement**: AI generation endpoints (`/api/notes/generate`, `/api/notes/:id/ask`, `/api/quizzes/generate`) require `GEMINI_API_KEY` in server environment secrets; manual note authoring, flashcard tracking, and saved quiz retakes work without AI calls.

---

## Screenshots & Demonstration

*(Add screenshots of Python Smart Notes & Code Studio, Flashcards, Practice Quizzes, and Study Progress before pushing to GitHub.)*

---

## AI Development Experience (Code0 VS Code Extension)

*(Document 3–5 specific tasks where you used the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) during development:)*

1. **Python Domain Modeling & Routing**: Used Code0 to define the `PYTHON_TOPICS` Mongoose schemas (`StudyNote.ts`, `Quiz.ts`), Express API routes, and unified `studyStore.ts` repository.
2. **Gemini Structured Output Integration**: Used Code0 to design JSON response schemas in `server/services/geminiService.ts` for Python Smart Notes with `codeExample`, quizzes, and grounded tutor answers.
3. **Interactive Frontend Components**: Used Code0 to build the two-pane Python Smart Notes Studio with inline editing, copyable code blocks, active-recall flashcards, and quiz grading.
4. **Testing & Validation**: Used Code0 to write automated integration tests in `tests/api.test.ts` verifying Zod topic validation, NoSQL operator guards, note CRUD, and real analytics scoring.
