// src/components/editor/CaptionStylePanel.tsx
'use client';

import React, { useState } from 'react';
import { CAPTION_TEMPLATES, MasterProPreset } from '@/lib/captionTemplates';
import { useEditorStore, CaptionFontFamily, WordRole } from '@/store/useEditorStore';

type StudioTab = 'Pro Presets' | 'Word Hierarchy' | 'Layout' | 'Motion';

const SWATCH_COLORS = [
  '#FFFFFF',
  '#FDE047',
  '#FDE68A',
  '#EF4444',
  '#38BDF8',
  '#F87171',
  '#4ADE80',
  '#FB923C',
];

export default function CaptionStylePanel() {
  const [activeTab, setActiveTab] = useState<StudioTab>('Pro Presets');

  const captions = useEditorStore((state) => state.captions);
  const selectedTemplateId = useEditorStore((state) => state.selectedTemplateId);
  const setSelectedTemplate = useEditorStore((state) => state.setSelectedTemplate);
  const isProUser = useEditorStore((state) => state.isProUser);
  const openUpgradeModal = useEditorStore((state) => state.openUpgradeModal);

  const captionScale = useEditorStore((state) => state.captionScale);
  const captionY = useEditorStore((state) => state.captionY);
  const fontOverride = useEditorStore((state) => state.fontOverride);
  const motionLocked = useEditorStore((state) => state.motionLocked);

  const setCaptionScale = useEditorStore((state) => state.setCaptionScale);
  const setCaptionY = useEditorStore((state) => state.setCaptionY);
  const setFontOverride = useEditorStore((state) => state.setFontOverride);
  const setMotionLocked = useEditorStore((state) => state.setMotionLocked);
  const resetCaptionLayout = useEditorStore((state) => state.resetCaptionLayout);

  const selectedWordIndex = useEditorStore((state) => state.selectedWordIndex);
  const wordOverrides = useEditorStore((state) => state.wordOverrides);
  const selectWordForEdit = useEditorStore((state) => state.selectWordForEdit);
  const setWordOverride = useEditorStore((state) => state.setWordOverride);
  const clearWordOverrides = useEditorStore((state) => state.clearWordOverrides);

  const handleSelectTemplate = (tpl: MasterProPreset) => {
    if (tpl.isPro && !isProUser) {
      openUpgradeModal(tpl.name);
      return;
    }
    setSelectedTemplate(tpl.id);
  };

  const currentPosPreset =
    captionY <= 35 ? 'Top' : captionY <= 62 ? 'Middle' : 'Bottom';

  const applyPosPreset = (pos: 'Top' | 'Middle' | 'Bottom') => {
    if (pos === 'Top') setCaptionY(22);
    if (pos === 'Middle') setCaptionY(50);
    if (pos === 'Bottom') setCaptionY(74);
  };

  const activeWordObj =
    selectedWordIndex !== null ? captions[selectedWordIndex] : null;
  const activeWordText = activeWordObj
    ? (activeWordObj.word || activeWordObj.text || '').trim()
    : '';
  const activeWordStyle =
    selectedWordIndex !== null ? wordOverrides[selectedWordIndex] || {} : {};

  return (
    <div className="flex-1 bg-white rounded-3xl border border-[#E2E0F0] shadow-xs flex flex-col overflow-hidden">
      <div className="px-6 pt-5 pb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[#4F46E5] text-sm">✦</span>
          <h2 className="text-base font-extrabold text-[#121218]">Pro Clip Studio</h2>
        </div>

        <div className="flex items-center gap-1 bg-[#F8F8FF] p-1 rounded-xl border border-[#E2E0F0]">
          {(['Top', 'Middle', 'Bottom'] as const).map((pos) => (
            <button
              key={pos}
              onClick={() => applyPosPreset(pos)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer ${
                currentPosPreset === pos
                  ? 'bg-[#4F46E5] text-white'
                  : 'text-[#6E6D82] hover:text-[#121218]'
              }`}
            >
              {pos}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 pb-3 border-b border-[#E2E0F0] flex items-center gap-2 overflow-x-auto">
        {(['Pro Presets', 'Word Hierarchy', 'Layout', 'Motion'] as StudioTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer shrink-0 ${
              activeTab === tab
                ? 'bg-[#4F46E5] text-white shadow-xs'
                : 'text-[#6E6D82] hover:text-[#121218] hover:bg-[#F8F8FF]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* TAB 1: 10 MASTER PRO PRESETS */}
      {activeTab === 'Pro Presets' && (
        <div className="flex-1 overflow-y-auto px-6 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5 content-start">
          {CAPTION_TEMPLATES.map((tpl) => {
            const isSelected = selectedTemplateId === tpl.id;
            const isLocked = tpl.isPro && !isProUser;

            return (
              <div
                key={tpl.id}
                onClick={() => handleSelectTemplate(tpl)}
                className={`group rounded-2xl p-2 border transition-all cursor-pointer flex flex-col bg-white ${
                  isSelected
                    ? 'border-2 border-[#4F46E5] shadow-md'
                    : 'border-[#E2E0F0] hover:border-[#4F46E5]/50'
                }`}
              >
                <div className="relative w-full aspect-[16/10] bg-[#0B0B0F] rounded-xl flex flex-col items-center justify-center px-2.5 overflow-hidden">
                  <span className="absolute top-2 left-2 text-[9px] font-mono font-bold text-white/40">
                    {tpl.number}
                  </span>

                  {isLocked && (
                    <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-[#4F46E5] text-[8px] font-extrabold text-white tracking-wider">
                      PRO
                    </span>
                  )}

                  <div className="flex flex-col items-center justify-center text-center">
                    {tpl.previewLines.top && (
                      <span
                        style={{ fontFamily: tpl.setupFontCss }}
                        className="text-white/85 text-[9px] font-bold tracking-wider mb-0.5"
                      >
                        {tpl.previewLines.top}
                      </span>
                    )}

                    <span
                      style={{
                        fontFamily: tpl.heroFontCss,
                        textShadow: tpl.activeShadow,
                      }}
                      className={`text-center leading-none select-none my-0.5 ${tpl.previewClass}`}
                    >
                      {tpl.previewLines.main}
                    </span>
                  </div>
                </div>

                <div className="pt-2 pb-1 px-1">
                  <p className="text-xs font-extrabold text-[#121218] truncate">
                    {tpl.name}
                  </p>
                  <p className="text-[10px] text-[#6E6D82] mt-0.5 truncate">
                    {tpl.savesTimeTag}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: 1-CLICK WORD HIERARCHY */}
      {activeTab === 'Word Hierarchy' && (
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[#6E6D82]">
              Click any word (on the video or below) to toggle Small, Big Hero, or Highlight Box:
            </p>
            <button
              onClick={clearWordOverrides}
              className="text-[11px] font-extrabold text-[#4F46E5] hover:underline cursor-pointer shrink-0 ml-2"
            >
              Reset Hierarchy
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-3 rounded-2xl bg-[#F8F8FF] border border-[#E2E0F0]">
            {captions.length === 0 ? (
              <span className="text-xs text-[#6E6D82]">Upload a clip first to see transcript words.</span>
            ) : (
              captions.map((w, idx) => {
                const txt = (w.word || w.text || '').trim();
                const isSel = selectedWordIndex === idx;
                const role = wordOverrides[idx]?.role;
                return (
                  <button
                    key={w.id || idx}
                    onClick={() => selectWordForEdit(idx)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isSel
                        ? 'bg-[#4F46E5] text-white shadow-xs'
                        : role && role !== 'auto'
                        ? 'bg-amber-100 text-amber-950 border border-amber-300'
                        : 'bg-white text-[#121218] border border-[#E2E0F0] hover:border-[#4F46E5]'
                    }`}
                  >
                    {txt}
                    {role && role !== 'auto' ? ` (${role})` : ''}
                  </button>
                );
              })
            )}
          </div>

          {selectedWordIndex !== null && activeWordText && (
            <div className="p-4 rounded-2xl bg-[#F8F8FF] border border-[#E2E0F0] space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#6E6D82] mb-2">
                  1-Click Hierarchy Role for &ldquo;{activeWordText}&rdquo;
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(
                    [
                      { id: 'auto', label: 'Auto' },
                      { id: 'setup', label: 'Small' },
                      { id: 'hero', label: 'Big Hero' },
                      { id: 'pill', label: 'Highlight Box' },
                      { id: 'script', label: 'Script Accent' },
                    ] as { id: WordRole; label: string }[]
                  ).map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setWordOverride(selectedWordIndex, { role: r.id })}
                      className={`py-2 px-2.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                        (activeWordStyle.role || 'auto') === r.id
                          ? 'bg-[#4F46E5] text-white'
                          : 'bg-white border border-[#E2E0F0] text-[#121218]'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#6E6D82] mb-2">
                  Custom Color Accent
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {SWATCH_COLORS.map((hex) => (
                    <button
                      key={hex}
                      onClick={() => setWordOverride(selectedWordIndex, { color: hex })}
                      style={{ backgroundColor: hex }}
                      className="w-7 h-7 rounded-full border-2 border-[#121218]/20 cursor-pointer hover:scale-110 transition-transform"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LAYOUT */}
      {activeTab === 'Layout' && (
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6E6D82] mb-2">
              Global Font Override
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: 'default', label: 'Preset Default' },
                  { id: 'sans', label: 'Montserrat Heavy' },
                  { id: 'serif', label: 'Playfair Editorial' },
                  { id: 'script', label: 'Cursive Script' },
                  { id: 'condensed', label: 'Oswald Condensed' },
                  { id: 'mono', label: 'Space Mono' },
                ] as { id: CaptionFontFamily; label: string }[]
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFontOverride(f.id)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    fontOverride === f.id
                      ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                      : 'bg-[#F8F8FF] text-[#121218] border-[#E2E0F0]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#6E6D82]">
                Master Scale
              </label>
              <span className="font-mono text-xs font-extrabold text-[#4F46E5]">
                {Math.round(captionScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={65}
              max={150}
              value={Math.round(captionScale * 100)}
              onChange={(e) => setCaptionScale(Number(e.target.value) / 100)}
              className="w-full accent-[#4F46E5] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#6E6D82]">
                Vertical Position
              </label>
              <span className="font-mono text-xs font-extrabold text-[#4F46E5]">
                {captionY}%
              </span>
            </div>
            <input
              type="range"
              min={12}
              max={88}
              value={captionY}
              onChange={(e) => setCaptionY(Number(e.target.value))}
              className="w-full accent-[#4F46E5] cursor-pointer"
            />
          </div>

          <button
            onClick={resetCaptionLayout}
            className="px-4 py-2 rounded-xl bg-[#F8F8FF] border border-[#E2E0F0] text-xs font-bold text-[#6E6D82] hover:text-[#121218] cursor-pointer"
          >
            Reset Layout & Hierarchy
          </button>
        </div>
      )}

      {/* TAB 4: MOTION */}
      {activeTab === 'Motion' && (
        <div className="flex-1 p-6 space-y-4">
          <p className="text-xs font-bold text-[#6E6D82]">
            Entrance & Exit physics for zero-jerk Premiere Pro / After Effects transitions:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => setMotionLocked(true)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                motionLocked
                  ? 'border-2 border-[#4F46E5] bg-[#4F46E5]/5'
                  : 'border-[#E2E0F0] bg-[#F8F8FF]'
              }`}
            >
              <div className="text-sm font-extrabold text-[#121218] mb-1">
                Smooth In-Out Blur Physics (Recommended)
              </div>
              <p className="text-xs text-[#6E6D82]">
                Optical blur-to-sharp entrance and smooth dissolve exit—zero hard pop-off jerk.
              </p>
            </button>

            <button
              onClick={() => setMotionLocked(false)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                !motionLocked
                  ? 'border-2 border-[#4F46E5] bg-[#4F46E5]/5'
                  : 'border-[#E2E0F0] bg-[#F8F8FF]'
              }`}
            >
              <div className="text-sm font-extrabold text-[#121218] mb-1">
                Hard Cut Snap
              </div>
              <p className="text-xs text-[#6E6D82]">
                Instant frame-accurate cut on speaker onset.
              </p>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}