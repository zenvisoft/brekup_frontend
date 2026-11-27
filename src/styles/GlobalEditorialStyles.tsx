import React from 'react';

// --- BESPOKE EDITORIAL FONT & GLASS SYSTEM ---
export const GlobalEditorialStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

    .font-display {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      letter-spacing: -0.025em;
    }
    .font-editorial-serif {
      font-family: 'Instrument Serif', Georgia, serif;
      letter-spacing: -0.01em;
    }
    .font-body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .glass-surface {
      background: linear-gradient(155deg, rgba(255, 255, 255, 0.90) 0%, rgba(255, 255, 255, 0.68) 100%);
      backdrop-filter: blur(28px) saturate(135%);
      -webkit-backdrop-filter: blur(28px) saturate(135%);
      border: 1px solid rgba(255, 255, 255, 0.96);
      box-shadow:
        0 24px 48px -14px rgba(37, 37, 37, 0.11),
        0 8px 20px -6px rgba(23, 105, 232, 0.06),
        inset 0 2px 1.5px 0 rgba(255, 255, 255, 1),
        inset 0 -1px 1px 0 rgba(37, 37, 37, 0.03);
    }
    .glass-pill {
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.78) 100%);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.98);
      box-shadow: 0 6px 16px -4px rgba(37, 37, 37, 0.07), inset 0 1px 0 rgba(255, 255, 255, 1);
    }
    .glass-input {
      background: rgba(255, 255, 255, 0.88);
      border: 1px solid rgba(37, 37, 37, 0.12);
      box-shadow: inset 0 2px 5px rgba(37, 37, 37, 0.04), 0 1px 0 rgba(255, 255, 255, 0.9);
    }
    .shiny-primary-btn {
      background: linear-gradient(125deg, #1769E8 0%, #3484FF 45%, #FF873D 100%);
      border: 1px solid rgba(255, 255, 255, 0.65);
      box-shadow:
        0 14px 28px -8px rgba(23, 105, 232, 0.38),
        0 6px 16px -4px rgba(255, 135, 61, 0.28),
        inset 0 1.5px 1.5px rgba(255, 255, 255, 0.8);
    }
    .shiny-ink-btn {
      background: linear-gradient(125deg, #252525 0%, #1769E8 55%, #FF5C55 100%);
      border: 1px solid rgba(255, 255, 255, 0.45);
      box-shadow:
        0 14px 28px -8px rgba(37, 37, 37, 0.34),
        0 6px 16px -4px rgba(255, 92, 85, 0.24),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.45);
    }
    .shiny-lime-btn {
      background: linear-gradient(125deg, #E5F52D 0%, #B8F52D 50%, #FF873D 100%);
      border: 1px solid rgba(255, 255, 255, 0.85);
      box-shadow:
        0 14px 28px -8px rgba(229, 245, 45, 0.55),
        0 6px 16px -4px rgba(255, 135, 61, 0.25),
        inset 0 1.5px 1.5px rgba(255, 255, 255, 0.9);
    }
    .shiny-pill-btn {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(229, 245, 45, 0.22) 50%, rgba(23, 105, 232, 0.16) 100%);
      border: 1px solid rgba(255, 255, 255, 0.98);
      box-shadow: 0 8px 18px -5px rgba(37, 37, 37, 0.1), inset 0 1px 0 rgba(255, 255, 255, 1);
    }
    .agora-dark-glass {
      background: rgba(18, 21, 29, 0.72);
      backdrop-filter: blur(22px) saturate(160%);
      -webkit-backdrop-filter: blur(22px) saturate(160%);
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 14px 34px rgba(0, 0, 0, 0.35);
    }
    .film-grain {
      background-image: radial-gradient(rgba(37, 37, 37, 0.045) 1px, transparent 0);
      background-size: 18px 18px;
    }
    @keyframes eqPulse {
      0%, 100% { transform: scaleY(0.35); }
      50% { transform: scaleY(1); }
    }
    .animate-eq-1 { animation: eqPulse 0.75s ease-in-out infinite; }
    .animate-eq-2 { animation: eqPulse 0.55s ease-in-out 0.15s infinite; }
    .animate-eq-3 { animation: eqPulse 0.85s ease-in-out 0.3s infinite; }
    .certificate-foil {
      background:
        radial-gradient(circle at 12% 14%, rgba(229, 245, 45, 0.38), transparent 44%),
        radial-gradient(circle at 88% 18%, rgba(255, 135, 61, 0.34), transparent 46%),
        radial-gradient(circle at 82% 86%, rgba(23, 105, 232, 0.34), transparent 50%),
        linear-gradient(155deg, rgba(255, 255, 255, 0.96) 0%, rgba(247, 241, 229, 0.92) 100%);
      box-shadow:
        0 32px 70px -16px rgba(37, 37, 37, 0.25),
        0 0 0 1px rgba(255, 255, 255, 1),
        inset 0 2px 4px rgba(255, 255, 255, 1);
    }
  `}</style>
);

export default GlobalEditorialStyles;
