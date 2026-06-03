/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { jsPDF } from 'jspdf';
import { Application, DashboardStats } from '../types';

// Helper to secure values and avoid empty/undefined crashes
function getVal(val: any, placeholder = 'Not Provided'): string {
  if (val === undefined || val === null || String(val).trim() === '') {
    return placeholder;
  }
  return String(val).trim();
}

// Draw a beautiful custom header
function drawHeader(doc: jsPDF, title: string, subtitle?: string): number {
  // Top thick colored bar
  doc.setFillColor(15, 23, 42); // slate-900 / dark aesthetic
  doc.rect(0, 0, 210, 35, 'F');

  // Title text
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('CODEXA / CODEAXIS', 15, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text(title.toUpperCase(), 15, 26);

  if (subtitle) {
    doc.setFontSize(8);
    doc.setTextColor(156, 163, 175);
    doc.text(subtitle, 140, 26, { align: 'right' });
  }

  // Draw timeline info or generated datetime
  const dateStr = new Date().toLocaleString();
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text(`DATE Generated: ${dateStr}`, 195, 18, { align: 'right' });

  return 45; // return starting Y coordinate for next section
}

// Draw footers with page numbering
function drawFooter(doc: jsPDF, pageNumber: number) {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Codexa Candidate Screening Ledger - Strict Confidentiality', 15, 287);
  doc.text(`Page ${pageNumber}`, 195, 287, { align: 'right' });
}

// Safe multi-page incrementer
function checkPageLimit(doc: jsPDF, currentY: number, neededSpace = 15, pageNumber = 1): { y: number, page: number } {
  if (currentY + neededSpace > 275) {
    drawFooter(doc, pageNumber);
    doc.addPage();
    // Re-draw header banner on subsequent pages
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 15, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text('CODEXA LEDGER SYSTEM - DATABASE EXTRACT', 15, 10);
    return { y: 25, page: pageNumber + 1 };
  }
  return { y: currentY, page: pageNumber };
}

// 1. Applicant PDF Receipt
export function generateApplicantPDF(app: Application) {
  const doc = new jsPDF();
  let y = drawHeader(doc, 'Official Application Submitted Confirmation', 'Portal Receipt');
  let page = 1;

  // Confirmation box
  doc.setFillColor(240, 253, 250); // Mint green-50
  doc.setDrawColor(20, 184, 166); // Teal-500
  doc.rect(15, y, 180, 25, 'FD');

  doc.setTextColor(15, 118, 110); // Teal-800
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('APPLICATION SUBMITTED SUCCESSFULLY! 🚀', 20, y + 8);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Your Journey has been recorded in the secure Codexa Ledger with unique Reference ID.`, 20, y + 15);
  doc.text(`Reference ID: ${getVal(app.reference_id || app.id)}`, 20, y + 20);

  y += 35;

  // Grid Info Drawer Helper
  const drawSecHeader = (title: string) => {
    doc.setFillColor(241, 245, 249); // slate-100
    doc.rect(15, y, 180, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text(title.toUpperCase(), 20, y + 5);
    y += 11;
  };

  const drawRow = (label1: string, val1: string, label2: string, val2: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139); // slate-500
    doc.text(label1, 15, y);
    doc.text(label2, 110, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    
    // Auto wrappers
    const t1 = doc.splitTextToSize(getVal(val1), 85);
    const t2 = doc.splitTextToSize(getVal(val2), 85);
    
    const lines = Math.max(t1.length, t2.length);
    for (let i = 0; i < lines; i++) {
      if (t1[i]) doc.text(t1[i], 15, y + 4 + i * 4.5);
      if (t2[i]) doc.text(t2[i], 110, y + 4 + i * 4.5);
    }
    
    y += 7 + (lines * 4.5);
  };

  // Section 1: Candidate Registry
  drawSecHeader('Candidate Identity Registry');
  drawRow('Full Name', app.full_name, 'Date of Birth', app.date_of_birth);
  drawRow('Primary Email Address', app.email, 'Primary Phone Number', app.phone_number);
  drawRow('WhatsApp Number', app.whatsapp_number, 'Discord Username', app.discord_username);
  drawRow('City / State Location', app.city_state, 'Date/Time of Submission', app.created_at ? new Date(app.created_at).toLocaleString() : 'N/A');

  y += 5;

  // Section 2: Academics
  drawSecHeader('Academic Credentials');
  drawRow('University / College Name', app.college_name, 'Course Specialization', app.course);
  drawRow('Branch / Minor', app.branch, 'Academic Year of Study', app.academic_year);
  drawRow('Active Semester', app.semester, 'University Roll Number', app.roll_number);

  y += 5;

  // Section 3: Tech Matrix
  drawSecHeader('Screening Diagnostic Attributes');
  drawRow('Current Coding Level', app.coding_level, 'Hardware Device Status', app.device_status);
  drawRow('Daily Availability Commitment', app.daily_availability, 'Project Experience', app.project_experience);

  y += 12;

  // Verification disclaimer
  doc.setLineWidth(0.3);
  doc.setDrawColor(226, 232, 240);
  doc.line(15, y, 195, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('IMPORTANT SECURITY DISCLOSURE:', 15, y);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  y += 4.5;
  doc.text('This PDF document acts purely as an application submission receipt from the Codexa / CodeAxis official application portal.', 15, y);
  y += 4;
  doc.text('It records your screen tests, eligibility checks, and written answers. It does NOT constitute a final selection call.', 15, y);
  y += 4;
  doc.text('Selected applicants will receive email notifications or Discord server links directly. Never share duplicate credentials.', 15, y);

  drawFooter(doc, page);
  doc.save(`CodeAxis-Application-Receipt-${getVal(app.reference_id || app.id)}.pdf`);
}

// 2. Admin Summary Report (All/Selected rows)
export function generateAdminApplicationsPDF(applicationsByQuery: Application[], stats: DashboardStats, filteredName = 'Matching Query') {
  const doc = new jsPDF();
  let page = 1;
  let y = drawHeader(doc, 'Administrative Applications Matrix Report', `Extraction Mode: ${filteredName}`);

  // Summary Metrics Widgets Row
  doc.setFillColor(248, 250, 252); // soft slate bg
  doc.rect(15, y, 180, 24, 'F');
  doc.setLineWidth(0.3);
  doc.setDrawColor(203, 213, 225);
  doc.rect(15, y, 180, 24, 'D');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  
  doc.text('TOTAL DEPOSITED', 20, y + 7);
  doc.text('AUTO SELECTED', 57, y + 7);
  doc.text('STRONG SHORTLIST', 90, y + 7);
  doc.text('PENDING REVIEW', 128, y + 7);
  doc.text('LOW PRIORITY', 162, y + 7);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(String(stats.total), 20, y + 16);
  doc.text(String(stats.autoSelected), 57, y + 16);
  doc.text(String(stats.strongShortlist), 90, y + 16);
  doc.text(String(stats.pendingReview), 128, y + 16);
  doc.text(String(stats.lowPriorityReview), 162, y + 16);

  y += 34;

  // Draw Table Headers
  doc.setFillColor(15, 23, 42); // deep primary color
  doc.rect(15, y, 180, 7, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  
  doc.text('REFERENCE ID', 17, y + 5);
  doc.text('FULL NAME', 52, y + 5);
  doc.text('COLLEGE & BRANCH', 92, y + 5);
  doc.text('ROLL #', 143, y + 5);
  doc.text('SCORE', 164, y + 5);
  doc.text('STATUS', 178, y + 5);

  y += 7;

  // Render Rows
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');
  let stripe = false;

  for (const app of applicationsByQuery) {
    // Page break checks
    const checked = checkPageLimit(doc, y, 12, page);
    y = checked.y;
    if (checked.page !== page) {
      page = checked.page;
      // Re-draw headers if page changed
      doc.setFillColor(15, 23, 42);
      doc.rect(15, y, 180, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      doc.text('REFERENCE ID', 17, y + 5);
      doc.text('FULL NAME', 52, y + 5);
      doc.text('COLLEGE & BRANCH', 92, y + 5);
      doc.text('ROLL #', 143, y + 5);
      doc.text('SCORE', 164, y + 5);
      doc.text('STATUS', 178, y + 5);
      y += 7;
    }

    if (stripe) {
      doc.setFillColor(248, 250, 252);
      doc.rect(15, y, 180, 9, 'F');
    }
    doc.setDrawColor(241, 245, 249);
    doc.line(15, y + 9, 195, y + 9);

    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(getVal(app.reference_id || app.id), 17, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    // Shorten long strings to avoid overlaps
    let fullNameTrunc = getVal(app.full_name);
    if (fullNameTrunc.length > 20) fullNameTrunc = fullNameTrunc.substring(0, 18) + '..';
    doc.text(fullNameTrunc, 52, y + 6);

    let collegeTrunc = `${getVal(app.college_name)} (${getVal(app.branch)})`;
    if (collegeTrunc.length > 32) collegeTrunc = collegeTrunc.substring(0, 30) + '..';
    doc.text(collegeTrunc, 92, y + 6);

    let roll = getVal(app.roll_number);
    if (roll.length > 12) roll = roll.slice(0, 10) + '..';

    doc.setFont('helvetica', 'bold');
    doc.text(roll, 143, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.text(String(app.total_score), 164, y + 6);

    // Color code status values
    const statVal = app.manual_status || app.auto_status;
    if (statVal === 'Selected') doc.setTextColor(0, 120, 0);
    else if (statVal === 'Strong Shortlist') doc.setTextColor(0, 80, 180);
    else if (statVal === 'Pending Review') doc.setTextColor(180, 120, 0);
    else doc.setTextColor(180, 0, 0);

    doc.setFont('helvetica', 'bold');
    doc.text(getVal(statVal), 178, y + 6);

    y += 9;
    stripe = !stripe;
  }

  drawFooter(doc, page);
  doc.save(`Codexa-Admin-Report-${new Date().toISOString().split('T')[0]}.pdf`);
}

// 3. Admin Single Candidate Detailed Review PDF
export function generateAdminSingleDetailedPDF(app: Application) {
  const doc = new jsPDF();
  let page = 1;
  let y = drawHeader(doc, 'Candidate Complete Audit Dossier', 'Internal Confidential use');

  const checkPage = (size = 10) => {
    const checked = checkPageLimit(doc, y, size, page);
    y = checked.y;
    page = checked.page;
  };

  const drawSecHeader = (title: string) => {
    checkPage(18);
    y += 2;
    doc.setFillColor(30, 41, 59); // deep blue slate
    doc.rect(15, y, 180, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text(title.toUpperCase(), 20, y + 5);
    y += 12;
  };

  const drawValueGrip = (label1: string, val1: string, label2: string, val2: string) => {
    checkPage(15);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(label1, 15, y);
    doc.text(label2, 110, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);

    const t1 = doc.splitTextToSize(getVal(val1), 85);
    const t2 = doc.splitTextToSize(getVal(val2), 85);
    
    const lines = Math.max(t1.length, t2.length);
    for (let i = 0; i < lines; i++) {
      if (t1[i]) doc.text(t1[i], 15, y + 4 + i * 4.5);
      if (t2[i]) doc.text(t2[i], 110, y + 4 + i * 4.5);
    }
    
    y += 8 + (lines * 4.5);
  };

  const drawTextBlock = (title: string, val: string) => {
    checkPage(25);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(title, 15, y);
    
    y += 3;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);

    const lines = doc.splitTextToSize(getVal(val), 180);
    for (const li of lines) {
      checkPage(7);
      doc.text(li, 15, y);
      y += 4;
    }
    y += 4;
  };

  // Integrity Index metrics block (Header style)
  checkPage(24);
  doc.setFillColor(243, 244, 246);
  doc.rect(15, y, 180, 18, 'F');
  doc.setLineWidth(0.4);
  doc.setDrawColor(209, 213, 219);
  doc.rect(15, y, 180, 18, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 24, 39);
  doc.text(`CANDIDATE INTEGRITY SCORE INDEX: ${app.total_score} / 100 PTS`, 20, y + 7);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(75, 85, 99);
  doc.text(`Mindset Check: ${app.mindset_score}/45  |  Coding Verification: ${app.coding_awareness_score}/35  |  Profile Index: ${app.profile_completion_score}/10  |  Essays: ${app.written_quality_score}/10`, 20, y + 13);
  y += 24;

  // General profile
  drawSecHeader('Candidate General Identity Registry');
  drawValueGrip('Full Name', app.full_name, 'Date of Birth', app.date_of_birth);
  drawValueGrip('Email Address', app.email, 'Phone number', app.phone_number);
  drawValueGrip('WhatsApp Connector', app.whatsapp_number, 'Discord Handle', app.discord_username);
  drawValueGrip('City / State', app.city_state, 'Submitted Ledger Date', app.created_at);

  // General Academics
  drawSecHeader('Academic Enrollment details');
  drawValueGrip('University / College Name', app.college_name, 'Roll Number', app.roll_number);
  drawValueGrip('Course Specialization', app.course, 'Branch Focus', app.branch);
  drawValueGrip('Academic Year of Study', app.academic_year, 'Semester', app.semester);

  // Presence and Online handles
  drawSecHeader('Online presence registries');
  drawValueGrip('GitHub Link', app.github_link, 'Portfolio Link', app.portfolio_link);
  drawValueGrip('LinkedIn Profile Handle', app.linkedin_link, 'Duplicate Signal Flag', app.duplicate_warning ? 'TRUE' : 'FALSE');
  if (app.duplicate_warning) {
    drawValueGrip('Duplicate Flags Found On', app.duplicate_reason || 'N/A', 'Auto status index', app.auto_status);
  }

  // Tech Readiness Diagnostics
  drawSecHeader('Screening Diagnostics & Commitment Index');
  drawValueGrip('Self Assigned Coding level', app.coding_level, 'Hardware PC / Laptop Status', app.device_status);
  drawValueGrip('Availability', app.daily_availability, 'Committed to Modules', app.module_readiness);
  drawValueGrip('Project experience', app.project_experience, 'Review manual decision status', app.manual_status);

  // Notes
  drawSecHeader('Administrative reviews and staff notes');
  drawTextBlock('STAFF OVERRIDING REVIEWS / AUDITING NOTES:', app.admin_notes || 'No administrative comments added yet.');

  // Written answers essays
  drawSecHeader('Screening essays & cognitive texts (Cognitive answers file)');
  drawTextBlock('Why join Codexa Agency:', app.join_reason);
  drawTextBlock('Criteria of selection motivation statement:', app.selection_reason);
  drawTextBlock('1. Describe a story where you got stuck with error / build failure:', app.written_answers.failure_experience_answer);
  drawTextBlock('2. Why should Codexa trust you with API keys and sensitive tools:', app.written_answers.trust_with_tools_answer);
  drawTextBlock('3. Study vs Earnings vs Certificates priority choice explanations:', app.written_answers.priority_answer);
  drawTextBlock('4. Contingency actions plan if not selected in this cohort:', app.written_answers.not_selected_answer);
  drawTextBlock('5. Analysis plan when code base works but you do NOT understand why:', app.written_answers.code_understanding_answer);

  drawFooter(doc, page);
  doc.save(`CodeAxis-Admin-Full-Audit-${getVal(app.reference_id || app.id)}.pdf`);
}
