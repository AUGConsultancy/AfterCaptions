// src/components/editor/UpgradeModal.tsx
'use client';

import React from 'react';
import { useEditorStore } from '@/store/useEditorStore';

export default function UpgradeModal() {
  const showUpgradeModal = useEditorStore((state) => state.showUpgradeModal);
  const lockedTemplateName = useEditorStore((state) => state.lockedTemplateName);
  const closeUpgradeModal = useEditorStore((state) => state.closeUpgradeModal);
  const unlockProDemo = useEditorStore((state) => state.unlockProDemo);

  if (!showUpgradeModal) return null;

  return (
    <div
      onClick={closeUpgradeModal}
      className="fixed inset-0 z-[9999] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 font-sans"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-[#E2E0F0] rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative text-[#121218]"
      >
        <button
          onClick={closeUpgradeModal}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F8F8FF] hover:bg-[#ECEAF6] text-[#6E6D82] font-bold text-xs flex items-center justify-center cursor-pointer"
        >
          ✕
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#4F46E5]/10 text-[#4F46E5] text-[11px] font-extrabold uppercase tracking-wider mb-3">
          <span>✦</span>
          <span>AfterCaptions Pro</span>
        </div>

        <h3 className="text-2xl font-black tracking-tight mb-1.5">
          {lockedTemplateName
            ? `Unlock "${lockedTemplateName}"`
            : 'Upgrade to Creator Pro'}
        </h3>
        <p className="text-xs sm:text-sm text-[#6E6D82] mb-5">
          Free plan gives 10 tokens (5 Reels at 2 tokens/reel). Upgrade to unlock all 31 PRO templates & 700 tokens.
        </p>

        <div className="bg-[#F8F8FF] border-2 border-[#4F46E5] rounded-2xl p-4 mb-5">
          <div className="flex items-baseline justify-between mb-2.5">
            <span className="text-sm font-extrabold text-[#121218]">
              Creator Pro Plan
            </span>
            <div>
              <span className="text-2xl font-black text-[#121218]">₹499</span>
              <span className="text-xs font-bold text-[#6E6D82]"> / month</span>
            </div>
          </div>

          <ul className="space-y-1.5 text-xs font-semibold text-[#121218]/85">
            <li>✓ All 31 WhiteStair & Real Estate Luxury Templates</li>
            <li>✓ 700 Tokens (350 Reels Export at 2 Tokens/Reel)</li>
            <li>✓ Custom Font, Size, Top/Middle/Bottom Controls</li>
            <li>✓ 1080p HD Export with Burned-in Captions</li>
          </ul>
        </div>

        <button
          onClick={unlockProDemo}
          className="w-full py-3.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-extrabold text-sm shadow-md transition-colors cursor-pointer"
        >
          Unlock Pro Now (Instant Access)
        </button>
      </div>
    </div>
  );
}