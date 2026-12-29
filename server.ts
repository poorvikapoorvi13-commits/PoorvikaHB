import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  attachAuth,
  clearSessionCookie,
  createSession,
  deleteSession,
  hashPassword,
  issuePublicCsrfToken,
  requireAdmin,
  requireAuth,
  sanitizeSafeUrl,
  setSessionCookie,
  verifyCsrf,
  verifyPassword,
  type AuthRequest,
} from './server/auth.ts';
import { db, initDatabase } from './server/db.ts';
import { seedDatabase } from './server/seed.ts';

initDatabase();
seedDatabase();

const ALLOWED_USER_CATEGORIES = new Set([
  'Student',
  'Job Seeker',
  'Farmer',
  'Homemaker',
  'Entrepreneur',
  'Other',
]);

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function isValidMobile(mobile: string): boolean {
  const digits = mobile.replace(/\D/g, '');
  return digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
}

function cleanText(val: unknown, maxLen = 1000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));
  app.use(attachAuth);

  // Public CSRF token issuer
  app.get('/api/csrf', (_req, res) => {
    res.json({ csrfToken: issuePublicCsrfToken() });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'GramConnect' });
  });

  // Apply CSRF protection to all API mutations
  app.use('/api', verifyCsrf);

  // Portal overview stats (real DB counts + clearly marked demonstration figures)
  app.get('/api/stats', (_req, res) => {
    const skillsCount = (db.prepare(`SELECT COUNT(*) AS c FROM skills`).get() as { c: number }).c;
    const trainingCount = (db.prepare(`SELECT COUNT(*) AS c FROM training_centres`).get() as { c: number }).c;
    const jobsCount = (db.prepare(`SELECT COUNT(*) AS c FROM jobs`).get() as { c: number }).c;
    const schemesCount = (db.prepare(`SELECT COUNT(*) AS c FROM schemes`).get() as { c: number }).c;
    const usersCount = (db.prepare(`SELECT COUNT(*) AS c FROM users WHERE role = 'user'`).get() as { c: number }).c;

    res.json({
      live: {
        skillsCount,
        trainingCount,
        jobsCount,
        schemesCount,
        usersCount,
      },
      sampleCommunityStats: {
        label: 'Sample Data (Illustrative Community Figures)',
        residentsReached: 420,
        trainingProgramsListed: trainingCount,
        skillTracksAvailable: skillsCount,
        localPanchayatPin: '573117',
      },
    });
  });

  // --- AUTHENTICATION ROUTES ---
  app.get('/api/auth/me', (req: AuthRequest, res) => {
    if (!req.user) {
      res.json({ user: null, csrfToken: issuePublicCsrfToken() });
      return;
    }
    res.json({ user: req.user, csrfToken: req.sessionCsrfToken || issuePublicCsrfToken() });
  });

  app.post('/api/auth/register', (req: AuthRequest, res) => {
    const fullName = cleanText(req.body?.full_name, 120);
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const mobile = cleanText(req.body?.mobile, 20);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword = typeof req.body?.confirm_password === 'string' ? req.body.confirm_password : '';
    const village = cleanText(req.body?.village, 120) || 'Madalu';
    const userCategory = cleanText(req.body?.user_category, 40);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!isValidMobile(mobile)) {
      res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Password and confirm password do not match.' });
      return;
    }
    if (!ALLOWED_USER_CATEGORIES.has(userCategory)) {
      res.status(400).json({ error: 'Please select a valid user category.' });
      return;
    }

    const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email address already exists.' });
      return;
    }

    const passwordHash = hashPassword(password);
    const result = db
      .prepare(
        `INSERT INTO users (full_name, email, mobile, password_hash, village, user_category, role)
         VALUES (?, ?, ?, ?, ?, ?, 'user')`
      )
      .run(fullName, email, mobile, passwordHash, village, userCategory);

    const userId = Number(result.lastInsertRowid);
    const user = db
      .prepare(
        `SELECT id, full_name, email, mobile, village, user_category, role, is_active, created_at
         FROM users WHERE id = ?`
      )
      .get(userId);

    const { token, csrfToken } = createSession(userId);
    setSessionCookie(res, req, token);
    res.status(201).json({
      message: 'Registration successful. Welcome to GramConnect!',
      user,
      token,
      csrfToken,
    });
  });

  app.post('/api/auth/login', (req: AuthRequest, res) => {
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Email address and password are required.' });
      return;
    }

    const row = db
      .prepare(
        `SELECT id, full_name, email, mobile, password_hash, village, user_category, role, is_active, created_at
         FROM users WHERE email = ?`
      )
      .get(email) as
      | {
          id: number;
          full_name: string;
          email: string;
          mobile: string;
          password_hash: string;
          village: string;
          user_category: string;
          role: 'user' | 'admin';
          is_active: number;
          created_at: string;
        }
      | undefined;

    if (!row || !verifyPassword(password, row.password_hash)) {
      res.status(401).json({ error: 'Invalid email address or password.' });
      return;
    }

    if (row.is_active !== 1) {
      res.status(403).json({ error: 'This account is currently deactivated. Please contact the portal administrator.' });
      return;
    }

    const { token, csrfToken } = createSession(row.id);
    setSessionCookie(res, req, token);

    const safeUser = {
      id: row.id,
      full_name: row.full_name,
      email: row.email,
      mobile: row.mobile,
      village: row.village,
      user_category: row.user_category,
      role: row.role,
      is_active: row.is_active,
      created_at: row.created_at,
    };

    res.json({
      message: 'Login successful.',
      user: safeUser,
      token,
      csrfToken,
    });
  });

  app.post('/api/auth/logout', (req: AuthRequest, res) => {
    if (req.sessionToken) {
      deleteSession(req.sessionToken);
    }
    clearSessionCookie(res, req);
    res.json({ message: 'Logged out successfully.', csrfToken: issuePublicCsrfToken() });
  });

  // --- USER PROTECTED ROUTES ---
  app.put('/api/user/profile', requireAuth, (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const fullName = cleanText(req.body?.full_name, 120);
    const mobile = cleanText(req.body?.mobile, 20);
    const village = cleanText(req.body?.village, 120);
    const userCategory = cleanText(req.body?.user_category, 40);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!isValidMobile(mobile)) {
      res.status(400).json({ error: 'Please provide a valid 10-digit mobile number.' });
      return;
    }
    if (!village) {
      res.status(400).json({ error: 'Village name is required.' });
      return;
    }
    if (!ALLOWED_USER_CATEGORIES.has(userCategory)) {
      res.status(400).json({ error: 'Please select a valid user category.' });
      return;
    }

    db.prepare(
      `UPDATE users SET full_name = ?, mobile = ?, village = ?, user_category = ? WHERE id = ?`
    ).run(fullName, mobile, village, userCategory, userId);

    const updated = db
      .prepare(
        `SELECT id, full_name, email, mobile, village, user_category, role, is_active, created_at
         FROM users WHERE id = ?`
      )
      .get(userId);

    res.json({ message: 'Profile updated successfully.', user: updated });
  });

  app.get('/api/user/saved-jobs', requireAuth, (req: AuthRequest, res) => {
    const rows = db
      .prepare(
        `SELECT j.*, sj.created_at AS saved_at
         FROM saved_jobs sj
         JOIN jobs j ON j.id = sj.job_id
         WHERE sj.user_id = ?
         ORDER BY sj.created_at DESC`
      )
      .all(req.user!.id);
    res.json({ savedJobs: rows });
  });

  app.post('/api/user/saved-jobs', requireAuth, (req: AuthRequest, res) => {
    const jobId = Number(req.body?.jobId);
    if (!Number.isInteger(jobId) || jobId <= 0) {
      res.status(400).json({ error: 'Invalid job reference.' });
      return;
    }
    const job = db.prepare(`SELECT id FROM jobs WHERE id = ?`).get(jobId);
    if (!job) {
      res.status(404).json({ error: 'Job listing not found.' });
      return;
    }
    db.prepare(`INSERT OR IGNORE INTO saved_jobs (user_id, job_id) VALUES (?, ?)`).run(
      req.user!.id,
      jobId
    );
    res.status(201).json({ message: 'Job saved to your dashboard.' });
  });

  app.delete('/api/user/saved-jobs/:jobId', requireAuth, (req: AuthRequest, res) => {
    const jobId = Number(req.params.jobId);
    if (!Number.isInteger(jobId) || jobId <= 0) {
      res.status(400).json({ error: 'Invalid job ID.' });
      return;
    }
    db.prepare(`DELETE FROM saved_jobs WHERE user_id = ? AND job_id = ?`).run(req.user!.id, jobId);
    res.json({ message: 'Removed from saved jobs.' });
  });

  app.get('/api/user/feedback', requireAuth, (req: AuthRequest, res) => {
    const rows = db
      .prepare(
        `SELECT id, full_name, contact, village, category, message, status, admin_note, created_at
         FROM feedback
         WHERE user_id = ?
         ORDER BY created_at DESC`
      )
      .all(req.user!.id);
    res.json({ feedback: rows });
  });

  // --- SKILL DEVELOPMENT & RECOMMENDATION ---
  app.get('/api/skills', (req, res) => {
    const q = cleanText(req.query.q, 100).toLowerCase();
    const level = cleanText(req.query.level, 50);

    let sql = `SELECT * FROM skills WHERE 1=1`;
    const params: string[] = [];

    if (q) {
      sql += ` AND (LOWER(name_en) LIKE ? OR LOWER(name_kn) LIKE ? OR LOWER(description_en) LIKE ? OR LOWER(skills_gained_en) LIKE ?)`;
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    if (level && level !== 'All') {
      sql += ` AND level = ?`;
      params.push(level);
    }
    sql += ` ORDER BY id ASC`;

    const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
    const formatted = rows.map((r) => ({
      ...r,
      skills_gained_en: JSON.parse((r.skills_gained_en as string) || '[]'),
      skills_gained_kn: JSON.parse((r.skills_gained_kn as string) || '[]'),
    }));

    res.json({ skills: formatted });
  });

  app.post('/api/skills/recommend', (req, res) => {
    const interests = cleanText(req.body?.interests, 100).toLowerCase();
    const qualification = cleanText(req.body?.qualification, 80).toLowerCase();
    const preferredCategory = cleanText(req.body?.preferredCategory, 80).toLowerCase();
    const careerGoal = cleanText(req.body?.careerGoal, 100).toLowerCase();

    if (!interests && !preferredCategory && !careerGoal) {
      res.status(400).json({ error: 'Please answer at least one question to get personalized recommendations.' });
      return;
    }

    const allSkills = db.prepare(`SELECT * FROM skills ORDER BY id ASC`).all() as Array<
      Record<string, unknown>
    >;

    const scored = allSkills.map((skill) => {
      const slug = String(skill.slug);
      let score = 0;
      const reasonsEn: string[] = [];
      const reasonsKn: string[] = [];

      const textBlob = `${skill.name_en} ${skill.description_en} ${skill.career_paths_en}`.toLowerCase();

      if (preferredCategory && textBlob.includes(preferredCategory)) {
        score += 4;
        reasonsEn.push('Matches your preferred learning category');
        reasonsKn.push('ನಿಮ್ಮ ಆದ್ಯತೆಯ ಕಲಿಕಾ ವಿಭಾಗಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ');
      }

      if (
        (interests.includes('computer') || interests.includes('tech') || interests.includes('digital')) &&
        (slug === 'computer-basics' || slug === 'computer-programming' || slug === 'digital-marketing')
      ) {
        score += 3;
        reasonsEn.push('Aligns with your interest in computers and digital technology');
        reasonsKn.push('ಕಂಪ್ಯೂಟರ್ ಮತ್ತು ಡಿಜಿಟಲ್ ತಂತ್ರಜ್ಞಾನದಲ್ಲಿನ ನಿಮ್ಮ ಆಸಕ್ತಿಗೆ ಹೊಂದುತ್ತದೆ');
      }

      if (
        (interests.includes('farm') || interests.includes('agri') || interests.includes('crop')) &&
        slug === 'agriculture-modern-farming'
      ) {
        score += 4;
        reasonsEn.push('Directly tailored to your agricultural and farming interest');
        reasonsKn.push('ನಿಮ್ಮ ಕೃಷಿ ಮತ್ತು ಆಧುನಿಕ ಬೇಸಾಯದ ಆಸಕ್ತಿಗೆ ನೇರವಾಗಿ ಸೂಕ್ತವಾಗಿದೆ');
      }

      if (
        (interests.includes('stitch') || interests.includes('tailor') || interests.includes('craft') || interests.includes('design')) &&
        slug === 'tailoring-fashion'
      ) {
        score += 4;
        reasonsEn.push('Matches your interest in creative stitching and garment design');
        reasonsKn.push('ಹೊಲಿಗೆ ಮತ್ತು ಉಡುಪು ವಿನ್ಯಾಸದಲ್ಲಿನ ನಿಮ್ಮ ಆಸಕ್ತಿಗೆ ಹೊಂದುತ್ತದೆ');
      }

      if (
        (interests.includes('business') || interests.includes('shop') || careerGoal.includes('self') || careerGoal.includes('business')) &&
        (slug === 'entrepreneurship' || slug === 'digital-marketing' || slug === 'tailoring-fashion')
      ) {
        score += 3;
        reasonsEn.push('Supports your goal of starting a small business or self-employment');
        reasonsKn.push('ಸ್ವಯಂ ಉದ್ಯೋಗ ಅಥವಾ ಸಣ್ಣ ವ್ಯಾಪಾರ ಪ್ರಾರಂಭಿಸುವ ನಿಮ್ಮ ಗುರಿಗೆ ಪೂರಕವಾಗಿದೆ');
      }

      if (
        (careerGoal.includes('job') || careerGoal.includes('office') || careerGoal.includes('govt')) &&
        (slug === 'computer-basics' || slug === 'communication-skills')
      ) {
        score += 3;
        reasonsEn.push('Builds workplace and interview readiness for local & government jobs');
        reasonsKn.push('ಸ್ಥಳೀಯ ಮತ್ತು ಸರ್ಕಾರಿ ಉದ್ಯೋಗಗಳಿಗೆ ಕಚೇರಿ ಹಾಗೂ ಸಂದರ್ಶನ ಸಿದ್ಧತೆ ನೀಡುತ್ತದೆ');
      }

      if (
        (qualification.includes('12') || qualification.includes('degree') || qualification.includes('college')) &&
        (slug === 'computer-programming' || slug === 'digital-marketing')
      ) {
        score += 2;
        reasonsEn.push('Suited for your educational background and technical growth');
        reasonsKn.push('ನಿಮ್ಮ ಶೈಕ್ಷಣಿಕ ಅರ್ಹತೆ ಮತ್ತು ತಾಂತ್ರಿಕ ಬೆಳವಣಿಗೆಗೆ ಸೂಕ್ತವಾಗಿದೆ');
      } else if (
        (qualification.includes('8') || qualification.includes('10') || qualification.includes('basic')) &&
        (slug === 'computer-basics' || slug === 'tailoring-fashion' || slug === 'agriculture-modern-farming' || slug === 'communication-skills')
      ) {
        score += 2;
        reasonsEn.push('Accessible entry eligibility matching your current qualification');
        reasonsKn.push('ನಿಮ್ಮ ಪ್ರಸ್ತುತ ವಿದ್ಯಾರ್ಹತೆಗೆ ಸುಲಭವಾಗಿ ಪ್ರವೇಶಿಸಬಹುದಾದ ಕೋರ್ಸ್');
      }

      if (reasonsEn.length === 0) {
        reasonsEn.push('Strong foundational skill valued across Hassan and rural Karnataka');
        reasonsKn.push('ಹಾಸನ ಮತ್ತು ಗ್ರಾಮೀಣ ಕರ್ನಾಟಕದಲ್ಲಿ ಬೇಡಿಕೆಯಿರುವ ಉಪಯುಕ್ತ ಮೂಲ ಕೌಶಲ್ಯ');
      }

      return {
        skill: {
          ...skill,
          skills_gained_en: JSON.parse((skill.skills_gained_en as string) || '[]'),
          skills_gained_kn: JSON.parse((skill.skills_gained_kn as string) || '[]'),
        },
        score,
        reason_en: reasonsEn.join('. ') + '.',
        reason_kn: reasonsKn.join('. ') + '.',
      };
    });

    scored.sort((a, b) => b.score - a.score);
    res.json({ recommendations: scored.slice(0, 3) });
  });

  // --- TRAINING CENTRES ---
  app.get('/api/training', (req, res) => {
    const q = cleanText(req.query.q, 100).toLowerCase();
    const category = cleanText(req.query.category, 80);
    const verification = cleanText(req.query.verification, 80);

    let sql = `SELECT * FROM training_centres WHERE 1=1`;
    const params: string[] = [];

    if (q) {
      sql += ` AND (LOWER(name_en) LIKE ? OR LOWER(name_kn) LIKE ? OR LOWER(courses_en) LIKE ? OR LOWER(location_en) LIKE ?)`;
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    if (category && category !== 'All') {
      sql += ` AND category = ?`;
      params.push(category);
    }
    if (verification && verification !== 'All') {
      sql += ` AND verification_status = ?`;
      params.push(verification);
    }
    sql += ` ORDER BY is_sample ASC, id ASC`;

    const rows = db.prepare(sql).all(...params);
    res.json({ trainingCentres: rows });
  });

  // --- SMART JOB SEARCH ---
  app.get('/api/jobs', (req, res) => {
    const q = cleanText(req.query.q, 100).toLowerCase();
    const location = cleanText(req.query.location, 100).toLowerCase();
    const qualification = cleanText(req.query.qualification, 100).toLowerCase();
    const category = cleanText(req.query.category, 60);

    let sql = `SELECT * FROM jobs WHERE 1=1`;
    const params: string[] = [];

    if (q) {
      sql += ` AND (LOWER(title_en) LIKE ? OR LOWER(title_kn) LIKE ? OR LOWER(employer_en) LIKE ? OR LOWER(instructions_en) LIKE ?)`;
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    if (location) {
      sql += ` AND (LOWER(location_en) LIKE ? OR LOWER(location_kn) LIKE ?)`;
      const like = `%${location}%`;
      params.push(like, like);
    }
    if (qualification) {
      sql += ` AND (LOWER(qualification_en) LIKE ? OR LOWER(eligibility_en) LIKE ?)`;
      const like = `%${qualification}%`;
      params.push(like, like);
    }
    if (category && category !== 'All') {
      sql += ` AND category = ?`;
      params.push(category);
    }
    sql += ` ORDER BY is_sample ASC, created_at DESC`;

    const rows = db.prepare(sql).all(...params);
    res.json({ jobs: rows });
  });

  // --- GOVERNMENT SCHEMES ---
  app.get('/api/schemes', (req, res) => {
    const q = cleanText(req.query.q, 100).toLowerCase();
    const category = cleanText(req.query.category, 80);

    let sql = `SELECT * FROM schemes WHERE 1=1`;
    const params: string[] = [];

    if (q) {
      sql += ` AND (LOWER(name_en) LIKE ? OR LOWER(name_kn) LIKE ? OR LOWER(purpose_en) LIKE ?)`;
      const like = `%${q}%`;
      params.push(like, like, like);
    }
    if (category && category !== 'All') {
      sql += ` AND category = ?`;
      params.push(category);
    }
    sql += ` ORDER BY id ASC`;

    const rows = db.prepare(sql).all(...params);
    res.json({ schemes: rows });
  });

  // --- LOCAL OPPORTUNITY BOARD ---
  app.get('/api/opportunities', (req, res) => {
    const q = cleanText(req.query.q, 100).toLowerCase();
    const category = cleanText(req.query.category, 80);

    let sql = `SELECT * FROM opportunities WHERE 1=1`;
    const params: string[] = [];

    if (q) {
      sql += ` AND (LOWER(title_en) LIKE ? OR LOWER(summary_en) LIKE ? OR LOWER(location_en) LIKE ?)`;
      const like = `%${q}%`;
      params.push(like, like, like);
    }
    if (category && category !== 'All') {
      sql += ` AND category = ?`;
      params.push(category);
    }
    sql += ` ORDER BY created_at DESC, id DESC`;

    const rows = db.prepare(sql).all(...params);
    res.json({ opportunities: rows });
  });

  // --- COMMUNITY FEEDBACK ---
  app.post('/api/feedback', (req: AuthRequest, res) => {
    const fullName = cleanText(req.body?.full_name, 120);
    const contact = cleanText(req.body?.contact, 120);
    const village = cleanText(req.body?.village, 120);
    const category = cleanText(req.body?.category, 80);
    const message = cleanText(req.body?.message, 2000);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidEmail(contact) && !isValidMobile(contact)) {
      res.status(400).json({ error: 'Please enter a valid email address or 10-digit mobile number.' });
      return;
    }
    if (!village) {
      res.status(400).json({ error: 'Please enter your village name.' });
      return;
    }
    if (!category) {
      res.status(400).json({ error: 'Please select a feedback category.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Please write a message of at least 10 characters.' });
      return;
    }

    const result = db
      .prepare(
        `INSERT INTO feedback (user_id, full_name, contact, village, category, message)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(req.user?.id || null, fullName, contact, village, category, message);

    res.status(201).json({
      message: 'Thank you! Your feedback has been recorded for review by the GramConnect team.',
      feedbackId: Number(result.lastInsertRowid),
    });
  });

  // --- ADMIN AUTH & FIRST-RUN BOOTSTRAP ---
  app.get('/api/admin/bootstrap-status', (_req, res) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    const adminRow = db.prepare(`SELECT COUNT(*) AS count FROM users WHERE role = 'admin'`).get() as {
      count: number;
    };
    res.json({
      claimed: adminRow.count > 0 || envConfigured,
      envConfigured,
      hasDbAdmin: adminRow.count > 0,
    });
  });

  app.post('/api/admin/claim', (req: AuthRequest, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(403).json({
        error: 'Administrator access is managed by server environment configuration. Please sign in with your configured admin passcode.',
      });
      return;
    }

    const fullName = cleanText(req.body?.full_name, 120);
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const mobile = cleanText(req.body?.mobile, 20) || '0000000000';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword = typeof req.body?.confirm_password === 'string' ? req.body.confirm_password : '';

    if (fullName.length < 2 || !isValidEmail(email) || password.length < 8 || password !== confirmPassword) {
      res.status(400).json({
        error: 'Provide a valid name, email, and matching password (at least 8 characters).',
      });
      return;
    }

    try {
      db.exec('BEGIN IMMEDIATE');
      const countRow = db.prepare(`SELECT COUNT(*) AS count FROM users WHERE role = 'admin'`).get() as {
        count: number;
      };
      if (countRow.count > 0) {
        db.exec('ROLLBACK');
        res.status(409).json({ error: 'An administrator account has already been claimed.' });
        return;
      }

      const existingEmail = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
      if (existingEmail) {
        db.exec('ROLLBACK');
        res.status(409).json({ error: 'That email is already registered as a regular user. Choose a dedicated admin email.' });
        return;
      }

      const hash = hashPassword(password);
      const insert = db
        .prepare(
          `INSERT INTO users (full_name, email, mobile, password_hash, village, user_category, role)
           VALUES (?, ?, ?, ?, 'Madalu', 'Other', 'admin')`
        )
        .run(fullName, email, mobile, hash);

      const adminId = Number(insert.lastInsertRowid);
      db.exec('COMMIT');

      const adminUser = db
        .prepare(
          `SELECT id, full_name, email, mobile, village, user_category, role, is_active, created_at
           FROM users WHERE id = ?`
        )
        .get(adminId);

      const { token, csrfToken } = createSession(adminId);
      setSessionCookie(res, req, token);
      res.status(201).json({
        message: 'Administrator account created and signed in.',
        user: adminUser,
        token,
        csrfToken,
      });
    } catch (err) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // ignore rollback error
      }
      console.error('Admin claim error:', err);
      res.status(500).json({ error: 'Failed to initialize administrator account.' });
    }
  });

  app.post('/api/admin/login', (req: AuthRequest, res) => {
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Admin email and password/passcode are required.' });
      return;
    }

    // If ADMIN_PASSCODE is configured in env, it validates or provisions admin access cleanly
    if (envPasscode.length > 0 && password === envPasscode) {
      let admin = db
        .prepare(
          `SELECT id, full_name, email, mobile, village, user_category, role, is_active, created_at
           FROM users WHERE email = ? AND role = 'admin'`
        )
        .get(email) as { id: number } | undefined;

      if (!admin) {
        const existingUser = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email) as
          | { id: number }
          | undefined;
        if (existingUser) {
          res.status(403).json({ error: 'Use a dedicated administrator email address.' });
          return;
        }
        const ins = db
          .prepare(
            `INSERT INTO users (full_name, email, mobile, password_hash, village, user_category, role)
             VALUES ('Portal Administrator', ?, '0000000000', ?, 'Madalu', 'Other', 'admin')`
          )
          .run(email, hashPassword(envPasscode));
        admin = { id: Number(ins.lastInsertRowid) };
      }

      const fullAdmin = db
        .prepare(
          `SELECT id, full_name, email, mobile, village, user_category, role, is_active, created_at
           FROM users WHERE id = ?`
        )
        .get(admin.id);
      const { token, csrfToken } = createSession(admin.id);
      setSessionCookie(res, req, token);
      res.json({ message: 'Administrator login successful.', user: fullAdmin, token, csrfToken });
      return;
    }

    const row = db
      .prepare(
        `SELECT id, full_name, email, mobile, password_hash, village, user_category, role, is_active, created_at
         FROM users WHERE email = ? AND role = 'admin'`
      )
      .get(email) as
      | {
          id: number;
          full_name: string;
          email: string;
          mobile: string;
          password_hash: string;
          village: string;
          user_category: string;
          role: 'user' | 'admin';
          is_active: number;
          created_at: string;
        }
      | undefined;

    if (!row || !verifyPassword(password, row.password_hash)) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const { token, csrfToken } = createSession(row.id);
    setSessionCookie(res, req, token);
    const safeAdmin = {
      id: row.id,
      full_name: row.full_name,
      email: row.email,
      mobile: row.mobile,
      village: row.village,
      user_category: row.user_category,
      role: row.role,
      is_active: row.is_active,
      created_at: row.created_at,
    };
    res.json({ message: 'Administrator login successful.', user: safeAdmin, token, csrfToken });
  });

  // --- PROTECTED ADMIN MANAGEMENT ROUTES ---
  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    const users = db
      .prepare(
        `SELECT id, full_name, email, mobile, village, user_category, role, is_active, created_at
         FROM users ORDER BY created_at DESC`
      )
      .all();
    res.json({ users });
  });

  app.patch('/api/admin/users/:id', requireAdmin, (req: AuthRequest, res) => {
    const targetId = Number(req.params.id);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      res.status(400).json({ error: 'Invalid user ID.' });
      return;
    }
    if (targetId === req.user!.id && req.body?.is_active === 0) {
      res.status(400).json({ error: 'You cannot deactivate your own administrator account.' });
      return;
    }
    const isActive = req.body?.is_active === 0 ? 0 : 1;
    db.prepare(`UPDATE users SET is_active = ? WHERE id = ?`).run(isActive, targetId);
    res.json({ message: 'User account status updated.' });
  });

  // Admin Jobs CRUD
  app.post('/api/admin/jobs', requireAdmin, (req, res) => {
    const titleEn = cleanText(req.body?.title_en, 160);
    const titleKn = cleanText(req.body?.title_kn, 160) || titleEn;
    const employerEn = cleanText(req.body?.employer_en, 160);
    const employerKn = cleanText(req.body?.employer_kn, 160) || employerEn;
    const category = cleanText(req.body?.category, 60);
    const locationEn = cleanText(req.body?.location_en, 160);
    const locationKn = cleanText(req.body?.location_kn, 160) || locationEn;
    const qualificationEn = cleanText(req.body?.qualification_en, 160);
    const qualificationKn = cleanText(req.body?.qualification_kn, 160) || qualificationEn;
    const eligibilityEn = cleanText(req.body?.eligibility_en, 400);
    const eligibilityKn = cleanText(req.body?.eligibility_kn, 400) || eligibilityEn;
    const deadline = cleanText(req.body?.deadline, 40) || null;
    const isDeadlineVerified = req.body?.is_deadline_verified ? 1 : 0;
    const instructionsEn = cleanText(req.body?.instructions_en, 500);
    const instructionsKn = cleanText(req.body?.instructions_kn, 500) || instructionsEn;
    const safeLink = sanitizeSafeUrl(cleanText(req.body?.official_link, 300));
    const isSample = req.body?.is_sample ? 1 : 0;

    if (!titleEn || !employerEn || !category || !locationEn || !safeLink) {
      res.status(400).json({ error: 'Title, employer, category, location, and a valid https/http official link are required.' });
      return;
    }

    const resInsert = db
      .prepare(
        `INSERT INTO jobs (
          title_en, title_kn, employer_en, employer_kn, category,
          location_en, location_kn, qualification_en, qualification_kn,
          eligibility_en, eligibility_kn, deadline, is_deadline_verified,
          instructions_en, instructions_kn, official_link, is_sample
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        titleEn,
        titleKn,
        employerEn,
        employerKn,
        category,
        locationEn,
        locationKn,
        qualificationEn,
        qualificationKn,
        eligibilityEn,
        eligibilityKn,
        isDeadlineVerified ? deadline : null,
        isDeadlineVerified,
        instructionsEn,
        instructionsKn,
        safeLink,
        isSample
      );

    res.status(201).json({ message: 'Job listing created.', id: Number(resInsert.lastInsertRowid) });
  });

  app.put('/api/admin/jobs/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const safeLink = sanitizeSafeUrl(cleanText(req.body?.official_link, 300));
    if (!Number.isInteger(id) || id <= 0 || !safeLink) {
      res.status(400).json({ error: 'Valid job ID and official link are required.' });
      return;
    }
    const isDeadlineVerified = req.body?.is_deadline_verified ? 1 : 0;
    const deadline = isDeadlineVerified ? cleanText(req.body?.deadline, 40) || null : null;

    db.prepare(
      `UPDATE jobs SET
        title_en = ?, title_kn = ?, employer_en = ?, employer_kn = ?,
        category = ?, location_en = ?, location_kn = ?,
        qualification_en = ?, eligibility_en = ?,
        deadline = ?, is_deadline_verified = ?,
        instructions_en = ?, official_link = ?, is_sample = ?
       WHERE id = ?`
    ).run(
      cleanText(req.body?.title_en, 160),
      cleanText(req.body?.title_kn, 160) || cleanText(req.body?.title_en, 160),
      cleanText(req.body?.employer_en, 160),
      cleanText(req.body?.employer_kn, 160) || cleanText(req.body?.employer_en, 160),
      cleanText(req.body?.category, 60),
      cleanText(req.body?.location_en, 160),
      cleanText(req.body?.location_kn, 160) || cleanText(req.body?.location_en, 160),
      cleanText(req.body?.qualification_en, 160),
      cleanText(req.body?.eligibility_en, 400),
      deadline,
      isDeadlineVerified,
      cleanText(req.body?.instructions_en, 500),
      safeLink,
      req.body?.is_sample ? 1 : 0,
      id
    );
    res.json({ message: 'Job listing updated.' });
  });

  app.delete('/api/admin/jobs/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid job ID.' });
      return;
    }
    db.prepare(`DELETE FROM jobs WHERE id = ?`).run(id);
    res.json({ message: 'Job listing deleted.' });
  });

  // Admin Training Centres CRUD
  app.post('/api/admin/training', requireAdmin, (req, res) => {
    const nameEn = cleanText(req.body?.name_en, 160);
    const coursesEn = cleanText(req.body?.courses_en, 300);
    const category = cleanText(req.body?.category, 80);
    const locationEn = cleanText(req.body?.location_en, 200);
    const contactInfo = cleanText(req.body?.contact_info, 160);
    const durationEn = cleanText(req.body?.duration_en, 100);
    const feesEn = cleanText(req.body?.fees_en, 100);
    const eligibilityEn = cleanText(req.body?.eligibility_en, 250);
    const verificationStatus = cleanText(req.body?.verification_status, 60) || 'Sample / Demonstration';

    if (!nameEn || !coursesEn || !locationEn) {
      res.status(400).json({ error: 'Centre name, courses, and location are required.' });
      return;
    }

    const ins = db
      .prepare(
        `INSERT INTO training_centres (
          name_en, name_kn, courses_en, courses_kn, category,
          location_en, location_kn, contact_info, duration_en, duration_kn,
          fees_en, fees_kn, eligibility_en, eligibility_kn, verification_status, is_sample
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        nameEn,
        cleanText(req.body?.name_kn, 160) || nameEn,
        coursesEn,
        cleanText(req.body?.courses_kn, 300) || coursesEn,
        category,
        locationEn,
        cleanText(req.body?.location_kn, 200) || locationEn,
        contactInfo || 'Sample Contact (Pending Verification)',
        durationEn || 'Illustrative Duration',
        cleanText(req.body?.duration_kn, 100) || durationEn || 'ಮಾದರಿ ಅವಧಿ',
        feesEn || 'Check with Centre',
        cleanText(req.body?.fees_kn, 100) || feesEn || 'ಕೇಂದ್ರದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ',
        eligibilityEn || 'Open to local residents',
        cleanText(req.body?.eligibility_kn, 250) || eligibilityEn || 'ಸ್ಥಳೀಯ ನಿವಾಸಿಗಳಿಗೆ ಮುಕ್ತ',
        verificationStatus,
        verificationStatus === 'Verified Official Hub' ? 0 : 1
      );
    res.status(201).json({ message: 'Training centre added.', id: Number(ins.lastInsertRowid) });
  });

  app.put('/api/admin/training/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid training centre ID.' });
      return;
    }
    const verificationStatus = cleanText(req.body?.verification_status, 60) || 'Sample / Demonstration';
    db.prepare(
      `UPDATE training_centres SET
        name_en = ?, courses_en = ?, category = ?, location_en = ?,
        contact_info = ?, duration_en = ?, fees_en = ?, eligibility_en = ?,
        verification_status = ?, is_sample = ?
       WHERE id = ?`
    ).run(
      cleanText(req.body?.name_en, 160),
      cleanText(req.body?.courses_en, 300),
      cleanText(req.body?.category, 80),
      cleanText(req.body?.location_en, 200),
      cleanText(req.body?.contact_info, 160),
      cleanText(req.body?.duration_en, 100),
      cleanText(req.body?.fees_en, 100),
      cleanText(req.body?.eligibility_en, 250),
      verificationStatus,
      verificationStatus === 'Verified Official Hub' ? 0 : 1,
      id
    );
    res.json({ message: 'Training centre updated.' });
  });

  app.delete('/api/admin/training/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid training centre ID.' });
      return;
    }
    db.prepare(`DELETE FROM training_centres WHERE id = ?`).run(id);
    res.json({ message: 'Training centre removed.' });
  });

  // Admin Skills CRUD
  app.post('/api/admin/skills', requireAdmin, (req, res) => {
    const nameEn = cleanText(req.body?.name_en, 120);
    const descriptionEn = cleanText(req.body?.description_en, 600);
    const eligibilityEn = cleanText(req.body?.eligibility_en, 250);
    const level = cleanText(req.body?.level, 60) || 'Beginner';
    const durationEn = cleanText(req.body?.duration_en, 100) || '6 Weeks (Illustrative)';
    if (!nameEn || !descriptionEn) {
      res.status(400).json({ error: 'Skill name and description are required.' });
      return;
    }
    const slug = `${nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const gained = Array.isArray(req.body?.skills_gained_en)
      ? req.body.skills_gained_en
      : cleanText(req.body?.skills_gained_text, 400)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const ins = db
      .prepare(
        `INSERT INTO skills (
          slug, name_en, name_kn, description_en, description_kn,
          eligibility_en, eligibility_kn, level, duration_en, duration_kn,
          skills_gained_en, skills_gained_kn, career_paths_en, career_paths_kn, image_key
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'digital')`
      )
      .run(
        slug,
        nameEn,
        cleanText(req.body?.name_kn, 120) || nameEn,
        descriptionEn,
        cleanText(req.body?.description_kn, 600) || descriptionEn,
        eligibilityEn || 'Open to local residents',
        cleanText(req.body?.eligibility_kn, 250) || eligibilityEn || 'ಸ್ಥಳೀಯ ನಿವಾಸಿಗಳಿಗೆ ಮುಕ್ತ',
        level,
        durationEn,
        cleanText(req.body?.duration_kn, 100) || durationEn,
        JSON.stringify(gained.length ? gained : ['Core Practical Competency']),
        JSON.stringify(gained.length ? gained : ['ಮೂಲ ಪ್ರಾಯೋಗಿಕ ಕೌಶಲ್ಯ']),
        cleanText(req.body?.career_paths_en, 200) || 'Local Employment & Self-Employment',
        cleanText(req.body?.career_paths_kn, 200) || 'ಸ್ಥಳೀಯ ಉದ್ಯೋಗ ಮತ್ತು ಸ್ವಯಂ ಉದ್ಯೋಗ'
      );
    res.status(201).json({ message: 'Skill category added.', id: Number(ins.lastInsertRowid) });
  });

  app.put('/api/admin/skills/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid skill ID.' });
      return;
    }
    db.prepare(
      `UPDATE skills SET
        name_en = ?, name_kn = ?, description_en = ?, description_kn = ?,
        eligibility_en = ?, level = ?, duration_en = ?
       WHERE id = ?`
    ).run(
      cleanText(req.body?.name_en, 120),
      cleanText(req.body?.name_kn, 120) || cleanText(req.body?.name_en, 120),
      cleanText(req.body?.description_en, 600),
      cleanText(req.body?.description_kn, 600) || cleanText(req.body?.description_en, 600),
      cleanText(req.body?.eligibility_en, 250),
      cleanText(req.body?.level, 60),
      cleanText(req.body?.duration_en, 100),
      id
    );
    res.json({ message: 'Skill category updated.' });
  });

  app.delete('/api/admin/skills/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid skill ID.' });
      return;
    }
    db.prepare(`DELETE FROM skills WHERE id = ?`).run(id);
    res.json({ message: 'Skill category deleted.' });
  });

  // Admin Feedback Management
  app.get('/api/admin/feedback', requireAdmin, (_req, res) => {
    const rows = db.prepare(`SELECT * FROM feedback ORDER BY created_at DESC`).all();
    res.json({ feedback: rows });
  });

  app.patch('/api/admin/feedback/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const status = cleanText(req.body?.status, 40);
    const adminNote = cleanText(req.body?.admin_note, 500);
    if (!Number.isInteger(id) || id <= 0 || !['New', 'In Review', 'Resolved'].includes(status)) {
      res.status(400).json({ error: 'Valid feedback ID and status required.' });
      return;
    }
    db.prepare(`UPDATE feedback SET status = ?, admin_note = ? WHERE id = ?`).run(
      status,
      adminNote,
      id
    );
    res.json({ message: 'Feedback record updated.' });
  });

  app.delete('/api/admin/feedback/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid feedback ID.' });
      return;
    }
    db.prepare(`DELETE FROM feedback WHERE id = ?`).run(id);
    res.json({ message: 'Feedback entry deleted.' });
  });

  // Admin Opportunities CRUD
  app.post('/api/admin/opportunities', requireAdmin, (req, res) => {
    const titleEn = cleanText(req.body?.title_en, 160);
    const category = cleanText(req.body?.category, 80);
    const summaryEn = cleanText(req.body?.summary_en, 600);
    const locationEn = cleanText(req.body?.location_en, 160);
    const verificationLabel = cleanText(req.body?.verification_label, 80) || 'Unverified Community Notice';
    const rawLink = cleanText(req.body?.official_link, 300);
    const safeLink = rawLink ? sanitizeSafeUrl(rawLink) || '' : '';

    if (!titleEn || !category || !summaryEn) {
      res.status(400).json({ error: 'Title, category, and summary are required.' });
      return;
    }

    const ins = db
      .prepare(
        `INSERT INTO opportunities (
          title_en, title_kn, category, summary_en, summary_kn,
          location_en, location_kn, verification_label, official_link
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        titleEn,
        cleanText(req.body?.title_kn, 160) || titleEn,
        category,
        summaryEn,
        cleanText(req.body?.summary_kn, 600) || summaryEn,
        locationEn || 'Madalu, Arsikere Taluk',
        cleanText(req.body?.location_kn, 160) || locationEn || 'ಮಾದಲು, ಅರಸೀಕೆರೆ ತಾಲ್ಲೂಕು',
        verificationLabel,
        safeLink
      );
    res.status(201).json({ message: 'Announcement published.', id: Number(ins.lastInsertRowid) });
  });

  app.delete('/api/admin/opportunities/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid opportunity ID.' });
      return;
    }
    db.prepare(`DELETE FROM opportunities WHERE id = ?`).run(id);
    res.json({ message: 'Announcement removed.' });
  });

  // Admin Schemes CRUD
  app.post('/api/admin/schemes', requireAdmin, (req, res) => {
    const nameEn = cleanText(req.body?.name_en, 200);
    const category = cleanText(req.body?.category, 80);
    const purposeEn = cleanText(req.body?.purpose_en, 500);
    const eligibilityEn = cleanText(req.body?.eligibility_en, 400);
    const benefitsEn = cleanText(req.body?.benefits_en, 400);
    const procedureEn = cleanText(req.body?.procedure_en, 400);
    const safeLink = sanitizeSafeUrl(cleanText(req.body?.official_link, 300));

    if (!nameEn || !category || !purposeEn || !safeLink) {
      res.status(400).json({ error: 'Scheme name, category, purpose, and valid official URL are required.' });
      return;
    }

    const ins = db
      .prepare(
        `INSERT INTO schemes (
          name_en, name_kn, category, purpose_en, purpose_kn,
          eligibility_en, eligibility_kn, benefits_en, benefits_kn,
          procedure_en, procedure_kn, official_link
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        nameEn,
        cleanText(req.body?.name_kn, 200) || nameEn,
        category,
        purposeEn,
        cleanText(req.body?.purpose_kn, 500) || purposeEn,
        eligibilityEn || 'Refer official scheme guidelines.',
        cleanText(req.body?.eligibility_kn, 400) || eligibilityEn || 'ಅಧಿಕೃತ ಯೋಜನೆ ನಿಯಮಗಳನ್ನು ನೋಡಿ.',
        benefitsEn || 'Refer official scheme portal.',
        cleanText(req.body?.benefits_kn, 400) || benefitsEn || 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ನೋಡಿ.',
        procedureEn || 'Apply via official government portal.',
        cleanText(req.body?.procedure_kn, 400) || procedureEn || 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
        safeLink
      );
    res.status(201).json({ message: 'Government scheme added.', id: Number(ins.lastInsertRowid) });
  });

  app.delete('/api/admin/schemes/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid scheme ID.' });
      return;
    }
    db.prepare(`DELETE FROM schemes WHERE id = ?`).run(id);
    res.json({ message: 'Government scheme deleted.' });
  });

  // Vite Dev Middleware or Static Production Build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`GramConnect full-stack server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start GramConnect server:', err);
  process.exit(1);
});
