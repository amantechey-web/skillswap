# SkillSwap — Peer Skill Exchange & Time-Credit Platform

**Student Roll Number:** 82

SkillSwap is a responsive peer-to-peer learning web application where students teach skills they know, learn skills they need, and pay each other using **time credits** instead of money. No login or backend is required — switch between 5 pre-loaded demo members to test both learner and mentor flows end-to-end, with full persistence in `localStorage`.

---

## Completed Features

### Core Required Modules
1. **Skill Marketplace**
   - 14 pre-seeded skill offers with title, mentor name, category, level (`Beginner`, `Intermediate`, `Advanced`), duration (`30` or `60` mins), credit cost (`1–5`), average rating, and open slots count.
   - Combined search (by skill title or mentor name), category filter, level filter, and sorting (by rating, credit cost, or open slots).
   - **Fully Booked** handling (0 open slots disables booking) and **no self-booking** enforcement.
2. **Credit Wallet & Reconciled Ledger**
   - Every member starts with **10 credits**.
   - Single-source-of-truth balance calculation: `Balance = 10 + sum(ledger entries)` with a live **Ledger Reconciled** indicator.
   - Complete ledger history for `Booking`, `Refund`, and `Earning` transactions with date, signed amount, and booking ID reference.
3. **Session Booking & Strict Validation**
   - Time slots across the next 7 days (1 learner per slot).
   - Immediate credit deduction, ledger entry, and unique Booking ID (`BK-xxxx`) confirmation.
   - Enforces all 5 booking blocks with clear error messages:
     1. Own offer self-booking block
     2. Slot already taken OR slot in the past (checked against real current time)
     3. Insufficient credits
     4. Maximum 3 active bookings per learner
     5. Overlapping time slot with an existing active booking
4. **My Sessions**
   - Status lifecycle: `Booked` → `Completed` or `Booked` → `Cancelled`.
   - 2-hour cancellation refund rule: `>= 2 hours` before start = 100% refund; `< 2 hours` before start = 50% refund rounded down (`Math.floor`).
   - Cancelling frees the time slot immediately and records a `Refund` ledger entry.
   - Completed sessions can be rated once (`1–5` stars), updating the offer's average rating immediately; duplicate ratings and cancelling completed sessions are blocked.
5. **Mentor Desk**
   - Validated offer creation form (rejects empty/short titles, invalid costs, missing/empty/past/duplicate slots).
   - Incoming bookings on mentor's offers sorted ascending by start time.
   - **Mark Completed** allowed only after the session's start time and never on Cancelled sessions; transfers credits to the mentor's wallet with an `Earning` ledger entry on completion (not on booking).

### Differentiators & Optional Enhancements
- **Reset Demo** button to cleanly restore initial demo data anytime.
- **Personalized Recommendations** based on categories the member has booked before.
- **Calendar View** toggle inside My Sessions alongside the detailed List View.
- **Export Ledger as CSV** inside Credit Wallet.
- **Top Mentors Leaderboard** modal ranked by completed sessions and average ratings.
- **Dark Mode** toggle persisted in `localStorage`.

---

## Tech Stack & Architecture
- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Lucide Icons
- **Business Logic:** Centralized immutable engine in `src/engine/skillswap.js` so wallet balance, ledger, slots, and bookings can never go out of sync.
- **Persistence:** Browser `localStorage` (`skillswap_roll82_state_v1`).
- **Tests:** 12 automated Node test cases in `tests/skillswap.test.js` covering all 14 evaluation scenarios.

---

## Running Locally
```bash
npm install
npm test        # Runs automated unit tests for all rules & edge cases
npm run dev     # Starts local dev server
npm run build   # Builds production bundle in dist/
```

## Deploying (No Sign-In Required for Visitors)
- **Vercel:** Run `npx vercel --prod` (or import the GitHub repo on vercel.com).
- **Netlify:** Drag & drop the `dist/` folder onto app.netlify.com/drop, or connect the GitHub repo (`netlify.toml` is pre-configured).

---

## Short Submission Note
- **Completed Features:** All 5 core modules (Marketplace, Credit Wallet, Session Booking, My Sessions, Mentor Desk), all 5 booking blocks, 2-hour refund rule with floor rounding, mentor post-start completion payout, single-use rating, localStorage persistence, Reset Demo, plus all 5 optional enhancements (Recommendations, Calendar View, CSV Ledger Export, Mentor Leaderboard, Dark Mode).
- **AI Tools Used:** Built and verified with Antigravity AI coding assistant.
- **Known Issues:** Data is stored locally per browser via `localStorage` (no cross-device backend sync, as permitted by the challenge constraints).
