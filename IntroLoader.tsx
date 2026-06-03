/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from '../Logo';

interface IntroLoaderProps {
  soundEnabled: boolean;
  playBeep: (freq?: number, duration?: number) => void;
}

// Interactive boot logs that appear step-by-step
const BOOT_LOG_MESSAGES = [
  '>> INITIALIZING CODEXA VIRTUAL COGNITIVE ENVIRONMENT...',
  '>> PARSING APPLICANT SCREENING SYSTEM PROTOCOLS...',
  '>> SECURING CHANNELS AND DETECTING IP METRICS...',
  '>> SPINNING UP DEEP NEURAL WORKSPACE CORES...',
  '>> HOISTING CODEXA INTERNSHIP PORTAL ROUTERS...',
  '>> COMPILING ACTIVE VISUAL LAYERS...',
  '>> SYSTEM CHECK: COMPLETE. STABLE GRADIENT ONLINE.',
];

export default function IntroLoader({ soundEnabled, playBeep }: IntroLoaderProps) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorOuterRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const [bootLogs, setBootLogs] = useState<string[]>([]);

  // Sound sequence handling (cinematic digital rise & workspace boot-up)
  useEffect(() => {
    if (!soundEnabled) return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      // Clear, futuristic deep triangle oscillator
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(45, ctx.currentTime); // sub-bass tone
      // Slow frequency rise over 8 seconds to build futuristic tension
      osc.frequency.exponentialRampToValueAtTime(75, ctx.currentTime + 8);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(90, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 8);

      gain.gain.setValueAtTime(0.0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 1.5);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();

      oscillatorOuterRef.current = osc;
      gainRef.current = gain;
    } catch (e) {
      console.warn('Intro synthesizer hum blocked by browser autoplay policy.');
    }

    return () => {
      try {
        const ctxToClose = audioContextRef.current;
        const oscToStop = oscillatorOuterRef.current;
        const gainNode = gainRef.current;

        if (gainNode && ctxToClose) {
          try {
            if (ctxToClose.state !== 'closed') {
              gainNode.gain.setValueAtTime(gainNode.gain.value, ctxToClose.currentTime);
              gainNode.gain.linearRampToValueAtTime(0, ctxToClose.currentTime + 0.3);
            }
          } catch (e) {
            console.warn('Error dimming synth volume on cleanup:', e);
          }

          setTimeout(() => {
            try {
              if (oscToStop) {
                oscToStop.stop();
              }
            } catch (e) {}
            try {
              if (ctxToClose && ctxToClose.state !== 'closed') {
                ctxToClose.close();
              }
            } catch (e) {
              console.warn('Error closing intro audio context:', e);
            }
          }, 400);
        }
      } catch (e) {}
    };
  }, [soundEnabled]);

  // Handle click sound sequence pulses
  useEffect(() => {
    if (!soundEnabled) return;

    const playClickPulse = (freq: number, delayMs: number) => {
      setTimeout(() => {
        try {
          playBeep(freq, 0.08);
        } catch (e) {}
      }, delayMs);
    };

    // Digital sound event mappings
    playClickPulse(380, 1000);   // Visual logo build starts
    playClickPulse(480, 2800);   // Shimmer sweep starts
    playClickPulse(580, 4800);   // Sub-tagline fade-in
    playClickPulse(700, 6800);   // Workspace reveal stage
    playClickPulse(880, 8800);   // Deep sweep transition
  }, [soundEnabled, playBeep]);

  // Render logs one by one to simulate boot logs
  useEffect(() => {
    BOOT_LOG_MESSAGES.forEach((msg, idx) => {
      const delay = 600 + idx * 1100;
      setTimeout(() => {
        setBootLogs((prev) => [...prev, msg]);
      }, delay);
    });
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[99999] flex flex-col items-center justify-center overflow-hidden bg-[#020204]"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <style>{`
        /* Cinematic film grain styling */
        .intro-film-grain {
          opacity: 0.04;
          background-image: radial-gradient(circle, #fff 10%, transparent 11%), radial-gradient(circle, #fff 5%, transparent 6%);
          background-size: 8px 8px, 4px 4px;
          animation: intro-grain 0.1s steps(3) infinite;
        }
        @keyframes intro-grain {
          0% { background-position: 0 0, 1px 1px; }
          50% { background-position: 2px 1px, -1px 2px; }
          100% { background-position: -2px -1px, 3px 1px; }
        }

        /* Screen scanning flick scanlines */
        @keyframes intro-scan-y {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        .intro-scanline {
          background: linear-gradient(to bottom, transparent, rgba(59, 130, 246, 0.08) 50%, transparent);
          animation: intro-scan-y 6s linear infinite;
        }
      `}</style>

      {/* Background Radial Amber-Blue Hybrid Core Glow */}
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.11),rgba(239,68,68,0.035),transparent_65%)] pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0.8] }}
        transition={{ duration: 4, ease: 'easeOut' }}
      />

      {/* Technical Blueprint Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f111a_1px,transparent_1px),linear-gradient(to_bottom,#0f111a_1px,transparent_1px)] bg-[size:24px_24px] opacity-20 pointer-events-none" />

      {/* Cinematic Scanline Overlay */}
      <div className="absolute inset-0 intro-scanline pointer-events-none z-10" />

      {/* Slowly Reveal Workspace Terminal lines behind the logo after 5.5s */}
      <motion.div
        className="absolute inset-x-[15%] top-[15%] bottom-[20%] hidden sm:flex flex-col gap-1.5 opacity-20 font-mono text-[9px] text-[#3b82f6] text-left overflow-hidden select-none pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.18 }}
        transition={{ delay: 5.5, duration: 2.5 }}
      >
        <div>&gt; import * as codexa from 'codexa-workflow';</div>
        <div>&gt; const portal = new codexa.PortalInstance();</div>
        <div>&gt; portal.spinUpCores({'{'} cluster: 'candidates' {'}'});</div>
        <div>&gt; console.log(portal.getStatus()); // 'READY_FOR_ENGAGEMENT'</div>
        <div>&gt; let system_coordinates = 'ACTIVE';</div>
        <div>&gt; let active_modules = ['identity', 'academic', 'presence', 'mindset'];</div>
        <div>&gt; active_modules.map(sys =&gt; sys.register());</div>
      </motion.div>

      {/* FLOATING SOFT CODE SYSTEM PARTICLES */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
        {Array.from({ length: 12 }).map((_, idx) => (
          <motion.div
            key={idx}
            className="absolute font-mono text-[7px] sm:text-[8px] text-blue-500/20"
            initial={{ 
              opacity: 0, 
              y: '110vh', 
              x: `${10 + Math.random() * 80}vw` 
            }}
            animate={{ 
              opacity: [0, 0.15, 0.15, 0], 
              y: '-10vh' 
            }}
            transition={{ 
              delay: idx * 0.7, 
              duration: 7 + Math.random() * 3, 
              repeat: Infinity,
              ease: 'linear'
            }}
          >
            {idx % 4 === 0 ? 'const node = 0xac;' : idx % 4 === 1 ? '[codexa.sh]' : idx % 4 === 2 ? '01011001' : 'npm run build'}
          </motion.div>
        ))}
      </div>

      {/* Central Majestic Visual Logo block */}
      <motion.div
        className="relative flex flex-col items-center justify-center w-full max-w-sm px-6"
        initial={{ opacity: 0, scale: 0.84, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1.0, duration: 1.8, ease: 'easeOut' }}
      >
        <Logo 
          isAnimated={true} 
          variant="full" 
          className="max-w-[260px] sm:max-w-[290px] mx-auto filter drop-shadow-[0_0_24px_rgba(59,130,246,0.18)]" 
        />

        {/* Digital Shimmer Light sweep across logo */}
        <motion.div
          className="absolute inset-[10px] -skew-x-12 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent blur-md"
          initial={{ x: '-150%', opacity: 0 }}
          animate={{ x: '150%', opacity: [0, 1, 0] }}
          transition={{ delay: 3.0, duration: 2.2, ease: 'easeInOut' }}
        />
      </motion.div>

      {/* SYSTEM BOOT LOG OVERLAY (Bottom-left corner on desktop, centers on mobile) */}
      <div className="absolute bottom-24 sm:bottom-16 left-6 right-6 sm:left-12 sm:right-auto max-w-lg font-mono text-[8px] sm:text-[9px] text-[#4cc6ff]/80 flex flex-col items-start gap-1 select-none pointer-events-none text-left">
        <AnimatePresence>
          {bootLogs.map((log, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 0.75, x: 0 }}
              exit={{ opacity: 0 }}
              className="truncate uppercase text-[#3b82f6] tracking-wider"
              style={{ textShadow: '0 0 6px rgba(59,130,246,0.2)' }}
            >
              {log}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* High-tech workspace custom tagline */}
      <motion.div
        className="absolute bottom-8 text-[9px] sm:text-xs tracking-[0.4em] text-cyan-400/50 font-mono text-center select-none uppercase font-semibold"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 5.0, duration: 1 }}
      >
        BUILD • CODE • GROW
      </motion.div>

      {/* Cinematic solid fade-out transition block at 9.2s */}
      <motion.div
        className="absolute inset-0 bg-[#030408] pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1] }}
        transition={{ times: [0, 0.92, 1], duration: 10, ease: 'easeInOut' }}
      />

      {/* Film grain effect */}
      <div className="absolute inset-0 intro-film-grain pointer-events-none z-[999]" />
    </motion.div>
  );
}

export { IntroLoader as IntroAnimation };
