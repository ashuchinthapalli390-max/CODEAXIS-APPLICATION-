/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AcademicYearType = '1st Year' | '2nd Year' | '3rd Year' | '4th Year' | 'Passed Out' | 'Other';
export type SemesterType = '1st Semester' | '2nd Semester' | '3rd Semester' | '4th Semester' | '5th Semester' | '6th Semester' | '7th Semester' | '8th Semester' | 'Other';
export type CodingLevelType = 'Complete Beginner' | 'Basic Knowledge' | 'Intermediate' | 'Advanced';
export type DeviceStatusType = 'Yes' | 'No' | 'Mobile Only' | 'Will Arrange Soon';
export type DailyAvailabilityType = 'Less than 1 hour' | '1–2 hours' | '2–4 hours' | '4+ hours';
export type ModuleReadinessType = 'Yes, I am ready' | 'I need guidance' | 'I am beginner but serious';
export type ProjectExperienceType = 'Yes' | 'No' | 'Tried but not completed';

export type AutoStatusType = 'Auto Selected' | 'Strong Shortlist' | 'Pending Review' | 'Low Priority Review' | 'Rejected';
export type ManualStatusType = 'Selected' | 'Strong Shortlist' | 'Pending Review' | 'Low Priority Review' | 'Rejected';

export interface MindsetAnswers {
  q1: string;
  q2: string;
  q3: string;
  q4: string;
  q5: string;
  q6: string;
  q7: string;
  q8: string;
  q9: string;
  q10: string;
}

export interface CodingAwarenessTopic {
  awareness: 'Yes' | 'Little bit' | 'No, but I want to learn';
  q1?: string;
  q2?: string;
}

export interface CodingAwarenessAnswers {
  python: CodingAwarenessTopic;
  java: CodingAwarenessTopic;
  js_ts: CodingAwarenessTopic;
  webstack: CodingAwarenessTopic;
  vibe_coding: CodingAwarenessTopic;
  ai_prompting: CodingAwarenessTopic;
  github_projects: CodingAwarenessTopic;
}

export interface WrittenAnswers {
  failure_experience_answer: string;
  trust_with_tools_answer: string;
  priority_answer: string;
  not_selected_answer: string;
  code_understanding_answer: string;
}

export interface Agreements {
  agreement_free_internship: boolean;
  agreement_selection_quality: boolean;
  agreement_step_by_step: boolean;
  agreement_no_misuse: boolean;
  agreement_revenue_share: boolean;
}

export interface ApplicationInput {
  id?: string;
  reference_id?: string;
  // Personal details
  full_name: string;
  date_of_birth: string;
  email: string;
  phone_number: string;
  whatsapp_number: string;
  discord_username: string;
  city_state: string;

  // Academic details
  college_name: string;
  course: string;
  branch: string;
  academic_year: AcademicYearType;
  semester: SemesterType;
  roll_number: string;

  // Online Profiles
  github_link?: string;
  portfolio_link?: string;
  linkedin_link?: string;

  // Learning Readiness
  coding_level: CodingLevelType;
  device_status: DeviceStatusType;
  daily_availability: DailyAvailabilityType;
  module_readiness: ModuleReadinessType;
  project_experience: ProjectExperienceType;

  // Skills & Intent
  future_build_goal: string;
  join_reason: string;
  selection_reason: string;

  // Answers
  mindset_answers: MindsetAnswers;
  coding_awareness_answers: CodingAwarenessAnswers;
  written_answers: WrittenAnswers;
  agreements: Agreements;
}

export interface Application extends ApplicationInput {
  id: string; // generated uuid or string-id
  reference_id?: string;

  // Scores
  mindset_score: number;
  coding_awareness_score: number;
  profile_completion_score: number;
  written_quality_score: number;
  total_score: number;

  // Auto Status
  auto_status: AutoStatusType;
  manual_status: ManualStatusType;

  // Admin
  admin_notes: string;
  duplicate_warning: boolean;
  duplicate_reason?: string;

  // Metadata
  created_at: string;
  updated_at: string;
}

export interface AdminSession {
  token: string;
  expires_at: string;
}

export interface DashboardStats {
  total: number;
  autoSelected: number;
  strongShortlist: number;
  pendingReview: number;
  lowPriorityReview: number;
  rejected: number;
  duplicates: number;
}
