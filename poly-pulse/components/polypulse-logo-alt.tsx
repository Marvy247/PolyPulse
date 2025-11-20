'use client';

import { motion } from 'framer-motion';

interface LogoProps {
  className?: string;
  size?: number;
  animated?: boolean;
}

// Modern hexagonal design with pulse effect
export function PolyPulseLogoHex({ className = '', size = 40, animated = true }: LogoProps) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer hexagon */}
        <motion.path
          d="M 50 5 L 85 27.5 L 85 72.5 L 50 95 L 15 72.5 L 15 27.5 Z"
          stroke="url(#hexGrad1)"
          strokeWidth="2.5"
          fill="none"
          animate={animated ? {
            rotate: [0, 360],
            transition: { duration: 20, repeat: Infinity, ease: "linear" }
          } : {}}
        />
        
        {/* Middle hexagon */}
        <motion.path
          d="M 50 15 L 75 32.5 L 75 67.5 L 50 85 L 25 67.5 L 25 32.5 Z"
          fill="url(#hexGrad2)"
          opacity="0.2"
          animate={animated ? {
            scale: [1, 1.05, 1],
            opacity: [0.2, 0.4, 0.2],
            transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
          } : {}}
        />
        
        {/* Inner pulse lines */}
        <motion.path
          d="M 35 45 L 42 35 L 50 45 L 58 30 L 65 45"
          stroke="url(#hexGrad3)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          animate={animated ? {
            pathLength: [0, 1],
            opacity: [0, 1, 1, 0],
            transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
          } : {}}
        />
        
        <motion.path
          d="M 35 55 L 42 65 L 50 55 L 58 70 L 65 55"
          stroke="url(#hexGrad3)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          animate={animated ? {
            pathLength: [0, 1],
            opacity: [0, 1, 1, 0],
            transition: { duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.5 }
          } : {}}
        />
        
        {/* Center dot */}
        <motion.circle
          cx="50"
          cy="50"
          r="5"
          fill="url(#hexGrad4)"
          animate={animated ? {
            scale: [1, 1.3, 1],
            transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
          } : {}}
        />
        
        <defs>
          <linearGradient id="hexGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          
          <linearGradient id="hexGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.6" />
          </linearGradient>
          
          <linearGradient id="hexGrad3" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="50%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
          
          <radialGradient id="hexGrad4">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#3B82F6" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
}

// Minimal line art version - very modern
export function PolyPulseLogoMinimal({ className = '', size = 40, animated = true }: LogoProps) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Letter P shape with pulse wave */}
        <motion.path
          d="M 25 20 L 25 80"
          stroke="url(#minGrad1)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        
        <motion.path
          d="M 25 20 C 25 20, 55 20, 55 40 C 55 60, 25 60, 25 60"
          stroke="url(#minGrad1)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          animate={animated ? {
            pathLength: [0.8, 1, 0.8],
            transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
          } : {}}
        />
        
        {/* Pulse wave */}
        <motion.path
          d="M 60 30 L 65 25 L 70 35 L 75 20 L 80 35"
          stroke="url(#minGrad2)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          animate={animated ? {
            x: [0, 5, 0],
            opacity: [0.6, 1, 0.6],
            transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
          } : {}}
        />
        
        <defs>
          <linearGradient id="minGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          
          <linearGradient id="minGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

// Stacked bars version - analytics focused
export function PolyPulseLogoBars({ className = '', size = 40, animated = true }: LogoProps) {
  const bars = [
    { height: 60, delay: 0 },
    { height: 80, delay: 0.1 },
    { height: 50, delay: 0.2 },
    { height: 90, delay: 0.3 },
    { height: 70, delay: 0.4 },
  ];

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {bars.map((bar, i) => (
          <motion.rect
            key={i}
            x={15 + i * 15}
            y={90 - bar.height}
            width="10"
            height={bar.height}
            rx="2"
            fill="url(#barGrad)"
            animate={animated ? {
              height: [bar.height, bar.height + 10, bar.height],
              y: [90 - bar.height, 90 - bar.height - 10, 90 - bar.height],
              transition: {
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: bar.delay
              }
            } : {}}
          />
        ))}
        
        {/* Connecting pulse line */}
        <motion.path
          d="M 20 50 L 30 40 L 45 45 L 60 30 L 75 40"
          stroke="url(#barGrad2)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          animate={animated ? {
            pathLength: [0, 1],
            opacity: [0, 1, 0],
            transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
          } : {}}
        />
        
        <defs>
          <linearGradient id="barGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          
          <linearGradient id="barGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
