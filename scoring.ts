/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ApplicationInput, AutoStatusType } from '../types';

export const MINDSET_BEST_ANSWERS = {
  q1: "ask for help, understand mistakes, and try again",
  q2: "use AI to learn, debug, and improve own work",
  q3: "help them if possible and keep team progress smooth",
  q4: "test it, understand it, and mention if AI helped",
  q5: "inform the team early and ask for support",
  q6: "search, try, ask doubts, and practice",
  q7: "I want to learn seriously and build real projects",
  q8: "report it clearly and try to fix it",
  q9: "stay humble and focus on learning",
  q10: "use it only for assigned learning/work"
};

export const CODING_CORRECT_ANSWERS = {
  python: {
    q1: "Automation, backend, scripts, AI-related work",
    q2: "# for comments"
  },
  java: {
    q1: "Object-Oriented Programming language",
    q2: "main method"
  },
  js_ts: {
    q1: "Making websites interactive",
    q2: "JavaScript with extra type safety"
  },
  webstack: {
    q1: "HTML is for website structure",
    q2: "CSS is for styling and design"
  },
  vibe_coding: {
    q1: "Building apps/websites using AI-assisted coding and prompts",
    q2: "Clear prompts, testing, and understanding the output"
  },
  ai_prompting: {
    q1: "Clear goal, features, tech stack, and expected output",
    q2: "Read the error, debug, and ask AI clearly for a fix"
  },
  github_projects: {
    q1: "Storing, sharing, and tracking code projects",
    q2: "Show your skills and work experience"
  }
};

export function calculateScores(input: ApplicationInput) {
  // 1. Mindset Score (45 points max)
  let mindset_score = 0;
  const mindset = input.mindset_answers;
  
  if (mindset.q1 === MINDSET_BEST_ANSWERS.q1) mindset_score += 4.5;
  if (mindset.q2 === MINDSET_BEST_ANSWERS.q2) mindset_score += 4.5;
  if (mindset.q3 === MINDSET_BEST_ANSWERS.q3) mindset_score += 4.5;
  if (mindset.q4 === MINDSET_BEST_ANSWERS.q4) mindset_score += 4.5;
  if (mindset.q5 === MINDSET_BEST_ANSWERS.q5) mindset_score += 4.5;
  if (mindset.q6 === MINDSET_BEST_ANSWERS.q6) mindset_score += 4.5;
  if (mindset.q7 === MINDSET_BEST_ANSWERS.q7) mindset_score += 4.5;
  if (mindset.q8 === MINDSET_BEST_ANSWERS.q8) mindset_score += 4.5;
  if (mindset.q9 === MINDSET_BEST_ANSWERS.q9) mindset_score += 4.5;
  if (mindset.q10 === MINDSET_BEST_ANSWERS.q10) mindset_score += 4.5;

  // 2. Coding Awareness Score (35 points max)
  let coding_awareness_score = 0;
  const topics: (keyof typeof CODING_CORRECT_ANSWERS)[] = [
    'python', 'java', 'js_ts', 'webstack', 'vibe_coding', 'ai_prompting', 'github_projects'
  ];

  topics.forEach((topic) => {
    const data = input.coding_awareness_answers[topic];
    if (data.awareness === 'Yes') {
      coding_awareness_score += 2.0;
    } else if (data.awareness === 'Little bit') {
      coding_awareness_score += 1.0;
    } else {
      coding_awareness_score += 0.0;
    }

    if (data.awareness === 'Yes' || data.awareness === 'Little bit') {
      const correct = CODING_CORRECT_ANSWERS[topic];
      if (data.q1 === correct.q1) coding_awareness_score += 1.5;
      if (data.q2 === correct.q2) coding_awareness_score += 1.5;
    }
  });

  // 3. Profile Completion Score (10 points max)
  let profile_completion_score = 0;
  if (input.github_link && input.github_link.trim().length > 0) profile_completion_score += 3;
  if (input.portfolio_link && input.portfolio_link.trim().length > 0) profile_completion_score += 3;
  if (input.linkedin_link && input.linkedin_link.trim().length > 0) profile_completion_score += 2;
  
  const hasAcademicCompleteness = 
    input.college_name.trim().length > 0 &&
    input.course.trim().length > 0 &&
    input.branch.trim().length > 0 &&
    input.roll_number.trim().length > 0;
  if (hasAcademicCompleteness) profile_completion_score += 2;

  // 4. Written Answer Quality Score (10 points max)
  // Each written answer >= 40 characters gives 2 points
  let written_quality_score = 0;
  const written = input.written_answers;
  const minLength = 40;

  if (written.failure_experience_answer && written.failure_experience_answer.trim().length >= minLength) written_quality_score += 2;
  if (written.trust_with_tools_answer && written.trust_with_tools_answer.trim().length >= minLength) written_quality_score += 2;
  if (written.priority_answer && written.priority_answer.trim().length >= minLength) written_quality_score += 2;
  if (written.not_selected_answer && written.not_selected_answer.trim().length >= minLength) written_quality_score += 2;
  if (written.code_understanding_answer && written.code_understanding_answer.trim().length >= minLength) written_quality_score += 2;

  const total_score = Number((mindset_score + coding_awareness_score + profile_completion_score + written_quality_score).toFixed(2));

  return {
    mindset_score,
    coding_awareness_score,
    profile_completion_score,
    written_quality_score,
    total_score
  };
}

export function getAutoStatus(totalScore: number): AutoStatusType {
  if (totalScore >= 85) return 'Auto Selected';
  if (totalScore >= 70) return 'Strong Shortlist';
  if (totalScore >= 55) return 'Pending Review';
  return 'Low Priority Review';
}
