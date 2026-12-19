// src/components/editor/VideoUploader.tsx
'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useEditorStore } from '@/store/useEditorStore';
import { useFfmpeg } from '@/lib/ffmpeg/useFfmpeg';

export default function VideoUploader() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusText, setStatusText] = useState('Processing...');
  const [language, setLanguage] = useState('en-IN');

  const setVideo = useEditorStore((state) => state.setVideo);
  const setCaptions = useEditorStore((state) => state.setCaptions);

  const { loadFfmpeg, extractAudio } = useFfmpeg();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles[0]) {
      setSelectedFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'video/*': ['.mp4', '.mov', '.avi', '.webm'] },
    maxFiles: 1,
  });

  // Video ki poori length tak smooth demo captions banata hai jab API credits na hon
  const buildFullLengthDemoCaptions = async (file: File) => {
    const tempUrl = URL.createObjectURL(file);
    const durationSec = await new Promise<number>((resolve) => {
      const v = document.createElement('video');
      v.preload = 'metadata';
      v.onloadedmetadata = () => {
        const d = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 20;
        URL.revokeObjectURL(tempUrl);
        resolve(d);
      };
      v.onerror = () => resolve(20);
      v.src = tempUrl;
    });

    const script = [
      'WATCH', 'HOW', 'CLEAN', 'THIS', 'CAPTION', 'LOOKS',
      'SYNCED', 'ACROSS', 'YOUR', 'ENTIRE', 'VIDEO', 'TIMELINE',
      'EVERY', 'SINGLE', 'WORD', 'POPS', 'WITH', 'PRECISION',
      'BUILT', 'FOR', 'VIRAL', 'CREATORS', 'AND', 'REELS',
      'EXPORT', 'IN', 'CRISP', 'HD', 'QUALITY', 'NOW',
    ];

    const stepMs = 450;
    const totalMs = Math.ceil(durationSec * 1000);
    const items = [];
    for (let t = 0, i = 0; t < totalMs; t += stepMs, i++) {
      items.push({
        id: `cap-${i}`,
        text: script[i % script.length],
        startMs: t,
        endMs: Math.min(t + stepMs, totalMs),
      });
    }
    return items;
  };

  const openEditor = (file: File) => {
    const videoUrl = URL.createObjectURL(file);
    setVideo({
      url: videoUrl,
      name: file.name,
      type: file.type,
    });
  };

  const handleGenerateClick = async () => {
    if (!selectedFile) return;

    try {
      setIsProcessing(true);

      setUploadProgress(25);
      setStatusText('Initializing Studio Engine...');
      await loadFfmpeg();

      setUploadProgress(50);
      setStatusText('Extracting Audio Track...');
      const audioBlob = await extractAudio(selectedFile);

      setUploadProgress(75);
      setStatusText('Syncing Spoken Words...');

      const formData = new FormData();
      formData.append('audio', new File([audioBlob], 'audio.mp3', { type: 'audio/mp3' }));
      formData.append('language', language);

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errMsg = errorData.error || 'API failed';

        // Credits khatam (429) ya API key missing hone par full-video demo captions se editor khol do
        if (
          response.status === 429 ||
          errMsg.includes('credits') ||
          errMsg.includes('API_KEY') ||
          errMsg.includes('API key')
        ) {
          const demoCaptions = await buildFullLengthDemoCaptions(selectedFile);
          setCaptions(demoCaptions);
          setUploadProgress(100);
          setStatusText('Opening Studio...');
          setTimeout(() => openEditor(selectedFile), 350);
          return;
        }
        throw new Error(errMsg);
      }

      const data = await response.json();

      setUploadProgress(92);
      setStatusText('Formatting Captions...');

      const words = data.result?.words;
      if (words && words.length > 0) {
        const formattedCaptions = words.map((w: any, index: number) => ({
          id: `cap-${index}`,
          text: w.word,
          startMs: Math.floor(w.start * 1000),
          endMs: Math.floor(w.end * 1000),
        }));
        setCaptions(formattedCaptions);
      } else {
        const demoCaptions = await buildFullLengthDemoCaptions(selectedFile);
        setCaptions(demoCaptions);
      }

      setUploadProgress(100);
      setStatusText('Opening Studio...');
      setTimeout(() => openEditor(selectedFile), 350);
    } catch (error) {
      console.error('Pipeline error:', error);
      // Network ya unexpected error par bhi user ko block na karke full demo captions se khol do
      const fallbackCaptions = await buildFullLengthDemoCaptions(selectedFile);
      setCaptions(fallbackCaptions);
      setUploadProgress(100);
      setStatusText('Opening Studio...');
      setTimeout(() => openEditor(selectedFile), 350);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8FF] flex flex-col items-center justify-center px-5 py-16 font-sans text-[#121218]">
      <div className="text-center mb-8 max-w-lg">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E0F0] text-xs font-bold text-[#6E6D82] mb-4">
          <span className="w-2 h-2 rounded-full bg-[#4F46E5]"></span>
          <span>AfterCaptions Studio</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#121218] mb-2">
          Import Your Footage
        </h1>
        <p className="text-sm sm:text-base text-[#6E6D82] font-medium">
          Upload a reel to auto-sync captions across your entire video.
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-[0_24px_60px_-15px_rgba(18,18,24,0.08)] w-full max-w-xl border border-[#E2E0F0]">
        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-2xl p-10 sm:p-12 flex flex-col items-center justify-center mb-6 cursor-pointer transition-all duration-200 ${
            isDragActive
              ? 'border-[#4F46E5] bg-[#4F46E5]/5'
              : 'border-[#E2E0F0] bg-[#F8F8FF]/70 hover:bg-[#F8F8FF] hover:border-[#4F46E5]/50'
          }`}
        >
          <input {...getInputProps()} />
          <div
            className={`w-12 h-12 mb-4 rounded-2xl flex items-center justify-center transition-colors ${
              isDragActive
                ? 'bg-[#4F46E5] text-white'
                : 'bg-white border border-[#E2E0F0] text-[#4F46E5]'
            }`}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
              />
            </svg>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#121218] mb-1 text-center break-all">
            {selectedFile
              ? selectedFile.name
              : isDragActive
              ? 'Drop your video here'
              : 'Click or drag video file here'}
          </h3>
          <p className="text-xs text-[#6E6D82] font-medium">MP4, MOV, AVI or WebM</p>
        </div>

        {/* Language Selector */}
        <div className="mb-7">
          <label className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#6E6D82] mb-2">
            <span>Spoken Language</span>
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full p-3.5 bg-[#F8F8FF] border border-[#E2E0F0] rounded-xl text-sm font-semibold text-[#121218] outline-none focus:border-[#4F46E5] focus:bg-white transition-colors"
          >
            <option value="en-IN">Hinglish / Indian English (Best for mixed words)</option>
            <option value="hi">Hindi (Devanagari - हिंदी)</option>
            <option value="en-US">English (US)</option>
            <option value="en-GB">English (UK)</option>
            <option value="es">Spanish (Español)</option>
            <option value="fr">French (Français)</option>
            <option value="de">German (Deutsch)</option>
            <option value="it">Italian (Italiano)</option>
            <option value="pt">Portuguese (Português)</option>
            <option value="nl">Dutch (Nederlands)</option>
            <option value="ja">Japanese (日本語)</option>
            <option value="ko">Korean (한국어)</option>
            <option value="zh">Chinese (Mandarin)</option>
            <option value="ru">Russian (Русский)</option>
            <option value="ar">Arabic (العربية)</option>
            <option value="tr">Turkish (Türkçe)</option>
            <option value="id">Indonesian (Bahasa Indonesia)</option>
            <option value="vi">Vietnamese (Tiếng Việt)</option>
            <option value="th">Thai (ไทย)</option>
            <option value="pl">Polish (Polski)</option>
            <option value="sv">Swedish (Svenska)</option>
          </select>
        </div>

        {/* Action Button */}
        {!selectedFile ? (
          <button
            disabled
            className="w-full py-4 bg-[#F8F8FF] border border-[#E2E0F0] text-[#6E6D82] font-bold rounded-xl cursor-not-allowed text-sm"
          >
            Select a Video First
          </button>
        ) : !isProcessing ? (
          <button
            onClick={handleGenerateClick}
            className="w-full py-4 bg-[#121218] hover:bg-[#4F46E5] text-white font-bold rounded-xl shadow-md transition-colors cursor-pointer text-sm"
          >
            Generate Captions →
          </button>
        ) : (
          <button
            disabled
            className="w-full py-4 bg-[#121218] text-white font-bold rounded-xl relative overflow-hidden text-sm"
          >
            <div
              className="absolute left-0 top-0 bottom-0 bg-[#4F46E5] transition-all duration-500"
              style={{ width: `${uploadProgress}%` }}
            ></div>
            <span className="relative z-10">{statusText}</span>
          </button>
        )}
      </div>
    </div>
  );
}