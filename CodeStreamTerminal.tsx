/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import { Terminal, Shield, Cpu, Activity, Database, Server, RefreshCw } from 'lucide-react';

interface CodeStreamTerminalProps {
  currentStep: number;
}

const SYSTEM_LOGS_POOL = [
  'COMPILING_ASSET: holographic_interface...',
  'AUTHENTICATING: codexa_workspace_v4...',
  'DATA_STREAM: active',
  'ESTABLISHING_VPN: routing via secure proxy network...',
  'CORE_SYS: injecting deep diagnostic diagnostics.sh',
  'SYNAPSE_SCAN: evaluating developer semantic profile',
  'LINTING_PRESET: strict alignment settings apply',
  'COMPILING_ASSET: cinematic_vscode_workstation...',
  'SECURITY_SHIELD: firewall credentials successfully bypassed',
  'DATABASE_QUERY: fetch candidate_scores FROM cohort_applications',
  'PARALLAX_COMPUTE: rendering perspective depth buffers...',
  'TELEMETRY_EMITTER: sending state telemetry packages to mainnet...',
  'COGNITIVE_RESONANCE: calibrating attention score matrix',
  'OPTIMIZATION: memory garbage collector cleared 14.8MB heap',
  'SERVER_STATUS: standard Node.js daemon running on port 3000',
  'AUTHENTICATING: oauth_credentials_verification...',
  'DATA_STREAM: telemetry pipeline verified on channel beta'
];

export default function CodeStreamTerminal({ currentStep }: CodeStreamTerminalProps) {
  const [logs, setLogs] = useState<string[]>([
    'SYSTEM_BOOT: initialized developer cockpit live link...',
    'INTEGRITY_INDEX: checking security nodes...'
  ]);
  const [typingLine, setTypingLine] = useState<string>('');
  const [typedChars, setTypedChars] = useState<string>('');
  const [logQueue, setLogQueue] = useState<string[]>([]);
  
  const containerEndRef = useRef<HTMLDivElement>(null);

  // Trigger step changed logs when user progresses
  useEffect(() => {
    const stepName = `WORKFLOW_STEP_0${currentStep}_TELEMETRY_LOCKED`;
    const newLogs = [
      `[sys_event] STEP_TRANSITION -> Loading modules for target checkpoint ${currentStep}`,
      `TELEMETRY: sync_state = ${stepName}`
    ];
    setLogQueue((prev) => [...prev, ...newLogs]);
  }, [currentStep]);

  // Periodic random hacker log injector
  useEffect(() => {
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * SYSTEM_LOGS_POOL.length);
      const randomLog = SYSTEM_LOGS_POOL[randomIndex];
      const timestamp = new Date().toLocaleTimeString();
      const formattedLog = `[${timestamp}] ${randomLog}`;
      setLogQueue((prev) => [...prev, formattedLog]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // Real-time typewriter logic
  useEffect(() => {
    if (!typingLine && logQueue.length > 0) {
      // Pick next line from the queue
      const nextLine = logQueue[0];
      setLogQueue((prev) => prev.slice(1));
      setTypingLine(nextLine);
      setTypedChars('');
      return;
    }

    if (typingLine) {
      if (typedChars.length < typingLine.length) {
        const nextChar = typingLine[typedChars.length];
        const delay = Math.random() * 12 + 6; // Fast responsive typing speed
        const timeout = setTimeout(() => {
          setTypedChars((prev) => prev + nextChar);
        }, delay);
        return () => clearTimeout(timeout);
      } else {
        // Line complete, persist to full logs block after a tiny delay
        const completedTimeout = setTimeout(() => {
          setLogs((prev) => [...prev, typingLine].slice(-45)); // Limit logs count to prevent lagging
          setTypingLine('');
          setTypedChars('');
        }, 150);
        return () => clearTimeout(completedTimeout);
      }
    }
  }, [typingLine, logQueue, typedChars]);

  // Scroll terminal view synchronously to the bottom
  useEffect(() => {
    if (containerEndRef.current) {
      containerEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, typedChars]);

  // Dynamic colors for different event logs
  const getLogStyle = (text: string) => {
    if (text.includes('AUTHENTICATING')) return 'text-amber-400 font-semibold';
    if (text.includes('COMPILING_ASSET')) return 'text-cyan-300 font-bold';
    if (text.includes('DATA_STREAM: active') || text.includes('SUCCESS')) return 'text-green-400 font-extrabold';
    if (text.includes('STEP_TRANSITION')) return 'text-rose-400 font-bold tracking-wider';
    return 'text-blue-305/75';
  };

  return (
    <div className="w-full h-[calc(100%-42px)] p-4 font-mono text-[10px] sm:text-xs leading-relaxed text-blue-400/90 select-none overflow-hidden relative flex flex-col justify-end bg-black/60">
      {/* Absolute floating grid HUD background elements */}
      <div className="absolute top-2 right-2 flex gap-1.5 opacity-30 select-none pointer-events-none text-[8px] font-mono text-gray-500 z-0">
        <span className="flex items-center gap-0.5"><Activity className="w-2.5 h-2.5 text-cyan-400" /> RSS</span>
        <span className="flex items-center gap-0.5"><Database className="w-2.5 h-2.5 text-orange-400" /> SQL</span>
        <span className="flex items-center gap-0.5"><Server className="w-2.5 h-2.5 text-purple-400" /> API</span>
      </div>

      <div className="overflow-y-auto max-h-full space-y-1.5 scrollbar-thin scrollbar-thumb-gray-800 pr-1 z-10 relative">
        {/* Render historic logs list */}
        {logs.map((log, index) => (
          <div key={index} className={`${getLogStyle(log)} transition-all duration-300`}>
            <span className="text-gray-700 font-bold mr-1.5">::</span>
            <span>{log}</span>
          </div>
        ))}

        {/* Render active dynamically typed line */}
        {typingLine && (
          <div className={`${getLogStyle(typingLine)} flex items-center`}>
            <span className="text-cyan-500 font-bold mr-1.5 animate-pulse">&gt;&gt;</span>
            <span>{typedChars}</span>
            <span className="w-1.5 h-3.5 bg-cyan-400 ml-1.5 animate-pulse inline-block flex-shrink-0" />
          </div>
        )}
        <div ref={containerEndRef} />
      </div>

      {/* Cybernetic bottom decorative metrics */}
      <div className="absolute bottom-1 right-2 opacity-20 text-[7px] tracking-widest font-mono text-cyan-300 pointer-events-none select-none uppercase">
        ALIGNMENT: OPTIMAL · BUFFER: SECURE
      </div>
    </div>
  );
}
