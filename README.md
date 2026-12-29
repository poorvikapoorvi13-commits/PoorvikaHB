# GramConnect – Local Skill Development and Employment Information Portal

A full-stack bilingual (English & Kannada) community information portal designed for **Madalu Village, Arsikere Taluk, Hassan District, Karnataka, India (PIN 573117)** to connect rural residents with skill development tracks, training centres, employment pathways, government schemes, and community feedback.

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js + Express (`server.ts`)
- **Database**: SQLite (`node:sqlite`, stored at `instance/gramconnect.db`)
- **Security**: `crypto.scryptSync` per-user salted password hashing, `HttpOnly` / Bearer session authentication, HMAC & session CSRF protection, parameterized SQL queries, and role-based access control

## Local Setup & Running Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables (optional for local preview)**:
   Copy `.env.example` to `.env` if deploying or setting a custom administrator passcode:
   ```bash
   cp .env.example .env
   ```
   - `ADMIN_PASSCODE`: Optional server-side passcode for the Administrator Console. When left empty during initial local preview, visit `/admin` to complete the one-time **First-Time Administrator Setup** form and claim the initial admin account.

3. **Start the development server** (runs Express API + Vite frontend on port 3000):
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser. The SQLite database (`instance/gramconnect.db`) and initial bilingual seed records (7 skill categories, sample training centres, official job portal pathways, government schemes, and local opportunity notices) are created automatically on first launch.

4. **Production build and start**:
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

## Security & Data Accuracy Notes

- **Passwords**: Hashed with `crypto.scrypt` and unique random salts; never stored or returned in plaintext.
- **Role-Based Access**: Admin routes (`/api/admin/*`) enforce `role === 'admin'` on the server.
- **Transparency**: Demonstration training centres, sample local job listings, and illustrative community statistics are explicitly labelled as sample data. Official employment and scheme links point directly to verified government portals (`ncs.gov.in`, `skillindiadigital.gov.in`, `udyamregistration.gov.in`).

## Verification Checklist

1. Register a resident account at `/register` and confirm duplicate email prevention.
2. Sign in at `/login` and verify protected access to `/dashboard`.
3. Update user profile details, save a job from `/employment`, and verify persistence in `/dashboard`.
4. Test smart job filtering (keyword, location, qualification, category) and training directory filters.
5. Submit community feedback at `/contact` and track it from `/dashboard`.
6. Toggle English / Kannada (`ಕನ್ನಡ`) in the top bar across pages.
7. Claim or sign in to `/admin` and manage users, jobs, training centres, skills, schemes, and feedback.
