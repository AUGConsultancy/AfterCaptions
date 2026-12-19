// src/components/editor/CaptionTimeline.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { useEditorStore } from '@/store/useEditorStore';

interface TimelineProps {
  videoUrl: string;
  videoRef: React.RefObject<HTMLVideoElement>;
}

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function CaptionTimeline({ videoUrl, videoRef }: TimelineProps) {
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const captions = useEditorStore((state) => state.captions || []);
  const updateCaptionText = useEditorStore((state) => state.updateCaptionText);

  useEffect(() => {
    if (!waveformRef.current || !videoRef.current || !videoUrl) return;

    let ws: WaveSurfer | null = null;
    let isMounted = true;

    const initTimer = setTimeout(() => {
      if (!isMounted || !waveformRef.current || !videoRef.current) return;

      ws = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: '#D6D4E8',
        progressColor: '#4F46E5',
        cursorColor: '#121218',
        cursorWidth: 2,
        barWidth: 2,
        barGap: 2,
        barRadius: 2,
        height: 52,
        normalize: true,
        media: videoRef.current,
      });

      wavesurferRef.current = ws;

      ws.on('ready', () => {
        setIsReady(true);
        setDuration(ws!.getDuration());
      });

      ws.on('play', () => setIsPlaying(true));
      ws.on('pause', () => setIsPlaying(false));
      ws.on('timeupdate', (t) => setCurrentTime(t));

      ws.load(videoUrl).catch(() => {});
    }, 50);

    return () => {
      isMounted = false;
      clearTimeout(initTimer);
      if (ws) {
        try {
          ws.destroy();
        } catch {}
      }
    };
  }, [videoUrl, videoRef]);

  const togglePlay = () => {
    if (wavesurferRef.current) {
      wavesurferRef.current.playPause();
    }
  };

  const handleStartEdit = (id: string, text: string) => {
    setEditingId(id);
    setEditValue(text);
  };

  const handleCommitEdit = (id: string) => {
    const trimmed = editValue.trim();
    if (trimmed) {
      updateCaptionText(id, trimmed);
    }
    setEditingId(null);
  };

  return (
    <div className="w-full bg-white border-t border-[#E2E0F0] px-4 sm:px-6 py-3 flex flex-col font-sans shrink-0 select-none">
      {/* Top Toolbar */}
      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#E2E0F0] text-xs font-semibold text-[#6E6D82]">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-[#121218]">Timeline</span>
          <span className="hidden sm:inline text-[11px] text-[#6E6D82]">
            • Double-click any word to edit text
          </span>
        </div>

        {/* Center Play / Pause Button */}
        <button
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className="bg-[#121218] hover:bg-[#4F46E5] text-white w-9 h-9 rounded-xl flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          {isPlaying ? (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
            </svg>
          ) : (
            <svg className="w-4 h-4 pl-0.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        {/* Live Timecode */}
        <div className="font-mono text-xs font-bold text-[#121218]">
          {formatSec(currentTime)}{' '}
          <span className="text-[#6E6D82] font-normal">/ {formatSec(duration)}</span>
        </div>
      </div>

      {/* Tracks Container */}
      <div className="relative w-full bg-[#F8F8FF] rounded-2xl border border-[#E2E0F0] p-2.5 overflow-hidden flex flex-col gap-2">
        {/* Caption Word Chips Track */}
        {isReady && duration > 0 && captions.length > 0 ? (
          <div className="relative w-full h-9 bg-white rounded-xl border border-[#E2E0F0] overflow-hidden">
            {captions.map((item, idx) => {
              let start = Number(item.start ?? item.startMs ?? 0);
              let end = Number(item.end ?? item.endMs ?? 0);
              if (start > 100) {
                start /= 1000;
                end /= 1000;
              }

              const capId = item.id || `cap-${idx}`;
              const wordText = item.word || item.text || '';
              const leftPercent = (start / duration) * 100;
              const widthPercent = ((end - start) / duration) * 100;
              const isCurrent = currentTime >= start && currentTime <= end;

              if (editingId === capId) {
                return (
                  <input
                    key={capId}
                    autoFocus
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => handleCommitEdit(capId)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCommitEdit(capId);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    style={{
                      left: `${leftPercent}%`,
                      width: `${Math.max(widthPercent, 6)}%`,
                    }}
                    className="absolute top-0.5 bottom-0.5 z-30 bg-[#4F46E5] text-white text-[11px] font-bold px-1.5 rounded-md outline-none text-center"
                  />
                );
              }

              return (
                <div
                  key={capId}
                  onClick={() => {
                    if (videoRef.current) videoRef.current.currentTime = start;
                  }}
                  onDoubleClick={() => handleStartEdit(capId, wordText)}
                  style={{
                    left: `${leftPercent}%`,
                    width: `${Math.max(widthPercent, 0.5)}%`,
                  }}
                  title={`${wordText} (Double-click to edit)`}
                  className={`absolute top-1 bottom-1 rounded-md text-[11px] font-bold flex items-center justify-center overflow-hidden px-1.5 border transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#4F46E5] text-white border-[#4F46E5] z-10'
                      : 'bg-[#F8F8FF] hover:bg-[#ECEAF6] text-[#121218] border-[#E2E0F0]'
                  }`}
                >
                  <span className="truncate w-full text-center">{wordText}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="w-full h-9 bg-white rounded-xl border border-[#E2E0F0] flex items-center justify-center">
            {!isReady && (
              <span className="text-xs text-[#6E6D82] font-medium">
                Loading audio waveform...
              </span>
            )}
          </div>
        )}

        {/* Audio Waveform */}
        <div ref={waveformRef} className="w-full cursor-pointer" />
      </div>
    </div>
  );
}