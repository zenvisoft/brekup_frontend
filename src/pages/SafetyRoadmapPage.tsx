import React from 'react';
import { Video } from 'lucide-react';
import { StickerBadge } from '../components/common/StickerBadge';
import { HandDrawnSparkle } from '../components/common/HandDrawnSparkle';
import { PhaseTag } from '../components/common/PhaseTag';

export const SafetyRoadmapPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-36 sm:pb-28 space-y-6">
    <div>
      <StickerBadge bg="#E5F52D" rotate={-2} className="mb-2">
        SAFETY & FRD v1.0 ARCHITECTURE
      </StickerBadge>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] uppercase tracking-tight">
        Built for Safe, Strictly Platonic Spontaneity
      </h1>
    </div>

    <div className="grid sm:grid-cols-2 gap-4">
      {[
        {
          title: '18+ Manual Vetting & Liveness',
          desc: 'Phase 1 requires invite codes or waitlist approval, phone uniqueness, 18+ consent ledger, and live selfie verification.',
        },
        {
          title: 'Two-Report Instant Suspension',
          desc: 'Two distinct approved-member reports trigger immediate automatic suspension and human moderation review. Permanent bans require explicit admin confirmation.',
        },
        {
          title: 'Honest Web Capture Deterrents',
          desc: 'Initial safety blur, dynamic session watermarks, and tab-hidden video pause deter capture—without falsely claiming OS-level recording prevention.',
        },
        {
          title: 'Zero Raw Video Retention',
          desc: '1:1 WebRTC calls are never recorded by default. Evidence is strictly limited to blurred safety frames when a report is submitted with consent.',
        },
      ].map((box) => (
        <div
          key={box.title}
          className="bg-white/75 backdrop-blur-2xl rounded-[28px] border border-white/95 shadow-[0_16px_36px_-10px_rgba(37,37,37,0.12),inset_0_1px_1px_rgba(255,255,255,1)] p-5"
        >
          <h3 className="font-extrabold text-base sm:text-lg text-[#252525] mb-1.5">{box.title}</h3>
          <p className="text-xs sm:text-sm font-medium text-[#252525]/75 leading-relaxed">
            {box.desc}
          </p>
        </div>
      ))}
    </div>

    <div className="bg-white/75 backdrop-blur-2xl rounded-[28px] border border-white/95 shadow-[0_20px_45px_-12px_rgba(37,37,37,0.14),inset_0_1px_1px_rgba(255,255,255,1)] p-5 sm:p-6">
      <h2 className="text-lg sm:text-xl font-extrabold text-[#252525] uppercase mb-4">
        Product Roadmap Phases
      </h2>
      <div className="grid sm:grid-cols-3 gap-3 text-xs">
        <div className="p-4 rounded-2xl bg-white/80 backdrop-blur-md border border-white">
          <PhaseTag phase={1} />
          <ul className="mt-2.5 space-y-1 font-semibold text-[#252525]">
            <li>• Invite-only & 18+ manual review</li>
            <li>• Vibe Dial (0–100) + EN/HI match</li>
            <li>• Fixed 180s call & Debate prompt</li>
            <li>• 5s Mutual Spark & Certificate</li>
          </ul>
        </div>
        <div className="p-4 rounded-2xl bg-white/75 backdrop-blur-md border border-white">
          <PhaseTag phase={2} />
          <ul className="mt-2.5 space-y-1 font-semibold text-[#252525]">
            <li>• Meme Dashboard, Steal & Vault</li>
            <li>• 8s silence Icebreakers (max 2)</li>
            <li>• Rolodex notes & meme push</li>
            <li>• Edge blur & vetting score</li>
          </ul>
        </div>
        <div className="p-4 rounded-2xl bg-white/65 backdrop-blur-md border border-white">
          <PhaseTag phase={3} />
          <ul className="mt-2.5 space-y-1 font-semibold text-[#252525]">
            <li>• Premium mood packs</li>
            <li>• Match token refills</li>
            <li>• Certificate social sharing</li>
            <li>• Courtroom export</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
);

// ============================================================================
// PAGE 9: ADMIN & MODERATION CONSOLE PAGE
// ============================================================================

export default SafetyRoadmapPage;
