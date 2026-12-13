-- Pothole Tracker Web — Cloudflare D1 (SQLite) Schema
-- Pothole reports use Severity: High, Medium, Low.
-- Contractors/Companies use PSI Grades: AAA, AA, A, BBB, BB, B, CCC, CC, C.

CREATE TABLE IF NOT EXISTS contractors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  rating TEXT NOT NULL DEFAULT 'A',
  score REAL NOT NULL DEFAULT 85.0,
  active_segments INTEGER NOT NULL DEFAULT 0,
  avg_resolution_days REAL NOT NULL DEFAULT 3.5,
  contact_email TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS road_segments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  contractor_id TEXT NOT NULL REFERENCES contractors(id) ON DELETE CASCADE,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  radius_km REAL NOT NULL DEFAULT 2.5,
  rating TEXT NOT NULL DEFAULT 'A'
);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'Reported' CHECK (status IN ('Reported', 'Verified', 'Scheduled', 'Fixed')),
  severity TEXT NOT NULL DEFAULT 'Medium' CHECK (severity IN ('High', 'Medium', 'Low')),
  psi REAL NOT NULL DEFAULT 0,
  low_count INTEGER NOT NULL DEFAULT 0,
  medium_count INTEGER NOT NULL DEFAULT 0,
  high_count INTEGER NOT NULL DEFAULT 0,
  is_road INTEGER NOT NULL DEFAULT 1,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  address TEXT NOT NULL,
  note TEXT,
  image_key TEXT,
  contractor_id TEXT REFERENCES contractors(id),
  segment_id TEXT REFERENCES road_segments(id),
  upvotes INTEGER NOT NULL DEFAULT 1,
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  verified_at TEXT,
  scheduled_at TEXT,
  resolved_at TEXT
);

-- Contact info is stored separately from public report data
CREATE TABLE IF NOT EXISTS report_contacts (
  report_id TEXT PRIMARY KEY REFERENCES reports(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS report_timeline (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id TEXT NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  title TEXT NOT NULL,
  detail TEXT,
  actor TEXT NOT NULL DEFAULT 'system',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rate_limits (
  ip_hash TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  email TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_severity ON reports(severity);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_contractor ON reports(contractor_id);
CREATE INDEX IF NOT EXISTS idx_reports_geo ON reports(lat, lng);
CREATE INDEX IF NOT EXISTS idx_timeline_report ON report_timeline(report_id, created_at ASC);
