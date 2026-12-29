import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const INSTANCE_DIR = path.resolve(process.cwd(), 'instance');
if (!fs.existsSync(INSTANCE_DIR)) {
  fs.mkdirSync(INSTANCE_DIR, { recursive: true });
}

export const DB_PATH = path.join(INSTANCE_DIR, 'gramconnect.db');
export const db = new DatabaseSync(DB_PATH);

export function initDatabase(): void {
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      mobile TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      village TEXT NOT NULL,
      user_category TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      csrf_token TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name_en TEXT NOT NULL,
      name_kn TEXT NOT NULL,
      description_en TEXT NOT NULL,
      description_kn TEXT NOT NULL,
      eligibility_en TEXT NOT NULL,
      eligibility_kn TEXT NOT NULL,
      level TEXT NOT NULL,
      duration_en TEXT NOT NULL,
      duration_kn TEXT NOT NULL,
      skills_gained_en TEXT NOT NULL,
      skills_gained_kn TEXT NOT NULL,
      career_paths_en TEXT NOT NULL,
      career_paths_kn TEXT NOT NULL,
      image_key TEXT NOT NULL,
      is_sample_duration INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS training_centres (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name_en TEXT NOT NULL,
      name_kn TEXT NOT NULL,
      courses_en TEXT NOT NULL,
      courses_kn TEXT NOT NULL,
      category TEXT NOT NULL,
      location_en TEXT NOT NULL,
      location_kn TEXT NOT NULL,
      contact_info TEXT NOT NULL,
      duration_en TEXT NOT NULL,
      duration_kn TEXT NOT NULL,
      fees_en TEXT NOT NULL,
      fees_kn TEXT NOT NULL,
      eligibility_en TEXT NOT NULL,
      eligibility_kn TEXT NOT NULL,
      verification_status TEXT NOT NULL,
      is_sample INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title_en TEXT NOT NULL,
      title_kn TEXT NOT NULL,
      employer_en TEXT NOT NULL,
      employer_kn TEXT NOT NULL,
      category TEXT NOT NULL,
      location_en TEXT NOT NULL,
      location_kn TEXT NOT NULL,
      qualification_en TEXT NOT NULL,
      qualification_kn TEXT NOT NULL,
      eligibility_en TEXT NOT NULL,
      eligibility_kn TEXT NOT NULL,
      deadline TEXT,
      is_deadline_verified INTEGER NOT NULL DEFAULT 0,
      instructions_en TEXT NOT NULL,
      instructions_kn TEXT NOT NULL,
      official_link TEXT NOT NULL,
      is_sample INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS saved_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      job_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, job_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS schemes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name_en TEXT NOT NULL,
      name_kn TEXT NOT NULL,
      category TEXT NOT NULL,
      purpose_en TEXT NOT NULL,
      purpose_kn TEXT NOT NULL,
      eligibility_en TEXT NOT NULL,
      eligibility_kn TEXT NOT NULL,
      benefits_en TEXT NOT NULL,
      benefits_kn TEXT NOT NULL,
      procedure_en TEXT NOT NULL,
      procedure_kn TEXT NOT NULL,
      official_link TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS opportunities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title_en TEXT NOT NULL,
      title_kn TEXT NOT NULL,
      category TEXT NOT NULL,
      summary_en TEXT NOT NULL,
      summary_kn TEXT NOT NULL,
      location_en TEXT NOT NULL,
      location_kn TEXT NOT NULL,
      verification_label TEXT NOT NULL,
      official_link TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      full_name TEXT NOT NULL,
      contact TEXT NOT NULL,
      village TEXT NOT NULL,
      category TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      admin_note TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );
  `);
}
