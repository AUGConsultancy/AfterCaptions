// src/components/editor/VideoPreview.tsx
'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useEditorStore, CaptionFontFamily, WordRole } from '@/store/useEditorStore';
import { CAPTION_TEMPLATES } from '@/lib/captionTemplates';

interface VideoPreviewProps {
  videoUrl?: string;
  videoRef: React.RefObject<HTMLVideoElement | null>;
}

interface NormalizedWord {
  id: string;
  globalIndex: number;
  text: string;
  start: number;
  end: number;
}

const FONT_FAMILY_CSS: Record<CaptionFontFamily, string> = {
  default: '',
  sans: 'var(--font-montserrat), sans-serif',
  serif: 'var(--font-playfair), serif',
  mono: 'var(--font-mono), monospace',
  condensed: 'var(--font-oswald), sans-serif',
  script: 'var(--font-script), cursive',
};

const STOP_WORDS = new Set([
  'is', 'are', 'am', 'was', 'were', 'the', 'a', 'an', 'to', 'of', 'in', 'on',
  'for', 'and', 'or', 'but', 'it', 'that', 'this', 'with', 'as', 'at', 'by',
  'from', 'my', 'your', 'our', 'their', 'his', 'her', 'i', 'you', 'we', 'they',
  'he', 'she', 'what', 'who', 'why', 'how', 'when', 'where', 'hai', 'hain',
  'ka', 'ki', 'ke', 'ko', 'se', 'me', 'mein', 'par', 'aur', 'jo', 'wo', 'woh',
  'ye', 'yeh', 'bhi', 'hi', 'toh', 'to', 'kya', 'tha', 'thi', 'the', 'ek',
]);

function detectSingleHeroIndex(words: NormalizedWord[], preferNumbers = false): number {
  if (words.length <= 1) return 0;
  let bestIdx = 0;
  let bestScore = -1;

  words.forEach((w, idx) => {
    const clean = w.text.toLowerCase().replace(/[^a-z0-9\u0900-\u097f%+₹$]/gi, '');
    const isStop = STOP_WORDS.has(clean);
    const hasNumber = /\d/.test(clean);
    const score =
      (isStop ? 0 : 12) +
      Math.min(clean.length, 9) +
      (hasNumber ? (preferNumbers ? 25 : 10) : 0) +
      (idx === words.length - 1 ? 1.5 : 0);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  });

  return bestIdx;
}

function calcSafePx(
  baseRatio: number,
  text: string,
  frameWidthPx: number,
  isBoxed = false
): number {
  const safeFrameW = Math.max(frameWidthPx, 200);
  const len = Math.max(text.trim().length, 1);
  const maxTextBudgetPx = safeFrameW * (isBoxed ? 0.68 : 0.78);
  const charWidthFactor = isBoxed ? 0.68 : 0.62;
  const maxAllowedPx = maxTextBudgetPx / (len * charWidthFactor);
  const desiredPx = safeFrameW * baseRatio;
  return Math.round(Math.max(11, Math.min(desiredPx, maxAllowedPx)));
}

export default function VideoPreview({ videoUrl, videoRef }: VideoPreviewProps) {
  const captions = useEditorStore((state) => state.captions || []);
  const currentStyleId = useEditorStore(
    (state) => state.selectedTemplateId || 'pro-01-shamani'
  );
  const captionScale = useEditorStore((state) => state.captionScale);
  const captionY = useEditorStore((state) => state.captionY);
  const fontOverride = useEditorStore((state) => state.fontOverride);
  const motionLocked = useEditorStore((state) => state.motionLocked);

  const selectedWordIndex = useEditorStore((state) => state.selectedWordIndex);
  const wordOverrides = useEditorStore((state) => state.wordOverrides);
  const selectWordForEdit = useEditorStore((state) => state.selectWordForEdit);
  const setWordOverride = useEditorStore((state) => state.setWordOverride);

  const frameRef = useRef<HTMLDivElement | null>(null);
  const [frameWidth, setFrameWidth] = useState(270);
  const [time, setTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [videoDimensions, setVideoDimensions] = useState<{ width: number; height: number }>({
    width: 1080,
    height: 1920,
  });

  const isLandscape = videoDimensions.width > videoDimensions.height;

  const activeTemplate =
    CAPTION_TEMPLATES.find((t) => t.id === currentStyleId) || CAPTION_TEMPLATES[0];

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const updateWidth = () => {
      if (el.clientWidth > 0) setFrameWidth(el.clientWidth);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [videoDimensions]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let animationId: number;
    const trackTime = () => {
      setTime(video.currentTime);
      animationId = requestAnimationFrame(trackTime);
    };

    const onPlay = () => {
      animationId = requestAnimationFrame(trackTime);
    };
    const onPause = () => {
      cancelAnimationFrame(animationId);
      setTime(video.currentTime);
    };
    const onSeeked = () => setTime(video.currentTime);
    const onTimeUpdate = () => setTime(video.currentTime);
    const onLoadedMetadata = () => {
      if (Number.isFinite(video.duration)) setVideoDuration(video.duration);
      if (video.videoWidth && video.videoHeight) {
        setVideoDimensions({
          width: video.videoWidth,
          height: video.videoHeight,
        });
      }
    };

    if (video.readyState >= 1) {
      if (Number.isFinite(video.duration)) setVideoDuration(video.duration);
      if (video.videoWidth && video.videoHeight) {
        setVideoDimensions({
          width: video.videoWidth,
          height: video.videoHeight,
        });
      }
    }

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('loadedmetadata', onLoadedMetadata);

    return () => {
      cancelAnimationFrame(animationId);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
    };
  }, [videoRef, videoUrl]);

  const normalizedWords: NormalizedWord[] = useMemo(() => {
    if (!captions.length) return [];

    const parsed = captions
      .map((w, idx) => {
        let start = Number(w.start ?? w.startMs ?? 0);
        let end = Number(w.end ?? w.endMs ?? 0);
        if (start > 100 || end > 100) {
          start /= 1000;
          end /= 1000;
        }
        if (end <= start) end = start + 0.28;
        if (videoDuration > 0) {
          start = Math.min(start, videoDuration);
          end = Math.min(end, videoDuration);
        }
        return {
          id: w.id || `word-${idx}`,
          globalIndex: idx,
          text: (w.word || w.text || '').trim(),
          start,
          end,
        };
      })
      .filter((w) => w.text.length > 0 && w.end > w.start);

    return parsed.map((word, idx) => {
      const next = parsed[idx + 1];
      if (next) {
        const gap = next.start - word.end;
        if (gap > 0 && gap <= 0.8) return { ...word, end: next.start };
      }
      return word;
    });
  }, [captions, videoDuration]);

  const phraseChunks = useMemo(() => {
    const maxWordsPerChunk = isLandscape ? 6 : 3;
    const maxCharsPerChunk = isLandscape ? 32 : 18;

    const chunks: {
      index: number;
      id: string;
      words: NormalizedWord[];
      start: number;
      end: number;
    }[] = [];
    let current: NormalizedWord[] = [];
    let charCount = 0;

    for (const word of normalizedWords) {
      const nextLen = charCount + word.text.length;
      if (
        current.length > 0 &&
        (current.length >= maxWordsPerChunk || nextLen > maxCharsPerChunk)
      ) {
        chunks.push({
          index: chunks.length,
          id: `chunk-${chunks.length}-${current[0].id}`,
          words: current,
          start: current[0].start,
          end: current[current.length - 1].end,
        });
        current = [word];
        charCount = word.text.length;
      } else {
        current.push(word);
        charCount = nextLen;
      }
    }

    if (current.length > 0) {
      chunks.push({
        index: chunks.length,
        id: `chunk-${chunks.length}-${current[0].id}`,
        words: current,
        start: current[0].start,
        end: current[current.length - 1].end,
      });
    }

    return chunks;
  }, [normalizedWords, isLandscape]);

  const activeChunk = phraseChunks.find(
    (chunk) => time >= chunk.start && time <= chunk.end
  );

  const visibleWords = activeChunk ? activeChunk.words : [];
  const variant = activeTemplate.variant;
  const enterClass = motionLocked ? activeTemplate.motionClass : '';

  const exitAnimation = useMemo(() => {
    if (!activeChunk || !motionLocked) {
      return { opacity: 1, filter: 'blur(0px)', dy: 0, scaleMult: 1 };
    }
    const remaining = activeChunk.end - time;
    const exitWindow = 0.16;
    if (remaining >= exitWindow || remaining <= 0) {
      return { opacity: 1, filter: 'blur(0px)', dy: 0, scaleMult: 1 };
    }
    const progress = 1 - remaining / exitWindow;
    return {
      opacity: Number(Math.max(0, 1 - progress).toFixed(2)),
      filter: `blur(${(progress * 5).toFixed(1)}px)`,
      dy: Number((progress * -6).toFixed(1)),
      scaleMult: Number((1 - progress * 0.04).toFixed(3)),
    };
  }, [activeChunk, time, motionLocked]);

  const resolveEffectiveRole = (
    word: NormalizedWord,
    autoIsHero: boolean
  ): Exclude<WordRole, 'auto'> => {
    const manualRole = wordOverrides[word.globalIndex]?.role;
    if (manualRole && manualRole !== 'auto') return manualRole;
    if (autoIsHero) {
      return variant === 'pr-crimson-wipe' ||
        variant === 'data-stat-callout' ||
        variant === 'karaoke-active-pill' ||
        variant === 'vox-marker-strike'
        ? 'pill'
        : 'hero';
    }
    return 'setup';
  };

  const renderWord = (
    word: NormalizedWord,
    autoIsHero: boolean,
    customRatioOverride?: number
  ) => {
    const wOverride = wordOverrides[word.globalIndex];
    const isWordSelected = selectedWordIndex === word.globalIndex;
    const effectiveRole = resolveEffectiveRole(word, autoIsHero);
    const isBoxed = effectiveRole === 'pill';

    const baseHeroRatio = customRatioOverride || (isLandscape ? 0.055 : 0.09);
    const baseSetupRatio = isLandscape ? 0.032 : 0.046;

    let targetRatio = baseSetupRatio;
    let roleClass = activeTemplate.inactiveClass;
    let roleFont = activeTemplate.setupFontCss;
    let roleColor = activeTemplate.setupColor;
    let roleShadow = activeTemplate.inactiveShadow;

    if (effectiveRole === 'hero') {
      targetRatio = baseHeroRatio;
      roleClass = activeTemplate.activeClass;
      roleFont = activeTemplate.heroFontCss;
      roleColor = activeTemplate.heroColor;
      roleShadow = activeTemplate.heroGlow;
    } else if (isBoxed) {
      targetRatio = baseHeroRatio * 0.84;
      roleClass = activeTemplate.activeClass;
      roleFont =
        variant === 'data-stat-callout'
          ? 'var(--font-mono), monospace'
          : 'var(--font-montserrat), sans-serif';
      roleColor = activeTemplate.heroColor;
      roleShadow = 'none';
    } else if (effectiveRole === 'script') {
      targetRatio = baseHeroRatio * 1.06;
      roleClass = 'font-normal';
      roleFont = 'var(--font-script), cursive';
      roleColor = '#F87171';
      roleShadow = '0 4px 16px rgba(0,0,0,0.95)';
    }

    if (wOverride?.font && wOverride.font !== 'default') {
      roleFont = FONT_FAMILY_CSS[wOverride.font];
    } else if (fontOverride !== 'default') {
      roleFont = FONT_FAMILY_CSS[fontOverride];
    }

    const displayStr =
      wOverride?.uppercase || activeTemplate.uppercase
        ? word.text.toUpperCase()
        : word.text;

    const safePx = calcSafePx(targetRatio, displayStr, frameWidth, isBoxed);
    const finalPx = wOverride?.scale ? Math.round(safePx * wOverride.scale) : safePx;

    return (
      <span
        key={word.id}
        onClick={(e) => {
          e.stopPropagation();
          selectWordForEdit(word.globalIndex);
        }}
        title="Click word to customize hierarchy"
        className={`inline-block max-w-full cursor-pointer pointer-events-auto rounded transition-all duration-150 ${
          isBoxed ? 'px-2 py-0.5' : 'px-0'
        } ${roleClass} ${
          isWordSelected ? 'ring-2 ring-[#4F46E5] bg-[#4F46E5]/25 px-1' : ''
        }`}
        style={{
          fontFamily: roleFont,
          fontSize: `${finalPx}px`,
          lineHeight: 0.98,
          letterSpacing: effectiveRole === 'hero' ? '-0.02em' : '0.01em',
          textShadow: roleShadow,
          color: wOverride?.color || roleColor,
        }}
      >
        {displayStr}
      </span>
    );
  };

  const renderChunkContent = () => {
    if (!visibleWords.length || !activeChunk) return null;

    const singleHeroIdx = detectSingleHeroIndex(
      visibleWords,
      variant === 'data-stat-callout'
    );

    // 03 — Single-Word Hook Punch
    if (variant === 'single-word-punch') {
      const currentWord =
        visibleWords.find((w) => time >= w.start && time <= w.end) || visibleWords[0];
      const rem = currentWord.end - time;
      const wordOutOpacity =
        motionLocked && rem < 0.1 && rem > 0 ? Math.max(0, rem / 0.1) : 1;

      return (
        <div
          key={currentWord.id}
          style={{ opacity: wordOutOpacity }}
          className={`${enterClass} w-full flex items-center justify-center text-center select-none`}
        >
          {renderWord(currentWord, true, isLandscape ? 0.068 : 0.105)}
        </div>
      );
    }

    // 11 — Active Karaoke Box (tracks currently spoken word live)
    if (variant === 'karaoke-active-pill') {
      return (
        <div
          key={activeChunk.id}
          className={`${enterClass} w-full flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-1 text-center select-none`}
        >
          {visibleWords.map((w) => {
            const isActive = time >= w.start && time <= w.end;
            return renderWord(w, isActive);
          })}
        </div>
      );
    }

    // 16 — Frosted Glass Broadcast Dock
    if (variant === 'apple-glass-dock') {
      return (
        <div
          key={activeChunk.id}
          className={`${enterClass} inline-flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-0.5 bg-black/55 backdrop-blur-md border border-white/15 px-3.5 py-1.5 rounded-2xl shadow-2xl max-w-full select-none`}
        >
          {visibleWords.map((w) => {
            const isActive = time >= w.start && time <= w.end;
            return renderWord(w, isActive);
          })}
        </div>
      );
    }

    // 08 — Split-Line Chapter Card
    if (variant === 'split-chapter-line' && visibleWords.length >= 2) {
      const mid = Math.ceil(visibleWords.length / 2);
      const topLine = visibleWords.slice(0, mid);
      const botLine = visibleWords.slice(mid);

      return (
        <div key={activeChunk.id} className={`${enterClass} w-full flex flex-col items-center justify-center text-center select-none`}>
          <div className="flex flex-wrap items-center justify-center gap-x-[0.28em] pb-1">
            {topLine.map((w) => renderWord(w, true))}
          </div>
          <div className={`${motionLocked ? 'animate-pro-line' : ''} w-24 h-[1.5px] bg-[#FACC15]/80 my-0.5`} />
          <div className="flex flex-wrap items-center justify-center gap-x-[0.26em] pt-1">
            {botLine.map((w) => renderWord(w, false))}
          </div>
        </div>
      );
    }

    // 09 — Bilingual Dual-Track
    if (variant === 'bilingual-dual-track' && visibleWords.length >= 2) {
      const mid = Math.ceil(visibleWords.length / 2);
      const primaryLine = visibleWords.slice(0, mid);
      const subLine = visibleWords.slice(mid);

      return (
        <div key={activeChunk.id} className={`${enterClass} w-full flex flex-col items-center justify-center text-center gap-1 select-none`}>
          <div className="flex flex-wrap items-center justify-center gap-x-[0.26em]">
            {primaryLine.map((w, idx) => renderWord(w, idx === 0))}
          </div>
          <div className="bg-black/70 border border-white/15 px-3 py-0.5 rounded-full flex flex-wrap items-center justify-center gap-x-[0.26em]">
            {subLine.map((w) => renderWord(w, false))}
          </div>
        </div>
      );
    }

    // 10 — Newspaper Proof Strip
    if (variant === 'newspaper-proof-tear') {
      return (
        <div
          key={activeChunk.id}
          className={`${enterClass} inline-flex flex-wrap items-baseline justify-center gap-x-[0.28em] gap-y-0.5 bg-[#F5F2EB] text-[#18181B] px-3 py-1.5 rounded-lg shadow-2xl -rotate-1 max-w-full select-none`}
        >
          {visibleWords.map((w, idx) => renderWord(w, idx === singleHeroIdx))}
        </div>
      );
    }

    // Default Smart 2-Tier Auto-Stacking (All remaining presets)
    const heroWord = visibleWords[singleHeroIdx];
    const beforeHero = visibleWords.slice(0, singleHeroIdx);
    const afterHero = visibleWords.slice(singleHeroIdx + 1);

    return (
      <div
        key={activeChunk.id}
        className={`${enterClass} w-full flex flex-col items-center justify-center text-center select-none`}
      >
        {beforeHero.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-x-[0.28em] mb-1">
            {beforeHero.map((w) => renderWord(w, false))}
          </div>
        )}

        <div className="flex items-center justify-center max-w-full">
          {renderWord(heroWord, true)}
        </div>

        {afterHero.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-x-[0.28em] mt-1">
            {afterHero.map((w) => renderWord(w, false))}
          </div>
        )}
      </div>
    );
  };

  const selectedWordObj =
    selectedWordIndex !== null ? captions[selectedWordIndex] : null;
  const selectedWordText = selectedWordObj
    ? (selectedWordObj.word || selectedWordObj.text || '').trim()
    : '';
  const currentManualRole: WordRole =
    selectedWordIndex !== null
      ? wordOverrides[selectedWordIndex]?.role || 'auto'
      : 'auto';

  const heroWordObj = visibleWords.length
    ? visibleWords[detectSingleHeroIndex(visibleWords)]
    : null;

  return (
    <div className="w-full h-full flex items-center justify-center p-1">
      <div
        ref={frameRef}
        onClick={() => selectWordForEdit(null)}
        style={{
          aspectRatio: `${videoDimensions.width} / ${videoDimensions.height}`,
        }}
        className={`relative bg-[#121218] rounded-3xl overflow-hidden shadow-lg border border-[#E2E0F0] flex items-center justify-center select-none ${
          isLandscape ? 'w-full max-h-full' : 'h-full max-w-full'
        }`}
      >
        {videoUrl && (
          <video
            ref={videoRef}
            src={videoUrl}
            className="h-full w-full object-contain relative z-10 pointer-events-none"
            playsInline
          />
        )}

        {variant === 'depth-backdrop-layer' && heroWordObj && (
          <div
            style={{
              opacity: exitAnimation.opacity,
              filter: exitAnimation.filter,
              transform: `translate(-50%, calc(-50% + ${exitAnimation.dy}px)) scale(${exitAnimation.scaleMult})`,
            }}
            className="animate-pro-track absolute top-[26%] left-1/2 w-[90%] text-center pointer-events-none z-15 select-none"
          >
            <span
              style={{
                fontFamily: 'var(--font-oswald), sans-serif',
                fontSize: `${calcSafePx(isLandscape ? 0.12 : 0.18, heroWordObj.text, frameWidth)}px`,
                lineHeight: 0.9,
              }}
              className="font-bold uppercase tracking-[0.06em] text-white/25"
            >
              {heroWordObj.text}
            </span>
          </div>
        )}

        {selectedWordIndex !== null && selectedWordText && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-[#121218]/95 backdrop-blur-md border border-white/15 px-3 py-1.5 rounded-2xl shadow-2xl flex items-center gap-1.5 max-w-[94%]"
          >
            <span className="text-[10px] font-bold text-white/60 truncate max-w-[70px] mr-1">
              &ldquo;{selectedWordText}&rdquo;
            </span>
            {(
              [
                { id: 'setup', label: 'Small' },
                { id: 'hero', label: 'Big Hero' },
                { id: 'pill', label: 'Highlight Box' },
                { id: 'script', label: 'Script' },
              ] as { id: WordRole; label: string }[]
            ).map((btn) => (
              <button
                key={btn.id}
                onClick={() => setWordOverride(selectedWordIndex, { role: btn.id })}
                className={`px-2 py-1 rounded-lg text-[10px] font-extrabold transition-colors cursor-pointer ${
                  currentManualRole === btn.id
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-white/10 text-white/85 hover:bg-white/20'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        )}

        {visibleWords.length > 0 && (
          <div
            style={{
              top: `${isLandscape && captionY > 75 ? 80 : captionY}%`,
              opacity: exitAnimation.opacity,
              filter: exitAnimation.filter,
              transform: `translate(-50%, calc(-50% + ${exitAnimation.dy}px)) scale(${(
                captionScale * exitAnimation.scaleMult
              ).toFixed(3)})`,
              transformOrigin: 'center center',
              background:
                variant === 'newspaper-proof-tear' || variant === 'apple-glass-dock'
                  ? 'none'
                  : 'radial-gradient(ellipse at center, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0) 72%)',
            }}
            className="absolute left-1/2 w-[88%] max-w-[88%] px-2 py-1.5 flex flex-col items-center justify-center text-center z-20"
          >
            {renderChunkContent()}
          </div>
        )}
      </div>
    </div>
  );
}