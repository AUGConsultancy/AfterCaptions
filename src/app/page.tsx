// src/app/page.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';

const TEMPLATE_GALLERY = [
  {
    id: '01',
    name: 'Studio Crisp',
    tag: 'Universal',
    spec: 'Inter Black • Active Pill',
    backdrop: 'from-[#1C1C26] via-[#252436] to-[#121218]',
    preview: (
      <span className="text-sm sm:text-lg font-black text-white tracking-tight">
        Frame <span className="bg-[#4F46E5] text-white px-2.5 py-0.5 rounded-md">perfection</span>
      </span>
    ),
  },
  {
    id: '02',
    name: 'Ghost White Box',
    tag: 'Vlogs & Docs',
    spec: 'High Contrast • Clean',
    backdrop: 'from-[#23232F] via-[#1B1B24] to-[#121218]',
    preview: (
      <span className="bg-[#F8F8FF] text-[#121218] text-xs sm:text-base font-extrabold px-3 py-1.5 rounded-lg shadow-md">
        Pure clarity on screen
      </span>
    ),
  },
  {
    id: '03',
    name: 'Cinema Letterbox',
    tag: 'Filmmaking',
    spec: 'Upper • +14% Tracking',
    backdrop: 'from-[#181820] via-[#252433] to-[#111117]',
    preview: (
      <span className="bg-black/75 border border-white/15 text-[#ECEAF6] text-[11px] sm:text-sm font-bold tracking-[0.16em] uppercase px-3 py-1.5 rounded">
        THE STORY UNFOLDS
      </span>
    ),
  },
  {
    id: '04',
    name: 'Kinetic Underline',
    tag: 'Talking Head',
    spec: 'Bold • Stroke Accent',
    backdrop: 'from-[#1D1D28] via-[#2B293D] to-[#15151E]',
    preview: (
      <span className="text-sm sm:text-lg font-black text-white">
        Hold their{' '}
        <span className="text-[#A5B4FC] underline decoration-[#4F46E5] decoration-3 underline-offset-4">
          attention
        </span>
      </span>
    ),
  },
  {
    id: '05',
    name: 'Frosted Glass Pill',
    tag: 'Lifestyle',
    spec: 'Blur 12px • Soft Border',
    backdrop: 'from-[#28273A] via-[#1E1D2B] to-[#14141C]',
    preview: (
      <span className="bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs sm:text-base font-semibold px-3.5 py-1.5 rounded-full">
        Smooth daily workflow
      </span>
    ),
  },
  {
    id: '06',
    name: 'Editorial Serif',
    tag: 'Storytelling',
    spec: 'Serif Italic • Clean',
    backdrop: 'from-[#191922] via-[#222130] to-[#121218]',
    preview: (
      <span className="font-serif italic text-base sm:text-xl text-[#F8F8FF] tracking-wide">
        “Every word matters.”
      </span>
    ),
  },
];

const FAQS = [
  {
    q: 'How accurate is the speech-to-text alignment on the timeline?',
    a: 'Every spoken word is automatically timestamped to the exact millisecond on your timeline, and you can trim, split, or edit any word directly before rendering.',
  },
  {
    q: 'Do these 40 templates work across different video formats and moods?',
    a: 'Yes. Each template is built with adaptive contrast and balanced safe-margins so it remains crisp over bright outdoor footage, dark studio lighting, or fast-paced cuts.',
  },
  {
    q: 'Can I customize fonts, active-word colors, and screen placement?',
    a: 'Completely. Choose any of the 40 templates as a starting point, then fine-tune typography weight, active-word highlights, background plates, and vertical positioning in real time.',
  },
  {
    q: 'Are there any recurring fees or watermarks on exports?',
    a: 'No subscriptions and zero watermarks. You buy a one-time token pack whenever you need it, and your tokens never expire.',
  },
];

export default function LandingPage() {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCardStyle, setActiveCardStyle] = useState<'ghost' | 'indigo' | 'dark'>('ghost');

  return (
    <div className="min-h-screen bg-[#F8F8FF] font-sans text-[#121218] selection:bg-[#4F46E5]/15 selection:text-[#4F46E5]">
      
      {/* 1. Pill-Style Editorial Navbar */}
      <nav className="sticky top-0 w-full bg-[#F8F8FF]/90 backdrop-blur-xl z-50 border-b border-[#E2E0F0]/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-[#4F46E5] flex items-center justify-center text-white text-xs font-black tracking-tighter shadow-xs">
              AC
            </div>
            <span className="text-lg sm:text-xl font-black tracking-tight text-[#121218]">
              AfterCaptions
            </span>
          </Link>

          {/* Desktop Navigation Pills */}
          <div className="hidden md:flex items-center gap-2 text-sm font-semibold text-[#6E6D82]">
            <a
              href="#home"
              className="px-4 py-2 rounded-full bg-[#4F46E5] text-white font-bold flex items-center gap-1.5 shadow-xs"
            >
              <span>Home</span>
              <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
            </a>
            <a href="#workflow" className="px-4 py-2 rounded-full hover:text-[#121218] transition-colors">
              Workflow
            </a>
            <a href="#examples" className="px-4 py-2 rounded-full hover:text-[#121218] transition-colors">
              Templates
            </a>
            <a href="#pricing" className="px-4 py-2 rounded-full hover:text-[#121218] transition-colors">
              Pricing
            </a>
            <a href="#faqs" className="px-4 py-2 rounded-full hover:text-[#121218] transition-colors">
              FAQs
            </a>
          </div>

          {/* Right Action */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/login"
              className="px-3 py-2 text-sm font-bold text-[#6E6D82] hover:text-[#121218] transition-colors"
            >
              Log in
            </Link>
            <Link href="/editor">
              <button className="bg-[#4F46E5] hover:bg-[#4338CA] text-white px-5 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer flex items-center gap-2 shadow-sm">
                <span>Open Studio</span>
                <span className="w-4 h-4 rounded-full border border-white/50 flex items-center justify-center text-[10px]">
                  →
                </span>
              </button>
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
            className="md:hidden w-10 h-10 rounded-xl bg-white border border-[#E2E0F0] flex flex-col items-center justify-center gap-1.5 text-[#121218]"
          >
            <span className={`w-5 h-0.5 bg-[#121218] transition-transform ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
            <span className={`w-5 h-0.5 bg-[#121218] transition-opacity ${mobileMenuOpen ? 'opacity-0' : ''}`}></span>
            <span className={`w-5 h-0.5 bg-[#121218] transition-transform ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#F8F8FF] border-b border-[#E2E0F0] px-6 py-5 space-y-4">
            <div className="flex flex-col space-y-3 text-base font-bold text-[#121218]">
              <a href="#home" onClick={() => setMobileMenuOpen(false)} className="py-1">Home</a>
              <a href="#workflow" onClick={() => setMobileMenuOpen(false)} className="py-1">Workflow</a>
              <a href="#examples" onClick={() => setMobileMenuOpen(false)} className="py-1">Templates</a>
              <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="py-1">Pricing</a>
              <a href="#faqs" onClick={() => setMobileMenuOpen(false)} className="py-1">FAQs</a>
            </div>
            <div className="pt-3 border-t border-[#E2E0F0] flex gap-3">
              <Link href="/login" className="flex-1">
                <button className="w-full py-3 rounded-full border border-[#E2E0F0] bg-white text-sm font-bold text-[#121218]">
                  Log in
                </button>
              </Link>
              <Link href="/editor" className="flex-1">
                <button className="w-full py-3 rounded-full bg-[#4F46E5] text-sm font-bold text-white">
                  Open Studio →
                </button>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* 2. Full 100vh Asymmetrical Stepped-Cutout Hero Section */}
      <section
        id="home"
        className="min-h-[calc(100vh-5rem)] flex flex-col justify-center py-10 sm:py-12 px-5 sm:px-6 overflow-hidden"
      >
        <div className="max-w-5xl w-full mx-auto text-center">
          {/* Small Top Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#E2E0F0] text-xs font-bold text-[#6E6D82] shadow-2xs mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5]"></span>
            <span>Precision Video Typography</span>
          </div>

          {/* Crisp, Direct Copywriting */}
          <h1 className="text-3xl sm:text-5xl md:text-[62px] font-black tracking-tight text-[#121218] leading-[1.06] max-w-4xl mx-auto mb-4">
            Subtitles Built for{' '}
            <span className="text-[#4F46E5]">Modern Creators</span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg text-[#6E6D82] font-medium leading-relaxed mb-8 sm:mb-10">
            Drop your raw footage, sync every spoken word to the timeline in seconds, and style your video with 40 universal presets that stay razor-sharp on any background.
          </p>

          {/* Asymmetrical Bento Cutout Showcase */}
          <div className="relative mx-auto max-w-4xl">
            
            {/* Main Real Photography Frame with Stepped Cutouts on Desktop */}
            <div className="relative mx-auto w-full lg:w-[76%] h-[280px] sm:h-[380px] lg:h-[430px] rounded-[32px] overflow-hidden shadow-[0_24px_60px_-15px_rgba(18,18,24,0.14)] border border-[#E2E0F0]">
              <img
                src="https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1400&q=85"
                alt="Video editor working on timeline in studio"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121218]/60 via-transparent to-transparent"></div>

              {/* Clean Live Subtitle Sample Inside Video Frame */}
              <div className="absolute bottom-5 left-5 sm:bottom-8 sm:left-8 bg-[#F8F8FF]/95 backdrop-blur-md px-4 py-2 rounded-xl shadow-lg border border-white">
                <p className="text-xs sm:text-sm font-black text-[#121218]">
                  Every word synced <span className="text-[#4F46E5]">to the exact frame.</span>
                </p>
              </div>

              {/* Top-Left Cutout Mask on Large Screens */}
              <div className="hidden lg:block absolute top-0 left-0 w-[235px] h-[162px] bg-[#F8F8FF] rounded-br-[32px]"></div>

              {/* Bottom-Right Cutout Mask on Large Screens */}
              <div className="hidden lg:block absolute bottom-0 right-0 w-[370px] h-[138px] bg-[#F8F8FF] rounded-tl-[32px]"></div>
            </div>

            {/* Mobile & Desktop Stat Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:block gap-3 mt-4 lg:mt-0">
              {/* Card 1: Top-Left Dark Stat Card */}
              <div className="col-span-2 sm:col-span-1 lg:absolute lg:top-0 lg:left-[4%] lg:w-[255px] bg-[#121218] text-white p-5 sm:p-6 rounded-[24px] text-left shadow-xl">
                <div className="text-2xl sm:text-4xl font-black tracking-tight mb-1.5">
                  99.4%
                </div>
                <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed font-medium">
                  Frame-accurate word timing across natural speech and fast cuts.
                </p>
              </div>

              {/* Card 2: Bottom-Left Floating White Card */}
              <div className="lg:absolute lg:bottom-6 lg:left-[1%] lg:w-[215px] bg-white border border-[#E2E0F0] p-5 sm:p-6 rounded-[24px] text-left shadow-[0_18px_40px_-12px_rgba(18,18,24,0.1)]">
                <div className="text-2xl sm:text-4xl font-black text-[#121218] tracking-tight mb-1">
                  40+
                </div>
                <p className="text-xs sm:text-[13px] text-[#6E6D82] leading-relaxed font-medium">
                  Universal caption styles built for reels, vlogs &amp; films.
                </p>
              </div>

              {/* Card 3: Right Floating Rating Card */}
              <div className="lg:absolute lg:top-[20%] lg:right-[2%] lg:w-[205px] bg-white border border-[#E2E0F0] p-5 sm:p-6 rounded-[24px] text-left shadow-[0_18px_40px_-12px_rgba(18,18,24,0.1)]">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl sm:text-4xl font-black text-[#121218] tracking-tight">
                    4.9
                  </span>
                  <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#121218] text-white text-[10px] sm:text-xs flex items-center justify-center">
                    ★
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] text-[#6E6D82] leading-relaxed font-medium">
                  Trusted by video editors &amp; content teams.
                </p>
              </div>
            </div>

            {/* Bottom-Right Feature Pills Sitting Inside Cutout Area */}
            <div className="mt-4 lg:mt-0 lg:absolute lg:bottom-2 lg:right-[5%] lg:w-[415px] flex flex-wrap justify-center lg:justify-start gap-2">
              {['Auto-Sync', '40 Templates', 'Custom Fonts', 'Safe-Zones', 'Zero Watermark'].map((pill) => (
                <span
                  key={pill}
                  className="bg-white border border-[#E2E0F0] px-3.5 py-2 rounded-full text-xs font-bold text-[#121218] shadow-2xs"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>

          {/* Primary Pill CTA */}
          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/editor" className="w-full sm:w-auto">
              <button className="w-full sm:w-auto bg-[#4F46E5] hover:bg-[#4338CA] text-white px-8 py-4 rounded-full font-bold text-sm sm:text-base shadow-[0_14px_30px_-8px_rgba(79,70,229,0.45)] hover:-translate-y-0.5 transition-all cursor-pointer inline-flex items-center justify-center gap-2.5">
                <span>Start Editing Free</span>
                <span className="w-5 h-5 rounded-full border border-white/50 flex items-center justify-center text-xs">
                  →
                </span>
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Two-Column Editorial Feature Section (Real Photography) */}
      <section id="workflow" className="py-20 sm:py-28 bg-white border-t border-[#E2E0F0]">
        <div className="max-w-5xl mx-auto px-5 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#4F46E5]">
              Fast Studio Workflow
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[#121218] leading-[1.12] mt-2">
              Edit existing footage or start from scratch.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            
            {/* Left Card: Real Creator Video + Timeline Sync */}
            <div className="rounded-[28px] bg-[#F8F8FF] border border-[#E2E0F0] p-4 sm:p-6 flex flex-col justify-between">
              <div className="relative h-[300px] sm:h-[350px] rounded-2xl bg-white border border-[#E2E0F0]/80 overflow-hidden flex items-center justify-center p-4 mb-5">
                {/* Portrait Creator Frame (Real Photo) */}
                <div className="relative w-44 sm:w-48 h-full rounded-2xl overflow-hidden shadow-md">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80"
                    alt="Creator recording talking-head video"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/15"></div>
                </div>

                {/* Floating Caption Callout Bubble */}
                <div className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 bg-[#ECEAF6]/95 backdrop-blur-md border border-[#D4D1EA] px-3.5 py-2.5 rounded-2xl shadow-lg text-left">
                  <div className="text-[11px] font-semibold text-[#6E6D82] leading-tight">
                    If there&apos;s
                  </div>
                  <div className="text-sm sm:text-lg font-black text-[#121218] leading-tight">
                    one thing
                  </div>
                  <div className="absolute -bottom-3 -right-2 w-6 h-6 rounded-full bg-[#121218] text-white text-[10px] flex items-center justify-center shadow">
                    ↖
                  </div>
                </div>

                {/* Bottom Filmstrip Timeline */}
                <div className="absolute bottom-3 left-3 right-3 sm:left-5 sm:right-5 bg-white/95 backdrop-blur-md border border-[#E2E0F0] p-1.5 rounded-xl shadow-sm flex items-center gap-1.5">
                  {[1, 2, 3, 4].map((frame) => (
                    <div key={frame} className="h-9 flex-1 rounded-lg overflow-hidden bg-[#ECEAF6]">
                      <img
                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=60"
                        alt="Video timeline clip frame"
                        className="w-full h-full object-cover opacity-90"
                      />
                    </div>
                  ))}
                  <div className="h-9 w-11 rounded-lg bg-[#4F46E5] text-white text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                    SYNC
                  </div>
                </div>
              </div>

              <div className="px-2 pb-1">
                <h3 className="text-lg sm:text-xl font-extrabold text-[#121218] mb-2">
                  Precision Caption Sync
                </h3>
                <p className="text-sm text-[#6E6D82] leading-relaxed font-medium">
                  Upload any clip and automatically generate frame-accurate subtitles. Split lines, adjust timing, or edit any word directly on the timeline.
                </p>
              </div>
            </div>

            {/* Right Card: Real Filmmaker / Creator Frame + Interactive Style Switcher */}
            <div className="rounded-[28px] bg-[#F8F8FF] border border-[#E2E0F0] p-4 sm:p-6 flex flex-col justify-between">
              <div className="relative h-[300px] sm:h-[350px] rounded-2xl bg-white border border-[#E2E0F0]/80 overflow-hidden flex items-center justify-center p-4 mb-5">
                
                {/* Stacked Style Selector Cards (Visible on sm+ and compact pills on mobile) */}
                <div className="flex flex-col gap-2 mr-3 sm:mr-4 z-10">
                  <button
                    onClick={() => setActiveCardStyle('ghost')}
                    className={`w-24 sm:w-28 py-2.5 px-3 rounded-xl border text-left transition-all cursor-pointer ${
                      activeCardStyle === 'ghost'
                        ? 'bg-[#F8F8FF] border-[#4F46E5] shadow-xs'
                        : 'bg-white border-[#E2E0F0] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="text-[10px] font-mono text-[#6E6D82]">01</div>
                    <div className="text-xs font-black text-[#121218]">Ghost Box</div>
                  </button>

                  <button
                    onClick={() => setActiveCardStyle('indigo')}
                    className={`w-24 sm:w-28 py-2.5 px-3 rounded-xl border text-left transition-all cursor-pointer ${
                      activeCardStyle === 'indigo'
                        ? 'bg-[#4F46E5] border-[#4F46E5] text-white shadow-xs'
                        : 'bg-white border-[#E2E0F0] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className={`text-[10px] font-mono ${activeCardStyle === 'indigo' ? 'text-white/75' : 'text-[#6E6D82]'}`}>
                      02
                    </div>
                    <div className="text-xs font-black">Indigo Pop</div>
                  </button>

                  <button
                    onClick={() => setActiveCardStyle('dark')}
                    className={`w-24 sm:w-28 py-2.5 px-3 rounded-xl border text-left transition-all cursor-pointer ${
                      activeCardStyle === 'dark'
                        ? 'bg-[#121218] border-[#121218] text-white shadow-xs'
                        : 'bg-white border-[#E2E0F0] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className={`text-[10px] font-mono ${activeCardStyle === 'dark' ? 'text-white/75' : 'text-[#6E6D82]'}`}>
                      03
                    </div>
                    <div className="text-xs font-black">Cinema Sub</div>
                  </button>
                </div>

                {/* Right Creator Frame (Real Photo) */}
                <div className="relative w-44 sm:w-52 h-full rounded-2xl overflow-hidden shadow-md">
                  <img
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=700&q=80"
                    alt="Content creators reviewing video edit"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/25"></div>

                  {/* Live Caption Style Preview */}
                  <div className="absolute bottom-4 left-2.5 right-2.5 text-center">
                    {activeCardStyle === 'ghost' && (
                      <span className="inline-block bg-[#F8F8FF] text-[#121218] text-[11px] sm:text-xs font-black px-3 py-1.5 rounded-lg shadow">
                        Clean Ghost Style
                      </span>
                    )}
                    {activeCardStyle === 'indigo' && (
                      <span className="inline-block bg-[#4F46E5] text-white text-[11px] sm:text-xs font-black px-3 py-1.5 rounded-lg shadow">
                        Bold Accent Pop
                      </span>
                    )}
                    {activeCardStyle === 'dark' && (
                      <span className="inline-block bg-[#121218]/90 text-[#F8F8FF] text-[10px] sm:text-[11px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-md border border-white/15">
                        CINEMA FRAME
                      </span>
                    )}
                  </div>
                </div>

                {/* Floating "Change style" Interactive Pill */}
                <button
                  onClick={() =>
                    setActiveCardStyle((prev) =>
                      prev === 'ghost' ? 'indigo' : prev === 'indigo' ? 'dark' : 'ghost'
                    )
                  }
                  className="absolute top-4 right-4 sm:top-6 sm:left-32 sm:right-auto bg-[#ECEAF6]/95 hover:bg-[#4F46E5] hover:text-white backdrop-blur-md border border-[#D4D1EA] text-[#121218] px-3.5 py-1.5 rounded-full text-xs font-bold shadow-md transition-colors cursor-pointer z-20"
                >
                  Change style
                </button>
              </div>

              <div className="px-2 pb-1">
                <h3 className="text-lg sm:text-xl font-extrabold text-[#121218] mb-2">
                  40 Universal Style Presets
                </h3>
                <p className="text-sm text-[#6E6D82] leading-relaxed font-medium">
                  Switch between 40 versatile caption layouts in one click. Every preset adapts cleanly to vlogs, tutorials, reels, and cinematic edits.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Universal Templates Showcase (#examples — Strict 3-in-a-Row Grid) */}
      <section id="examples" className="py-20 sm:py-28 bg-[#F8F8FF] border-t border-[#E2E0F0]">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#4F46E5]">
                Universal Preset Library
              </span>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[#121218] mt-2">
                Engineered for Every Frame
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#6E6D82] max-w-md font-medium">
              Tested across bright outdoor vlogs, low-light studio setups, and fast-cut reels so every word stays crisp and legible.
            </p>
          </div>

          {/* 3-Column Row Grid (grid-cols-1 on tiny mobile, grid-cols-3 from sm/md upwards) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
            {TEMPLATE_GALLERY.map((tpl) => (
              <div
                key={tpl.id}
                className="group rounded-2xl border border-[#E2E0F0] bg-white hover:border-[#4F46E5]/50 hover:shadow-[0_18px_40px_-15px_rgba(18,18,24,0.08)] transition-all duration-200 overflow-hidden flex flex-col"
              >
                <div className={`relative h-40 sm:h-44 bg-gradient-to-br ${tpl.backdrop} p-4 sm:p-5 flex flex-col justify-between`}>
                  <div className="flex items-center justify-between text-[10px] font-mono text-white/50">
                    <span>PRESET_{tpl.id}</span>
                    <span className="px-2 py-0.5 rounded bg-white/10 text-white/85 font-sans font-semibold">
                      {tpl.tag}
                    </span>
                  </div>

                  <div className="my-auto text-center px-1">
                    {tpl.preview}
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-white/40">
                    <span className="truncate">{tpl.spec}</span>
                    <span className="shrink-0 ml-2">16:9 / 9:16</span>
                  </div>
                </div>

                <div className="px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between bg-white border-t border-[#E2E0F0]">
                  <span className="font-extrabold text-xs sm:text-sm text-[#121218] truncate">
                    {tpl.name}
                  </span>
                  <Link
                    href="/editor"
                    className="text-xs font-bold text-[#4F46E5] group-hover:translate-x-0.5 transition-transform shrink-0 ml-2"
                  >
                    Use Preset →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Transparent Pricing Section */}
      <section id="pricing" className="py-20 sm:py-28 bg-white border-t border-[#E2E0F0]">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#4F46E5]">
            Simple Licensing
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight mt-2 mb-4 text-[#121218]">
            One-Time Tokens. Zero Subscriptions.
          </h2>
          <p className="text-[#6E6D82] font-medium mb-14 sm:mb-16 max-w-lg mx-auto">
            Pay only for what you render. Tokens stay in your account forever with no monthly lock-in.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-left items-stretch">
            {/* Starter */}
            <div className="p-7 sm:p-8 rounded-2xl border border-[#E2E0F0] bg-[#F8F8FF] flex flex-col hover:border-[#6E6D82]/50 transition">
              <h3 className="text-lg font-extrabold mb-2 text-[#121218]">Starter</h3>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-5xl font-black text-[#121218]">$0</span>
                <span className="text-sm font-semibold text-[#6E6D82]">/ trial</span>
              </div>
              <ul className="space-y-3.5 mb-8 text-sm font-medium text-[#6E6D82] flex-1">
                <li className="flex items-center gap-2.5"><span className="text-[#4F46E5] font-bold">✓</span> 10 tokens — 1 full video</li>
                <li className="flex items-center gap-2.5"><span className="text-[#4F46E5] font-bold">✓</span> Universal template access</li>
                <li className="flex items-center gap-2.5"><span className="text-[#4F46E5] font-bold">✓</span> Clean export, zero watermark</li>
              </ul>
              <Link href="/editor" className="w-full">
                <button className="w-full py-3.5 rounded-xl border border-[#E2E0F0] bg-white text-[#121218] font-bold hover:border-[#121218] transition cursor-pointer">
                  Start Free
                </button>
              </Link>
            </div>

            {/* Creator Pack */}
            <div className="p-7 sm:p-8 rounded-2xl border-2 border-[#121218] bg-white flex flex-col relative shadow-[0_24px_60px_-15px_rgba(18,18,24,0.12)]">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#121218] text-[#F8F8FF] px-4 py-1 rounded-full text-[11px] font-bold tracking-widest uppercase whitespace-nowrap">
                Most Popular
              </div>
              <h3 className="text-lg font-extrabold mb-2 text-[#4F46E5]">Creator Pack</h3>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-5xl font-black text-[#121218]">$10</span>
                <span className="text-sm font-semibold text-[#6E6D82]">one-time</span>
              </div>
              <span className="bg-[#4F46E5]/10 text-[#4F46E5] w-max px-3 py-1 rounded-md text-xs font-bold mb-6">
                +40% BONUS TOKENS
              </span>
              <ul className="space-y-3.5 mb-8 text-sm font-semibold text-[#121218] flex-1">
                <li className="flex items-center gap-2.5"><span className="text-[#4F46E5] font-bold">✓</span> 700 tokens (~140 min video)</li>
                <li className="flex items-center gap-2.5"><span className="text-[#4F46E5] font-bold">✓</span> All 40 universal presets</li>
                <li className="flex items-center gap-2.5"><span className="text-[#4F46E5] font-bold">✓</span> Custom brand style saving</li>
                <li className="flex items-center gap-2.5"><span className="text-[#4F46E5] font-bold">✓</span> Tokens never expire</li>
              </ul>
              <Link href="/editor" className="w-full">
                <button className="w-full py-3.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold transition cursor-pointer">
                  Get Creator Pack
                </button>
              </Link>
            </div>
            
            {/* Agency & Studio */}
            <div className="p-7 sm:p-8 rounded-2xl border border-[#E2E0F0] bg-[#F8F8FF] flex flex-col hover:border-[#6E6D82]/50 transition">
              <h3 className="text-lg font-extrabold mb-2 text-[#121218]">Agency &amp; Studio</h3>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-black text-[#121218]">Custom</span>
              </div>
              <ul className="space-y-3.5 mb-8 text-sm font-medium text-[#6E6D82] flex-1">
                <li className="flex items-center gap-2.5"><span className="text-[#4F46E5] font-bold">✓</span> Shared team token pool</li>
                <li className="flex items-center gap-2.5"><span className="text-[#4F46E5] font-bold">✓</span> Locked client typography kits</li>
                <li className="flex items-center gap-2.5"><span className="text-[#4F46E5] font-bold">✓</span> Priority rendering queue</li>
              </ul>
              <a href="mailto:hello@augconsultancy.com" className="w-full">
                <button className="w-full py-3.5 rounded-xl border border-[#E2E0F0] bg-white text-[#121218] font-bold hover:border-[#121218] transition cursor-pointer">
                  Contact Team
                </button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Interactive FAQ Section */}
      <section id="faqs" className="py-20 sm:py-28 bg-[#F8F8FF] border-t border-[#E2E0F0]">
        <div className="max-w-3xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#4F46E5]">
              Documentation &amp; Support
            </span>
            <h2 className="text-3xl sm:text-4xl font-black mt-2 text-[#121218]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3.5">
            {FAQS.map((faq, i) => {
              const isOpen = openFaqIdx === i;
              return (
                <div
                  key={i}
                  onClick={() => setOpenFaqIdx(isOpen ? null : i)}
                  className={`rounded-2xl border transition-all cursor-pointer p-5 sm:p-6 ${
                    isOpen
                      ? 'bg-white border-[#4F46E5]/40 shadow-xs'
                      : 'bg-white border-[#E2E0F0] hover:border-[#6E6D82]/50'
                  }`}
                >
                  <div className="flex justify-between items-center gap-4">
                    <span className="font-extrabold text-sm sm:text-base text-[#121218]">
                      {faq.q}
                    </span>
                    <span
                      className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center font-bold transition-transform ${
                        isOpen
                          ? 'bg-[#4F46E5] text-white rotate-45'
                          : 'bg-[#F8F8FF] border border-[#E2E0F0] text-[#121218]'
                      }`}
                    >
                      +
                    </span>
                  </div>
                  {isOpen && (
                    <p className="mt-4 pt-3 border-t border-[#E2E0F0] text-sm text-[#6E6D82] leading-relaxed font-medium">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Classy Editorial Footer — Owned & Managed by AUG Consultancy */}
      <footer className="bg-[#121218] text-[#F8F8FF] border-t border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 pt-16 pb-12">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Brand & AUG Consultancy Ownership Column */}
            <div className="md:col-span-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#4F46E5] flex items-center justify-center text-white text-xs font-black">
                  AC
                </div>
                <span className="text-xl font-black tracking-tight">AfterCaptions</span>
              </div>

              <p className="text-sm text-[#9896AD] max-w-md leading-relaxed">
                Precision timeline captioning and universal typography presets engineered for creators, video editors, and production teams.
              </p>

              <div className="pt-2">
                <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10">
                  <span className="w-2 h-2 rounded-full bg-[#4F46E5]"></span>
                  <span className="text-xs font-semibold text-[#D6D4E8]">
                    Owned &amp; Managed by <strong className="text-white font-extrabold">AUG Consultancy</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Product Links */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#9896AD]">
                Product
              </h4>
              <ul className="space-y-2.5 text-sm font-medium text-[#D6D4E8]">
                <li><a href="#home" className="hover:text-white transition">Overview</a></li>
                <li><a href="#workflow" className="hover:text-white transition">Editing Workflow</a></li>
                <li><a href="#examples" className="hover:text-white transition">40 Universal Presets</a></li>
                <li><a href="#pricing" className="hover:text-white transition">Token Pricing</a></li>
              </ul>
            </div>

            {/* Company & Support */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#9896AD]">
                Company
              </h4>
              <ul className="space-y-2.5 text-sm font-medium text-[#D6D4E8]">
                <li><span className="text-white font-semibold">AUG Consultancy</span></li>
                <li><a href="#faqs" className="hover:text-white transition">Help &amp; FAQs</a></li>
                <li><Link href="/login" className="hover:text-white transition">Account Login</Link></li>
                <li><a href="mailto:hello@augconsultancy.com" className="hover:text-white transition">Contact Support</a></li>
              </ul>
            </div>
          </div>

          {/* Bottom Legal & Attribution Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9896AD]">
            <p>© 2026 AfterCaptions. All rights reserved.</p>
            <p className="font-medium text-[#D6D4E8]">
              A Digital Product by <span className="text-white font-bold">AUG Consultancy</span>
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}