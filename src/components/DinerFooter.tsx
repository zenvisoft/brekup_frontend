import React from 'react';

export const DinerFooter: React.FC = () => {
  return (
    <footer className="w-full border-t border-[#E8E4DC] bg-[#FAF8F5] px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#78716C] gap-2.5 select-none">
      <div>
        Strictly platonic · Invite-only · 18+ · End-to-end encrypted
      </div>
      <div className="flex items-center gap-3">
        <a 
          href="#rules" 
          onClick={(e) => { e.preventDefault(); alert("House Rules: 1. Strictly platonic. 2. 18+ only. 3. Zero screenshots/recording. 4. Disagree with the take, be kind to the human."); }} 
          className="hover:text-[#141413] transition-colors cursor-pointer"
        >
          House rules
        </a>
        <span>·</span>
        <a 
          href="#privacy" 
          onClick={(e) => { e.preventDefault(); alert("Privacy Policy: Peer-to-peer WebRTC video is never stored on servers. Verification selfies are processed on-device and never shared."); }} 
          className="hover:text-[#141413] transition-colors cursor-pointer"
        >
          Privacy policy
        </a>
        <span>·</span>
        <a 
          href="#help" 
          onClick={(e) => { e.preventDefault(); alert("Help Center: Contact support@brekup.com for invite queries or concierge help."); }} 
          className="hover:text-[#141413] transition-colors cursor-pointer"
        >
          Concierge
        </a>
      </div>
    </footer>
  );
};
