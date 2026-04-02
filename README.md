# 🤖 AI Expense Tracker

A full-stack expense tracking app that uses **Google Gemini AI** to parse natural language into structured expense data — automatically categorized, no forms needed.

> Built as part of a Full Stack React Native Developer Assessment.
> Built with AI assistance (Gemini Antigravity) in under 2 hours.

---

## 🎥 Demo

📹 **Screen recording:** [Watch on Google Drive](https://drive.google.com/file/d/1MozG984EEJ-FIci8cPsSJwQyUriYliTG/view)

**Try typing:**
- `"Spent 850 on lunch with client at Taj"`
- `"Uber to airport 450"`
- `"Netflix subscription 649"`
- `"Electricity bill 2300"`

---

## 🛠️ Tech Stack

| Layer | Tech |
|-------|------|
| **Mobile** | React Native 0.81, Expo SDK 54, TypeScript, React 19 |
| **Backend** | Node.js, Express 5, TypeScript |
| **Database** | SQLite (better-sqlite3, WAL mode, no external DB install needed) |
| **AI** | Google Gemini Flash Lite (`gemini-flash-lite-latest`) |
| **Validation** | express-validator |
| **Security** | Helmet, CORS, input sanitization |
| **Testing** | Jest, ts-jest (22 unit tests) |
| **Offline** | AsyncStorage queue with auto-sync |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Expo Go app on your phone (SDK 54)
- Free Gemini API key → https://aistudio.google.com

### 1. Clone & Setup
```bash
git clone https://github.com/yourusername/ai-expense-tracker
cd ai-expense-tracker
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
# Open .env and add your GEMINI_API_KEY
npm run dev
```

Backend runs on `http://localhost:3000`

Verify: `curl http://localhost:3000/health`

> **Note:** No SQLite installation needed! `better-sqlite3` bundles its own native binary.

### 3. Mobile App
```bash
cd mobile
npm install
npx expo start --clear
# Scan QR code with Expo Go app on your phone
```

> **Physical device?** Update `API_BASE_URL` in `mobile/src/constants/index.ts` to your machine's LAN IP:
> `http://192.168.X.X:3000`
>
> Also add that IP to `CORS_ORIGINS` in `backend/.env`.

### 4. Run Tests
```bash
cd backend
npm test
```

---

## 📁 Project Structure

```
ai-expense-tracker/
├── backend/
│   └── src/
│       ├── config/             # Environment config with validation
│       ├── types/              # TypeScript interfaces & type guards
│       ├── database/           # SQLite init, CRUD, indexes, WAL mode
│       ├── services/           # Gemini AI parsing service
│       ├── controllers/        # Request handlers (add, get, edit, delete, stats)
│       ├── routes/             # Express routes + express-validator rules
│       ├── middleware/         # Error handler, request validator
│       ├── __tests__/          # Unit tests (database + Gemini service)
│       └── index.ts            # App entry, middleware stack
│
└── mobile/
    ├── App.tsx                 # Root component
    └── src/
        ├── types/              # Expense types + category config (emojis, colors)
        ├── constants/          # Design tokens (colors, spacing, radii), API URL
        ├── services/           # API client with timeout & error handling
        ├── hooks/              # useExpenses — full state management
        ├── utils/              # timeAgo, formatAmount, offlineQueue
        ├── components/
        │   ├── ExpenseInput    # Text input + animated "Add" button
        │   ├── ExpenseItem     # Expense row with edit ✏️ + delete 🗑 buttons
        │   ├── SuccessCard     # Animated post-add success feedback
        │   ├── StatsCard       # Total spend + category breakdown
        │   ├── EditModal       # Bottom-sheet modal for editing expenses
        │   ├── OfflineBanner   # Offline queue count + sync button
        │   ├── ErrorToast      # Animated error notification
        │   └── EmptyState      # Illustration for empty list
        └── screens/
            └── HomeScreen      # Main screen — FlatList + all integrations
```

---

## 🌐 API Reference

### `POST /api/expenses`
Add a new expense using natural language.
```json
// Request
{ "input": "Spent 850 on lunch with client at Taj" }

// Response 201
{
  "success": true,
  "data": {
    "id": 1,
    "amount": 850,
    "currency": "INR",
    "category": "Food & Dining",
    "description": "Lunch with client",
    "merchant": "Taj",
    "original_input": "Spent 850 on lunch with client at Taj",
    "created_at": "2026-04-02T10:30:00"
  }
}
```

### `PUT /api/expenses/:id`
Edit an existing expense. Two modes:
- **AI re-parse:** `{ "input": "Uber to office 350" }` → re-runs through Gemini
- **Direct edit:** `{ "description": "...", "amount": 999, "category": "...", "merchant": "..." }` → no AI call

### `GET /api/expenses`
Returns all expenses, newest first.

### `DELETE /api/expenses/:id`
Deletes an expense by ID with confirmation.

### `GET /api/expenses/stats`
Returns total spend + per-category breakdown.
```json
{
  "success": true,
  "data": {
    "total_count": 5,
    "total_amount": 3200,
    "by_category": [
      { "category": "Food & Dining", "count": 3, "total": 2100 },
      { "category": "Transport", "count": 2, "total": 1100 }
    ]
  }
}
```

### `GET /health`
Health check — returns status, env, and version.

---

## 🤖 AI Prompt Design

The Gemini system prompt is engineered for **deterministic, structured output**:

```
You are an expert expense parser. Extract structured expense information
from natural language input.

RULES:
1. Extract the amount as a number (no currency symbols)
2. Default currency is INR unless explicitly mentioned
3. Categorize into EXACTLY one of 8 categories
4. Description should be clean (rephrase professionally)
5. Merchant is the brand/store name if mentioned, null otherwise
6. Indian context: "rupees", "rs", "/-" → INR

RESPOND ONLY WITH VALID JSON, no markdown fences, no other text.

If input has no parseable amount or is gibberish → return { "error": "...", "amount": null }
```

**Key design decisions:**
| Decision | Rationale |
|----------|-----------|
| **Temperature 0.1** | Near-deterministic — avoids creative hallucinations |
| **Max tokens 256** | Forces concise JSON-only output |
| **`gemini-flash-lite-latest`** | Fastest + cheapest model for structured extraction |
| **Markdown fence stripping** | Safety net in case model wraps JSON in ` ```json ` |
| **Category normalization** | Fuzzy-matches AI output to exact category list, falls back to "Other" |
| **Error response format** | Separate `{ error, amount: null }` format lets the controller distinguish parse failures from crashes |

---

## ✅ Features Checklist

### Core
- [x] Natural language expense input via text
- [x] AI-powered parsing → amount, currency, category, description, merchant
- [x] 8 expense categories with emoji + color coding
- [x] Pull-to-refresh expense list (FlatList)
- [x] Delete expense with confirmation dialog

### Bonus
- [x] **Edit expense** — bottom-sheet modal with category picker, pre-filled fields
- [x] **Offline support** — AsyncStorage queue; banner shows count + manual sync button
- [x] **Unit tests** — 22 tests (10 Gemini service parsing, 12 database CRUD)
- [x] **Optimistic UI** — add, delete, and edit all update UI instantly with rollback on failure

### UX Polish
- [x] Animated success card (slide-in, auto-dismiss after 4s)
- [x] Animated error toast with dismiss
- [x] Stats card — total spend + top-4 category chips with percentages
- [x] Empty state with usage example
- [x] Loading spinner during initial fetch
- [x] "AI is parsing..." indicator during add
- [x] Delete fade-out animation
- [x] Button press scale animation

### Backend Quality
- [x] Express 5 with async error handling
- [x] express-validator for request validation
- [x] Helmet for security headers
- [x] CORS with whitelist
- [x] Morgan HTTP logging
- [x] WAL-mode SQLite for concurrent reads
- [x] Database indexes on `created_at` and `category`
- [x] Structured `{ success, data/error }` API responses
- [x] 404 and global error handlers

---

## 🧪 Tests

```
 PASS  src/__tests__/gemini.service.test.ts (10 tests)
   ✓ returns error for empty input without calling AI
   ✓ parses a valid expense correctly
   ✓ strips markdown fences from AI response
   ✓ returns parse error when AI cannot extract amount
   ✓ returns parse error when amount is 0 or negative
   ✓ normalizes unknown category to "Other"
   ✓ defaults currency to INR when missing
   ✓ treats merchant "null" string as null
   ✓ throws on malformed JSON from AI
   ✓ rounds amounts to 2 decimal places

 PASS  src/__tests__/database.test.ts (12 tests)
   ✓ createExpense — returns with id and created_at
   ✓ createExpense — allows null merchant
   ✓ getAllExpenses — returns newest first
   ✓ getAllExpenses — returns empty array
   ✓ getExpenseById — returns correct expense
   ✓ getExpenseById — undefined for non-existent id
   ✓ deleteExpense — removes and returns true
   ✓ deleteExpense — false for non-existent id
   ✓ updateExpense — updates only specified fields
   ✓ updateExpense — can set merchant to null
   ✓ updateExpense — null when no fields provided
   ✓ updateExpense — null for non-existent id

Test Suites: 2 passed, 2 total
Tests:       22 passed, 22 total
```

---

## 🔧 Edge Cases Handled

| Input | Behavior |
|-------|----------|
| `"coffee"` (no amount) | AI returns parse error → user sees "Could not parse expense. Please include an amount." |
| `"asdfghjkl"` (gibberish) | AI returns parse error → user sees error toast |
| `""` (empty) | Blocked by frontend validation + backend express-validator |
| `500+ character input` | Rejected by length validator (max 500 chars) |
| Network timeout | 15s timeout → error message + expense queued offline |
| Server down | Caught as network error → queued offline with banner |
| Delete failure | Optimistic remove is rolled back, expense reappears |
| Edit failure | Optimistic update is rolled back to original values |
| Invalid expense ID | Backend returns 400 with "Invalid expense ID" |
| Non-existent ID | Backend returns 404 with "Expense not found" |

---

## ⏱️ Time Breakdown

| Task | Time |
|------|------|
| Project scaffolding + config | 5 min |
| Database schema + types | 5 min |
| Gemini AI service + prompt | 10 min |
| Backend API (routes, controllers, middleware) | 15 min |
| React Native app (all 8 components) | 25 min |
| Edit expense + offline support | 15 min |
| Unit tests (22 tests) | 10 min |
| Connect, test on device, debug | 10 min |
| README + polish | 10 min |
| **Total** | **~1.75 hours** |

---

## 🔮 What I'd Add With More Time

- [ ] Monthly budget limits per category
- [ ] Export to CSV / share sheet
- [ ] Charts — spending trends over time (victory-native)
- [ ] Multi-currency with live FX rates
- [ ] Receipt photo scanning (Gemini Vision)
- [ ] Recurring expense detection

---

## 🤝 AI Tools Used

| Tool | Usage |
|------|-------|
| **Gemini Antigravity (Claude)** | Architecture design, all code generation, debugging, unit tests |
| **Gemini Flash Lite** | Runtime expense parsing inside the app |

**Most effective prompting patterns:**
- *"Create [component] with [specific requirements]. Include error handling, TypeScript types, and [specific edge case]."*
- *"Review all code for bugs, type errors, and missing edge cases. Fix everything."*
- *"The app crashes with [error]. Here is the stack trace. Fix this."*

---

## 📜 License

MIT — Free to use, fork, and ship as your own.
