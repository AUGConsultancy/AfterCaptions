// src/components/editor/ExportButton.tsx
'use client';

import React, { useState } from 'react';
import { useEditorStore, ExportMode } from '@/store/useEditorStore';
import { CAPTION_TEMPLATES, MasterProPreset } from '@/lib/captionTemplates';

interface ExportButtonProps {
  videoUrl: string;
}

const STOP_WORDS = new Set([
  'is', 'are', 'am', 'was', 'were', 'the', 'a', 'an', 'to', 'of', 'in', 'on',
  'for', 'and', 'or', 'but', 'it', 'that', 'this', 'with', 'as', 'at', 'by',
  'from', 'my', 'your', 'our', 'their', 'his', 'her', 'i', 'you', 'we', 'they',
  'he', 'she', 'what', 'who', 'why', 'how', 'when', 'where', 'hai', 'hain',
  'ka', 'ki', 'ke', 'ko', 'se', 'me', 'mein', 'par', 'aur', 'jo', 'wo', 'woh',
  'ye', 'yeh', 'bhi', 'hi', 'toh', 'to', 'kya', 'tha', 'thi', 'the', 'ek',
]);

export default function ExportButton({ videoUrl }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [exportMode, setExportMode] = useState<ExportMode>('burned');

  const captions = useEditorStore((state) => state.captions);
  const selectedTemplateId = useEditorStore((state) => state.selectedTemplateId);
  const captionScale = useEditorStore((state) => state.captionScale);
  const captionY = useEditorStore((state) => state.captionY);
  const fontOverride = useEditorStore((state) => state.fontOverride);
  const wordOverrides = useEditorStore((state) => state.wordOverrides);
  const consumeTokens = useEditorStore((state) => state.consumeTokens);

  const handleDownload = async () => {
    if (!videoUrl || isExporting) return;

    const ok = consumeTokens(2);
    if (!ok) return;

    const activeTemplate: MasterProPreset =
      CAPTION_TEMPLATES.find((t) => t.id === selectedTemplateId) || CAPTION_TEMPLATES[0];

    let audioCtx: AudioContext | null = null;

    try {
      setIsExporting(true);
      setProgress(5);

      const hiddenVideo = document.createElement('video');
      hiddenVideo.src = videoUrl;
      hiddenVideo.crossOrigin = 'anonymous';
      hiddenVideo.playsInline = true;
      hiddenVideo.muted = exportMode !== 'burned';

      await new Promise<void>((resolve, reject) => {
        hiddenVideo.onloadedmetadata = () => resolve();
        hiddenVideo.onerror = () => reject(new Error('Video load failed during export'));
      });

      const width = hiddenVideo.videoWidth || 1080;
      const height = hiddenVideo.videoHeight || 1920;
      const vidDur = hiddenVideo.duration || 0;
      const isLandscapeExport = width > height;
      const shortSide = Math.min(width, height);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { alpha: true })!;

      const words = captions
        .map((w, idx) => {
          let start = Number(w.start ?? w.startMs ?? 0);
          let end = Number(w.end ?? w.endMs ?? 0);
          if (start > 100 || end > 100) {
            start /= 1000;
            end /= 1000;
          }
          if (end <= start) end = start + 0.28;
          if (vidDur > 0) {
            start = Math.min(start, vidDur);
            end = Math.min(end, vidDur);
          }
          return {
            id: w.id || `w-${idx}`,
            globalIndex: idx,
            text: (w.word || w.text || '').trim(),
            start,
            end,
          };
        })
        .filter((w) => w.text.length > 0 && w.end > w.start);

      const maxWords = isLandscapeExport ? 6 : 4;
      const maxChars = isLandscapeExport ? 32 : 20;

      const chunks: {
        index: number;
        words: typeof words;
        start: number;
        end: number;
      }[] = [];
      let current: typeof words = [];
      let charCount = 0;

      for (const word of words) {
        const nextLen = charCount + word.text.length;
        if (current.length > 0 && (current.length >= maxWords || nextLen > maxChars)) {
          chunks.push({
            index: chunks.length,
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
          words: current,
          start: current[0].start,
          end: current[current.length - 1].end,
        });
      }

      const canvasStream = canvas.captureStream(30);
      const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

      if (exportMode === 'burned') {
        audioCtx = new AudioContext();
        const source = audioCtx.createMediaElementSource(hiddenVideo);
        const dest = audioCtx.createMediaStreamDestination();
        source.connect(dest);
        tracks.push(...dest.stream.getAudioTracks());
      }

      const combinedStream = new MediaStream(tracks);

      const mimeType =
        exportMode === 'transparent'
          ? MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
            ? 'video/webm;codecs=vp9'
            : 'video/webm'
          : MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')
          ? 'video/mp4;codecs=avc1'
          : 'video/webm';

      const recorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 8_000_000,
      });

      const recordedChunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunks.push(e.data);
      };

      const exportDone = new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(recordedChunks, { type: mimeType }));
        };
      });

      recorder.start();
      await hiddenVideo.play();

      const resolveFont = (override?: string, isItalic = false) => {
        const f = override && override !== 'default' ? override : fontOverride;
        if (f === 'serif' || f === 'script' || isItalic) return 'Georgia, serif';
        if (f === 'mono') return 'monospace';
        return 'Montserrat, Arial, sans-serif';
      };

      const detectHeroIdx = (chunkWords: typeof words) => {
        if (chunkWords.length <= 1) return 0;
        let bestIdx = 0;
        let bestScore = -1;
        chunkWords.forEach((w, idx) => {
          const clean = w.text.toLowerCase().replace(/[^a-z0-9\u0900-\u097f%+₹$]/gi, '');
          const isStop = STOP_WORDS.has(clean);
          const hasNum = /\d/.test(clean);
          const score =
            (isStop ? 0 : 12) +
            Math.min(clean.length, 9) +
            (hasNum ? 20 : 0) +
            (idx === chunkWords.length - 1 ? 1.5 : 0);
          if (score > bestScore) {
            bestScore = score;
            bestIdx = idx;
          }
        });
        return bestIdx;
      };

      const drawWordRow = (
        rowWords: typeof words,
        rowY: number,
        heroGlobalIndex: number,
        baseSize: number,
        variant: MasterProPreset['variant']
      ) => {
        if (!rowWords.length) return;

        const measurements = rowWords.map((w) => {
          const wOv = wordOverrides[w.globalIndex];
          const manualRole = wOv?.role;
          const isHero =
            w.globalIndex === heroGlobalIndex ||
            manualRole === 'hero' ||
            manualRole === 'pill' ||
            manualRole === 'script';

          const scaleMult = (isHero ? 1.12 : 0.78) * (wOv?.scale || 1);
          const sz = Math.round(baseSize * scaleMult);
          const isItal =
            manualRole === 'script' ||
            (isHero && activeTemplate.ffmpegStyle.italic);
          const fontFam =
            variant === 'data-stat-callout' && isHero
              ? 'monospace'
              : resolveFont(wOv?.font, isItal);
          const txt =
            wOv?.uppercase || activeTemplate.uppercase
              ? w.text.toUpperCase()
              : w.text;

          ctx.font = `${isItal ? 'italic ' : ''}900 ${sz}px ${fontFam}`;
          return {
            w,
            wOv,
            manualRole,
            isHero,
            sz,
            isItal,
            fontFam,
            txt,
            width: ctx.measureText(txt).width,
          };
        });

        const gap = Math.round(baseSize * 0.26);
        const totalW =
          measurements.reduce((acc, m) => acc + m.width, 0) +
          gap * Math.max(0, measurements.length - 1);
        const maxAllowedW = width * 0.82;
        const fitRatio = totalW > maxAllowedW ? maxAllowedW / totalW : 1;

        let curX = width / 2 - (totalW * fitRatio) / 2;

        measurements.forEach((m) => {
          const wordW = m.width * fitRatio;
          const cx = curX + wordW / 2;
          const finalSz = Math.round(m.sz * fitRatio);

          ctx.font = `${m.isItal ? 'italic ' : ''}900 ${finalSz}px ${m.fontFam}`;

          const showPill =
            m.manualRole === 'pill' ||
            ((!m.manualRole || m.manualRole === 'auto') &&
              m.isHero &&
              (variant === 'pr-crimson-wipe' ||
                variant === 'data-stat-callout' ||
                variant === 'newspaper-proof-tear'));

          if (showPill) {
            ctx.fillStyle =
              variant === 'data-stat-callout'
                ? '#121218'
                : variant === 'newspaper-proof-tear'
                ? '#FDE047'
                : '#DC2626';
            ctx.beginPath();
            ctx.roundRect(
              cx - wordW / 2 - 14,
              rowY - finalSz * 0.62,
              wordW + 28,
              finalSz * 1.24,
              8
            );
            ctx.fill();

            if (variant === 'data-stat-callout') {
              ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
              ctx.lineWidth = 2;
              ctx.stroke();
            }
          }

          if (variant !== 'newspaper-proof-tear' && !showPill) {
            ctx.shadowColor = m.isHero ? activeTemplate.heroColor : 'rgba(0,0,0,0.9)';
            ctx.shadowBlur = m.isHero ? 16 : 10;
          } else {
            ctx.shadowBlur = 0;
          }

          ctx.fillStyle =
            m.wOv?.color ||
            (variant === 'newspaper-proof-tear'
              ? '#18181B'
              : m.manualRole === 'script'
              ? '#F87171'
              : m.isHero
              ? activeTemplate.heroColor
              : activeTemplate.setupColor);

          ctx.fillText(m.txt, cx, rowY);
          ctx.shadowBlur = 0;

          curX += wordW + gap * fitRatio;
        });
      };

      const drawFrame = () => {
        ctx.clearRect(0, 0, width, height);

        if (exportMode === 'burned') {
          ctx.drawImage(hiddenVideo, 0, 0, width, height);
        } else if (exportMode === 'greenscreen') {
          ctx.fillStyle = '#00FF00';
          ctx.fillRect(0, 0, width, height);
        }

        const t = hiddenVideo.currentTime;
        const activeChunk = chunks.find((c) => t >= c.start && t <= c.end);

        if (activeChunk && activeChunk.words.length > 0) {
          const baseSize = Math.round(
            (shortSide / (isLandscapeExport ? 17.5 : 14)) * captionScale
          );
          const effectiveY = isLandscapeExport && captionY > 75 ? 80 : captionY;
          const centerY = (effectiveY / 100) * height;
          const variant = activeTemplate.variant;

          const rem = activeChunk.end - t;
          const fadeAlpha = rem < 0.16 && rem > 0 ? Math.max(0, rem / 0.16) : 1;

          ctx.save();
          ctx.globalAlpha = fadeAlpha;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineJoin = 'round';

          const renderWords =
            variant === 'single-word-punch'
              ? [
                  activeChunk.words.find((w) => t >= w.start && t <= w.end) ||
                    activeChunk.words[0],
                ]
              : activeChunk.words;

          const heroIdx = detectHeroIdx(renderWords);
          const heroWord = renderWords[heroIdx];
          const beforeHero = renderWords.slice(0, heroIdx);
          const afterHero = renderWords.slice(heroIdx + 1);

          if (exportMode === 'burned' && variant !== 'newspaper-proof-tear') {
            const grad = ctx.createRadialGradient(
              width / 2,
              centerY,
              10,
              width / 2,
              centerY,
              width * 0.42
            );
            grad.addColorStop(0, 'rgba(0,0,0,0.45)');
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, centerY - baseSize * 1.8, width, baseSize * 3.6);
          }

          if (beforeHero.length > 0 && variant !== 'newspaper-proof-tear') {
            drawWordRow(
              beforeHero,
              centerY - baseSize * 0.72,
              heroWord.globalIndex,
              baseSize,
              variant
            );
            drawWordRow(
              [heroWord, ...afterHero],
              centerY + baseSize * 0.48,
              heroWord.globalIndex,
              baseSize,
              variant
            );
          } else {
            drawWordRow(renderWords, centerY, heroWord.globalIndex, baseSize, variant);
          }

          ctx.restore();
        }

        if (hiddenVideo.duration > 0) {
          setProgress(
            Math.min(98, Math.round((hiddenVideo.currentTime / hiddenVideo.duration) * 100))
          );
        }

        if (!hiddenVideo.paused && !hiddenVideo.ended) {
          requestAnimationFrame(drawFrame);
        } else {
          recorder.stop();
          audioCtx?.close();
        }
      };

      requestAnimationFrame(drawFrame);

      const outputBlob = await exportDone;
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const suffix =
        exportMode === 'transparent'
          ? 'alpha-overlay'
          : exportMode === 'greenscreen'
          ? 'greenscreen'
          : 'clip';

      const downloadUrl = URL.createObjectURL(outputBlob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `aftercaptions-${suffix}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Export failed:', error);
      audioCtx?.close();
      alert('Export failed. Console check karo.');
    } finally {
      setIsExporting(false);
      setProgress(0);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <select
        value={exportMode}
        onChange={(e) => setExportMode(e.target.value as ExportMode)}
        disabled={isExporting}
        title="Choose Pro Editor Export Mode"
        className="bg-[#F8F8FF] border border-[#E2E0F0] text-[#121218] text-xs font-extrabold rounded-xl px-2.5 py-2 outline-none cursor-pointer"
      >
        <option value="burned">Full Video (MP4)</option>
        <option value="transparent">Transparent Overlay (Alpha)</option>
        <option value="greenscreen">Chroma Green Screen</option>
      </select>

      <button
        onClick={handleDownload}
        disabled={isExporting}
        className="bg-[#121218] hover:bg-[#4F46E5] disabled:opacity-60 text-white px-4 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer flex items-center gap-2"
      >
        {isExporting ? `Rendering ${progress}%...` : 'Export (2 Tokens)'}
      </button>
    </div>
  );
}