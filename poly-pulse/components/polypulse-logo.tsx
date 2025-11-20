'use client';

import { motion } from 'framer-motion';

interface PolyPulseLogoProps {
  className?: string;
  size?: number;
  animated?: boolean;
}

export function PolyPulseLogo({ className = '', size = 40, animated = true }: PolyPulseLogoProps) {
  const pulseAnimation = animated ? {
    scale: [1, 1.1, 1],
    opacity: [0.8, 1, 0.8],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut" as const
    }
  } : undefined;

  const waveAnimation = animated ? {
    y: [0, -2, 0],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: "easeInOut" as const,
      delay: 0.2
    }
  } : undefined;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer pulse ring */}
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          stroke="url(#gradient1)"
          strokeWidth="2"
          fill="none"
          animate={pulseAnimation}
        />
        
        {/* Middle ring */}
        <motion.circle
          cx="50"
          cy="50"
          r="35"
          stroke="url(#gradient2)"
          strokeWidth="3"
          fill="none"
          animate={animated ? {
            scale: [1, 1.05, 1],
            transition: {
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.3
            }
          } : {}}
        />
        
        {/* Waveform pattern - creates "poly" polygon effect */}
        <motion.path
          d="M 30 50 L 40 35 L 50 45 L 60 30 L 70 50 L 60 65 L 50 55 L 40 70 Z"
          fill="url(#gradient3)"
          animate={waveAnimation}
        />
        
        {/* Center pulse dot */}
        <motion.circle
          cx="50"
          cy="50"
          r="8"
          fill="url(#gradient4)"
          animate={animated ? {
            r: [8, 10, 8],
            opacity: [1, 0.8, 1],
            transition: {
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut"
            }
          } : {}}
        />
        
        {/* Gradient definitions */}
        <defs>
          <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.8" />
          </linearGradient>
          
          <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          
          <linearGradient id="gradient3" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#6366F1" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.9" />
          </linearGradient>
          
          <radialGradient id="gradient4">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#3B82F6" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
}

// Alternative simpler version for small sizes
export function PolyPulseLogoSimple({ className = '', size = 32 }: { className?: string; size?: number }) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Simple polygon with pulse */}
        <circle cx="50" cy="50" r="45" stroke="#3B82F6" strokeWidth="3" fill="none" opacity="0.3" />
        <path
          d="M 30 50 L 40 35 L 50 45 L 60 30 L 70 50 L 60 65 L 50 55 L 40 70 Z"
          fill="url(#simpleGradient)"
        />
        <circle cx="50" cy="50" r="6" fill="#3B82F6" />
        
        <defs>
          <linearGradient id="simpleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
