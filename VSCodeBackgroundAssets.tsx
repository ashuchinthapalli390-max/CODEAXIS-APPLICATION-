/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Terminal, Folder, FileCode, Check, GitBranch, 
  Settings, ChevronRight, Search, Code, Command, Bell, Layers
} from 'lucide-react';

interface VSAssetProps {
  className?: string;
  style?: React.CSSProperties;
}

/**
 * 1. VSCodeCommandPalette
 * A floating, high-tech command panel mimicking VS Code's palette (Ctrl+Shift+P)
 * showing candidate-checking commands.
 */
export function VSCodeCommandPalette({ className = '', style }: VSAssetProps) {
  return (
    <div 
      className={`relative overflow-hidden rounded-xl border border-cyan-500/30 bg-black/85 backdrop-blur-md p-4 shadow-[0_20px_50px_rgba(6,182,212,0.15)] flex flex-col gap-3 font-mono text-[10px] text-gray-300 pointer-events-none select-none ${className}`}
      style={style}
    >
      {/* Background scanline & shimmer */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/[0.03] to-transparent pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_8px_#22d3ee]" />

      <div className="flex items-center gap-2.5 border-b border-gray-900 pb-2">
        <Command className="w-4 h-4 text-cyan-400 animate-pulse" />
        <div className="flex-1 flex items-center justify-between">
          <span className="text-cyan-300 font-bold uppercase tracking-wider">Command Palette</span>
          <span className="text-gray-600 font-extrabold text-[8px] bg-gray-950 px-1 py-0.5 rounded border border-gray-900">CMD + SHIFT + P</span>
        </div>
      </div>

      {/* Mock Search input */}
      <div className="flex items-center gap-2 bg-gray-950/80 border border-gray-900 px-2.5 py-1.5 rounded-lg text-cyan-400">
        <Search className="w-3.5 h-3.5 text-gray-500" />
        <span className="text-[11px] animate-pulse">Developer: Initiate Alliance Evaluation...</span>
      </div>

      {/* Suggested Command list items */}
      <div className="space-y-1.5 pt-1">
        <div className="flex justify-between items-center px-1.5 py-1 rounded bg-cyan-950/20 text-cyan-400 border-l-2 border-cyan-500">
          <span>&gt; evaluate_candidate_alignment.sh</span>
          <span className="text-[8px] text-cyan-500">ACTIVE</span>
        </div>
        <div className="flex justify-between items-center px-1.5 py-1 text-gray-500 hover:text-gray-300 hover:bg-gray-900/40 rounded transition-colors">
          <span>&gt; deploy_to_cohort_mainnet.exe</span>
          <span className="text-[8px] text-gray-650 font-normal">READY</span>
        </div>
        <div className="flex justify-between items-center px-1.5 py-1 text-gray-500 hover:text-gray-300 hover:bg-gray-900/40 rounded transition-colors">
          <span>&gt; scan_github_repository_depth</span>
          <span className="text-[8px] text-gray-650 font-normal">DEFAULT</span>
        </div>
        <div className="flex justify-between items-center px-1.5 py-1 text-gray-500 hover:text-gray-300 hover:bg-gray-900/40 rounded transition-colors">
          <span>&gt; format_thought_transcripts</span>
          <span className="text-[8px] text-gray-650 font-normal">DONE</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 2. VSCodeFileDirectory
 * A sidebar component showing code organization and structured folders.
 */
export function VSCodeFileDirectory({ className = '', style }: VSAssetProps) {
  const folders = [
    { name: 'config', type: 'folder', items: ['vite.config.ts', 'tailwind.config.js'] },
    { name: 'src', type: 'folder', items: ['App.tsx', 'main.tsx', 'index.css'] },
    { name: 'server', type: 'folder', items: ['server.ts', 'auth.ts', 'db.ts'] },
    { name: 'tests', type: 'folder', items: ['candidate.test.ts'] },
  ];

  return (
    <div 
      className={`rounded-xl border border-blue-500/15 bg-black/85 backdrop-blur-md p-4 font-mono text-[9px] text-gray-400 shadow-[0_15px_35px_rgba(0,0,0,0.6)] flex flex-col gap-2.5 pointer-events-none select-none ${className}`}
      style={style}
    >
      <div className="flex justify-between items-center border-b border-gray-900 pb-2">
        <span className="text-gray-300 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-blue-500" /> FILE EXPLORER
        </span>
        <span className="text-gray-650 animate-pulse text-[8px] font-black">WS_WORKSPACE</span>
      </div>

      <div className="space-y-2 mt-1">
        {folders.map((folder, fidx) => (
          <div key={fidx} className="space-y-1">
            <div className="flex items-center gap-1 text-blue-400 font-bold">
              <ChevronRight className="w-3 h-3 text-cyan-500 rotate-90" />
              <Folder className="w-3.5 h-3.5 text-blue-500/80" />
              <span>{folder.name}</span>
            </div>
            <div className="pl-4 space-y-1 border-l border-gray-900 ml-1.5">
              {folder.items.map((file, idx) => {
                const isActive = file === 'server.ts' || file === 'App.tsx';
                return (
                  <div key={idx} className={`flex items-center gap-1.5 ${isActive ? 'text-cyan-400 font-black' : 'text-gray-500'}`}>
                    <FileCode className={`w-3 h-3 ${isActive ? 'text-cyan-400' : 'text-gray-600'}`} />
                    <span>{file}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 3. VSCodeStatusBar
 * A widescreen status bar panel styled around active compilation and repository indicators.
 */
export function VSCodeStatusBar({ className = '', style }: VSAssetProps) {
  return (
    <div 
      className={`rounded-lg border border-purple-500/20 bg-black/90 backdrop-blur-md px-3.5 py-1.5 font-mono text-[8px] sm:text-[9px] text-gray-400 shadow-2xl flex items-center justify-between pointer-events-none select-none ${className}`}
      style={style}
    >
      <div className="flex items-center gap-3.5">
        <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-950/40 text-blue-400 border border-blue-500/20">
          <GitBranch className="w-3 h-3 text-blue-400" />
          <span className="font-bold">main*</span>
        </div>
        <div className="flex items-center gap-1.5 text-green-400">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
          <span>Sync Successful</span>
        </div>
        <div className="hidden md:flex items-center gap-1 text-gray-500">
          <span>Modules:</span>
          <span className="text-gray-300 font-bold">148 compiled</span>
        </div>
      </div>

      <div className="flex items-center gap-3.5">
        <div className="flex items-center gap-1 text-purple-400 animate-pulse">
          <Code className="w-3 h-3" />
          <span>Prettier Enabled</span>
        </div>
        <div className="flex items-center gap-1 text-gray-500">
          <span>UTF-8</span>
        </div>
        <div className="flex items-center gap-1 text-gray-500">
          <span>PORT:</span>
          <span className="text-cyan-400 font-bold">3000</span>
        </div>
        <div className="flex items-center gap-1 text-gray-500">
          <Bell className="w-3 h-3 text-cyan-400 animate-bounce" />
        </div>
      </div>
    </div>
  );
}

/**
 * 4. VSCodeMiniMap
 * A vertical preview block modeling code minimap structure.
 */
export function VSCodeMiniMap({ className = '', style }: VSAssetProps) {
  const codeDashes = [
    [10, 20, 15],
    [5, 40],
    [25, 20, 10, 5],
    [],
    [15, 30, 20],
    [45, 10],
    [8, 12, 10, 5],
    [12, 20, 15, 20],
    [],
    [30, 15],
    [10, 35, 15],
    [5, 20, 10],
    [15, 40, 5],
  ];

  return (
    <div 
      className={`rounded-lg border border-cyan-500/10 bg-black/60 p-2.5 font-mono shadow-md w-24 flex flex-col gap-1 pointer-events-none select-none ${className}`}
      style={style}
    >
      <div className="text-[7px] text-cyan-500/50 uppercase tracking-widest font-black text-center border-b border-gray-900 pb-1 mb-1">
        Minimap
      </div>
      <div className="space-y-[2px]">
        {codeDashes.map((line, idx) => {
          if (line.length === 0) return <div key={idx} className="h-1" />;
          return (
            <div key={idx} className="flex gap-[1.5px] items-center h-[3px]">
              {line.map((width, widx) => {
                let colorClass = 'bg-gray-800';
                if (widx % 3 === 0) colorClass = 'bg-purple-600/60';
                else if (widx % 3 === 1) colorClass = 'bg-cyan-550/60';
                else if (widx % 3 === 2) colorClass = 'bg-amber-500/50';

                return (
                  <div 
                    key={widx} 
                    className={`h-[1.5px] rounded-full ${colorClass}`} 
                    style={{ width: `${width / 5}px` }} 
                  />
                );
              })}
            </div>
          );
        })}
      </div>
      {/* Simulation Slider Box overlay */}
      <div className="absolute left-0 right-0 h-10 border border-cyan-500/20 bg-cyan-500/[0.04] pointer-events-none rounded animate-pulse" style={{ top: '30%' }} />
    </div>
  );
}

/**
 * Main VSCodeBackgroundAssets Group
 * Packaged collection for layout inclusion or sample renderings.
 */
export default function VSCodeBackgroundAssets() {
  return (
    <div className="grid grid-cols-2 gap-4 w-full max-w-2xl bg-black/10 p-5 rounded-2xl border border-gray-900/50">
      <VSCodeCommandPalette />
      <VSCodeFileDirectory />
      <div className="col-span-2">
        <VSCodeStatusBar />
      </div>
    </div>
  );
}
