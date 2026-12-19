// src/lib/ffmpeg/useFfmpeg.ts
import { useRef, useState } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { CaptionSegment, CaptionTemplate } from '@/types';

function hexToAssColor(hex: string, alphaHex = '00'): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `&H${alphaHex}FFFFFF`;
  const r = clean.slice(0, 2);
  const g = clean.slice(2, 4);
  const b = clean.slice(4, 6);
  // ASS color format is &HAABBGGRR
  return `&H${alphaHex}${b}${g}${r}`.toUpperCase();
}

function msToAssTime(ms: number): string {
  const totalCs = Math.max(0, Math.floor(ms / 10));
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const s = totalSec % 60;
  const m = Math.floor(totalSec / 60) % 60;
  const h = Math.floor(totalSec / 3600);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function buildAssContent(captions: CaptionSegment[], template: CaptionTemplate): string {
  const primary = hexToAssColor(template.ffmpegStyle.highlightHex);
  const outline = hexToAssColor(template.ffmpegStyle.outlineHex);
  const back = hexToAssColor(template.ffmpegStyle.backHex || '#000000', '30');
  const bold = template.ffmpegStyle.bold ? -1 : 0;
  const italic = template.ffmpegStyle.italic ? -1 : 0;
  const borderStyle = template.ffmpegStyle.borderStyle;
  // Alignment: 5 = center (depth layer), 2 = bottom-center (foreground)
  const alignment = template.layerMode === 'backdrop-depth' ? 5 : 2;
  const fontSize = template.layerMode === 'backdrop-depth' ? 88 : 64;

  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,${fontSize},${primary},${primary},${outline},${back},${bold},${italic},0,0,100,100,1,0,${borderStyle},4,2,${alignment},60,60,260,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const lines = captions.map((cap, idx) => {
    const startMs = cap.startMs ?? Math.floor((cap.start || 0) * 1000);
    const endMs = cap.endMs ?? Math.floor((cap.end || 0) * 1000);
    const raw = (cap.text || cap.word || '').trim();
    const formatted = template.uppercase ? raw.toUpperCase() : raw;
    const prev = idx > 0 ? (captions[idx - 1].text || captions[idx - 1].word || '').trim() : '';
    const next = idx < captions.length - 1 ? (captions[idx + 1].text || captions[idx + 1].word || '').trim() : '';
    const lineText = [
      prev ? (template.uppercase ? prev.toUpperCase() : prev) : '',
      `{\\b1}${formatted}{\\b0}`,
      next ? (template.uppercase ? next.toUpperCase() : next) : '',
    ]
      .filter(Boolean)
      .join(' ');

    return `Dialogue: 0,${msToAssTime(startMs)},${msToAssTime(endMs)},Default,,0,0,0,,${lineText}`;
  });

  return header + lines.join('\n');
}

export function useFfmpeg() {
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadFfmpeg = async () => {
    if (isLoaded && ffmpegRef.current) return;

    if (!ffmpegRef.current) {
      ffmpegRef.current = new FFmpeg();
    }

    const ffmpeg = ffmpegRef.current;
    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd';

    await ffmpeg.load({
      coreURL: await fetch(`${baseURL}/ffmpeg-core.js`)
        .then((r) => r.blob())
        .then(URL.createObjectURL),
      wasmURL: await fetch(`${baseURL}/ffmpeg-core.wasm`)
        .then((r) => r.blob())
        .then(URL.createObjectURL),
    });

    setIsLoaded(true);
  };

  const extractAudio = async (videoFile: File): Promise<Blob> => {
    if (!isLoaded) await loadFfmpeg();

    const ffmpeg = ffmpegRef.current;
    if (!ffmpeg) throw new Error('FFmpeg is not initialized!');

    const arrayBuffer = await videoFile.arrayBuffer();
    await ffmpeg.writeFile('input.mp4', new Uint8Array(arrayBuffer));
    await ffmpeg.exec(['-i', 'input.mp4', '-vn', '-ac', '1', '-ar', '16000', 'output.mp3']);

    const data = await ffmpeg.readFile('output.mp3');
    return new Blob([data as unknown as BlobPart], { type: 'audio/mp3' });
  };

  const burnCaptions = async (
    videoUrl: string,
    captions: CaptionSegment[],
    template: CaptionTemplate,
    onProgress?: (pct: number) => void
  ): Promise<Blob> => {
    if (!isLoaded) await loadFfmpeg();
    const ffmpeg = ffmpegRef.current;
    if (!ffmpeg) throw new Error('FFmpeg is not initialized!');

    if (onProgress) {
      ffmpeg.on('progress', ({ progress }) => {
        onProgress(Math.min(99, Math.round(progress * 100)));
      });
    }

    const videoRes = await fetch(videoUrl);
    const videoBuf = await videoRes.arrayBuffer();
    await ffmpeg.writeFile('source.mp4', new Uint8Array(videoBuf));

    const assContent = buildAssContent(captions, template);
    await ffmpeg.writeFile('subs.ass', new TextEncoder().encode(assContent));

    await ffmpeg.exec([
      '-i',
      'source.mp4',
      '-vf',
      'ass=subs.ass',
      '-c:v',
      'libx264',
      '-preset',
      'ultrafast',
      '-crf',
      '22',
      '-c:a',
      'copy',
      'final_captioned.mp4',
    ]);

    const outputData = await ffmpeg.readFile('final_captioned.mp4');
    return new Blob([outputData as unknown as BlobPart], { type: 'video/mp4' });
  };

  return { loadFfmpeg, extractAudio, burnCaptions, isLoaded };
}