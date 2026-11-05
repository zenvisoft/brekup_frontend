import React, { useState } from 'react';
import { sound } from '../utils/audio';

// Funny Animated Diner Coffee Mug
export const AnimatedCoffee: React.FC<{ size?: number; className?: string }> = ({ size = 64, className = '' }) => {
  const [isWiggling, setIsWiggling] = useState(false);

  const handleClick = () => {
    sound.playFunkyPop();
    setIsWiggling(true);
    setTimeout(() => setIsWiggling(false), 800);
  };

  return (
    <div 
      onClick={handleClick}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group ${className}`}
      title="Caffeinated Diner Mug · Click to sip!"
    >
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 80 80" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`transition-transform duration-300 ${isWiggling ? 'animate-coffee-jitter' : 'group-hover:scale-110'}`}
      >
        {/* Steam Puffs */}
        <path 
          d="M32 20C30 14 36 10 32 4" 
          stroke="#C25E00" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          className="animate-steam-1" 
        />
        <path 
          d="M44 22C42 16 48 12 44 6" 
          stroke="#D97706" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          className="animate-steam-2" 
        />
        <path 
          d="M24 24C22 18 26 14 24 10" 
          stroke="#F59E0B" 
          strokeWidth="2" 
          strokeLinecap="round" 
          className="animate-steam-3" 
        />

        {/* Mug Handle */}
        <path 
          d="M54 36C63 36 65 48 54 54" 
          stroke="#141413" 
          strokeWidth="5" 
          strokeLinecap="round" 
          fill="none"
        />

        {/* Mug Body */}
        <rect x="18" y="26" width="38" height="36" rx="8" fill="#FFFFFF" stroke="#141413" strokeWidth="4" />
        
        {/* Coffee Fill Top */}
        <ellipse cx="37" cy="27" rx="17" ry="4" fill="#78350F" />

        {/* Cute Cartoon Face */}
        {/* Eyes (winking right eye on hover) */}
        <circle cx="28" cy="40" r="2.5" fill="#141413" className="group-hover:scale-125 transition-transform origin-center" />
        <path d="M42 40C44 38 46 38 48 40" stroke="#141413" strokeWidth="2.5" strokeLinecap="round" />

        {/* Cheerful Smile */}
        <path d="M33 46C36 49 40 49 43 46" stroke="#141413" strokeWidth="2.5" strokeLinecap="round" fill="none" />

        {/* Blush Cheeks */}
        <circle cx="24" cy="44" r="2" fill="#F87171" opacity="0.7" />
        <circle cx="50" cy="44" r="2" fill="#F87171" opacity="0.7" />

        {/* Retro Diner Plate */}
        <ellipse cx="37" cy="65" rx="26" ry="5" fill="#FAF8F5" stroke="#141413" strokeWidth="3.5" />
      </svg>
    </div>
  );
};

// Funny Animated Pizza Slice with Sunglasses
export const AnimatedPizza: React.FC<{ size?: number; className?: string }> = ({ size = 64, className = '' }) => {
  const [isDancing, setIsDancing] = useState(false);

  const handleClick = () => {
    sound.playMutualSpark();
    setIsDancing(true);
    setTimeout(() => setIsDancing(false), 900);
  };

  return (
    <div 
      onClick={handleClick}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group ${className}`}
      title="Debating Pizza Slice · Tap for hot take!"
    >
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 80 80" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`transition-transform duration-300 ${isDancing ? 'animate-pizza-dance' : 'animate-funky-float group-hover:scale-115'}`}
      >
        {/* Crust */}
        <path 
          d="M16 22C30 16 50 16 64 22C64 25 58 28 40 28C22 28 16 25 16 22Z" 
          fill="#D97706" 
          stroke="#141413" 
          strokeWidth="3.5" 
        />

        {/* Slice Triangle */}
        <path 
          d="M18 24L40 70L62 24C48 27 32 27 18 24Z" 
          fill="#FBBF24" 
          stroke="#141413" 
          strokeWidth="3.5" 
          strokeLinejoin="round"
        />

        {/* Melted Cheese Dripping Edge */}
        <path 
          d="M24 38C26 43 30 43 32 38C34 44 38 44 40 38" 
          stroke="#F59E0B" 
          strokeWidth="3" 
          strokeLinecap="round" 
        />

        {/* Pepperoni & Toppings */}
        <circle cx="34" cy="52" r="4.5" fill="#DC2626" stroke="#141413" strokeWidth="2" />
        <circle cx="48" cy="38" r="4" fill="#DC2626" stroke="#141413" strokeWidth="2" />
        <circle cx="28" cy="34" r="3" fill="#15803D" stroke="#141413" strokeWidth="1.5" />

        {/* Sunglasses (Cool Pizza) */}
        <rect x="26" y="30" width="11" height="7" rx="2" fill="#141413" />
        <rect x="41" y="30" width="11" height="7" rx="2" fill="#141413" />
        <line x1="37" y1="33" x2="41" y2="33" stroke="#141413" strokeWidth="2" />
        {/* Glare on sunglasses */}
        <line x1="28" y1="32" x2="31" y2="35" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="43" y1="32" x2="46" y2="35" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />

        {/* Smug Cool Smile */}
        <path d="M37 42C39 44 42 43 44 41" stroke="#141413" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    </div>
  );
};

// Funny Animated 180s Retro Diner Clock
export const AnimatedClock: React.FC<{ size?: number; className?: string }> = ({ size = 64, className = '' }) => {
  const [isRinging, setIsRinging] = useState(false);

  const handleClick = () => {
    sound.playTick(520);
    setIsRinging(true);
    setTimeout(() => setIsRinging(false), 800);
  };

  return (
    <div 
      onClick={handleClick}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group ${className}`}
      title="180-Second Timer · Strict 3 minutes!"
    >
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 80 80" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`transition-transform duration-300 ${isRinging ? 'animate-clock-ring' : 'group-hover:scale-110'}`}
      >
        {/* Alarm Bells */}
        <path d="M22 20C18 16 16 22 20 25Z" fill="#F59E0B" stroke="#141413" strokeWidth="2.5" />
        <path d="M58 20C62 16 64 22 60 25Z" fill="#F59E0B" stroke="#141413" strokeWidth="2.5" />
        {/* Ringing waves */}
        <path d="M14 16C12 19 12 23 15 26" stroke="#C25E00" strokeWidth="2" strokeLinecap="round" className="animate-pulse" />
        <path d="M66 16C68 19 68 23 65 26" stroke="#C25E00" strokeWidth="2" strokeLinecap="round" className="animate-pulse" />

        {/* Clock Body */}
        <circle cx="40" cy="44" r="26" fill="#FFFFFF" stroke="#141413" strokeWidth="4" />
        <circle cx="40" cy="44" r="21" fill="#FAF8F5" stroke="#E5E0D5" strokeWidth="1.5" />

        {/* Clock Feet */}
        <line x1="24" y1="67" x2="19" y2="74" stroke="#141413" strokeWidth="4" strokeLinecap="round" />
        <line x1="56" y1="67" x2="61" y2="74" stroke="#141413" strokeWidth="4" strokeLinecap="round" />

        {/* Cartoon Eyes looking left & right */}
        <g className="animate-clock-eyes">
          <ellipse cx="34" cy="38" rx="3.5" ry="4.5" fill="#FFFFFF" stroke="#141413" strokeWidth="1.5" />
          <circle cx="35" cy="38" r="2" fill="#141413" />
          <ellipse cx="46" cy="38" rx="3.5" ry="4.5" fill="#FFFFFF" stroke="#141413" strokeWidth="1.5" />
          <circle cx="47" cy="38" r="2" fill="#141413" />
        </g>

        {/* Spinning Ticking Hands */}
        <line 
          x1="40" 
          y1="46" 
          x2="40" 
          y2="30" 
          stroke="#141413" 
          strokeWidth="3" 
          strokeLinecap="round"
          className="origin-[40px_46px] animate-spin-slow"
        />
        <line 
          x1="40" 
          y1="46" 
          x2="52" 
          y2="46" 
          stroke="#EF4444" 
          strokeWidth="2" 
          strokeLinecap="round" 
        />
        <circle cx="40" cy="46" r="2.5" fill="#EF4444" />

        {/* Cheerful Mouth */}
        <path d="M37 53C39 55 41 55 43 53" stroke="#141413" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
};

// Funny Animated Retro Ringing Telephone
export const AnimatedTelephone: React.FC<{ size?: number; className?: string }> = ({ size = 64, className = '' }) => {
  const [isRinging, setIsRinging] = useState(false);

  const handleClick = () => {
    sound.playDialClick();
    setIsRinging(true);
    setTimeout(() => setIsRinging(false), 700);
  };

  return (
    <div 
      onClick={handleClick}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group ${className}`}
      title="Retro Diner Hotline · Zero Awkward Small Talk"
    >
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 80 80" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`transition-transform duration-300 ${isRinging ? 'animate-phone-ring' : 'group-hover:scale-110'}`}
      >
        {/* Ring Waves */}
        <path d="M22 18C20 22 20 26 22 30" stroke="#C25E00" strokeWidth="2" strokeLinecap="round" className="animate-pulse" />
        <path d="M58 18C60 22 60 26 58 30" stroke="#C25E00" strokeWidth="2" strokeLinecap="round" className="animate-pulse" />

        {/* Handset Receiver (Floating & Jumping) */}
        <g className="animate-phone-handset origin-center">
          <path 
            d="M20 24C20 18 60 18 60 24C58 28 50 26 48 24C32 24 30 28 20 24Z" 
            fill="#EF4444" 
            stroke="#141413" 
            strokeWidth="3.5" 
            strokeLinejoin="round" 
          />
          <circle cx="23" cy="24" r="5" fill="#DC2626" stroke="#141413" strokeWidth="2" />
          <circle cx="57" cy="24" r="5" fill="#DC2626" stroke="#141413" strokeWidth="2" />
        </g>

        {/* Base Phone Body */}
        <path 
          d="M24 38L18 64C18 67 22 69 26 69H54C58 69 62 67 62 64L56 38H24Z" 
          fill="#FFFFFF" 
          stroke="#141413" 
          strokeWidth="3.5" 
          strokeLinejoin="round" 
        />

        {/* Rotary Dial Center */}
        <circle cx="40" cy="54" r="10" fill="#FAF8F5" stroke="#141413" strokeWidth="2.5" />
        {/* Dial Holes */}
        <circle cx="40" cy="47" r="1.5" fill="#141413" />
        <circle cx="45" cy="50" r="1.5" fill="#141413" />
        <circle cx="46" cy="55" r="1.5" fill="#141413" />
        <circle cx="43" cy="60" r="1.5" fill="#141413" />
        <circle cx="37" cy="60" r="1.5" fill="#141413" />
        <circle cx="34" cy="55" r="1.5" fill="#141413" />
        <circle cx="35" cy="50" r="1.5" fill="#141413" />
        <circle cx="40" cy="54" r="3" fill="#EF4444" />
      </svg>
    </div>
  );
};

// Funny Animated Anti-Awkwardness Ghost
export const AnimatedGhost: React.FC<{ size?: number; className?: string }> = ({ size = 64, className = '' }) => {
  const [isWaving, setIsWaving] = useState(false);

  const handleClick = () => {
    sound.playMutualSpark();
    setIsWaving(true);
    setTimeout(() => setIsWaving(false), 800);
  };

  return (
    <div 
      onClick={handleClick}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none group ${className}`}
      title="Anti-Awkward Ghost · 0 Awkward Silences!"
    >
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 80 80" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`transition-transform duration-300 ${isWaving ? 'animate-bounce' : 'animate-funky-float group-hover:scale-115'}`}
      >
        {/* Ghost Body */}
        <path 
          d="M24 44C24 24 56 24 56 44C56 60 52 64 48 60C44 56 40 64 36 60C32 56 28 64 24 60C24 56 24 50 24 44Z" 
          fill="#FFFFFF" 
          stroke="#141413" 
          strokeWidth="3.5" 
          strokeLinejoin="round" 
        />

        {/* Cute Big Cartoon Eyes */}
        <circle cx="34" cy="38" r="3.5" fill="#141413" />
        <circle cx="33" cy="37" r="1.2" fill="#FFFFFF" />
        <circle cx="46" cy="38" r="3.5" fill="#141413" />
        <circle cx="45" cy="37" r="1.2" fill="#FFFFFF" />

        {/* Tiny O Mouth (Surprised & Cute) */}
        <ellipse cx="40" cy="46" rx="2.5" ry="3.5" fill="#141413" />

        {/* Blush Cheeks */}
        <circle cx="28" cy="43" r="2" fill="#FCA5A5" opacity="0.8" />
        <circle cx="52" cy="43" r="2" fill="#FCA5A5" opacity="0.8" />

        {/* Ghost Tiny Arms waving */}
        <path d="M22 42C16 38 18 34 24 38" stroke="#141413" strokeWidth="3" strokeLinecap="round" />
        <path d="M58 42C64 38 62 34 56 38" stroke="#141413" strokeWidth="3" strokeLinecap="round" />

        {/* Little Floating Stars */}
        <path d="M62 22L63 25L66 26L63 27L62 30L61 27L58 26L61 25Z" fill="#F59E0B" className="animate-spin-slow origin-center" />
      </svg>
    </div>
  );
};

