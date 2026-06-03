/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, Suspense, lazy, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Shield, Play, Terminal, 
  Volume2, VolumeX, Code, ExternalLink, HelpCircle, Check 
} from 'lucide-react';

const CinematicWorkspaceScene = lazy(() => import('./components/three/CinematicWorkspaceScene'));
import SideCodeStream from './components/apply/SideCodeStream';
import CodeStreamTerminal from './components/apply/CodeStreamTerminal';
import ApplicationForm from './components/apply/ApplicationForm';
import CompletionVerification from './components/apply/CompletionVerification';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminLoginModal from './components/admin/AdminLoginModal';
import IntroLoader from './components/apply/IntroLoader';
import Logo from './components/Logo';
import { ApplicationInput } from './types';

// Developer step modules representing candidacy onboarding progression
const STATIONS = [
  { id: 0, label: 'Entry Gate' },
  { id: 1, label: 'Step 01 Identity' },
  { id: 2, label: 'Step 02 Academic' },
  { id: 3, label: 'Step 03 Presence' },
  { id: 4, label: 'Step 04 Readiness' },
  { id: 5, label: 'Step 05 Intent' },
  { id: 6, label: 'Step 06 Mindset' },
  { id: 7, label: 'Step 07 Coding' },
  { id: 8, label: 'Step 08 Thought' },
  { id: 9, label: 'Step 09 Final' },
  { id: 10, label: 'Step 10 Success' }
];

export default function App() {
  // STRICT 3-STATE FLOW CONTROLLER
  const [stage, setStage] = useState<'intro' | 'entry' | 'application'>('intro');
  const [currentStep, setCurrentStep] = useState(0);

  // ADMIN CONSOLE STATES
  const [isAdminView, setIsAdminView] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);

  // Temporary session-less admin variables (reset automatically on reload)
  const [accessKey, setAccessKey] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');
  const [adminLoginLoading, setAdminLoginLoading] = useState(false);

  // UTILITIES
  const [isMobile, setIsMobile] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState<ApplicationInput | null>(null);
  const [initialFormError, setInitialFormError] = useState<string>('');

  // Draft State Management
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [draftData, setDraftData] = useState<ApplicationInput | null>(null);
  const [draftStep, setDraftStep] = useState<number>(0);
  
  const DRAFT_KEY = "codexa_application_draft";
  const STEP_KEY = "codexa_application_step";
  const STARTED_KEY = "codexa_application_started";
  const UPDATED_KEY = "codexa_draft_updated_at";

  // 1. Detect viewport changes for optimized 3D and layout switches
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 1.5. Detect Draft on Load
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      const savedStep = localStorage.getItem(STEP_KEY);
      const isStarted = localStorage.getItem(STARTED_KEY);

      if (savedDraft && isStarted === 'true') {
        const parsedDraft = JSON.parse(savedDraft);
        const parsedStep = parseInt(savedStep || '1', 10);
        setDraftData(parsedDraft);
        setDraftStep(parsedStep);
        setShowDraftModal(true);
      }
    } catch (e) {
      console.warn("Draft restore failed", e);
    }
  }, []);

  // 2. Transient state initialization - zero automatic routing redirects on the home route
  useEffect(() => {
    setIsAdminView(false);
    setAdminUnlocked(false);
  }, []);

  // 3. Central 10-second parent-controlled stage timer for intro sequence
  useEffect(() => {
    if (stage === 'intro') {
      const timer = window.setTimeout(() => {
        setStage('entry');
      }, 10000);
      return () => window.clearTimeout(timer);
    }
  }, [stage]);

  // Audio synthy click feedback player
  const playBeep = (freq = 800, duration = 0.05) => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      // Fallback exponential ramp
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Audio engine muted/prevented on raw load
    }
  };

  // Step changes within form states
  const handleStepChange = (nextStep: number) => {
    if (nextStep < 0 || nextStep > 10) return;
    playBeep(nextStep > currentStep ? 1100 : 720, 0.06);
    setCurrentStep(nextStep);
  };

  // Admin Verification Process checked on backend
  const handleAdminVerify = async (keyToVerify: string) => {
    if (!keyToVerify.trim()) {
      setAdminLoginError("Access Required. Enter access key.");
      return;
    }
    setAdminLoginLoading(true);
    setAdminLoginError("");
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passkey: keyToVerify }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAdminUnlocked(true);
        setIsAdminView(true);
        playBeep(1800, 0.15);
      } else {
        setAdminLoginError(data.error || "Access Declined. Invalid access key.");
        setAdminUnlocked(false);
      }
    } catch (err) {
      setAdminLoginError("Access Declined. Invalid access key.");
      setAdminUnlocked(false);
    } finally {
      setAdminLoginLoading(false);
    }
  };

  // Terminate admin session perfectly
  const handleAdminLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch (e) {
      console.error(e);
    }

    playBeep(450, 0.25);
    setAdminUnlocked(false);
    setIsAdminView(false);
    setAccessKey("");
    setAdminLoginError("");
    
    // Complete reset for a flawless homepage re-intro
    setCurrentStep(0);
    setStage('intro');
  };

  // Switch views inside admin portal toggler
  const handleToggleAdminView = () => {
    if (adminUnlocked) {
      setIsAdminView(!isAdminView);
    } else {
      setIsAdminView(true);
    }
  };

  // Handle Draft
  const handleRestoreDraft = () => {
    setStage('application');
    setCurrentStep(draftStep);
    setShowDraftModal(false);
    playBeep(1400, 0.12);
  };

  const handleStartFresh = () => {
    localStorage.removeItem(DRAFT_KEY);
    localStorage.removeItem(STEP_KEY);
    localStorage.removeItem(STARTED_KEY);
    localStorage.removeItem(UPDATED_KEY);
    setDraftData(null);
    setDraftStep(0);
    setShowDraftModal(false);
    playBeep(600, 0.1);
  };

  // STATE 1: cinematically play the logo intro sequence for exactly 10 seconds
  if (stage === 'intro') {
    return (
      <IntroLoader
        soundEnabled={soundEnabled}
        playBeep={playBeep}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#060810] text-[#f8fafc] overflow-x-hidden flex flex-col relative font-sans">
      
      {showDraftModal && !isAdminView && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
          <div className="bg-black border border-blue-500/30 rounded-3xl p-8 max-w-sm w-full text-center shadow-[0_0_50px_rgba(59,130,246,0.15)] relative overflow-hidden">
             {/* Scanline FX */}
            <div className="absolute inset-0 bg-blue-500/5 crt-lines pointer-events-none opacity-20" />
            
            <h3 className="text-lg font-black text-white mb-2 font-mono uppercase tracking-widest relative z-10">Saved Draft Found</h3>
            <p className="text-gray-400 text-sm mb-6 font-sans relative z-10">
              You have an incomplete Codexa application saved on this device. Would you like to resume your progress at Step 0{draftStep}?
            </p>
            <div className="flex flex-col gap-3 relative z-10">
              <button 
                onClick={handleRestoreDraft}
                className="w-full px-4 py-3 bg-gradient-to-b from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white font-mono font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer border-b-4 border-blue-950 active:border-b-0 active:translate-y-0.5 transition-all shadow-[0_4px_15px_rgba(59,130,246,0.25)]"
              >
                Continue Draft
              </button>
              <button 
                onClick={handleStartFresh}
                className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:text-white rounded-xl text-xs font-semibold text-zinc-400 cursor-pointer uppercase font-mono tracking-wider transition-all"
              >
                Start Fresh
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Immersive Scoped Interactive Coding Workspace background - Montiert erst nach stage === 'entry' */}
      {!isAdminView && stage !== 'intro' && (
        <Suspense fallback={null}>
          <CinematicWorkspaceScene currentStep={currentStep} isMobile={isMobile} />
        </Suspense>
      )}

      {/* RENDER ACTIVE SCREEN CONTROLLER */}
      {isAdminView ? (
        adminUnlocked ? (
          <AdminDashboard 
            onLogout={handleAdminLogout} 
            onGoToApply={() => {
              setIsAdminView(false);
            }}
          />
        ) : (
          <div className="min-h-screen bg-black text-white flex items-center justify-center p-5 relative z-40 w-full overflow-hidden">
            {/* Ambient workspace log loop behind login panel */}
            <div className="absolute inset-0 opacity-25 pointer-events-none select-none overflow-hidden bg-[#020205]">
              <Suspense fallback={null}>
                <CinematicWorkspaceScene currentStep={0} isMobile={isMobile} />
              </Suspense>
            </div>
            
            <div className="w-full max-w-sm rounded-[32px] border border-blue-500/30 bg-black/80 backdrop-blur-xl p-8 relative z-50 shadow-2xl text-center">
              <div className="flex flex-col items-center mb-6 mt-1">
                <div className="w-14 h-14 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20 mb-3 shadow-[0_0_15px_rgba(59,130,246,0.15)] animate-pulse">
                  <Shield className="w-6 h-6 text-blue-400" />
                </div>
                <h1 className="text-2xl font-bold font-sans tracking-wide">Admin Access Required</h1>
                <p className="mt-1 text-xs text-white/50">
                  Enter access key to unlock admin controls.
                </p>
              </div>

              <input
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAdminVerify(accessKey);
                  }
                }}
                type="password"
                placeholder="Enter access key"
                className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-white/30 text-sm outline-none focus:border-blue-500/60 transition-all font-mono"
                autoFocus
              />

              {adminLoginError && (
                <p className="mt-3.5 text-xs text-red-400 bg-red-950/20 py-1.5 px-3 rounded-lg border border-red-500/15">
                  {adminLoginError}
                </p>
              )}

              <button
                onClick={() => handleAdminVerify(accessKey)}
                className="mt-6 w-full rounded-xl bg-gradient-to-b from-blue-500 to-blue-700 hover:from-blue-450 hover:to-blue-650 text-white font-bold py-3 text-sm cursor-pointer shadow-[0_4px_15px_rgba(59,130,246,0.25)] border-b-4 border-blue-950 active:border-b-0 active:translate-y-0.5 transition-all flex items-center justify-center gap-1.5"
                disabled={adminLoginLoading}
                id="checkpoint-verify-btn"
              >
                {adminLoginLoading ? 'Decrypting...' : 'Unlock Admin'}
              </button>

              <button
                onClick={() => {
                  setIsAdminView(false);
                }}
                className="mt-3 w-full rounded-xl bg-neutral-900 border border-neutral-800 px-5 py-2.5 font-semibold text-xs text-gray-400 hover:text-white transition-all cursor-pointer"
              >
                Return to Application
              </button>
            </div>
          </div>
        )
      ) : (
        /* APPLICANT INTERACTIVE WORKSPACE APPLICATION EXPERIENCE SHELL */
        <div className="flex-1 flex flex-col relative z-25 min-h-screen">
          
          {/* Permanent Glass Navigation HUD Header */}
          <header className="px-4 sm:px-6 py-4 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent relative z-30">
            <div className="cursor-pointer select-none" onClick={() => {
              if (stage === 'application') {
                // Return to Entry screen
                playBeep(600, 0.1);
                setStage('entry');
                setCurrentStep(0);
              }
            }}>
              <Logo variant="navbar" />
            </div>

            {/* Config & Access controls */}
            <div className="flex items-center gap-3">
              {/* Audio controller toggle */}
              <button 
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-xl border border-gray-800/80 text-gray-400 hover:text-white hover:border-orange-500/35 bg-black/50 cursor-pointer text-xs transition-all"
                title={soundEnabled ? 'Mute Journey Synthesizer' : 'Unmute Journey Synthesizer'}
                id="toggle-audio-btn"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-orange-400 animate-pulse" /> : <VolumeX className="w-4 h-4 text-gray-500" />}
              </button>

              {/* Secure Admin Gate Badge */}
              <button 
                onClick={handleToggleAdminView}
                className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  adminUnlocked 
                    ? 'border-green-500/40 text-green-400 bg-green-500/5' 
                    : 'border-orange-500/20 text-orange-400/80 hover:bg-orange-500/10 hover:border-orange-500/40 bg-black/50'
                }`}
                id="admin-console-toggle-btn"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{adminUnlocked ? 'Staff Console' : 'Staff Access'}</span>
              </button>
            </div>
          </header>

          {/* WORKFLOW STATUS & PROGRESS METADATA HUD */}
          {stage === 'application' && currentStep > 0 && currentStep < 10 && (
            <div className="w-full max-w-4xl mx-auto px-4 mt-2 mb-1.5 relative z-30 flex flex-col gap-2">
              {/* TOP MINI HUD */}
              <div className="relative overflow-hidden grid grid-cols-2 sm:grid-cols-4 gap-2 cinematic-glass cinematic-sweep rounded-xl px-4 py-2 font-mono text-[9px] sm:text-[10px] text-gray-400">
                {/* Refractive glass reflection tilt overlay */}
                <div className="absolute inset-0 cinematic-glass-shimmer pointer-events-none z-0 opacity-50" />
                {/* CRT monitor raster lines overlay */}
                <div className="absolute inset-0 crt-lines opacity-[0.06] pointer-events-none z-0" />

                <div className="relative z-10 flex flex-col">
                  <span className="text-gray-500 text-[8px] uppercase tracking-wider">Workflow Mode</span>
                  <span className="text-white font-bold tracking-wide flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> Active
                  </span>
                </div>
                <div className="relative z-10 flex flex-col">
                  <span className="text-gray-500 text-[8px] uppercase tracking-wider">Current Step</span>
                  <span className="text-cyan-400 font-bold tracking-wide">
                    {STATIONS[currentStep]?.label || 'Unknown Module'}
                  </span>
                </div>
                <div className="relative z-10 flex flex-col">
                  <span className="text-gray-500 text-[8px] uppercase tracking-wider">Next Step</span>
                  <span className="text-blue-400 font-bold tracking-wide">
                    {STATIONS[currentStep + 1] ? STATIONS[currentStep + 1].label : 'Success Module'}
                  </span>
                </div>
                <div className="relative z-10 flex flex-col">
                  <span className="text-gray-500 text-[8px] uppercase tracking-wider">System Status</span>
                  <span className="text-green-400 font-bold tracking-wide">Ready</span>
                </div>
              </div>

              {/* SEGMENTED PROGRESS NODES */}
              <div className="relative overflow-hidden w-full cinematic-glass cinematic-sweep px-4 py-2 rounded-xl flex justify-between items-center overflow-x-auto gap-3.5 text-[9px] font-mono scrollbar-none shadow-xl">
                {/* Refractive glass reflection overlay */}
                <div className="absolute inset-0 cinematic-glass-shimmer pointer-events-none z-0 opacity-40" />
                {/* CRT monitor scanlines */}
                <div className="absolute inset-0 crt-lines opacity-[0.06] pointer-events-none z-0" />

                {STATIONS.slice(1, 10).map((station) => {
                  const isActive = currentStep === station.id;
                  const isCompleted = currentStep > station.id;

                  let stateColor = 'text-gray-600 border-gray-850';
                  let bgNode = 'bg-transparent';
                  if (isActive) {
                    stateColor = 'text-cyan-400 border-cyan-500 bg-cyan-950/20 font-bold';
                    bgNode = 'bg-cyan-500/20 scale-105 shadow-[0_0_8px_rgba(34,211,238,0.2)] animate-pulse';
                  } else if (isCompleted) {
                    stateColor = 'text-blue-400 border-blue-500/30 bg-blue-500/5';
                    bgNode = 'bg-blue-500/10';
                  }

                  return (
                    <div key={station.id} className="relative z-10 flex items-center gap-1.5 flex-shrink-0 select-none">
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center text-[7.5px] font-extrabold ${stateColor} ${bgNode}`}>
                        {isCompleted ? <Check className="w-2.5 h-2.5" /> : station.id}
                      </div>
                      <span className={stateColor}>{station.label}</span>
                      {station.id < 9 && <span className="text-gray-850 font-black">···</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* MAIN COLUMN SYSTEM WORKSPACE CONTAINER */}
          <main className="flex-1 max-w-7xl mx-auto w-full px-4 flex flex-col md:flex-row items-stretch justify-center gap-6 py-6 overflow-hidden relative z-20">
            
            {/* LEFT DECODER CODE STREAM BAR */}
            {!isMobile && stage === 'application' && currentStep > 0 && currentStep < 10 && (
              <div className="w-1/4 h-[440px] max-h-full cinematic-glass cinematic-sweep rounded-2xl overflow-hidden self-center shadow-2xl relative block">
                {/* Refractive glass reflection tilt overlay */}
                <div className="absolute inset-0 cinematic-glass-shimmer pointer-events-none z-0 opacity-40" />
                {/* CRT monitor scanlines */}
                <div className="absolute inset-0 crt-lines opacity-[0.1] pointer-events-none z-0" />

                <div className="relative z-10 p-3 border-b border-gray-900/40 bg-black/50 text-[10px] font-mono text-gray-500 flex justify-between items-center">
                  <span className="flex items-center gap-1.5"><Terminal className="w-3.5 h-3.5 text-blue-400" /> SYS_FLOW_TRACKER_A</span>
                  <span className="text-cyan-400 font-bold">100Hz</span>
                </div>
                <div className="relative z-10 h-[calc(100%-42px)]">
                  <SideCodeStream currentStep={currentStep} />
                </div>
              </div>
            )}

            {/* CENTER ACTION WORKSPACE STAGE */}
            <div className="flex-1 flex flex-col justify-center items-center relative py-4 self-center z-10 w-full">
              
              <AnimatePresence mode="wait">
                
                {/* STATE 2: THE IMMERSIVE OUTLINE ENTRY BRIEFING SCREEN */}
                {stage === 'entry' && currentStep === 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -15, scale: 0.96 }}
                    transition={{ duration: 0.55 }}
                    className="max-w-xl text-center glass-panel p-8 rounded-3xl border-t-2 border-t-blue-500/80 shadow-[0_20px_50px_rgba(0,0,0,0.8)] bg-black/70 backdrop-blur-md"
                    id="entry-hero-card"
                  >
                    <div className="mb-4 inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-xs rounded-full uppercase tracking-wider select-none animate-pulse">
                      <Sparkles className="w-4 h-4 text-blue-400" /> Codexa Recruitment Program
                    </div>

                    <div className="mb-5 select-none">
                      <Logo variant="full" isAnimated={true} className="max-w-[270px] sm:max-w-[310px] mx-auto filter drop-shadow-[0_0_15px_rgba(59,130,246,0.18)]" />
                    </div>

                    <h1 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wider mb-2.5 select-none font-sans">
                      Free Developer Internship Application
                    </h1>

                    <p className="text-xs sm:text-sm text-gray-400 leading-relaxed max-w-md mx-auto mb-6 select-none font-sans px-1">
                      Apply to Codexa Agency and embark on an immersive developer journey with targeted steps, AI-driven feedback loops, structured live coding, and authentic client assignments.
                    </p>

                    <div className="p-3 bg-blue-950/20 border border-blue-500/15 rounded-2xl text-xs text-blue-300 max-w-sm mx-auto mb-6 select-none">
                      "Selected development cohorts will receive subsequent direct communications. Access Granted."
                    </div>

                    <div className="flex justify-center items-center">
                      <button
                        onClick={() => {
                          playBeep(1400, 0.12);
                          setStage('application');
                          setCurrentStep(1); // Set directly to Step 1 Form
                        }}
                        className="relative overflow-hidden px-10 py-3.5 bg-gradient-to-b from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 font-mono font-black text-xs uppercase tracking-widest rounded-xl cursor-pointer shadow-[0_4px_20px_rgba(59,130,246,0.25)] hover:shadow-[0_6px_28px_rgba(59,130,246,0.45)] border-b-4 border-blue-950 hover:border-blue-600 active:border-b-0 active:translate-y-0.5 transition-all flex items-center justify-center gap-2 select-none"
                        id="start-application-hero-btn"
                      >
                        <span className="absolute top-0 left-0 w-1 h-full bg-red-500" />
                        <span>Start Application</span> <Play className="w-4 h-4 text-white fill-white" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STATE 3: INTERACTIVE MULTI-STOP FORMS WIZARD */}
                {stage === 'application' && currentStep >= 1 && currentStep <= 9 && (
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="w-full"
                  >
                    <ApplicationForm 
                      currentStep={currentStep}
                      onStepChange={handleStepChange}
                      isSubmitting={isSubmitting}
                      setIsSubmitting={setIsSubmitting}
                      onSubmitSuccess={(completedData) => {
                        setSubmittedData(completedData);
                        setHasSubmitted(true);
                        setCurrentStep(10); // Navigate to state 10 verification cockpit
                      }}
                      initialError={initialFormError}
                      clearInitialError={() => setInitialFormError('')}
                      initialData={draftData}
                    />
                  </motion.div>
                )}

                {/* FINAL SCREEN: IMMERSIVE CODING LAB WORKSPACE COCKPIT SUCCESS/VERIFICATION */}
                {stage === 'application' && currentStep === 10 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.6 }}
                    className="w-full"
                  >
                    <CompletionVerification
                      formData={submittedData}
                      onStepChange={(step, errorMsg) => {
                        if (errorMsg) {
                          setInitialFormError(errorMsg);
                        }
                        setCurrentStep(step);
                      }}
                      onReset={() => {
                        playBeep(600, 0.15);
                        setStage('entry');
                        setCurrentStep(0);
                        setSubmittedData(null);
                        setInitialFormError('');
                      }}
                    />
                  </motion.div>
                )}

              </AnimatePresence>

            </div>

            {/* RIGHT DECODER CODE STREAM BAR WITH SYSTEM TELEMETRY */}
            {!isMobile && stage === 'application' && currentStep > 0 && currentStep < 10 && (
              <div className="w-1/4 h-[440px] max-h-full glass-panel rounded-2xl overflow-hidden self-center border-r border-r-orange-500/10 shadow-2xl relative block bg-black/40 backdrop-blur-sm">
                <div className="p-3 border-b border-gray-900/40 bg-black/50 text-[10px] font-mono text-gray-500 flex justify-between items-center">
                  <span className="flex items-center gap-1.5"><Terminal className="w-3.5 h-3.5 text-orange-400" /> SYS_FLOW_TRACKER_B</span>
                  <span className="text-orange-400 font-bold">120Hz</span>
                </div>
                <CodeStreamTerminal currentStep={currentStep} />
              </div>
            )}

          </main>

          {/* Clean ambient bottom deck decoration */}
          {!isMobile && (
            <div className="py-4 text-center text-gray-600 font-mono text-[9px] tracking-widest border-t border-t-gray-950 bg-black/40">
              CRAFTED BY THE CODEXA DESIGN NETWORK · SYSTEM COORDINATES ACTIVE © {new Date().getFullYear()}
            </div>
          )}

        </div>
      )}



    </div>
  );
}
