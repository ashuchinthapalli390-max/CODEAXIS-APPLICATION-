/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ArrowRight, ArrowLeft, Check, Sparkles, User, GraduationCap, 
  Globe, Laptop, FileText, CheckSquare, Square, ThumbsUp, AlertCircle, RefreshCw 
} from 'lucide-react';
import { 
  ApplicationInput, AcademicYearType, SemesterType, CodingLevelType, 
  DeviceStatusType, DailyAvailabilityType, ModuleReadinessType, ProjectExperienceType 
} from '../../types';

interface ApplicationFormProps {
  currentStep: number;
  onStepChange: (step: number) => void;
  onSubmitSuccess: (data: ApplicationInput) => void;
  isSubmitting: boolean;
  setIsSubmitting: (submitting: boolean) => void;
  initialError?: string;
  clearInitialError?: () => void;
  initialData?: ApplicationInput | null;
}

const MINDSET_QUESTION_SCENARIOS = [
  {
    id: 'q1',
    sc: '1. After 3 days of trying, a learning module task feels heavily difficult and you are failing to run it. What is your response?',
    options: [
      'Give up on the task and assume you are not fit for coding.',
      'ask for help, understand mistakes, and try again',
      'Skip the task entirely and wait for others to post their answers.',
      'Copy code randomly from another friend\'s screen without understanding.'
    ]
  },
  {
    id: 'q2',
    sc: '2. Codexa Agency gives you credits and access to premium AI tools (like Claude/Gemini). How will you use them?',
    options: [
      'Generate code blindly, paste it, and close the task without reading it.',
      'use AI to learn, debug, and improve own work',
      'Ask the AI to design independent unassigned commercial tasks for personal use.',
      'Resell the access keys secretly to other peer students.'
    ]
  },
  {
    id: 'q3',
    sc: '3. A teammate in your project group is struggling and learning much slower than you. What will you do?',
    options: [
      'Complain to the mentor and ask to kick them out of the team.',
      'help them if possible and keep team progress smooth',
      'Ignore them and finish the entire presentation on your own name.',
      'Bully them or share jokes about their progress.'
    ]
  },
  {
    id: 'q4',
    sc: '4. You successfully completed a tricky module using significant AI tool assistance. What do you do?',
    options: [
      'Claim you wrote every character yourself and are a programming genius.',
      'test it, understand it, and mention if AI helped',
      'Refuse to explain how the code runs because AI generated it.',
      'Delete the repository code so no one can inspect your references.'
    ]
  },
  {
    id: 'q5',
    sc: '5. The client project deadline is tomorrow, but you ran into a logic blocker that might delay the layout. What is your response?',
    options: [
      'Stop replying to team channels and turn off your phone to avoid client chats.',
      'inform the team early and ask for support',
      'Pretend everything is complete and upload a broken script at midnight.',
      'Blame other teammates for delaying your module setup.'
    ]
  },
  {
    id: 'q6',
    sc: '6. When you don’t understand a fundamental coding concept (like state Hooks or APIs), what is your roadmap?',
    options: [
      'Spam the chat workspace asking mentors to explain from scratch without googling.',
      'search, try, ask doubts, and practice',
      'Ignore the topic and pray it will not be used in live tasks.',
      'Convince yourself that state controls are useless and skip.'
    ]
  },
  {
    id: 'q7',
    sc: '7. Which statement represents your internship goals best?',
    options: [
      'I am here only to collect a certificate so I can show it to recruiters.',
      'I want to learn seriously and build real projects',
      'I want to grab any free cloud database hosting or resource codes.',
      'I am testing if I can get some quick automatic money without tasks.'
    ]
  },
  {
    id: 'q8',
    sc: '8. You spotted a typo bug in your group repository that breaks the layout for everyone. What do you do?',
    options: [
      'Ignore it because you didn\'t write that file.',
      'report it clearly and try to fix it',
      'Post screenshots publicly to mock the colleague who made the mistake.',
      'Quietly delete their branch commit.'
    ]
  },
  {
    id: 'q9',
    sc: '9. You stood outstanding and got selected for advanced modules, but a close friend was rejected for missing guidelines. What is your reaction?',
    options: [
      'Boast about your intelligence and tell them they lack skill.',
      'stay humble and focus on learning',
      'Refuse to learn further unless Codexa admits your friend anyway.',
      'Stop talking to them and delete their contact.'
    ]
  },
  {
    id: 'q10',
    sc: '10. Codexa shares a confidential client project file for a training task. What is your policy with it?',
    options: [
      'Upload the files on public GitHub or sell it to other web clients.',
      'use it only for assigned learning/work',
      'Share the zip files in college WhatsApp groups to look cool.',
      'Claim the client and files belong exclusively to your freelance brand.'
    ]
  }
];

const CODING_TOPICS_QUESTIONS = {
  python: {
    title: 'Python Core',
    desc: 'Automation, backend, machine learning, and automation scripts.',
    q1: 'What is Python primarily used for?',
    q1Opts: [
      'Styling buttons on browser screens.',
      'Automation, backend, scripts, AI-related work',
      'Making Android phone mobile notification rings.',
      'None of the above.'
    ],
    q2: 'How do you write a comment in Python?',
    q2Opts: [
      '// for comments',
      '/* for comments */',
      '# for comments',
      '<!-- for comments -->'
    ]
  },
  java: {
    title: 'Java Platform',
    desc: 'Enterprise architectures and multi-threaded systems.',
    q1: 'What type of language is Java?',
    q1Opts: [
      'A pure database markup language.',
      'Object-Oriented Programming language',
      'An interpreted browser-only script.',
      'A design vector layout template tool.'
    ],
    q2: 'What is the entry point of a Java program?',
    q2Opts: [
      'main method',
      'run.js',
      'init() constructor',
      'System.out.println'
    ]
  },
  js_ts: {
    title: 'JavaScript / TypeScript',
    desc: 'Browser dynamics and structural web layers.',
    q1: 'What is JavaScript primarily used for?',
    q1Opts: [
      'Writing secure firmware scripts inside physical cars.',
      'Making websites interactive',
      'Creating layout design slides in Figma.',
      'Configuring server motherboard firewalls.'
    ],
    q2: 'What does TypeScript add to JavaScript?',
    q2Opts: [
      'Prettier layout themes.',
      'Faster graphic frame rate cycles.',
      'JavaScript with extra type safety',
      'Nothing, they are unrelated.'
    ]
  },
  webstack: {
    title: 'WebStack Web Dev',
    desc: 'HTML, CSS, and structural elements.',
    q1: 'What is the purpose of HTML in web development?',
    q1Opts: [
      'HTML is for website structure',
      'HTML is for compiling databases.',
      'HTML is for adding background soundtracks to pages.',
      'HTML is a database management controller.'
    ],
    q2: 'What is the purpose of CSS?',
    q2Opts: [
      'Connecting to cloud servers.',
      'CSS is for styling and design',
      'Executing sql migrations.',
      'None of the above'
    ]
  },
  vibe_coding: {
    title: 'Vibe Coding',
    desc: 'Highly collaborative, prompt-driven prototyping.',
    q1: 'What is Vibe Coding?',
    q1Opts: [
      'Coding while listening to music playlists.',
      'Building apps/websites using AI-assisted coding and prompts',
      'Refusing to run tests or compilers.',
      'Writing random commands on paper.'
    ],
    q2: 'What is key to successful vibe coding?',
    q2Opts: [
      'Accepting whatever code AI provides blindly.',
      'Clear prompts, testing, and understanding the output',
      'Never writing any comments.',
      'Using a slow computer.'
    ]
  },
  ai_prompting: {
    title: 'AI Prompt Engineering',
    desc: 'Harnessing generative AI models for code acceleration.',
    q1: 'What makes a good coding prompt?',
    q1Opts: [
      'Writing single words like "build facebook".',
      'Clear goal, features, tech stack, and expected output',
      'Pasting broken errors without context.',
      'Using secret symbols.'
    ],
    q2: 'What is the best way to handle AI errors?',
    q2Opts: [
      'Give up immediately and blame the model.',
      'Read the error, debug, and ask AI clearly for a fix',
      'Delete your IDE and install it again.',
      'Ignore the errors and keep asking the same prompt.'
    ]
  },
  github_projects: {
    title: 'GitHub & Projects',
    desc: 'Version tracking, source safety, and visual portfolios.',
    q1: 'What is GitHub used for?',
    q1Opts: [
      'Hosting live video gaming server parties.',
      'Storing, sharing, and tracking code projects',
      'Buying website domains directly.',
      'Generating mock credit codes.'
    ],
    q2: 'Why are personal projects important?',
    q2Opts: [
      'They guarantee immediate automatic cash wins.',
      'Show your skills and work experience',
      'They are required to browse internet grids.',
      'They make your computer run faster.'
    ]
  }
};

export default function ApplicationForm({ 
  currentStep, 
  onStepChange, 
  onSubmitSuccess, 
  isSubmitting, 
  setIsSubmitting,
  initialError,
  clearInitialError,
  initialData
}: ApplicationFormProps) {
  
  const [errorLine, setErrorLine] = useState('');

  React.useEffect(() => {
    if (initialError) {
      setErrorLine(initialError);
      if (clearInitialError) {
        clearInitialError();
      }
    }
  }, [initialError, clearInitialError]);

  // Main application record form state (Matching types.ts exactly)
  const [formData, setFormData] = useState<ApplicationInput>(initialData || {
    full_name: '',
    date_of_birth: '',
    email: '',
    phone_number: '',
    whatsapp_number: '',
    discord_username: '',
    city_state: '',

    college_name: '',
    course: '',
    branch: '',
    academic_year: '1st Year',
    semester: '1st Semester',
    roll_number: '',

    github_link: '',
    portfolio_link: '',
    linkedin_link: '',

    coding_level: 'Complete Beginner',
    device_status: 'Yes',
    daily_availability: 'Less than 1 hour',
    module_readiness: 'Yes, I am ready',

    project_experience: 'No',
    future_build_goal: '',
    join_reason: '',
    selection_reason: '',

    // Question answers (Set default as EMPTY string, candidate chooses)
    mindset_answers: {
      q1: '', q2: '', q3: '', q4: '', q5: '', q6: '', q7: '', q8: '', q9: '', q10: ''
    },
    
    coding_awareness_answers: {
      python: { awareness: 'No, but I want to learn' },
      java: { awareness: 'No, but I want to learn' },
      js_ts: { awareness: 'No, but I want to learn' },
      webstack: { awareness: 'No, but I want to learn' },
      vibe_coding: { awareness: 'No, but I want to learn' },
      ai_prompting: { awareness: 'No, but I want to learn' },
      github_projects: { awareness: 'No, but I want to learn' }
    },

    written_answers: {
      failure_experience_answer: '',
      trust_with_tools_answer: '',
      priority_answer: '',
      not_selected_answer: '',
      code_understanding_answer: ''
    },

    agreements: {
      agreement_free_internship: false,
      agreement_selection_quality: false,
      agreement_step_by_step: false,
      agreement_no_misuse: false,
      agreement_revenue_share: false
    }
  });

  // Autosave logic
  React.useEffect(() => {
    const DRAFT_KEY = "codexa_application_draft";
    const STEP_KEY = "codexa_application_step";
    const STARTED_KEY = "codexa_application_started";
    const UPDATED_KEY = "codexa_draft_updated_at";

    const timeout = setTimeout(() => {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
      localStorage.setItem(STEP_KEY, String(currentStep));
      localStorage.setItem(STARTED_KEY, 'true');
      localStorage.setItem(UPDATED_KEY, new Date().toISOString());
    }, 500);

    return () => clearTimeout(timeout);
  }, [formData, currentStep]);

  // Keep track of mindset scenario step sub-indexing (1 to 10)
  const [mindsetSubStep, setMindsetSubStep] = useState(0);

  // Field setters
  const updateFormField = <K extends keyof ApplicationInput>(key: K, value: ApplicationInput[K]) => {
    setFormData(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const updateMindsetAnswer = (qKey: string, choiceSelected: string) => {
    setFormData(prev => ({
      ...prev,
      mindset_answers: {
        ...prev.mindset_answers,
        [qKey]: choiceSelected
      }
    }));
  };

  const updateCodingAwareness = (topic: string, field: 'awareness' | 'q1' | 'q2', val: string) => {
    setFormData(prev => {
      const topicData = (prev.coding_awareness_answers as any)[topic];
      return {
        ...prev,
        coding_awareness_answers: {
          ...prev.coding_awareness_answers,
          [topic]: {
            ...topicData,
            [field]: val
          }
        }
      };
    });
  };

  const updateWrittenAnswer = (field: keyof typeof formData.written_answers, val: string) => {
    setFormData(prev => ({
      ...prev,
      written_answers: {
        ...prev.written_answers,
        [field]: val
      }
    }));
  };

  const updateAgreementToggle = (field: keyof typeof formData.agreements) => {
    setFormData(prev => ({
      ...prev,
      agreements: {
        ...prev.agreements,
        [field]: !prev.agreements[field]
      }
    }));
  };

  // Validators for current step
  const validateStepAndProgress = () => {
    setErrorLine('');

    if (currentStep === 1) {
      if (!formData.full_name.trim()) return setErrorLine('Please submit your Full Name.');
      if (!formData.date_of_birth) return setErrorLine('Date of Birth is required.');
      if (!formData.email.trim() || !formData.email.includes('@')) return setErrorLine('Please provide a valid Email Address.');
      if (!formData.phone_number.trim() || formData.phone_number.length < 8) return setErrorLine('Please provide the phone number.');
      if (!formData.city_state.trim()) return setErrorLine('Please specify your current City / State.');
    }

    if (currentStep === 2) {
      if (!formData.college_name.trim()) return setErrorLine('College name registry is required.');
      if (!formData.course.trim()) return setErrorLine('Specify course (e.g. B.Tech, MCA, BSC).');
      if (!formData.branch.trim()) return setErrorLine('Branch field is required (e.g. CSE, ECE).');
      if (!formData.roll_number.trim()) return setErrorLine('University roll number is requested.');
    }

    if (currentStep === 5) {
      if (!formData.join_reason.trim()) return setErrorLine('Please write why you want to join Codexa Agency.');
      if (!formData.selection_reason.trim()) return setErrorLine('Please write why we should select you.');
      
      // Conditional validation: If yes to project experience, must provide github_link or portfolio_link
      if (formData.project_experience === 'Yes') {
        const hasGithub = formData.github_link && formData.github_link.trim().length > 0;
        const hasPortfolio = formData.portfolio_link && formData.portfolio_link.trim().length > 0;
        if (!hasGithub && !hasPortfolio) {
          return setErrorLine('Since you have previous project experience, please enter your GitHub Link or Portfolio Link in Step 03 (Developer Presence).');
        }
      }
    }

    if (currentStep === 6) {
      // Must answer all 10 mindset scenarios
      for (let i = 1; i <= 10; i++) {
        if (!(formData.mindset_answers as any)[`q${i}`]) {
          setMindsetSubStep(i - 1); // jump to missing question
          return setErrorLine(`Please submit an evaluation choice for Mindset Question ${i}`);
        }
      }
    }

    if (currentStep === 7) {
      // Verify sub questions if they select Yes / Little bit
      const topics = Object.keys(CODING_TOPICS_QUESTIONS) as (keyof typeof CODING_TOPICS_QUESTIONS)[];
      for (let i = 0; i < topics.length; i++) {
        const tKey = topics[i];
        const data = formData.coding_awareness_answers[tKey];
        if (data.awareness === 'Yes' || data.awareness === 'Little bit') {
          if (!data.q1 || !data.q2) {
            return setErrorLine(`Please answer both verification diagnostics for the ${CODING_TOPICS_QUESTIONS[tKey].title} module.`);
          }
        }
      }
    }

    if (currentStep === 8) {
      const answers = formData.written_answers;
      if (!answers.failure_experience_answer.trim()) return setErrorLine('Please write your response for Question 1.');
      if (!answers.trust_with_tools_answer.trim()) return setErrorLine('Please write your response for Question 2.');
      if (!answers.priority_answer.trim()) return setErrorLine('Please write your response for Question 3.');
      if (!answers.not_selected_answer.trim()) return setErrorLine('Please write your response for Question 4.');
      if (!answers.code_understanding_answer.trim()) return setErrorLine('Please write your response for Question 5.');
    }

    if (currentStep === 9) {
      const agreements = formData.agreements;
      if (!agreements.agreement_free_internship || 
          !agreements.agreement_selection_quality || 
          !agreements.agreement_step_by_step || 
          !agreements.agreement_no_misuse || 
          !agreements.agreement_revenue_share) {
        return setErrorLine('You must accept all modular agreements of responsibility before submitting.');
      }
    }

    // Direct progression step
    onStepChange(currentStep + 1);
  };

  // Submit final compiled telemetry to server APIs
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorLine('');

    // MANDATORY AGREEMENT VALIDATION AT THE SUBMIT EVENT (Preventing bypass)
    const agreements = formData.agreements;
    if (!agreements.agreement_free_internship || 
        !agreements.agreement_selection_quality || 
        !agreements.agreement_step_by_step || 
        !agreements.agreement_no_misuse || 
        !agreements.agreement_revenue_share) {
      setErrorLine('You must accept all modular agreements of responsibility before submitting.');
      return;
    }

    // Call onSubmitSuccess to let CompletionVerification perform the server-side checks in Step 10
    onSubmitSuccess(formData);
  };

  return (
    <div className="w-full flex flex-col items-center">
      <style>{`
        @keyframes subtle-float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-4px) rotate(0.2deg); }
        }
      `}</style>
      
      {/* Visual error message banner */}
      {errorLine && (
        <div className="w-full max-w-xl p-3 mb-4 bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-xl flex items-center gap-2 animate-bounce shadow-lg">
          <AlertCircle className="w-4 h-4 text-red-500" />
          <span>{errorLine}</span>
        </div>
      )}

      {/* RENDER CURRENT SECTION DRAWER */}
      <div 
        className="w-full max-w-xl cinematic-glass cinematic-sweep p-6 rounded-2xl relative transition-all duration-500"
        style={{ animation: 'subtle-float 7s cubic-bezier(0.4, 0, 0.2, 1) infinite' }}
        id={`checkpoint-panel-step-${currentStep}`}
      >
        {/* Neon corner bracket accents */}
        <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-blue-500/50 rounded-tl-lg pointer-events-none" />
        <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-blue-500/50 rounded-tr-lg pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-blue-500/50 rounded-bl-lg pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-blue-500/50 rounded-br-lg pointer-events-none" />
        
        {/* Shimmer Light Reflection Sweep Overlay */}
        <div className="absolute inset-0 cinematic-glass-shimmer opacity-80 pointer-events-none rounded-2xl" />
        
        {/* Step headers */}
        <div className="mb-6">
          <div className="flex justify-between items-center text-[10px] font-mono text-blue-400 font-bold tracking-widest uppercase">
            <span>SYS_STEP_0{currentStep}</span>
            <span className="text-gray-500">Node progress: {Math.floor((currentStep / 9) * 100)}%</span>
          </div>
          
          <h2 className="text-xl sm:text-2xl font-bold font-sans text-white tracking-tight mt-1 flex items-center gap-2">
            {currentStep === 1 && (
              <>
                <User className="w-5 h-5 text-blue-500" /> Step 01 — Identity Module
              </>
            )}
            {currentStep === 2 && (
              <>
                <GraduationCap className="w-5 h-5 text-blue-500" /> Step 02 — Academic Module
              </>
            )}
            {currentStep === 3 && (
              <>
                <Globe className="w-5 h-5 text-blue-500" /> Step 03 — Developer Presence
              </>
            )}
            {currentStep === 4 && (
              <>
                <Laptop className="w-5 h-5 text-blue-500" /> Step 04 — Readiness Scan
              </>
            )}
            {currentStep === 5 && (
              <>
                <Sparkles className="w-5 h-5 text-blue-500" /> Step 05 — Intent Mapping
              </>
            )}
            {currentStep === 6 && (
              <>
                <CheckSquare className="w-5 h-5 text-blue-500" /> Step 06 — Mindset Assessment
              </>
            )}
            {currentStep === 7 && (
              <>
                <Laptop className="w-5 h-5 text-blue-500" /> Step 07 — Coding Awareness Scan
              </>
            )}
            {currentStep === 8 && (
              <>
                <FileText className="w-5 h-5 text-blue-500" /> Step 08 — Thought Process
              </>
            )}
            {currentStep === 9 && (
              <>
                <ThumbsUp className="w-5 h-5 text-blue-500" /> Step 09 — Final Confirmation
              </>
            )}
          </h2>
        </div>

        {/* --- STEP 1: IDENTITY MODULE --- */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">Full Name <span className="text-rose-500 font-bold">*</span></label>
              <input 
                type="text" 
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                placeholder="Ashu Kumar"
                value={formData.full_name}
                onChange={(e) => updateFormField('full_name', e.target.value)}
                id="field-full-name"
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">Date of Birth <span className="text-rose-500 font-bold">*</span></label>
                <input 
                  type="date" 
                  className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 text-gray-400"
                  value={formData.date_of_birth}
                  onChange={(e) => updateFormField('date_of_birth', e.target.value)}
                  id="field-dob"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">Email Address <span className="text-rose-500 font-bold">*</span></label>
                <input 
                  type="email" 
                  className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  placeholder="ashu@gmail.com"
                  value={formData.email}
                  onChange={(e) => updateFormField('email', e.target.value)}
                  id="field-email"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">Phone Number <span className="text-rose-500 font-bold">*</span></label>
                <input 
                  type="tel" 
                  className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  placeholder="+91 9876543210"
                  value={formData.phone_number}
                  onChange={(e) => updateFormField('phone_number', e.target.value)}
                  id="field-phone"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">WhatsApp Contact (Optional)</label>
                <input 
                  type="tel" 
                  className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  placeholder="+91 9876543210"
                  value={formData.whatsapp_number}
                  onChange={(e) => updateFormField('whatsapp_number', e.target.value)}
                  id="field-whatsapp"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">Discord Username (Optional)</label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 text-blue-300"
                  placeholder="ashu_dev"
                  value={formData.discord_username}
                  onChange={(e) => updateFormField('discord_username', e.target.value)}
                  id="field-discord"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">City / State <span className="text-rose-500 font-bold">*</span></label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  placeholder="Hyderabad, Telangana"
                  value={formData.city_state}
                  onChange={(e) => updateFormField('city_state', e.target.value)}
                  id="field-city"
                />
              </div>
            </div>
          </div>
        )}

        {/* --- STEP 2: ACADEMIC MODULE --- */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">University / College Name <span className="text-rose-500 font-bold">*</span></label>
              <input 
                type="text" 
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                placeholder="Osmania University"
                value={formData.college_name}
                onChange={(e) => updateFormField('college_name', e.target.value)}
                id="field-college"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">Course Specialization <span className="text-rose-500 font-bold">*</span></label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  placeholder="B.Tech"
                  value={formData.course}
                  onChange={(e) => updateFormField('course', e.target.value)}
                  id="field-course"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">Branch Specialization <span className="text-rose-500 font-bold">*</span></label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  placeholder="CSE"
                  value={formData.branch}
                  onChange={(e) => updateFormField('branch', e.target.value)}
                  id="field-branch"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">Academic Year</label>
                <select 
                  className="w-full px-3 py-2 bg-black border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  value={formData.academic_year}
                  onChange={(e) => updateFormField('academic_year', e.target.value as AcademicYearType)}
                  id="field-year"
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="Passed Out">Passed Out</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">Current Semester</label>
                <select 
                  className="w-full px-3 py-2 bg-black border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  value={formData.semester}
                  onChange={(e) => updateFormField('semester', e.target.value as SemesterType)}
                  id="field-semester"
                >
                  <option value="1st Semester">1st Semester</option>
                  <option value="2nd Semester">2nd Semester</option>
                  <option value="3rd Semester">3rd Semester</option>
                  <option value="4th Semester">4th Semester</option>
                  <option value="5th Semester">5th Semester</option>
                  <option value="6th Semester">6th Semester</option>
                  <option value="7th Semester">7th Semester</option>
                  <option value="8th Semester">8th Semester</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-450 mb-1 uppercase tracking-wider">University Roll Number <span className="text-rose-500 font-bold">*</span></label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 font-mono"
                  placeholder="1604-20-733-021"
                  value={formData.roll_number}
                  onChange={(e) => updateFormField('roll_number', e.target.value)}
                  id="field-roll"
                />
              </div>
            </div>
          </div>
        )}

        {/* --- STEP 3: DEVELOPER PRESENCE --- */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <p className="text-xs text-gray-400">Share your structural network nodes. This influences profile completeness matrix scoring (+8 points).</p>
            
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider flex items-center justify-between">
                GitHub Link (Optional)
                {formData.github_link && formData.github_link.trim().length > 10 && (
                  <span className="text-[10px] text-green-400 animate-pulse font-sans font-bold flex items-center gap-1">● Profile detected</span>
                )}
              </label>
              <input 
                type="url" 
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                placeholder="https://github.com/username"
                value={formData.github_link}
                onChange={(e) => updateFormField('github_link', e.target.value)}
                id="field-github"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider flex items-center justify-between">
                Portfolio Link (Optional)
                {formData.portfolio_link && formData.portfolio_link.trim().length > 10 && (
                  <span className="text-[10px] text-green-400 animate-pulse font-sans font-bold flex items-center gap-1">● Signal detected</span>
                )}
              </label>
              <input 
                type="url" 
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                placeholder="https://myportfolio.dev"
                value={formData.portfolio_link}
                onChange={(e) => updateFormField('portfolio_link', e.target.value)}
                id="field-portfolio"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider flex items-center justify-between">
                LinkedIn Profile Link (Optional)
                {formData.linkedin_link && formData.linkedin_link.trim().length > 10 && (
                  <span className="text-[10px] text-green-400 animate-pulse font-sans font-bold flex items-center gap-1">● Anchor detected</span>
                )}
              </label>
              <input 
                type="url" 
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                placeholder="https://linkedin.com/in/username"
                value={formData.linkedin_link}
                onChange={(e) => updateFormField('linkedin_link', e.target.value)}
                id="field-linkedin"
              />
            </div>
          </div>
        )}

        {/* --- STEP 4: READINESS SCAN --- */}
        {currentStep === 4 && (
          <div className="space-y-4">
            
            <div className="p-3 bg-blue-950/20 border border-blue-500/25 rounded-xl flex items-center justify-between">
              <span className="text-[10px] font-mono text-blue-300 uppercase tracking-widest animate-pulse">Scanning Readiness parameters...</span>
              <span className="text-[10px] font-mono text-green-400 font-bold">COMMITMENT SCAN: OK</span>
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider">Current Coding Level</label>
              <div className="grid grid-cols-2 gap-2 mt-1.5">
                {['Complete Beginner', 'Basic Knowledge', 'Intermediate', 'Advanced'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => updateFormField('coding_level', lvl as CodingLevelType)}
                    className={`p-2.5 rounded-xl text-xs font-mono border text-left cursor-pointer transition-all ${
                      formData.coding_level === lvl 
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-bold shadow-lg shadow-blue-500/10'
                        : 'bg-black/40 border-gray-800 text-gray-400 hover:border-gray-700'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider">Do you have personal Laptop / PC?</label>
                <select 
                  className="w-full mt-1.5 px-3 py-2 bg-black border border-gray-800 rounded-xl text-white text-xs focus:outline-none focus:border-blue-500"
                  value={formData.device_status}
                  onChange={(e) => updateFormField('device_status', e.target.value as DeviceStatusType)}
                  id="field-laptop"
                >
                  <option value="Yes">Yes, working Laptop/PC exists</option>
                  <option value="No">No computer</option>
                  <option value="Mobile Only">Mobile phone only</option>
                  <option value="Will Arrange Soon">Will arrange one very soon</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider">Daily Time Availability</label>
                <select 
                  className="w-full mt-1.5 px-3 py-2 bg-black border border-gray-800 rounded-xl text-white text-xs focus:outline-none focus:border-blue-500"
                  value={formData.daily_availability}
                  onChange={(e) => updateFormField('daily_availability', e.target.value as DailyAvailabilityType)}
                  id="field-time"
                >
                  <option value="Less than 1 hour">Less than 1 hour</option>
                  <option value="1–2 hours">1–2 hours daily</option>
                  <option value="2–4 hours">2–4 hours daily</option>
                  <option value="4+ hours">4+ hours dedicated learning</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5 uppercase tracking-wider">Are you ready to learn all modules step-by-step?</label>
              <select 
                className="w-full px-3 py-2 bg-black border border-gray-800 rounded-xl text-white text-xs focus:outline-none focus:border-blue-500"
                value={formData.module_readiness}
                onChange={(e) => updateFormField('module_readiness', e.target.value as ModuleReadinessType)}
                id="field-ready"
              >
                <option value="Yes, I am ready">Yes, I am ready to complete everything</option>
                <option value="I need guidance">I need high guidance but I want to learn</option>
                <option value="I am beginner but serious">I am a total beginner, but highly serious</option>
              </select>
            </div>

          </div>
        )}

        {/* --- STEP 5: SKILLS & INTENT MODULE --- */}
        {currentStep === 5 && (
          <div className="space-y-4">
            
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5 uppercase tracking-wider">Previous Coding / Project Experience?</label>
              <select 
                className="w-full px-3 py-2 bg-black border border-gray-800 rounded-xl text-white text-xs focus:outline-none focus:border-blue-500"
                value={formData.project_experience}
                onChange={(e) => updateFormField('project_experience', e.target.value as ProjectExperienceType)}
                id="field-experience"
              >
                <option value="Yes">Yes, I have created code projects before</option>
                <option value="No">No previous projects</option>
                <option value="Tried but not completed">Tried building but failed to complete</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider">What do you want to build in the future?</label>
              <textarea 
                className="w-full mt-1 px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-xs focus:outline-none focus:border-blue-500 h-16 resize-none"
                placeholder="E.g. A dynamic real-time team chat platform or AI-assisted scheduling system..."
                value={formData.future_build_goal}
                onChange={(e) => updateFormField('future_build_goal', e.target.value)}
                id="field-build-future"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider">Why do you want to join Codexa Agency? <span className="text-rose-500 font-bold">*</span></label>
              <textarea 
                className="w-full mt-1 px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-xs focus:outline-none focus:border-blue-500 h-16 resize-none"
                placeholder="Honest reason why Codexa matches your expectations..."
                value={formData.join_reason}
                onChange={(e) => updateFormField('join_reason', e.target.value)}
                id="field-why-join"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider">Why should we select you? <span className="text-rose-500 font-bold">*</span></label>
              <textarea 
                className="w-full mt-1 px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-white text-xs focus:outline-none focus:border-blue-500 h-16 resize-none"
                placeholder="What values, dedication, or skill sets can you bring..."
                value={formData.selection_reason}
                onChange={(e) => updateFormField('selection_reason', e.target.value)}
                id="field-why-select"
              />
            </div>

          </div>
        )}

        {/* --- STEP 6: MINDSET & RESPONSIBILITY ASSESSMENT --- */}
        {currentStep === 6 && (() => {
          const clampedIdx = Math.max(0, Math.min(mindsetSubStep, 9));
          const currentScenario = MINDSET_QUESTION_SCENARIOS[clampedIdx];
          return (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-black/40 border border-gray-800 p-2.5 rounded-xl text-xs font-mono mb-2">
                <span className="text-blue-400">Mindset Question scenario:</span>
                <span className="font-bold text-white">{clampedIdx + 1} of 10</span>
              </div>

              <div className="p-3 bg-black/60 border border-gray-900 rounded-xl min-h-[60px] flex items-center justify-center">
                <p className="text-gray-300 text-xs sm:text-sm font-medium italic text-center text-blue-100">
                  {currentScenario.sc}
                </p>
              </div>

              <div className="space-y-2 mt-4">
                {currentScenario.options.map((opt, optIdx) => {
                  const qKey = currentScenario.id;
                  const activeAns = (formData.mindset_answers as any)[qKey];
                  const isSelected = activeAns === opt;

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => {
                        updateMindsetAnswer(qKey, opt);
                        // Auto-increment logic safely clamped
                        setTimeout(() => {
                          setMindsetSubStep(prev => prev < 9 ? prev + 1 : prev);
                        }, 300);
                      }}
                      className={`w-full p-3 rounded-xl border text-xs text-left cursor-pointer transition-all flex items-start gap-2.5 ${
                        isSelected
                          ? 'bg-blue-600/25 border-blue-500 text-blue-300 font-semibold shadow-lg shadow-blue-500/10'
                          : 'bg-black/50 border-gray-800/80 text-gray-400 hover:border-gray-700'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0 animate-ping" />
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Back & Forth controls */}
              <div className="flex justify-between items-center mt-4 border-t border-gray-800/40 pt-3">
                <button
                  type="button"
                  className={`px-3 py-1 bg-gray-900 border border-gray-800 rounded-lg text-[10px] font-mono text-gray-400 hover:text-white cursor-pointer ${clampedIdx === 0 ? 'opacity-30 pointer-events-none' : ''}`}
                  onClick={() => setMindsetSubStep(prev => Math.max(0, prev - 1))}
                >
                  Previous scenario
                </button>
                
                <div className="flex gap-1">
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <span 
                      key={idx} 
                      className={`w-1.5 h-1.5 rounded-full ${idx === clampedIdx ? 'bg-blue-500 shadow-md shadow-blue-500/50' : (formData.mindset_answers as any)[`q${idx+1}`] ? 'bg-green-500/60' : 'bg-gray-800'}`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  className={`px-3 py-1 bg-gray-900 border border-gray-800 rounded-lg text-[10px] font-mono text-gray-400 hover:text-white cursor-pointer ${clampedIdx === 9 ? 'opacity-30 pointer-events-none' : ''}`}
                  onClick={() => setMindsetSubStep(prev => Math.min(9, prev + 1))}
                >
                  Next scenario
                </button>
              </div>

            </div>
          );
        })()}

        {/* --- STEP 7: CODING AWARENESS SCAN --- */}
        {currentStep === 7 && (
          <div className="space-y-6 max-h-[350px] overflow-y-auto pr-1">
            <div className="p-3 bg-black/40 border border-gray-800 rounded-xl text-center">
              <p className="text-xs text-blue-300 font-semibold mb-1">💡 Baseline Skill Screening Node</p>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                This is not a hard coding test. We just want to map your current knowledge areas. Beginners can apply securely. Be completely honest.
              </p>
            </div>

            {Object.entries(CODING_TOPICS_QUESTIONS).map(([tKey, block]) => {
              const activeTopicData = (formData.coding_awareness_answers as any)[tKey];
              const scoreAware = activeTopicData.awareness;
              const hasSubQuestions = scoreAware === 'Yes' || scoreAware === 'Little bit';

              return (
                <div key={tKey} className="pb-4 border-b border-gray-800/50 last:border-0 last:pb-0">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1.5 mb-2">
                    <div>
                      <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">{block.title}</h4>
                      <p className="text-[10px] text-gray-400 leading-normal">{block.desc}</p>
                    </div>
                    
                    <select 
                      className="px-2 py-1 bg-black border border-gray-800 rounded-lg text-[10px] text-blue-300 focus:outline-none focus:border-blue-500"
                      value={scoreAware}
                      onChange={(e) => updateCodingAwareness(tKey, 'awareness', e.target.value)}
                    >
                      <option value="No, but I want to learn">No idea</option>
                      <option value="Little bit">Little bit index</option>
                      <option value="Yes">Yes, working experience</option>
                    </select>
                  </div>

                  {hasSubQuestions && (
                    <div className="mt-3 pl-3 border-l-2 border-l-blue-500/30 space-y-3.5 animate-fadeIn">
                      
                      {/* Q1 Sub */}
                      <div>
                        <label className="block text-[10px] font-mono text-gray-400 mb-1 uppercase tracking-wider">{block.q1}</label>
                        <select
                          className="w-full px-2 py-1.5 bg-black/80 border border-gray-800 text-[11px] text-gray-300 rounded-lg focus:outline-none focus:border-blue-500 pointer-events-auto"
                          value={activeTopicData.q1 || ''}
                          onChange={(e) => updateCodingAwareness(tKey, 'q1', e.target.value)}
                        >
                          <option value="">[Select diagnostic option]</option>
                          {block.q1Opts.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>

                      {/* Q2 Sub */}
                      <div>
                        <label className="block text-[10px] font-mono text-gray-400 mb-1 uppercase tracking-wider">{block.q2}</label>
                        <select
                          className="w-full px-2 py-1.5 bg-black/80 border border-gray-800 text-[11px] text-gray-300 rounded-lg focus:outline-none focus:border-blue-500 pointer-events-auto"
                          value={activeTopicData.q2 || ''}
                          onChange={(e) => updateCodingAwareness(tKey, 'q2', e.target.value)}
                        >
                          <option value="">[Select syntax option]</option>
                          {block.q2Opts.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>

                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}

        {/* --- STEP 8: THOUGHT PROCESS PARAGRAPHS --- */}
        {currentStep === 8 && (
          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
            <div className="p-2.5 bg-black/50 border border-gray-800/60 rounded-xl text-center text-[10px] font-mono text-gray-400">
              <span className="text-blue-400 animate-pulse font-bold">AWAITING THOUGHT TRANSCRIPTION... </span>
              Please provide brief honest answers to fulfill candidate thought diagnostics.
            </div>

            {/* Q1 failed */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider">
                1. Tell us about one time you failed or got stuck while learning something. What did you do? <span className="text-rose-500 font-bold">*</span>
              </label>
              <textarea
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 h-16 resize-none"
                placeholder="Details of your roadblock and debugging road-map..."
                value={formData.written_answers.failure_experience_answer}
                onChange={(e) => updateWrittenAnswer('failure_experience_answer', e.target.value)}
                id="essay-roadblock"
              />
            </div>

            {/* Q2 trust */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider">
                2. Why should Codexa Agency trust you with AI tools and project resources? <span className="text-rose-500 font-bold">*</span>
              </label>
              <textarea
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 h-16 resize-none"
                placeholder="Highlight your moral honesty index and responsibility policies..."
                value={formData.written_answers.trust_with_tools_answer}
                onChange={(e) => updateWrittenAnswer('trust_with_tools_answer', e.target.value)}
                id="essay-trust"
              />
            </div>

            {/* Q3 values */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider">
                3. What matters more to you: learning, certificate, free tools, or earning? Explain honestly. <span className="text-rose-500 font-bold">*</span>
              </label>
              <textarea
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 h-16 resize-none"
                placeholder="Give your rank of priorities and reasons sincerely..."
                value={formData.written_answers.priority_answer}
                onChange={(e) => updateWrittenAnswer('priority_answer', e.target.value)}
                id="essay-priorities"
              />
            </div>

            {/* Q4 rejection */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider">
                4. If you are not selected, what will you do next? <span className="text-rose-500 font-bold">*</span>
              </label>
              <textarea
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 h-16 resize-none"
                placeholder="Your subsequent coding milestones if you miss this window..."
                value={formData.written_answers.not_selected_answer}
                onChange={(e) => updateWrittenAnswer('not_selected_answer', e.target.value)}
                id="essay-next-plan"
              />
            </div>

            {/* Q5 logic */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1 uppercase tracking-wider">
                5. What will you do if your code works but you don’t understand how it works? <span className="text-rose-500 font-bold">*</span>
              </label>
              <textarea
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 h-16 resize-none"
                placeholder="Your action checking syntax instead of pushing raw components..."
                value={formData.written_answers.code_understanding_answer}
                onChange={(e) => updateWrittenAnswer('code_understanding_answer', e.target.value)}
                id="essay-code-understanding"
              />
            </div>

          </div>
        )}

        {/* --- STEP 9: AGREEMENT AND DISCLOSURE --- */}
        {currentStep === 9 && (
          <form onSubmit={handleFinalSubmit} className="space-y-4">
            <p className="text-xs text-gray-400">Validate the final regulatory covenants of Codexa Internship. This unlocks submission pipelines.</p>
            
            <div className="space-y-3">
              {[
                { label: 'agreement_free_internship', text: 'I understand this is an completely free internship application containing full developer learning systems.' },
                { label: 'agreement_selection_quality', text: 'I understand selection depends ultimately on my seriousness, active participation, and screening qualities.' },
                { label: 'agreement_step_by_step', text: 'I understand all curriculum components and modules will be coached strictly step-by-step.' },
                { label: 'agreement_no_misuse', text: 'I promise to never misuse generative AI channels, Codexa resources, client private codes, or internal databases.' },
                { label: 'agreement_revenue_share', text: 'I understand client revenue share formulas apply exclusively to selected high-skilled members after internship completion.' }
              ].map((item) => {
                const checked = (formData.agreements as any)[item.label];
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => updateAgreementToggle(item.label as any)}
                    className="w-full p-3 rounded-xl border border-gray-800/80 bg-black/50 text-left cursor-pointer hover:border-gray-700 text-xs transition-colors flex items-start gap-3 text-gray-300"
                  >
                    <div className="mt-0.5 flex-shrink-0 text-blue-500">
                      {checked ? <CheckSquare className="w-4 h-4 text-blue-500" /> : <Square className="w-4 h-4" />}
                    </div>
                    <span>{item.text}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              className="relative overflow-hidden w-full mt-6 py-3.5 bg-gradient-to-b from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white font-mono font-black text-xs uppercase rounded-xl tracking-widest cursor-pointer shadow-[0_4px_22px_rgba(59,130,246,0.3)] hover:shadow-[0_6px_28px_rgba(59,130,246,0.48)] border-b-4 border-blue-950 active:border-b-0 active:translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50 select-none animate-pulse"
              disabled={isSubmitting}
              id="field-apply-submit-btn"
            >
              {/* Elegant red side-accent strip on 3D buttons for hacker aesthetic contrast */}
              <span className="absolute top-0 left-0 w-1.5 h-full bg-red-500" />
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" /> Submitting Application...
                </>
              ) : (
                <>
                  Submit Application <Sparkles className="w-4 h-4 text-white animate-bounce" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Card persistent navigation footer */}
        {currentStep <= 9 && (
          <div className="mt-6 pt-4 border-t border-gray-905/60 flex justify-between items-center select-none font-mono font-extrabold text-xs">
            <button
              type="button"
              onClick={() => onStepChange(currentStep - 1)}
              className={`px-4 py-2 bg-neutral-900 border border-neutral-800 text-gray-400 hover:text-white rounded-xl text-xs border-b-4 border-neutral-950 active:border-b-0 active:translate-y-0.5 transition-all cursor-pointer flex items-center gap-1.5 ${currentStep === 1 ? 'opacity-0 pointer-events-none' : ''}`}
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Previous Step
            </button>

            {currentStep < 9 && (
              <button
                type="button"
                onClick={validateStepAndProgress}
                className="relative overflow-hidden px-4.5 py-2 bg-gradient-to-b from-blue-600 to-blue-850 hover:from-blue-500 hover:to-blue-750 text-white font-extrabold rounded-xl text-xs cursor-pointer border-b-4 border-blue-950 active:border-b-0 active:translate-y-0.5 transition-all shadow-[0_3px_12px_rgba(59,130,246,0.25)] flex items-center justify-center gap-1.5"
                id="checkpoint-advance-btn"
              >
                <span className="absolute top-0 left-0 w-1 h-full bg-red-500" />
                Next Step <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
