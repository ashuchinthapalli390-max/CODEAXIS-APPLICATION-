/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';

interface LogoProps {
  className?: string;
  isAnimated?: boolean;
  variant?: 'full' | 'navbar' | 'icon-only';
  delay?: number;
}

export default function Logo({ className = '', isAnimated = false, variant = 'full', delay = 0 }: LogoProps) {
  // If not animated, we just render static elements
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: delay,
      }
    }
  };

  const drawBorder = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: { pathLength: { type: "spring", duration: 1.5, bounce: 0 }, opacity: { duration: 0.3 } }
    }
  };

  const itemFadeIn = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", damping: 12, stiffness: 100 }
    }
  };

  const snapAndGlow = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: { type: "spring", damping: 10, stiffness: 150 }
    }
  };

  const stretchTracking = {
    hidden: { opacity: 0, letterSpacing: "0.1em" },
    visible: {
      opacity: 1,
      letterSpacing: "0.4em",
      transition: { duration: 1.2, ease: "easeOut" }
    }
  };

  const baseSvgProps = {
    xmlns: "http://www.w3.org/2000/svg",
    className: `w-full h-full ${className}`,
    style: { overflow: 'visible' }
  };

  if (variant === 'icon-only') {
    return (
      <div className={`aspect-square select-none pointer-events-none flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 100 100" {...baseSvgProps}>
          <g>
            {/* Window Frame background */}
            <rect x="10" y="15" width="80" height="70" rx="8" ry="8" fill="#030408" stroke="#1e3a8a" strokeWidth="2.5" />
            
            {/* Header window line */}
            <line x1="10" y1="32" x2="90" y2="32" stroke="#1e3a8a" strokeWidth="1.5" />
            
            {/* Header Dots (Red / Blue / White as requested) */}
            <circle cx="22" cy="23" r="2.5" fill="#EF4444" />
            <circle cx="30" cy="23" r="2.5" fill="#3B82F6" />
            <circle cx="38" cy="23" r="2.5" fill="#FFFFFF" />

            {/* Cyan/Blue 'C' stylized left */}
            <path d="M 40,43 L 28,43 L 28,67 L 40,67" fill="none" stroke="#2563EB" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />

            {/* Red 'X' stylized right */}
            <line x1="56" y1="43" x2="72" y2="67" stroke="#EF4444" strokeWidth="6.5" strokeLinecap="round" />
            <line x1="72" y1="43" x2="56" y2="67" stroke="#EF4444" strokeWidth="6.5" strokeLinecap="round" />

            {/* High-tech coding symbol </> in inner center */}
            <path d="M 42,50 L 38,55 L 42,60" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="46" y1="48" x2="52" y2="62" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 56,50 L 60,55 L 56,60" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

            {/* Mouse cursor arrow */}
            <path d="M 72,62 L 80,72 L 75,72 L 72,77 L 70,76 L 72,71 L 67,71 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="0.5" />
          </g>
        </svg>
      </div>
    );
  }

  if (variant === 'navbar') {
    return (
      <div className={`flex items-center gap-3 select-none ${className}`}>
        <div className="w-10 h-10 flex-shrink-0">
          {/* Render small icon */}
          <svg viewBox="0 0 100 100" {...baseSvgProps}>
            <g>
              <rect x="10" y="15" width="80" height="70" rx="8" ry="8" fill="#030408" stroke="#1e3a8a" strokeWidth="2.5" />
              <line x1="10" y1="32" x2="90" y2="32" stroke="#1e3a8a" strokeWidth="1.5" />
              <circle cx="22" cy="23" r="2.5" fill="#EF4444" />
              <circle cx="30" cy="23" r="2.5" fill="#3B82F6" />
              <circle cx="38" cy="23" r="2.5" fill="#FFFFFF" />
              <path d="M 40,43 L 28,43 L 28,67 L 40,67" fill="none" stroke="#2563EB" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="56" y1="43" x2="72" y2="67" stroke="#EF4444" strokeWidth="6.5" strokeLinecap="round" />
              <line x1="72" y1="43" x2="56" y2="67" stroke="#EF4444" strokeWidth="6.5" strokeLinecap="round" />
              <path d="M 42,50 L 38,55 L 42,60" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="46" y1="48" x2="52" y2="62" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M 56,50 L 60,55 L 56,60" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 72,62 L 80,72 L 75,72 L 72,77 L 70,76 L 72,71 L 67,71 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="0.5" />
            </g>
          </svg>
        </div>
        <div className="flex flex-col">
          <div className="flex items-baseline leading-none">
            <span className="font-sans font-black text-sm tracking-widest text-white uppercase">CODE</span>
            <span className="font-sans font-black text-sm tracking-widest text-red-500 uppercase">X</span>
            <span className="font-sans font-black text-sm tracking-widest text-[#3B82F6] uppercase">A</span>
          </div>
          <span className="text-[9px] text-[#60A5FA] tracking-[0.25em] font-mono leading-none mt-0.5 uppercase font-black">AGENCY</span>
        </div>
      </div>
    );
  }

  // Full Majestic Logo
  const Wrapper = isAnimated ? motion.g : 'g';
  const MotionRect = isAnimated ? motion.rect : 'rect';
  const MotionPath = isAnimated ? motion.path : 'path';
  const MotionLine = isAnimated ? motion.line : 'line';
  const MotionCircle = isAnimated ? motion.circle : 'circle';
  const MotionText = isAnimated ? motion.text : 'text';

  return (
    <div className={`w-full max-w-lg mx-auto aspect-[5/3] select-none pointer-events-none ${className}`}>
      {isAnimated ? (
        <motion.svg
          viewBox="0 0 500 300"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          {...baseSvgProps}
        >
          {/* LOGO ICON CENTRAL GRAPHIC */}
          <Wrapper>
            {/* Outer Box Frame */}
            <MotionRect
              x="200"
              y="15"
              width="100"
              height="86"
              rx="10"
              ry="10"
              fill="#030408"
              stroke="#1e3a8a"
              strokeWidth="2.5"
              variants={drawBorder}
            />

            {/* Window header line */}
            <MotionLine
              x1="200"
              y1="36"
              x2="300"
              y2="36"
              stroke="#1e3a8a"
              strokeWidth="1.5"
              variants={drawBorder}
            />

            {/* Controls dots (Red, Blue, White) */}
            <MotionCircle cx="216" cy="25" r="3.5" fill="#EF4444" variants={snapAndGlow} />
            <MotionCircle cx="226" cy="25" r="3.5" fill="#3B82F6" variants={snapAndGlow} />
            <MotionCircle cx="236" cy="25" r="3.5" fill="#FFFFFF" variants={snapAndGlow} />

            {/* Stylized Blue C */}
            <MotionPath
              d="M 238,47 L 222,47 L 222,79 L 238,79"
              fill="none"
              stroke="#2563EB"
              strokeWidth="7.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              variants={drawBorder}
            />

            {/* Stylized Red X */}
            <MotionLine
              x1="262"
              y1="47"
              x2="284"
              y2="79"
              stroke="#EF4444"
              strokeWidth="7.5"
              strokeLinecap="round"
              variants={drawBorder}
            />
            <MotionLine
              x1="284"
              y1="47"
              x2="262"
              y2="79"
              stroke="#EF4444"
              strokeWidth="7.5"
              strokeLinecap="round"
              variants={drawBorder}
            />

            {/* Mini brackets </> in center of the symbol */}
            <MotionPath
              d="M 241,57 L 236,63 L 241,69"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.0"
              strokeLinecap="round"
              strokeLinejoin="round"
              variants={itemFadeIn}
            />
            <MotionLine
              x1="246"
              y1="54"
              x2="254"
              y2="72"
              stroke="#EF4444"
              strokeWidth="2.0"
              strokeLinecap="round"
              variants={itemFadeIn}
            />
            <MotionPath
              d="M 259,57 L 264,63 L 259,69"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.0"
              strokeLinecap="round"
              strokeLinejoin="round"
              variants={itemFadeIn}
            />

            {/* White Mouse Cursor clickable */}
            <MotionPath
              d="M 284,72 L 294,84 L 288,84 L 284,91 L 281,89 L 284,83 L 278,83 Z"
              fill="#FFFFFF"
              stroke="#000000"
              strokeWidth="0.5"
              variants={snapAndGlow}
            />
          </Wrapper>

          {/* BRAND NAME: CODEXA */}
          <MotionText
            x="250"
            y="145"
            textAnchor="middle"
            variants={itemFadeIn}
            className="font-sans font-black tracking-[0.22em] text-4xl fill-white"
          >
            CODE<tspan fill="#EF4444">X</tspan><tspan fill="#3B82F6">A</tspan>
          </MotionText>

          {/* AGENCY TEXT */}
          <MotionText
            x="254"
            y="180"
            textAnchor="middle"
            fill="#60A5FA"
            className="font-mono text-sm tracking-[0.4em] font-black"
            variants={stretchTracking}
          >
            AGENCY
          </MotionText>

          {/* DECORATIVE ACCENT LINES */}
          <MotionLine
            x1="50"
            y1="210"
            x2="150"
            y2="210"
            stroke="#2563EB"
            strokeWidth="1.5"
            strokeLinecap="round"
            variants={drawBorder}
          />
          <MotionCircle cx="150" cy="210" r="3" fill="#2563EB" variants={snapAndGlow} />

          <MotionLine
            x1="350"
            y1="210"
            x2="450"
            y2="210"
            stroke="#EF4444"
            strokeWidth="1.5"
            strokeLinecap="round"
            variants={drawBorder}
          />
          <MotionCircle cx="350" cy="210" r="3" fill="#EF4444" variants={snapAndGlow} />

          {/* TAGLINE: BUILD • CODE • GROW */}
          <MotionText
            x="250"
            y="214"
            textAnchor="middle"
            fill="#94A3B8"
            className="font-mono text-xs tracking-[0.16em] font-medium"
            variants={itemFadeIn}
          >
            BUILD <tspan fill="#3B82F6">•</tspan> CODE <tspan fill="#EF4444">•</tspan> GROW
          </MotionText>
        </motion.svg>
      ) : (
        <svg viewBox="0 0 500 300" {...baseSvgProps}>
          {/* Outer Box Frame */}
          <rect x="200" y="15" width="100" height="86" rx="10" ry="10" fill="#030408" stroke="#1e3a8a" strokeWidth="2.5" />
          <line x1="200" y1="36" x2="300" y2="36" stroke="#1e3a8a" strokeWidth="1.5" />
          <circle cx="216" cy="25" r="3.5" fill="#EF4444" />
          <circle cx="226" cy="25" r="3.5" fill="#3B82F6" />
          <circle cx="236" cy="25" r="3.5" fill="#FFFFFF" />

          {/* Stylized Blue C */}
          <path d="M 238,47 L 222,47 L 222,79 L 238,79" fill="none" stroke="#2563EB" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Stylized Red X */}
          <line x1="262" y1="47" x2="284" y2="79" stroke="#EF4444" strokeWidth="7.5" strokeLinecap="round" />
          <line x1="284" y1="47" x2="262" y2="79" stroke="#EF4444" strokeWidth="7.5" strokeLinecap="round" />

          {/* brackets */}
          <path d="M 241,57 L 236,63 L 241,69" fill="none" stroke="#FFFFFF" strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="246" y1="54" x2="254" y2="72" stroke="#EF4444" strokeWidth="2.0" strokeLinecap="round" />
          <path d="M 259,57 L 264,63 L 259,69" fill="none" stroke="#FFFFFF" strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 284,72 L 294,84 L 288,84 L 284,91 L 281,89 L 284,83 L 278,83 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="0.5" />

          {/* Brand NAME */}
          <text x="250" y="145" textAnchor="middle" className="font-sans font-black tracking-[0.22em] text-4xl fill-white">
            CODE<tspan fill="#EF4444">X</tspan><tspan fill="#3B82F6">A</tspan>
          </text>

          {/* AGENCY TEXT */}
          <text x="254" y="180" textAnchor="middle" fill="#60A5FA" className="font-mono text-sm tracking-[0.4em] font-black">
            AGENCY
          </text>

          {/* Lines */}
          <line x1="50" y1="210" x2="150" y2="210" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="150" cy="210" r="3" fill="#2563EB" />
          <line x1="350" y1="210" x2="450" y2="210" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="350" cy="210" r="3" fill="#EF4444" />

          {/* TAGLINE */}
          <text x="250" y="214" textAnchor="middle" fill="#94A3B8" className="font-mono text-xs tracking-[0.16em] font-medium">
            BUILD <tspan fill="#3B82F6">•</tspan> CODE <tspan fill="#EF4444">•</tspan> GROW
          </text>
        </svg>
      )}
    </div>
  );
}
