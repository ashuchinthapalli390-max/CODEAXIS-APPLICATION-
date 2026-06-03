/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import { Application, DashboardStats } from '../types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

interface AuditLog {
  id: string;
  application_id: string;
  action: string;
  old_value?: any;
  new_value?: any;
  admin_note?: string;
  created_at: string;
}

interface DBStructure {
  applications: Application[];
  audit_logs: AuditLog[];
}

// --- MYSQL INFRASTRUCTURE ---
let pool: mysql.Pool | null = null;
let schemaChecked = false;

// Lazy initialization helper for MySQL Connection Pool
export async function getPool(): Promise<mysql.Pool | null> {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error('\n=======================================================\n' +
                  'DATABASE_URL is missing. Add it in .env.local or Vercel Environment Variables.\n' +
                  '=======================================================\n');
    return null;
  }

  if (!pool) {
    try {
      pool = mysql.createPool({
        uri: dbUrl,
        connectionLimit: 10,
        enableKeepAlive: true,
        keepAliveInitialDelay: 0
      });
    } catch (err) {
      console.error('Failed to create MySQL pool:', err);
      return null;
    }
  }

  if (pool && !schemaChecked) {
    try {
      schemaChecked = true;
      const conn = await pool.getConnection();
      try {
        await conn.query(`
          CREATE TABLE IF NOT EXISTS applications (
            id VARCHAR(100) PRIMARY KEY,
            reference_id VARCHAR(100),
            full_name VARCHAR(255) NOT NULL,
            date_of_birth VARCHAR(50),
            email VARCHAR(255) NOT NULL,
            phone_number VARCHAR(100),
            whatsapp_number VARCHAR(100),
            discord_username VARCHAR(100),
            city_state VARCHAR(255),
            college_name VARCHAR(255),
            course VARCHAR(255),
            branch VARCHAR(255),
            academic_year VARCHAR(100),
            semester VARCHAR(100),
            roll_number VARCHAR(100),
            github_link VARCHAR(500),
            portfolio_link VARCHAR(500),
            linkedin_link VARCHAR(500),
            coding_level VARCHAR(100),
            device_status VARCHAR(100),
            daily_availability VARCHAR(100),
            module_readiness VARCHAR(100),
            project_experience VARCHAR(100),
            future_build_goal TEXT,
            join_reason TEXT,
            selection_reason TEXT,
            mindset_answers TEXT,
            coding_awareness_answers TEXT,
            written_answers TEXT,
            agreements TEXT,
            total_score INT,
            mindset_score INT,
            coding_awareness_score INT,
            profile_completion_score INT,
            written_quality_score INT,
            auto_status VARCHAR(50),
            manual_status VARCHAR(50),
            admin_notes TEXT,
            duplicate_warning BOOLEAN,
            duplicate_reason VARCHAR(255),
            created_at VARCHAR(100),
            updated_at VARCHAR(100)
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        // Safe alter-table block for existing tables migrating to reference_id
        try {
          await conn.query(`ALTER TABLE applications ADD COLUMN reference_id VARCHAR(100) AFTER id`);
        } catch (alterErr) {
          // Swallow duplicate column error, column likely already exists
        }

        await conn.query(`
          CREATE TABLE IF NOT EXISTS audit_logs (
            id VARCHAR(100) PRIMARY KEY,
            application_id VARCHAR(100),
            action VARCHAR(100),
            old_value TEXT,
            new_value TEXT,
            created_at VARCHAR(100)
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);
      } finally {
        conn.release();
      }
    } catch (schemaErr) {
      console.error('Error executing MySQL schema check:', schemaErr);
    }
  }

  return pool;
}

// --- JSON FALLBACK STORAGE WORKSPACE ---
function ensureDB() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial: DBStructure = {
      applications: [],
      audit_logs: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

export function loadDB(): DBStructure {
  ensureDB();
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    console.error('Error loading local database:', err);
    return { applications: [], audit_logs: [] };
  }
}

export function saveDB(db: DBStructure) {
  ensureDB();
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving local database:', err);
  }
}

// --- PUBLIC METHODS WITH ASYNC SUPPORT (PROMOTES REAL INTEGRATIONS) ---

// Helper to convert row database representation to type Application
function mapRowToApplication(row: any): Application {
  return {
    ...row,
    duplicate_warning: !!row.duplicate_warning,
    mindset_answers: typeof row.mindset_answers === 'string' ? JSON.parse(row.mindset_answers) : row.mindset_answers,
    coding_awareness_answers: typeof row.coding_awareness_answers === 'string' ? JSON.parse(row.coding_awareness_answers) : row.coding_awareness_answers,
    written_answers: typeof row.written_answers === 'string' ? JSON.parse(row.written_answers) : row.written_answers,
    agreements: typeof row.agreements === 'string' ? JSON.parse(row.agreements) : row.agreements,
  };
}

// Check for duplicates
export async function checkDuplicates(
  email: string, 
  phone: string, 
  whatsapp: string, 
  roll: string, 
  excludeId?: string
): Promise<{ isDuplicate: boolean; reason?: string }> {
  const mysqlPool = await getPool();
  if (mysqlPool) {
    try {
      const emailLower = email.toLowerCase().trim();
      const rollLower = roll.toLowerCase().trim();
      const phoneClean = phone.trim();
      const whatsappClean = whatsapp.trim();

      let query = `
        SELECT id, email, phone_number, whatsapp_number, roll_number 
        FROM applications 
        WHERE (LOWER(email) = ? OR phone_number = ? OR whatsapp_number = ? OR LOWER(roll_number) = ?)
      `;
      const params = [emailLower, phoneClean, whatsappClean, rollLower];
      if (excludeId) {
        query += ' AND id != ?';
        params.push(excludeId);
      }

      const [rows]: [any[], any] = await mysqlPool.query(query, params);
      if (rows.length > 0) {
        const reasons: string[] = [];
        const app = rows[0];
        if (app.email.toLowerCase().trim() === emailLower) reasons.push('Same email');
        if (app.phone_number.trim() === phoneClean) reasons.push('Same phone number');
        if (app.whatsapp_number.trim() === whatsappClean) reasons.push('Same WhatsApp number');
        if (app.roll_number.toLowerCase().trim() === rollLower) reasons.push('Same roll number');
        return { isDuplicate: true, reason: reasons.join(', ') };
      }
      return { isDuplicate: false };
    } catch (err) {
      console.error('MySQL duplicate check error, checking fallback:', err);
    }
  }

  // Fallback to JSON Database
  const db = loadDB();
  const emailLower = email.toLowerCase().trim();
  const rollLower = roll.toLowerCase().trim();
  const phoneClean = phone.trim();
  const whatsappClean = whatsapp.trim();

  const reasons: string[] = [];
  const found = db.applications.find(app => {
    if (excludeId && app.id === excludeId) return false;

    let match = false;
    if (app.email.toLowerCase().trim() === emailLower) {
      reasons.push('Same email');
      match = true;
    }
    if (app.phone_number.trim() === phoneClean) {
      reasons.push('Same phone number');
      match = true;
    }
    if (app.whatsapp_number.trim() === whatsappClean) {
      reasons.push('Same WhatsApp number');
      match = true;
    }
    if (app.roll_number.toLowerCase().trim() === rollLower) {
      reasons.push('Same roll number');
      match = true;
    }
    return match;
  });

  if (found) {
    return { isDuplicate: true, reason: Array.from(new Set(reasons)).join(', ') };
  }
  return { isDuplicate: false };
}

// Add Application
export async function insertApplication(app: Application): Promise<Application> {
  const dupCheck = await checkDuplicates(app.email, app.phone_number, app.whatsapp_number, app.roll_number);
  app.duplicate_warning = dupCheck.isDuplicate;
  app.duplicate_reason = dupCheck.reason;

  const mysqlPool = await getPool();
  if (mysqlPool) {
    try {
      const query = `
        INSERT INTO applications (
          id, reference_id, full_name, date_of_birth, email, phone_number, whatsapp_number, 
          discord_username, city_state, college_name, course, branch, academic_year, 
          semester, roll_number, github_link, portfolio_link, linkedin_link, coding_level, 
          device_status, daily_availability, module_readiness, project_experience, 
          future_build_goal, join_reason, selection_reason, mindset_answers, 
          coding_awareness_answers, written_answers, agreements, total_score, 
          mindset_score, coding_awareness_score, profile_completion_score, 
          written_quality_score, auto_status, manual_status, admin_notes, 
          duplicate_warning, duplicate_reason, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      await mysqlPool.query(query, [
        app.id, app.reference_id || '', app.full_name, app.date_of_birth, app.email, app.phone_number, app.whatsapp_number,
        app.discord_username, app.city_state, app.college_name, app.course, app.branch, app.academic_year,
        app.semester, app.roll_number, app.github_link || '', app.portfolio_link || '', app.linkedin_link || '', app.coding_level,
        app.device_status, app.daily_availability, app.module_readiness, app.project_experience,
        app.future_build_goal, app.join_reason, app.selection_reason,
        JSON.stringify(app.mindset_answers),
        JSON.stringify(app.coding_awareness_answers),
        JSON.stringify(app.written_answers),
        JSON.stringify(app.agreements),
        app.total_score, app.mindset_score, app.coding_awareness_score, app.profile_completion_score,
        app.written_quality_score, app.auto_status, app.manual_status, app.admin_notes || '',
        app.duplicate_warning ? 1 : 0, app.duplicate_reason || '', app.created_at, app.updated_at
      ]);
      return app;
    } catch (err) {
      console.error('MySQL insertApplication error, saving fallback:', err);
    }
  }

  // Fallback
  const db = loadDB();
  db.applications.push(app);
  saveDB(db);
  return app;
}

// Update Application (Status, Notes, etc.)
export async function updateApplication(
  id: string, 
  manual_status?: string, 
  admin_notes?: string
): Promise<Application | null> {
  const mysqlPool = await getPool();
  if (mysqlPool) {
    try {
      // Fetch old values first for audit log
      const [rows]: [any[], any] = await mysqlPool.query('SELECT manual_status, admin_notes FROM applications WHERE id = ?', [id]);
      if (rows.length === 0) return null;

      const appOld = rows[0];
      const oldVal = { manual_status: appOld.manual_status, admin_notes: appOld.admin_notes };
      const updateTime = new Date().toISOString();

      let query = 'UPDATE applications SET updated_at = ?';
      const params: any[] = [updateTime];

      if (manual_status) {
        query += ', manual_status = ?';
        params.push(manual_status);
      }
      if (admin_notes !== undefined) {
        query += ', admin_notes = ?';
        params.push(admin_notes);
      }
      query += ' WHERE id = ?';
      params.push(id);

      await mysqlPool.query(query, params);

      // Audit Log insertion
      const logId = 'log_' + Math.random().toString(36).substring(2, 11);
      const newVal = { manual_status: manual_status || appOld.manual_status, admin_notes: admin_notes !== undefined ? admin_notes : appOld.admin_notes };
      
      await mysqlPool.query(
        'INSERT INTO audit_logs (id, application_id, action, old_value, new_value, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [logId, id, 'status_notes_update', JSON.stringify(oldVal), JSON.stringify(newVal), updateTime]
      );

      // Fetch fresh updated record
      const [newRows]: [any[], any] = await mysqlPool.query('SELECT * FROM applications WHERE id = ?', [id]);
      return mapRowToApplication(newRows[0]);
    } catch (err) {
      console.error('MySQL updateApplication error, falling back:', err);
    }
  }

  // Fallback
  const db = loadDB();
  const idx = db.applications.findIndex(a => a.id === id);
  if (idx === -1) return null;

  const app = db.applications[idx];
  const oldVal = { manual_status: app.manual_status, admin_notes: app.admin_notes };

  if (manual_status) {
    app.manual_status = manual_status as any;
  }
  if (admin_notes !== undefined) {
    app.admin_notes = admin_notes;
  }
  app.updated_at = new Date().toISOString();

  const log: AuditLog = {
    id: Math.random().toString(36).substring(2, 11),
    application_id: id,
    action: 'status_notes_update',
    old_value: oldVal,
    new_value: { manual_status: app.manual_status, admin_notes: app.admin_notes },
    created_at: new Date().toISOString()
  };
  
  db.audit_logs.push(log);
  db.applications[idx] = app;
  saveDB(db);

  return app;
}

// Delete Applications in bulk
export async function deleteApplications(ids: string[]): Promise<boolean> {
  const mysqlPool = await getPool();
  if (mysqlPool) {
    try {
      await mysqlPool.query('DELETE FROM audit_logs WHERE application_id IN (?)', [ids]);
      const [result]: any = await mysqlPool.query('DELETE FROM applications WHERE id IN (?)', [ids]);
      return result.affectedRows > 0;
    } catch (err) {
      console.error('MySQL deleteApplications error, falling back:', err);
    }
  }

  // Fallback
  const db = loadDB();
  const oldLength = db.applications.length;
  db.applications = db.applications.filter(app => !ids.includes(app.id));
  db.audit_logs = db.audit_logs.filter(log => !ids.includes(log.application_id));
  saveDB(db);
  return db.applications.length < oldLength;
}

// Find applications with filtering / search / sorting
export async function getApplicationsList(query: {
  search?: string;
  status?: string;
  sort?: string;
}): Promise<Application[]> {
  const mysqlPool = await getPool();
  if (mysqlPool) {
    try {
      let sql = 'SELECT * FROM applications WHERE 1=1';
      const params: any[] = [];

      if (query.search) {
        const term = `%${query.search.toLowerCase().trim()}%`;
        sql += ` AND (LOWER(full_name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(discord_username) LIKE ? OR phone_number LIKE ? OR whatsapp_number LIKE ? OR LOWER(roll_number) LIKE ? OR LOWER(college_name) LIKE ? OR LOWER(city_state) LIKE ?)`;
        params.push(term, term, term, term, term, term, term, term);
      }

      if (query.status && query.status !== 'All') {
        if (query.status === 'Duplicates Only') {
          sql += ' AND duplicate_warning = 1';
        } else {
          sql += ' AND (manual_status = ? OR auto_status = ?)';
          params.push(query.status, query.status);
        }
      }

      if (query.sort === 'highest_score') {
        sql += ' ORDER BY total_score DESC';
      } else if (query.sort === 'lowest_score') {
        sql += ' ORDER BY total_score ASC';
      } else if (query.sort === 'oldest_first') {
        sql += ' ORDER BY created_at ASC';
      } else {
        sql += ' ORDER BY created_at DESC';
      }

      const [rows]: [any[], any] = await mysqlPool.query(sql, params);
      return rows.map(mapRowToApplication);
    } catch (err) {
      console.error('MySQL getApplicationsList error, falling back:', err);
    }
  }

  // Fallback
  const db = loadDB();
  let list = [...db.applications];

  if (query.search) {
    const term = query.search.toLowerCase().trim();
    list = list.filter(app => 
      app.full_name.toLowerCase().includes(term) ||
      app.email.toLowerCase().includes(term) ||
      app.discord_username.toLowerCase().includes(term) ||
      app.phone_number.includes(term) ||
      app.whatsapp_number.includes(term) ||
      app.roll_number.toLowerCase().includes(term) ||
      app.college_name.toLowerCase().includes(term) ||
      app.city_state.toLowerCase().includes(term)
    );
  }

  if (query.status && query.status !== 'All') {
    if (query.status === 'Duplicates Only') {
      list = list.filter(app => app.duplicate_warning);
    } else {
      list = list.filter(app => app.manual_status === query.status || app.auto_status === query.status);
    }
  }

  if (query.sort === 'highest_score') {
    list.sort((a, b) => b.total_score - a.total_score);
  } else if (query.sort === 'lowest_score') {
    list.sort((a, b) => a.total_score - b.total_score);
  } else if (query.sort === 'oldest_first') {
    list.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  } else {
    list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  return list;
}

// Get Dashboard Stats
export async function getDashboardStats(): Promise<DashboardStats> {
  const mysqlPool = await getPool();
  if (mysqlPool) {
    try {
      const [rows]: [any[], any] = await mysqlPool.query(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN manual_status = 'Selected' THEN 1 ELSE 0 END) as autoSelected,
          SUM(CASE WHEN manual_status = 'Strong Shortlist' THEN 1 ELSE 0 END) as strongShortlist,
          SUM(CASE WHEN manual_status = 'Pending Review' THEN 1 ELSE 0 END) as pendingReview,
          SUM(CASE WHEN manual_status = 'Low Priority Review' THEN 1 ELSE 0 END) as lowPriorityReview,
          SUM(CASE WHEN manual_status = 'Rejected' THEN 1 ELSE 0 END) as rejected,
          SUM(CASE WHEN duplicate_warning = 1 THEN 1 ELSE 0 END) as duplicates
        FROM applications
      `);

      const stats = rows[0];
      return {
        total: Number(stats.total || 0),
        autoSelected: Number(stats.autoSelected || 0),
        strongShortlist: Number(stats.strongShortlist || 0),
        pendingReview: Number(stats.pendingReview || 0),
        lowPriorityReview: Number(stats.lowPriorityReview || 0),
        rejected: Number(stats.rejected || 0),
        duplicates: Number(stats.duplicates || 0)
      };
    } catch (err) {
      console.error('MySQL getDashboardStats error, falling back:', err);
    }
  }

  // Fallback
  const db = loadDB();
  const apps = db.applications;

  let autoSelected = 0;
  let strongShortlist = 0;
  let pendingReview = 0;
  let lowPriorityReview = 0;
  let rejected = 0;
  let duplicates = 0;

  apps.forEach(app => {
    if (app.duplicate_warning) duplicates++;
    
    const stat = app.manual_status;
    if (stat === 'Selected') autoSelected++;
    else if (stat === 'Strong Shortlist') strongShortlist++;
    else if (stat === 'Pending Review') pendingReview++;
    else if (stat === 'Low Priority Review') {
      lowPriorityReview++;
    }
    else if (stat === 'Rejected') rejected++;
  });

  return {
    total: apps.length,
    autoSelected,
    strongShortlist,
    pendingReview,
    lowPriorityReview,
    rejected,
    duplicates
  };
}
