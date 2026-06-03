/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';

interface SideCodeStreamProps {
  currentStep: number;
}

const STEP_LOGS: Record<number, string[]> = {
  0: [
    'system.initialize_connection()',
    'security_scan_ip = COMPLETED',
    'loading: codexa_internship_apply_v3.exe',
    'status: AWAITING_DEVELOPER_INPUT...',
    'rail_pod_power_state = 100%',
    'terminal.prompt("Ready to explore")'
  ],
  1: [
    'loading: checkpoint_01_identity',
    'identity_module.active = true',
    'listening: user_info_fields...',
    'validating_inputs: regex.match("email")',
    'whatsapp_hook.establish = TRUE',
    'discord_signal.scan_username()'
  ],
  2: [
    'loading: checkpoint_02_academics',
    'academic_scan.ready()',
    'college_database_integrity: CHECKED',
    'branch_verification.run()',
    'semester_index_registering...',
    'roll_number.verify_unique()'
  ],
  3: [
    'loading: checkpoint_03_developer_presence',
    'detecting_github_status: ACTIVE',
    'scraping_repos_metadata...',
    'portfolio_validation: PENDING',
    'linkedin_signature.verify()',
    'compile_candidate_signal()...'
  ],
  4: [
    'loading: checkpoint_04_readiness',
    'readiness_scan.running()',
    'measuring_coding_lvl: INITIALIZED',
    'verify_pc_device_status = TRUE',
    'daily_time_allocation.check()',
    'seriousness_index.compute()'
  ],
  5: [
    'loading: checkpoint_05_skills_intent',
    'intent_intelligence_module: ONLINE',
    'skills_matrix.evaluate()',
    'combining_future_scope_ideas...',
    'semantic_matching.codexa_values()'
  ],
  6: [
    'loading: checkpoint_06_mindset_screening',
    'teamwork_scenario_evaluation = 100%',
    'discipline.check()',
    'teamwork.evaluate()',
    'responsibility.scan()',
    'calculating_moral_alignment()...'
  ],
  7: [
    'loading: checkpoint_07_coding_awareness',
    'coding_awareness.scan()',
    'scanning_languages: [Python, Java, JS, Web]',
    'prompt_intelligence.evaluate()',
    'evaluating_vibe_index...',
    'git_knowledge.verify()'
  ],
  8: [
    'loading: checkpoint_08_thought_process',
    'thought_process.recording()',
    'thinking_mode = true',
    'evaluating_honesty...',
    'measuring_clarity_index...',
    'developer_mindset.verify()'
  ],
  9: [
    'loading: checkpoint_09_agreements',
    'final_confirmation.awaiting()',
    'liability_and_integrity_check: PENDING',
    'revenue_share_terms = READ',
    'trust_check.active = true',
    'agreement.awaiting_signature()'
  ],
  10: [
    'data_integrity: SUCCESS',
    'transmitting_payload_to_server...',
    'database_insert_status = RESOLVED',
    'codexa_workspace.deploy_successful()',
    'signal_response: RECORDED',
    'codexa_journey = COMPLETED!'
  ]
};

const EXTRA_CODE_POOL = [
  'const bot = new CodexaDeveloperAgent();',
  'import { motion } from "motion/react";',
  'await db.applications.insert(payload);',
  'function compileSignals() { return data; }',
  'git.commit("-m", "internship-journey-start")',
  'dev_path.detected = true',
  'npm run build:workspace-engine',
  'three_canvas_ref.current.render()',
  'window.gl_context.accelerate = true',
  'const core_node_status = "ONLINE";',
];

export default function SideCodeStream({ currentStep }: SideCodeStreamProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [pendingQueue, setPendingQueue] = useState<string[]>([]);
  const [currentTypingLine, setCurrentTypingLine] = useState<string>('');
  const [typedText, setTypedText] = useState<string>('');
  const containerEndRef = useRef<HTMLDivElement>(null);

  // Load step-specific logs on step changes
  useEffect(() => {
    const freshLogs = STEP_LOGS[currentStep] || [];
    setPendingQueue((prev) => [...prev, ...freshLogs]);
  }, [currentStep]);

  // Insert random mock codes periodically to look live and organic!
  useEffect(() => {
    const timer = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * EXTRA_CODE_POOL.length);
      const text = `[${new Date().toLocaleTimeString()}] ${EXTRA_CODE_POOL[randomIndex]}`;
      setPendingQueue((prev) => [...prev, text]);
    }, 4500);

    return () => clearInterval(timer);
  }, []);

  // Real-time compiling/typing animation cycle
  useEffect(() => {
    if (!currentTypingLine && pendingQueue.length > 0) {
      const nextLine = pendingQueue[0];
      setPendingQueue((prev) => prev.slice(1));
      setCurrentTypingLine(nextLine);
      setTypedText('');
      return;
    }

    if (currentTypingLine) {
      if (typedText.length < currentTypingLine.length) {
        const nextChar = currentTypingLine[typedText.length];
        const delay = Math.random() * 8 + 8; // varying typing speed for realism
        const timeout = setTimeout(() => {
          setTypedText((prev) => prev + nextChar);
        }, delay);
        return () => clearTimeout(timeout);
      } else {
        const finishedTimeout = setTimeout(() => {
          setLogs((prev) => [...prev, currentTypingLine].slice(-50));
          setCurrentTypingLine('');
          setTypedText('');
        }, 120);
        return () => clearTimeout(finishedTimeout);
      }
    }
  }, [currentTypingLine, pendingQueue, typedText]);

  // Sync scroll positions
  useEffect(() => {
    if (containerEndRef.current) {
      containerEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, typedText]);

  const getLineClass = (log: string) => {
    const isSystemLog = log.startsWith('loading') || log.includes('SUCCESS') || log.includes('COMPLETED');
    const isCode = log.includes('=') || log.includes('const') || log.includes('await') || log.includes('import');
    
    let colorClass = 'text-blue-400/80';
    if (isSystemLog) colorClass = 'text-green-400 font-bold';
    else if (isCode) colorClass = 'text-cyan-300 font-semibold';
    else if (log.includes('warning') || log.includes('AWAITING')) colorClass = 'text-red-400 font-semibold animate-pulse';
    return colorClass;
  };

  return (
    <div className="w-full h-full p-4 font-mono text-[10px] sm:text-xs leading-relaxed text-blue-400 select-none overflow-hidden h-full flex flex-col justify-end relative">
      {/* CRT raster lines overlay */}
      <div className="absolute inset-0 crt-lines opacity-15 pointer-events-none z-10" />

      {/* Code list container */}
      <div className="overflow-y-auto max-h-full space-y-1.5 scrollbar-thin scrollbar-thumb-blue-900 pr-1">
        {logs.map((log, index) => {
          const colorClass = getLineClass(log);
          return (
            <div key={index} className={`${colorClass} transition-all duration-350 transform translate-y-0 opacity-100`}>
              <span className="text-blue-950 font-bold mr-1.5">&gt;</span>
              {log}
            </div>
          );
        })}

        {/* Current active line typing dynamically */}
        {currentTypingLine && (
          <div className={`${getLineClass(currentTypingLine)} flex items-center`}>
            <span className="text-cyan-900 font-black mr-1.5 animate-pulse">&gt;</span>
            <span>{typedText}</span>
            <span className="w-1.5 h-3.5 bg-cyan-400 ml-1.5 animate-pulse inline-block flex-shrink-0" />
          </div>
        )}
        <div ref={containerEndRef} />
      </div>
    </div>
  );
}
