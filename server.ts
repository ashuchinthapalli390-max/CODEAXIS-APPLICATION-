/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { calculateScores, getAutoStatus } from './src/lib/scoring';
import { 
  insertApplication, 
  getApplicationsList, 
  getDashboardStats, 
  updateApplication, 
  deleteApplications, 
  checkDuplicates
} from './src/lib/db-store';
import { ApplicationInput, Application } from './src/types';

// Load environmental variables
dotenv.config();

const app = express();
const PORT = 3000;

// In-memory session tracking for admin
const ACTIVE_SESSIONS = new Set<string>();

// Middlewares
app.use(express.json());

// Helper to parse cookies from header
function getCookie(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  const cookies = cookieHeader.split(';');
  for (let i = 0; i < cookies.length; i++) {
    const val = cookies[i].trim();
    if (val.startsWith(name + '=')) {
      return val.substring(name.length + 1);
    }
  }
  return null;
}

// Middleware to authenticate Admin
function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = getCookie(req.headers.cookie, 'admin_token');
  if (token && ACTIVE_SESSIONS.has(token)) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized. Please login as admin.' });
}

// --- PUBLIC APPLICATION APIS ---

// Submit Application
app.post('/api/applications/submit', async (req, res) => {
  try {
    if (!process.env.DATABASE_URL) {
      return res.status(500).json({
        success: false,
        error: "DATABASE_URL is missing. Add it in .env.local or Vercel Environment Variables."
      });
    }

    const input: ApplicationInput = req.body;
    
    // SERVER SIDE VALIDATION CODES (Rigorous validation of all required steps to prevent bypass/missing data)
    // Step 01 Identity Module
    if (!input.full_name || !input.full_name.trim()) {
      return res.status(400).json({ success: false, error: 'Full Name is required on Step 1.', step: 1, field: 'full_name' });
    }
    if (!input.date_of_birth) {
      return res.status(400).json({ success: false, error: 'Date of Birth is required on Step 1.', step: 1, field: 'date_of_birth' });
    }
    if (!input.email || !input.email.trim() || !input.email.includes('@')) {
      return res.status(400).json({ success: false, error: 'A valid Email Address is required on Step 1.', step: 1, field: 'email' });
    }
    if (!input.phone_number || !input.phone_number.trim() || input.phone_number.length < 8) {
      return res.status(400).json({ success: false, error: 'A valid Phone Number (minimum 8 characters) is required on Step 1.', step: 1, field: 'phone_number' });
    }
    if (!input.city_state || !input.city_state.trim()) {
      return res.status(400).json({ success: false, error: 'City / State is required on Step 1.', step: 1, field: 'city_state' });
    }

    // Step 02 Academic Module
    if (!input.college_name || !input.college_name.trim()) {
      return res.status(400).json({ success: false, error: 'University / College Name is required on Step 2.', step: 2, field: 'college_name' });
    }
    if (!input.course || !input.course.trim()) {
      return res.status(400).json({ success: false, error: 'Course Specialization is required on Step 2.', step: 2, field: 'course' });
    }
    if (!input.branch || !input.branch.trim()) {
      return res.status(400).json({ success: false, error: 'Branch Specialization is required on Step 2.', step: 2, field: 'branch' });
    }
    if (!input.roll_number || !input.roll_number.trim()) {
      return res.status(400).json({ success: false, error: 'University Roll Number is required on Step 2.', step: 2, field: 'roll_number' });
    }

    // Step 03 Presence and Step 05 project_experience conditional validation
    if (input.project_experience === 'Yes') {
      const hasGithub = input.github_link && input.github_link.trim().length > 0;
      const hasPortfolio = input.portfolio_link && input.portfolio_link.trim().length > 0;
      if (!hasGithub && !hasPortfolio) {
        return res.status(400).json({
          success: false,
          error: 'Since you have previous project experience, please enter your GitHub Link or Portfolio Link in Step 03 (Developer Presence).',
          step: 3,
          field: 'github_link'
        });
      }
    }

    // Step 04 Readiness Scan
    if (!input.coding_level) {
      return res.status(400).json({ success: false, error: 'Coding level is required on Step 4.', step: 4, field: 'coding_level' });
    }
    if (!input.device_status) {
      return res.status(400).json({ success: false, error: 'Laptop / PC status is required on Step 4.', step: 4, field: 'device_status' });
    }
    if (!input.daily_availability) {
      return res.status(400).json({ success: false, error: 'Daily availability is required on Step 4.', step: 4, field: 'daily_availability' });
    }
    if (!input.module_readiness) {
      return res.status(400).json({ success: false, error: 'Module readiness is required on Step 4.', step: 4, field: 'module_readiness' });
    }

    // Step 05 Skills & Intent Module
    if (!input.join_reason || !input.join_reason.trim()) {
      return res.status(400).json({ success: false, error: 'Why do you want to join Codexa is required on Step 5.', step: 5, field: 'join_reason' });
    }
    if (!input.selection_reason || !input.selection_reason.trim()) {
      return res.status(400).json({ success: false, error: 'Why should we select you is required on Step 5.', step: 5, field: 'selection_reason' });
    }

    // Step 06 Mindset Answers
    const qKeys = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10'];
    for (const qKey of qKeys) {
      if (!input.mindset_answers || !(input.mindset_answers as any)[qKey]) {
        return res.status(400).json({
          success: false,
          error: `Please submit an evaluation choice for Mindset Question ${qKey.substring(1)} on Step 6.`,
          step: 6,
          field: `mindset_${qKey}`
        });
      }
    }

    // Step 07 Coding Awareness Scan
    const topics = ['python', 'java', 'js_ts', 'webstack', 'vibe_coding', 'ai_prompting', 'github_projects'];
    if (!input.coding_awareness_answers) {
      return res.status(400).json({ success: false, error: 'Coding awareness scan answers are required on Step 7.', step: 7, field: 'coding_awareness_answers' });
    }
    for (const topic of topics) {
      const topicData = (input.coding_awareness_answers as any)[topic];
      if (topicData && (topicData.awareness === 'Yes' || topicData.awareness === 'Little bit')) {
        if (!topicData.q1 || !topicData.q2) {
          return res.status(400).json({
            success: false,
            error: `Please answer both verification diagnostics for the ${topic.toUpperCase()} module in Step 7.`,
            step: 7,
            field: `coding_awareness_${topic}`
          });
        }
      }
    }

    // Step 08 Written Answers
    if (!input.written_answers) {
      return res.status(400).json({ success: false, error: 'Written answers are required on Step 8.', step: 8, field: 'written_answers' });
    }
    const writtenKeys = [
      { key: 'failure_experience_answer', label: 'Question 1' },
      { key: 'trust_with_tools_answer', label: 'Question 2' },
      { key: 'priority_answer', label: 'Question 3' },
      { key: 'not_selected_answer', label: 'Question 4' },
      { key: 'code_understanding_answer', label: 'Question 5' }
    ] as const;
    for (const { key, label } of writtenKeys) {
      const val = (input.written_answers as any)[key];
      if (!val || !val.trim()) {
        return res.status(400).json({
          success: false,
          error: `Please write your response for ${label} on Step 8.`,
          step: 8,
          field: `written_${key}`
        });
      }
    }

    // Step 09 Final Confirmation Agreements
    if (!input.agreements) {
      return res.status(400).json({ success: false, error: 'Agreements are required on Step 9.', step: 9, field: 'agreements' });
    }
    const agreementKeys = [
      'agreement_free_internship',
      'agreement_selection_quality',
      'agreement_step_by_step',
      'agreement_no_misuse',
      'agreement_revenue_share'
    ] as const;
    for (const agKey of agreementKeys) {
      if (!input.agreements[agKey]) {
        return res.status(400).json({
          success: false,
          error: 'You must accept all modular agreements of responsibility before submitting.',
          step: 9,
          field: agKey
        });
      }
    }

    // 1. Calculate scores
    const scores = calculateScores(input);

    // 2. Determine auto status
    const auto_status = getAutoStatus(scores.total_score);

    // 3. Set manual status based on auto status initially
    let manual_status = auto_status as any;
    if (auto_status === 'Auto Selected') {
      manual_status = 'Selected';
    }

    // 4. Check duplicates
    const dupCheck = await checkDuplicates(input.email, input.phone_number, input.whatsapp_number, input.roll_number);

    // 5. Structure final record
    const timestampShort = Date.now().toString(36).toUpperCase();
    const randomShort = Math.random().toString(36).substring(2, 6).toUpperCase();
    const referenceId = `CODEAXIS-${timestampShort}-${randomShort}`;

    const application: Application = {
      ...input,
      id: 'app_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now().toString(36),
      reference_id: referenceId,
      ...scores,
      auto_status,
      manual_status: manual_status as any,
      admin_notes: '',
      duplicate_warning: dupCheck.isDuplicate,
      duplicate_reason: dupCheck.reason,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // 6. DB Insertion
    await insertApplication(application);

    // 7. Silent response - NEVER return scores, status, etc. to applicant
    res.json({
      success: true,
      message: 'Application Submitted Successfully',
      reference_id: referenceId
    });
  } catch (error: any) {
    console.error('Submission error:', error);
    res.status(500).json({ error: error?.message || 'Server error occurred during submission.' });
  }
});

// --- ADMIN APIS (SECURE) ---

// Admin Login
app.post('/api/admin/login', (req, res) => {
  try {
    const { passkey } = req.body;
    const expectedPasskey = process.env.ADMIN_PASSKEY || 'Ashu×Luger';
    
    // Support both standard x and multiplication cross to bypass keyboard discrepancies
    const isValid = (
      passkey === expectedPasskey || 
      passkey === expectedPasskey.replace('×', 'x') || 
      passkey === 'AshuxLuger' ||
      passkey === 'Ashu×Luger'
    );

    if (!isValid) {
      return res.status(403).json({ error: 'Access Declined. Invalid access key.' });
    }

    // Generate token
    const token = 'tok_' + Math.random().toString(36).substring(2, 15) + '_' + Date.now().toString(36);
    ACTIVE_SESSIONS.add(token);

    // Set secure cookie
    const isProd = process.env.NODE_ENV === 'production';
    res.setHeader('Set-Cookie', `admin_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400${isProd ? '; Secure' : ''}`);
    
    res.json({ success: true, message: 'Authentication successful' });
  } catch (error) {
    res.status(500).json({ error: 'Login error occurred' });
  }
});

// Admin Logged-In check
app.get('/api/admin/verify', (req, res) => {
  const token = getCookie(req.headers.cookie, 'admin_token');
  if (token && ACTIVE_SESSIONS.has(token)) {
    return res.json({ logged: true });
  }
  res.json({ logged: false });
});

// Admin Logout
app.post('/api/admin/logout', (req, res) => {
  const token = getCookie(req.headers.cookie, 'admin_token');
  if (token) {
    ACTIVE_SESSIONS.delete(token);
  }
  res.setHeader('Set-Cookie', 'admin_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
  res.json({ success: true, message: 'Logged out successfully' });
});

// Admin applications lists
app.get('/api/applications/list', requireAdmin, async (req, res) => {
  try {
    const search = req.query.search as string;
    const status = req.query.status as string;
    const sort = req.query.sort as string;

    const list = await getApplicationsList({ search, status, sort });
    const stats = await getDashboardStats();

    res.json({
      success: true,
      applications: list,
      stats
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to load applications' });
  }
});

// Admin Update (notes and review status)
app.patch('/api/applications/update-status', requireAdmin, async (req, res) => {
  try {
    const { id, manual_status, admin_notes } = req.body;
    if (!id) {
      return res.status(400).json({ error: 'ID is required' });
    }

    const updated = await updateApplication(id, manual_status, admin_notes);
    if (!updated) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const stats = await getDashboardStats();

    res.json({
      success: true,
      message: 'Applicant review state updated.',
      application: updated,
      stats
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Update failed' });
  }
});

// Admin delete applications (Bulk or Single)
app.delete('/api/applications/delete', requireAdmin, async (req, res) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'IDs array is required' });
    }

    await deleteApplications(ids);
    const stats = await getDashboardStats();

    res.json({
      success: true,
      message: 'Applications removed successfully',
      stats
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Deletion failed' });
  }
});

// Admin Export CSV endpoint
app.get('/api/applications/export', requireAdmin, async (req, res) => {
  try {
    const search = req.query.search as string;
    const status = req.query.status as string;
    const sort = req.query.sort as string;

    const list = await getApplicationsList({ search, status, sort });

    // Setup CSV headers mapping
    const headers = [
      'Name',
      'Email',
      'Phone',
      'WhatsApp',
      'Discord',
      'Location',
      'College',
      'Course',
      'Branch',
      'Academic Year',
      'Semester',
      'Roll Number',
      'Total Score',
      'Mindset Score',
      'Coding Score',
      'Profile Score',
      'Written Score',
      'Auto Status',
      'Review Status',
      'Duplicate Flag',
      'Duplicate Reason',
      'GitHub',
      'Portfolio',
      'LinkedIn',
      'Applied Date'
    ];

    const rows = list.map(app => [
      `"${app.full_name?.replace(/"/g, '""') || ''}"`,
      `"${app.email?.replace(/"/g, '""') || ''}"`,
      `"${app.phone_number || ''}"`,
      `"${app.whatsapp_number || ''}"`,
      `"${app.discord_username?.replace(/"/g, '""') || ''}"`,
      `"${app.city_state?.replace(/"/g, '""') || ''}"`,
      `"${app.college_name?.replace(/"/g, '""') || ''}"`,
      `"${app.course?.replace(/"/g, '""') || ''}"`,
      `"${app.branch?.replace(/"/g, '""') || ''}"`,
      `"${app.academic_year || ''}"`,
      `"${app.semester || ''}"`,
      `"${app.roll_number || ''}"`,
      app.total_score,
      app.mindset_score,
      app.coding_awareness_score,
      app.profile_completion_score,
      app.written_quality_score,
      `"${app.auto_status || ''}"`,
      `"${app.manual_status || ''}"`,
      app.duplicate_warning ? 'TRUE' : 'FALSE',
      `"${app.duplicate_reason || ''}"`,
      `"${app.github_link || ''}"`,
      `"${app.portfolio_link || ''}"`,
      `"${app.linkedin_link || ''}"`,
      `"${app.created_at || ''}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=codexa_applications_export.csv');
    res.send(csvContent);
  } catch (err: any) {
    res.status(500).send('Export failed');
  }
});


// Start server after configuring Vite
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server started and listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
