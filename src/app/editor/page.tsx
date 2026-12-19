// src/app/editor/page.tsx
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import CaptionStylePanel from '@/components/editor/CaptionStylePanel';
import VideoPreview from '@/components/editor/VideoPreview';
import CaptionTimeline from '@/components/editor/CaptionTimeline';
import VideoUploader from '@/components/editor/VideoUploader';
import ExportButton from '@/components/editor/ExportButton';
import UpgradeModal from '@/components/editor/UpgradeModal';
import { useEditorStore } from '@/store/useEditorStore';

export default function EditorPage() {
  const video = useEditorStore((state) => state.video);
  const resetEditor = useEditorStore((state) => state.resetEditor);
  const tokens = useEditorStore((state) => state.tokens);
  const isProUser = useEditorStore((state) => state.isProUser);
  const openUpgradeModal = useEditorStore((state) => state.openUpgradeModal);

  const selectedTemplateId = useEditorStore((state) => state.selectedTemplateId);
  const captionScale = useEditorStore((state) => state.captionScale);
  const captionY = useEditorStore((state) => state.captionY);
  const setSelectedTemplate = useEditorStore((state) => state.setSelectedTemplate);
  const setCaptionScale = useEditorStore((state) => state.setCaptionScale);
  const setCaptionY = useEditorStore((state) => state.setCaptionY);

  const router = useRouter();
  const mainVideoRef = useRef<HTMLVideoElement>(null);
  const [copiedPreset, setCopiedPreset] = useState(false);

  const [projectName, setProjectName] = useState(
    video?.name ? video.name.replace(/\.[^/.]+$/, '') : 'Untitled Video Project'
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tpl = params.get('tpl');
    const sc = params.get('scale');
    const yPos = params.get('y');
    if (tpl) setSelectedTemplate(tpl);
    if (sc && !Number.isNaN(Number(sc))) setCaptionScale(Number(sc));
    if (yPos && !Number.isNaN(Number(yPos))) setCaptionY(Number(yPos));
  }, [setSelectedTemplate, setCaptionScale, setCaptionY]);

  const safeVideoUrl = useMemo(() => {
    if (!video) return '';
    if (typeof video === 'string') return video;
    if (video instanceof Blob || video instanceof File) {
      return URL.createObjectURL(video);
    }
    return video?.url || '';
  }, [video]);

  if (!video) {
    return <VideoUploader />;
  }

  const handleStartOver = () => {
    resetEditor();
    router.push('/');
  };

  const handleCopyPresetLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('tpl', selectedTemplateId);
    url.searchParams.set('scale', String(captionScale));
    url.searchParams.set('y', String(captionY));
    navigator.clipboard?.writeText(url.toString());
    setCopiedPreset(true);
    setTimeout(() => setCopiedPreset(false), 2000);
  };

  return (
    <div className="min-h-screen lg:h-screen w-full bg-[#F8F8FF] flex font-sans text-[#121218] lg:overflow-hidden">
      {/* Left Studio Icon Rail */}
      <aside className="w-12 sm:w-14 bg-white border-r border-[#E2E0F0] flex flex-col items-center py-4 justify-between shrink-0">
        <div className="flex flex-col items-center gap-4">
          <button
            onClick={() => router.push('/')}
            title="Home"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#4F46E5] text-white font-black text-xs flex items-center justify-center cursor-pointer"
          >
            AC
          </button>

          <div className="w-6 h-px bg-[#E2E0F0]" />

          <button
            title="Caption Styles"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#4F46E5]/10 text-[#4F46E5] flex items-center justify-center font-bold text-sm"
          >
            ✦
          </button>
        </div>

        <button
          onClick={handleStartOver}
          title="Start Over"
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl hover:bg-[#F8F8FF] text-[#6E6D82] hover:text-[#121218] flex items-center justify-center text-sm font-bold cursor-pointer"
        >
          ↩
        </button>
      </aside>

      {/* Main Editor Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:overflow-hidden">
        {/* Top Bar */}
        <header className="h-14 bg-white border-b border-[#E2E0F0] px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[11px] font-bold text-[#6E6D82] hidden md:inline">
              Project Name
            </span>
            <input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="bg-[#F8F8FF] border border-[#E2E0F0] focus:border-[#4F46E5] rounded-xl px-2.5 py-1.5 text-xs font-bold text-[#121218] outline-none w-28 sm:w-52 truncate"
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              onClick={handleCopyPresetLink}
              title="Share this caption style preset link"
              className="hidden sm:inline-flex items-center gap-1 bg-[#F8F8FF] hover:bg-[#ECEAF6] border border-[#E2E0F0] text-[#121218] px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer"
            >
              {copiedPreset ? '✓ Preset Copied' : 'Share Preset'}
            </button>

            {!isProUser ? (
              <button
                onClick={() => openUpgradeModal()}
                className="bg-[#4F46E5]/10 hover:bg-[#4F46E5] text-[#4F46E5] hover:text-white px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer"
              >
                ✦ Go Pro
              </button>
            ) : (
              <span className="bg-emerald-500/10 text-emerald-700 px-3 py-1.5 rounded-xl text-xs font-extrabold">
                PRO ACTIVE
              </span>
            )}

            <div className="bg-[#F8F8FF] border border-[#E2E0F0] text-[#121218] px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#4F46E5]" />
              <span>{tokens}</span>
            </div>

            <ExportButton videoUrl={safeVideoUrl} />
          </div>
        </header>

        {/* Center Workspace */}
        <div className="flex-1 flex flex-col-reverse lg:flex-row gap-3 sm:gap-4 p-3 sm:p-4 min-h-0 lg:overflow-hidden">
          <div className="flex-1 min-h-[360px] lg:min-h-0 flex flex-col">
            <CaptionStylePanel />
          </div>

          <div className="w-full h-[360px] sm:h-[420px] lg:h-auto lg:w-[42%] xl:w-[40%] max-w-[520px] shrink-0 flex flex-col min-h-0">
            <VideoPreview videoRef={mainVideoRef} videoUrl={safeVideoUrl} />
          </div>
        </div>

        {/* Bottom Dual-Track Waveform Timeline */}
        <CaptionTimeline
          videoRef={mainVideoRef as React.RefObject<HTMLVideoElement>}
          videoUrl={safeVideoUrl}
        />
      </div>

      <UpgradeModal />
    </div>
  );
}