/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import { 
  VSCodeCommandPalette, 
  VSCodeFileDirectory, 
  VSCodeStatusBar, 
  VSCodeMiniMap 
} from './VSCodeBackgroundAssets';

interface CinematicWorkspaceSceneProps {
  currentStep: number;
  isMobile: boolean;
}

// Simulated active developer file tree structure
const WORKSPACE_FILES = [
  { name: '📂 src', type: 'folder', open: true },
  { name: '  📂 components', type: 'folder', open: true },
  { name: '    📄 ApplicationForm.tsx', type: 'file', active: true },
  { name: '    📄 Logo.tsx', type: 'file' },
  { name: '  📂 server', type: 'folder', open: false },
  { name: '    📄 db.ts', type: 'file' },
  { name: '    📄 api.ts', type: 'file' },
  { name: '  📄 App.tsx', type: 'file' },
  { name: '  📄 server.ts', type: 'file' },
  { name: '📄 package.json', type: 'file' },
  { name: '📄 tsconfig.json', type: 'file' },
];

const CODE_TEMPLATES = [
  // React Component template
  [
    "import React, { useState } from 'react';",
    "import { motion } from 'motion/react';",
    "",
    "export default function CandidateValidator() {",
    "  const [approved, setApproved] = useState(false);",
    "  const signal = useCandidateStream();",
    "",
    "  const processEvaluation = async () => {",
    "    const evaluation = await ai.analyze(signal);",
    "    if (evaluation.score > 8.5) {",
    "      setApproved(true);",
    "      await db.update('cohort_applications');",
    "    }",
    "  };",
    "  return <motion.div animate={{ opacity: 1 }} />",
    "}"
  ],
  // Python ML Script
  [
    "import google.generativeai as genai",
    "import numpy as np",
    "",
    "model = genai.GenerativeModel('gemini-2.5-flash')",
    "",
    "def analyze_thought_process(candidate_essay: str):",
    "    embedding = genai.embed_content(candidate_essay)",
    "    score = np.dot(embedding, TARGET_VECTOR)",
    "    if score > 0.72:",
    "        return {'status': 'ACCEPTED', 'alignment': score}",
    "    return {'status': 'REVIEW_QUEUE', 'alignment': score}"
  ],
  // Node.js Express server route
  [
    "import express from 'express';",
    "const router = express.Router();",
    "import { ApplicationPool } from './db';",
    "",
    "router.post('/api/v1/apply', async (req, res) => {",
    "  const { fullname, email, project_experience } = req.body;",
    "  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;",
    "  ",
    "  const payload = { ...req.body, client_ip: ip, timestamp: new Date() };",
    "  const result = await ApplicationPool.insert(payload);",
    "  res.status(201).json({ success: true, tracking_id: result.id });",
    "});"
  ]
];

const LIVE_LOGS_POOL = [
  'initializing codexa workspace...',
  'loading application portal...',
  'npm run build --minify',
  'compiling typescript modules...',
  'project_status = active',
  'ai_prompting.ready = true',
  'deployment_queue.active = true',
  'python_module.loaded = true',
  'javascript_runtime.ready = true',
  'codexa_journey.boot()',
  'opening vscode-workspace...',
  'scanning candidate profile metrics...',
  'secure_session.awaiting_handshake()',
  'build.code.grow_pipeline()',
  'GET /api/v1/health 200 OK - 8ms',
  'POST /api/v1/validate_presence - PENDING',
  'analyzing github repositories... active',
  'syncing local storage indexes...',
  'establishing persistent connection...',
  'client_ip verified secure',
];

// Aesthetic holographic background floating code chunks
const HOLOGRAPHIC_STREAMS = [
  "const core_node = 0xAA;",
  "let latency = '12ms';",
  "if (alignment > 0.85) approve();",
  "ctx.accelerate = true;",
  "01011101_ACTIVE",
  "process.env.GEMINI_KEY",
  "import { AI } from 'codexa';",
  "git commit -m 'stable'",
  "npm run build:workspace-engine",
  "window.gl_context.accelerate = true",
  "let system_coords = '[32, -84]'"
];

export default function CinematicWorkspaceScene({ currentStep, isMobile }: CinematicWorkspaceSceneProps) {
  // Drift angles for 2.5D perspective camera (smooth tracking)
  const [driftX, setDriftX] = useState(0);
  const [driftY, setDriftY] = useState(0);
  
  // Localized live log stream
  const [liveLogs, setLiveLogs] = useState<string[]>([]);
  const [codeLines, setCodeLines] = useState<string[]>([]);
  const [codeFileIdx, setCodeFileIdx] = useState(0);
  const [typedLineIdx, setTypedLineIdx] = useState(0);
  const [typedCharIdx, setTypedCharIdx] = useState(0);
  
  const [triggerFlash, setTriggerFlash] = useState(false);
  const prevStepRef = useRef(currentStep);

  // 1. Capture mouse position for smooth interactive 2.5D Parallax drift
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isMobile) return;
      const xRatio = (e.clientX / window.innerWidth) - 0.5;
      const yRatio = (e.clientY / window.innerHeight) - 0.5;
      
      // Limit angles for ultra-premium physical glide limits
      setDriftX(xRatio * 18); // Rotates perspective on Y up to 18 degrees
      setDriftY(yRatio * -14); // Rotates perspective on X up to 14 degrees
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isMobile]);

  // 2. State transition flashing & scanning wave trigger
  useEffect(() => {
    if (currentStep !== prevStepRef.current) {
      setTriggerFlash(true);
      const timer = setTimeout(() => setTriggerFlash(false), 900);
      
      const stepName = `WORKFLOW_STEP_0${currentStep}_ACTIVATED`;
      setLiveLogs((prev) => [
        ...prev, 
        `[sys] >> ${stepName} pipeline running`, 
        `[sys] >> refreshing holographic terminal modules`
      ].slice(-15));
      
      prevStepRef.current = currentStep;
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  // 3. Organically animated IDE typing behavior
  useEffect(() => {
    let typeTimer: NodeJS.Timeout;
    const currentSnippet = CODE_TEMPLATES[codeFileIdx];
    
    const typeNext = () => {
      if (!currentSnippet) return;
      
      const currentFullLine = currentSnippet[typedLineIdx];
      if (currentFullLine === undefined) {
        // Snippet typed out. Wait, cycle code template index, reset line offsets
        typeTimer = setTimeout(() => {
          setCodeFileIdx((prev) => (prev + 1) % CODE_TEMPLATES.length);
          setTypedLineIdx(0);
          setTypedCharIdx(0);
          setCodeLines([]);
        }, 2200);
        return;
      }

      if (typedCharIdx < currentFullLine.length) {
        const partialString = currentFullLine.substring(0, typedCharIdx + 1);
        setCodeLines((prev) => {
          const updated = [...prev];
          if (updated.length <= typedLineIdx) {
            updated.push(partialString);
          } else {
            updated[typedLineIdx] = partialString;
          }
          return updated;
        });
        setTypedCharIdx((char) => char + 1);
        
        // Vary typing speeds to mimic natural keypress rhythm
        const delay = Math.random() * 24 + 14;
        typeTimer = setTimeout(typeNext, delay);
      } else {
        // Line fully completed, skip to next line
        setTypedLineIdx((line) => line + 1);
        setTypedCharIdx(0);
        typeTimer = setTimeout(typeNext, Math.random() * 180 + 80);
      }
    };

    typeTimer = setTimeout(typeNext, 500);
    return () => clearTimeout(typeTimer);
  }, [codeFileIdx, typedLineIdx, typedCharIdx]);

  // 4. Update the hacker output stream live feed
  useEffect(() => {
    setLiveLogs(LIVE_LOGS_POOL.slice(0, 8));

    const interval = setInterval(() => {
      const randomLog = LIVE_LOGS_POOL[Math.floor(Math.random() * LIVE_LOGS_POOL.length)];
      setLiveLogs((prev) => {
        const timestamp = new Date().toLocaleTimeString();
        const formatted = `[${timestamp}] ${randomLog}`;
        return [...prev, formatted].slice(-15);
      });
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none select-none z-0 overflow-hidden bg-[#030409]">
      
      {/* 2.5D HARDWARE-ACCELERATED HUD PANELS AND FLOATING CODING LAYERS STYLE GUIDE */}
      <style>{`
        /* Volumetric monitor emitting glow */
        .primary-glow-purple {
          background: radial-gradient(circle at 15% 25%, rgba(139, 92, 246, 0.12) 0%, transparent 55%);
        }
        .primary-glow-cyan {
          background: radial-gradient(circle at 85% 75%, rgba(6, 182, 212, 0.12) 0%, transparent 60%);
        }
        .monitor-core-glow {
          background: radial-gradient(circle at 50% 50%, rgba(30, 41, 59, 0) 35%, rgba(2, 2, 5, 0.96) 100%);
        }

        /* Ambient holographic lighting beams projecting into space */
        .volumetric-light-left {
          position: absolute;
          top: -20%;
          left: -10%;
          width: 50%;
          height: 140%;
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.04) 0%, transparent 70%);
          transform: rotate(15deg);
          transform-origin: top left;
          clip-path: polygon(0 0, 100% 40%, 60% 100%, 0 80%);
          filter: blur(10px);
        }

        .volumetric-light-right {
          position: absolute;
          bottom: -20%;
          right: -10%;
          width: 50%;
          height: 140%;
          background: linear-gradient(315deg, rgba(6, 182, 212, 0.04) 0%, transparent 75%);
          transform: rotate(-15deg);
          transform-origin: bottom right;
          clip-path: polygon(100% 100%, 0 60%, 40% 0, 100% 20%);
          filter: blur(10px);
        }

        /* 2.5D 3D Translation Context structures */
        .parallax-canvas-3d {
          perspective: 1400px;
          transform-style: preserve-3d;
        }

        /* Glowing blueprint mesh matrix */
        .matrix-mesh {
          background-size: 50px 50px;
          background-image: 
            linear-gradient(to right, rgba(59, 130, 246, 0.04) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(59, 130, 246, 0.04) 1px, transparent 1px);
          animation: matrix-mesh-pulse 12s ease-in-out infinite alternate;
        }

        @keyframes matrix-mesh-pulse {
          0% { opacity: 0.25; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(1.02); }
          100% { opacity: 0.3; transform: scale(0.99); }
        }

        /* Organic drifting dust particles */
        @keyframes float-dust {
          0% { transform: translateY(0) translateX(0) rotate(0deg); opacity: 0; }
          20% { opacity: 0.5; }
          80% { opacity: 0.5; }
          100% { transform: translateY(-160px) translateX(40px) rotate(360deg); opacity: 0; }
        }

        /* Holographic code chunk streams rising */
        @keyframes h-stream-move {
          0% { transform: translateY(120%) translateZ(-90px); opacity: 0; }
          15% { opacity: 0.35; }
          85% { opacity: 0.35; }
          100% { transform: translateY(-120%) translateZ(-90px); opacity: 0; }
        }

        /* Horizontal monitor laser sweep lines */
        .workspace-sweep-laser {
          height: 100%;
          width: 35%;
          background: linear-gradient(to right, transparent, rgba(6, 182, 212, 0.18), transparent);
          transform: skewX(-15deg) translateX(-150%);
          animation: laser-sweep 2.5s cubic-bezier(0.25, 1, 0.5, 1) infinite;
        }
        @keyframes laser-sweep {
          0% { transform: skewX(-15deg) translateX(-120vw); }
          100% { transform: skewX(-15deg) translateX(120vw); }
        }
      `}</style>

      {/* Layer 1: Base Dark Ambient Color & Volumetric Beams */}
      <div className="absolute inset-0 primary-glow-purple pointer-events-none z-0" />
      <div className="absolute inset-0 primary-glow-cyan pointer-events-none z-0" />
      <div className="absolute inset-0 matrix-mesh pointer-events-none z-0" />
      
      {/* Volumetric light shafts radiating on workstation screen frame surfaces */}
      <div className="volumetric-light-left pointer-events-none z-0" />
      <div className="volumetric-light-right pointer-events-none z-0" />

      {/* Layer 2: Subtle Particle Dust in Volumetric Light Beams */}
      <div className="absolute inset-0 opacity-[0.22] z-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 28 }).map((_, i) => {
          const duration = 12 + Math.random() * 15;
          const delay = i * -1.8;
          const leftPos = 10 + Math.random() * 80;
          const startTop = 40 + Math.random() * 60;
          return (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                width: `${Math.random() * 3 + 1.2}px`,
                height: `${Math.random() * 3 + 1.2}px`,
                background: i % 2 === 0 ? '#67e8f9' : '#38bdf8', // Cyan/Blue dust particles
                top: `${startTop}%`,
                left: `${leftPos}%`,
                filter: 'blur(0.6px)',
                boxShadow: '0 0 6px rgba(6, 182, 212, 0.4)',
                animation: `float-dust ${duration}s linear ${delay}s infinite`,
              }}
            />
          );
        })}
      </div>

      {/* Layer 3: Floating 3D Holographic Code Streams (Parallax Under-Layer) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {Array.from({ length: 8 }).map((_, i) => {
          const text = HOLOGRAPHIC_STREAMS[i % HOLOGRAPHIC_STREAMS.length];
          const leftOffset = 8 + (i * 11.5) + (Math.random() * 4);
          const speed = 18 + Math.random() * 12;
          const delay = i * -2.5;
          return (
            <div
              key={i}
              className="absolute font-mono text-[9px] text-cyan-400/25 tracking-widest uppercase select-none active:text-cyan-400"
              style={{
                left: `${leftOffset}%`,
                top: '0%',
                height: '100%',
                writingMode: 'vertical-rl',
                textRendering: 'optimizeSpeed',
                transformStyle: 'preserve-3d',
                animation: `h-stream-move ${speed}s linear ${delay}s infinite`,
              }}
            >
              {text}
            </div>
          );
        })}
      </div>

      {/* Layer 4: 2.5D Layered Parallax Cockpit Framework */}
      <div className="absolute inset-0 w-full h-full parallax-canvas-3d flex items-center justify-center p-4">
        
        {/* Soft, physical camera-rotation drift containing workspace elements */}
        <div 
          className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none transition-transform duration-1000 ease-out"
          style={{
            transform: `rotateX(${-5 + driftY + (currentStep * 0.25)}deg) rotateY(${driftX + (currentStep * -0.45)}deg) translateZ(${-70 + (currentStep * 2.5)}px)`,
            transformStyle: 'preserve-3d',
          }}
        >
          
          {/* ========================================================
              IDE EDITOR COCKPIT VIEWPORT [Z-DEPTH: -40px]
              ======================================================== */}
          {!isMobile && (
            <div 
              className="absolute left-[2%] top-[10%] w-[44%] h-[72%] rounded-2xl border border-cyan-500/15 bg-black/65 backdrop-blur-xl p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col pointer-events-none"
              style={{
                transform: 'rotateY(14deg) translateZ(-40px)',
                boxShadow: 'inset 0 0 40px rgba(6, 182, 212, 0.05)',
              }}
            >
              {/* Refractive glow light-shimmer bars */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-cyan-500/[0.015] to-purple-500/[0.015] pointer-events-none" />

              {/* IDE top bar */}
              <div className="flex items-center justify-between border-b border-gray-900 pb-3 mb-3 text-[10px] font-mono text-gray-500 z-10 relative">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/30" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/30" />
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500/30" />
                  <span className="ml-3 text-cyan-400 font-bold tracking-widest uppercase">
                    {codeFileIdx === 0 ? '📄 candidate_core.tsx' : codeFileIdx === 1 ? '📄 brain_alignment.py' : '📄 express_gateway.ts'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <span className="px-1.5 py-0.5 rounded bg-blue-950/40 text-blue-400/80 font-black text-[9px]">LINT: TRUE</span>
                  <span>LN {typedLineIdx + 1}:{typedCharIdx}</span>
                </div>
              </div>

              {/* Explorer Structure Left split, Text Input Right */}
              <div className="flex-1 flex gap-4 overflow-hidden z-10 relative">
                {/* Simulated file-explorer block */}
                <div className="w-1/4 border-r border-gray-900/50 pr-2 hidden lg:flex flex-col gap-1.5 font-mono text-[9px] text-gray-400">
                  <div className="text-gray-500 font-extrabold uppercase tracking-widest pb-1 mb-1 border-b border-gray-900/30">EXPLORER</div>
                  {WORKSPACE_FILES.map((f, idx) => (
                    <div 
                      key={idx} 
                      className={`truncate flex items-center gap-1.5 tracking-wider ${f.active ? 'text-cyan-400 font-bold' : ''} ${f.name.includes('📄') ? 'pl-2' : ''}`}
                    >
                      <span>{f.name}</span>
                    </div>
                  ))}
                </div>

                {/* Main live interactive coding window */}
                <div className="flex-1 font-mono text-[10px] leading-relaxed text-slate-300 overflow-y-auto select-none pr-1 uppercase">
                  {codeLines.map((line, idx) => {
                    const isImport = line.startsWith('import');
                    const isDecl = line.toLowerCase().includes('const') || line.toLowerCase().includes('def') || line.toLowerCase().includes('function');
                    
                    let lineStyle = 'text-gray-400';
                    if (isImport) lineStyle = 'text-purple-400/85';
                    else if (isDecl) lineStyle = 'text-amber-400/85';
                    else if (line.includes('<') || line.includes('>')) lineStyle = 'text-cyan-400/85';
                    else if (line.includes('return')) lineStyle = 'text-rose-400/85';

                    return (
                      <div key={idx} className="flex gap-2.5">
                        <span className="text-gray-700 w-5 text-right font-bold text-[8px]">{String(idx+1).padStart(2, '0')}</span>
                        <pre className={`${lineStyle} whitespace-pre-wrap truncate`}>{line}</pre>
                      </div>
                    );
                  })}
                  <span className="inline-block w-1.5 h-3 bg-cyan-400 ml-8 animate-pulse" />
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              ACTIVE COMPILER INTERACTIVE TERMINAL [Z-DEPTH: -35px]
              ======================================================== */}
          <div 
            className="absolute right-[2%] bottom-[13%] sm:bottom-[15%] w-full sm:w-[44%] h-[55%] sm:h-[60%] rounded-2xl border border-rose-500/15 bg-black/80 backdrop-blur-xl p-5 shadow-[0_24px_60px_rgba(0,0,0,0.88)] flex flex-col pointer-events-none"
            style={{
              transform: isMobile ? 'rotateY(0deg) translateZ(-80px)' : 'rotateY(-14deg) translateZ(-40px)',
              boxShadow: 'inset 0 0 40px rgba(244, 63, 94, 0.04)',
              opacity: isMobile ? 0.35 : 0.88,
            }}
          >
            {/* Terminal menu panel */}
            <div className="flex items-center justify-between border-b border-gray-900 pb-3 mb-3 text-[10px] font-mono text-gray-500">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-rose-400 font-bold uppercase tracking-widest">🖥️ codexa_diag_terminal</span>
              </div>
              <span className="text-gray-600 font-black">ACTIVE TELEMETRY</span>
            </div>

            {/* Simulated Live Diagnostic Stream */}
            <div className="flex-1 font-mono text-[9px] sm:text-[10px] leading-relaxed text-rose-400/75 flex flex-col justify-end gap-1 overflow-hidden uppercase">
              {liveLogs.map((log, index) => {
                const isStepLog = log.includes('STEP');
                const isConfirmed = log.includes('SUCCESS') || log.includes('ok') || log.includes('loaded') || log.includes('active');
                
                let textColor = 'text-rose-400/80';
                if (isStepLog) textColor = 'text-amber-400 font-bold border-l-2 border-amber-500/40 pl-2';
                else if (isConfirmed) textColor = 'text-green-400 font-semibold';
                else if (log.includes('[sys]')) textColor = 'text-cyan-400';

                return (
                  <div key={index} className={`${textColor} truncate`}>
                    <span className="text-rose-950 font-black mr-2">&gt;</span>
                    {log}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ========================================================
              FLOATING INTERACTIVE HUD STATUS PANEL [Z-DEPTH: 40px]
              ======================================================== */}
          {!isMobile && (
            <div 
              className="absolute left-[6%] top-[4%] w-64 p-4 rounded-xl border border-gray-900/40 bg-black/50 backdrop-blur-lg font-mono text-[9px] text-cyan-400 flex flex-col gap-1.5 shadow-[0_15px_35px_rgba(0,0,0,0.5)]"
              style={{
                transform: 'rotateX(8deg) rotateY(10deg) translateZ(40px)',
              }}
            >
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-1.5 mb-1 font-extrabold tracking-widest">
                <span>📊 SYSTEM_ALIGNMENT_HUD</span>
                <span className="text-green-400 animate-pulse font-normal">SECURE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">CPU_CORE_FREQ:</span>
                <span className="text-white font-bold">{32 + (currentStep * 5)}% INDEX</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">COGNITIVE_SCORE:</span>
                <span className="text-green-400 font-bold">98.4% ACCEPTABLE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">CHANNEL_STABILITY:</span>
                <span className="text-white">OPTIMAL</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">WORKSPACE_LATENCY:</span>
                <span className="text-cyan-300">14ms FEEDBACK</span>
              </div>
            </div>
          )}

          {/* ========================================================
              HOLOGRAPHIC VS CODE BACKGROUND ASSET LAYERS
              ======================================================== */}
          {!isMobile && (
            <>
              {/* Command Palette - floating in front of editor */}
              <VSCodeCommandPalette
                className="absolute w-[360px] cursor-none"
                style={{
                  transform: 'rotateX(8deg) translateZ(80px) translateY(-230px)',
                  boxShadow: '0 25px 50px -12px rgba(6, 182, 212, 0.4), inset 0 0 20px rgba(6, 182, 212, 0.1)',
                }}
              />

              {/* Side File Tree Directory - floating to the left */}
              <VSCodeFileDirectory
                className="absolute w-56"
                style={{
                  transform: 'rotateY(20deg) translateZ(-10px) translateX(-420px) translateY(-60px)',
                }}
              />

              {/* MiniMap - floating to the right next to code monitor */}
              <VSCodeMiniMap
                className="absolute"
                style={{
                  transform: 'rotateY(-20deg) translateZ(-15px) translateX(430px) translateY(-150px)',
                }}
              />

              {/* Status Bar - resting across the bottom deck */}
              <VSCodeStatusBar
                className="absolute w-[75%]"
                style={{
                  transform: 'rotateX(-6deg) translateZ(50px) translateY(240px)',
                }}
              />
            </>
          )}

          {/* High-tech rotating blueprint radar vector below cockpit workstation */}
          <div 
            className="absolute w-[460px] h-[460px] rounded-full border border-dashed border-cyan-500/10 flex items-center justify-center opacity-40 select-none pointer-events-none"
            style={{
              transform: 'rotateX(78deg) translateZ(-160px)',
            }}
          >
            <div className="w-[340px] h-[340px] rounded-full border border-cyan-500/5 flex items-center justify-center">
              <div className="w-[190px] h-[190px] rounded-full border border-dashed border-cyan-500/10 animate-spin" style={{ animationDuration: '32s' }} />
            </div>
          </div>

        </div>
      </div>

      {/* Layer 5: CRT scanlines and Laser Sweep line overlay */}
      <div className="absolute inset-0 pointer-events-none z-10 select-none">
        <div className="workspace-sweep-laser" />
        {/* Subtle grid monitor layer overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#030611]/10 to-[#030611]/30" />
      </div>

      {/* Laser wipe animation triggered on transitions */}
      {triggerFlash && (
        <div className="absolute inset-0 bg-cyan-500/[0.04] backdrop-blur-[0.5px] transition-all duration-800 pointer-events-none z-20 overflow-hidden">
          <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-transparent via-cyan-400/15 to-transparent skew-x-12 animate-pulse" />
        </div>
      )}

      {/* Deep workspace vignette overlay */}
      <div className="absolute inset-0 monitor-core-glow pointer-events-none z-10" />
    </div>
  );
}
