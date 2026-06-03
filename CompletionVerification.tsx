/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, ShieldAlert, AlertTriangle, ArrowLeft, RefreshCw, Terminal, Cpu, Download, Home } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ApplicationInput } from '../../types';
import { generateApplicantPDF } from '../../lib/pdf-generator';

interface CompletionVerificationProps {
  formData: ApplicationInput | null;
  onStepChange: (step: number, initialError?: string) => void;
  onReset: () => void;
}

type CheckStage = 'initializing' | 'identity' | 'academic' | 'readiness' | 'intent' | 'mindset' | 'awareness' | 'written' | 'agreements' | 'done';

interface LoggingLine {
  text: string;
  type: 'info' | 'success' | 'warn' | 'error';
  timestamp: string;
}

export default function CompletionVerification({ formData, onStepChange, onReset }: CompletionVerificationProps) {
  const [stage, setStage] = useState<CheckStage>('initializing');
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<LoggingLine[]>([]);
  const [status, setStatus] = useState<'verifying' | 'success' | 'failed'>('verifying');
  const [errorMessage, setErrorMessage] = useState('');
  const [refId, setRefId] = useState('');
  const [faultyStep, setFaultyStep] = useState<number | null>(null);

  const addLog = (text: string, type: 'info' | 'success' | 'warn' | 'error' = 'info') => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev, { text, type, timestamp }]);
  };

  const fireConfettiBurst = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#3b82f6', '#10b981', '#ffffff'] // Blue, Green, White
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#3b82f6', '#10b981', '#ffffff']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    
    // Initial big burst
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#3b82f6', '#8b5cf6', '#10b981', '#ffffff'] // Adds purple for "holographic" feel
    });
    
    // Start continuous edge bursts
    frame();
  };

  useEffect(() => {
    if (!formData) {
      setStatus('failed');
      setErrorMessage('Verification payload empty. Reset or try again.');
      addLog('CRT_ERR: No submission telemetry payload found.', 'error');
      return;
    }

    addLog('SYS_LOAD: Active network link established with Codexa mainframes.', 'info');
    addLog('SYS_LOAD: Packaging cryptographic candidacy telemetry...', 'info');

    let isSubscribed = true;

    const performSubmissionAndVerification = async () => {
      // Small visual loader timing to simulate server mainframe decoding
      await new Promise(resolve => setTimeout(resolve, 800));
      if (!isSubscribed) return;

      setProgress(15);
      setStage('identity');
      addLog('SEC_CHECK: Auditing Step 1 (Identity Module)...', 'info');

      await new Promise(resolve => setTimeout(resolve, 600));
      if (!isSubscribed) return;

      setProgress(30);
      setStage('academic');
      addLog('SEC_CHECK: Indexing Step 2 (Academic Records & Roll No)...', 'info');

      try {
        const response = await fetch('/api/applications/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });

        const data = await response.json();
        
        await new Promise(resolve => setTimeout(resolve, 600));
        if (!isSubscribed) return;

        if (response.ok && data.success) {
          // Progress through and show success sequence
          setRefId(data.reference_id || '');
          setProgress(50);
          setStage('readiness');
          addLog('SEC_CHECK: Verification step 3, 4 completed successfully.', 'success');
          
          await new Promise(resolve => setTimeout(resolve, 500));
          if (!isSubscribed) return;

          setProgress(70);
          setStage('mindset');
          addLog('SEC_CHECK: Mindset Scenario compatibility index verified.', 'success');

          await new Promise(resolve => setTimeout(resolve, 500));
          if (!isSubscribed) return;

          setProgress(90);
          setStage('written');
          addLog('SEC_CHECK: Cognitive written responses and agreements verified.', 'success');

          await new Promise(resolve => setTimeout(resolve, 400));
          if (!isSubscribed) return;

          setProgress(100);
          setStage('done');
          setStatus('success');
          
          localStorage.removeItem("codexa_application_draft");
          localStorage.removeItem("codexa_application_step");
          localStorage.removeItem("codexa_application_started");
          localStorage.removeItem("codexa_draft_updated_at");

          fireConfettiBurst();
          
          addLog('DB_SAVE: Candidate telemetry committed to secure ledger.', 'success');
          addLog('SYS_OK: APPLICATION SUCCESS.', 'success');
        } else {
          // Verification failed on server
          setStatus('failed');
          setErrorMessage(data.error || 'Datacenter security verification failed.');
          setFaultyStep(data.step || 1);
          
          addLog(`SEC_FAIL: Validation failed at Step ${data.step || 1}.`, 'error');
          addLog(`ERR_LINE: "${data.error || 'Server error'}"`, 'error');
          addLog('SYS_HALT: Application pipeline aborted.', 'warn');
        }
      } catch (err) {
        setStatus('failed');
        setErrorMessage('Unexpected routing anomaly. Mainframe is currently unresponsive.');
        addLog('NET_ERR: Host transaction timed out.', 'error');
      }
    };

    performSubmissionAndVerification();

    return () => {
      isSubscribed = false;
    };
  }, [formData]);

  const handleReturnToFaultyStep = () => {
    if (faultyStep) {
      onStepChange(faultyStep, errorMessage);
    } else {
      onStepChange(1, 'Please review all your details carefully.');
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center">
      <style>{`
        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        .glowing-red-shadow {
          box-shadow: 0 0 25px rgba(239, 68, 68, 0.4);
        }
        .glowing-green-shadow {
          box-shadow: 0 0 25px rgba(34, 197, 94, 0.4);
        }
        .glowing-blue-border {
          box-shadow: 0 0 15px rgba(59, 130, 246, 0.2);
        }
      `}</style>

      <div 
        className={`w-full cinematic-glass p-6 sm:p-8 rounded-3xl border relative transition-all duration-500 overflow-hidden ${
          status === 'success' 
            ? 'border-green-500/40 bg-zinc-950/80 glowing-green-shadow' 
            : status === 'failed' 
            ? 'border-red-500/40 bg-zinc-950/80 glowing-red-shadow' 
            : 'border-blue-500/30 bg-black/60 glowing-blue-border'
        }`}
        id="completion-verification-card"
      >
        {/* Shimmer Ambient Background */}
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 to-transparent pointer-events-none select-none" />
        <div 
          className="absolute inset-0 bg-black/10 pointer-events-none pointer-events-none select-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '16px 16px'
          }}
        />

        {/* --- STATE 1: LOADING & VERIFYING --- */}
        {status === 'verifying' && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mb-4 relative z-10">
                <Cpu className="w-8 h-8 text-blue-400 animate-spin" />
              </div>
              <h2 className="text-lg font-mono font-bold text-white tracking-widest uppercase">
                COGNITIVE LINK VERIFICATION
              </h2>
              <p className="text-[10px] font-mono text-blue-400/80 mt-1 uppercase tracking-widest animate-pulse">
                Mainframe Compliance Test in progress... {progress}%
              </p>
            </div>

            {/* Glowing System Progress Bar */}
            <div className="relative h-2.5 bg-black/80 border border-zinc-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300 rounded-full" 
                style={{ width: `${progress}%` }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse" />
            </div>

            {/* Simulated Live Output Console Logs */}
            <div className="bg-black/90 rounded-2xl border border-zinc-900 overflow-hidden font-mono text-[10px] shadow-inner">
              <div className="px-4 py-2 border-b border-zinc-900 bg-zinc-950 flex justify-between items-center text-zinc-500 text-[8px] uppercase tracking-wider select-none">
                <span className="flex items-center gap-1.5"><Terminal className="w-3.5 h-3.5 text-zinc-600" /> CONSOLE LOGGER</span>
                <span className="text-blue-500 animate-pulse">ONLINE</span>
              </div>
              <div className="p-4 h-44 overflow-y-auto space-y-1.5 scrollbar-thin select-none text-left">
                {logs.map((log, idx) => {
                  let badgeColor = 'text-gray-400';
                  if (log.type === 'success') badgeColor = 'text-green-400';
                  if (log.type === 'warn') badgeColor = 'text-amber-400';
                  if (log.type === 'error') badgeColor = 'text-red-500';

                  return (
                    <div key={idx} className="flex gap-2.5 items-start leading-relaxed border-b border-zinc-950/60 pb-1">
                      <span className="text-zinc-600 font-bold">[{log.timestamp}]</span>
                      <span className={`flex-1 ${badgeColor}`}>
                        {log.type === 'success' && '✔ '}
                        {log.type === 'error' && '✘ '}
                        {log.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* --- STATE 2: SUCCESS VIEW --- */}
        {status === 'success' && (
          <div className="space-y-6 text-center py-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center mb-2 shadow-inner relative z-10 animate-bounce">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight text-white uppercase font-sans">
                Application Submitted Successfully! 🚀
              </h1>
              <p className="text-xs font-mono text-green-400 font-bold uppercase tracking-widest mt-1.5 select-none">
                Your application has been saved successfully.
              </p>
            </div>

            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed max-w-sm mx-auto px-2 select-none">
              Your journey has been recorded. Wait for the next signal. Thank you for completing your dossier.
            </p>

            {refId && (
              <div className="p-3 bg-zinc-900/60 border border-zinc-800 text-cyan-400 text-xs rounded-xl max-w-sm mx-auto font-mono select-none">
                Reference ID: <span className="font-bold text-white selection:bg-cyan-500">{refId}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row justify-center items-center gap-3 pt-2">
              <button
                onClick={() => {
                  if (formData) {
                    generateApplicantPDF({
                      ...formData,
                      id: formData.id || 'app',
                      reference_id: refId,
                      created_at: new Date().toISOString(),
                      updated_at: new Date().toISOString()
                    } as any);
                  }
                }}
                className="w-full sm:w-auto px-5 py-3 bg-gradient-to-b from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white font-mono font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer border-b-4 border-blue-950 active:border-b-0 active:translate-y-0.5 transition-all shadow-[0_4px_15px_rgba(59,130,246,0.2)] flex items-center justify-center gap-2"
                id="apply-success-pdf-btn"
              >
                <Download className="w-4 h-4" /> Download Application PDF
              </button>

              <button
                onClick={onReset}
                className="w-full sm:w-auto px-5 py-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:text-white text-zinc-350 font-mono font-semibold text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2"
                id="apply-success-ok-btn"
              >
                <Home className="w-4 h-4" /> Back to Home
              </button>
            </div>
          </div>
        )}

        {/* --- STATE 3: FAILED VIEW WITH REDIRECT MODULE --- */}
        {status === 'failed' && (
          <div className="space-y-6 py-2">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-4 relative z-10 animate-pulse">
                <ShieldAlert className="w-8 h-8 text-red-500" />
              </div>
              <h1 className="text-xl sm:text-2xl font-black font-sans tracking-tight text-white uppercase">
                VERIFICATION DEFICIT DETECTED
              </h1>
              <p className="text-xs font-mono text-red-400 font-bold uppercase tracking-widest mt-1 select-none">
                Candidacy Payload Rejected
              </p>
            </div>

            {/* Error Message Box */}
            <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-2xl flex items-start gap-3 shadow-lg">
              <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div className="text-left">
                <span className="text-[10px] font-mono text-red-400 uppercase tracking-wider block font-bold">REJECTED CRITERIA DETAIL:</span>
                <p className="text-xs text-red-250 font-sans mt-0.5 leading-relaxed font-semibold">
                  {errorMessage}
                </p>
              </div>
            </div>

            <div className="p-4.5 bg-zinc-950 border border-zinc-900 rounded-2xl text-left select-none space-y-2">
              <span className="text-[10px] font-mono text-zinc-400 uppercase block tracking-wider">COMPLIANCE DIAGNOSTIC LOGS:</span>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Step-by-step telemetry scanners found incomplete variables or layout configuration conflicts on <span className="text-red-400 font-bold font-mono">Step 0{faultyStep || 1}</span>. Please click below to return directly and correct the corresponding data fields.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleReturnToFaultyStep}
                className="flex-1 px-5 py-3.5 bg-gradient-to-b from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-750 text-white font-mono font-black text-xs uppercase tracking-wider rounded-xl cursor-pointer border-b-4 border-blue-950 active:border-b-0 active:translate-y-0.5 transition-all text-center flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/10"
                id="checkpoint-return-fix-btn"
              >
                <ArrowLeft className="w-4 h-4" /> Go to Step 0{faultyStep || 1} to repair
              </button>
              
              <button
                onClick={onReset}
                className="px-5 py-3.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:text-white rounded-xl text-xs font-semibold text-zinc-400 cursor-pointer uppercase font-mono tracking-wider transition-all"
              >
                Abort & Restart
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
