// src/store/useEditorStore.ts
import { create } from 'zustand';
import { CaptionSegment, VideoFile } from '../types';

export type CaptionFontFamily = 'default' | 'sans' | 'serif' | 'mono' | 'condensed' | 'script';
export type WordRole = 'auto' | 'setup' | 'hero' | 'pill' | 'script';
export type ExportMode = 'burned' | 'transparent' | 'greenscreen';

export interface ElementStyleOverride {
  role?: WordRole;
  color?: string;
  scale?: number;
  font?: CaptionFontFamily;
  uppercase?: boolean;
}

interface EditorState {
  video: VideoFile | null;
  captions: CaptionSegment[];
  currentTimeMs: number;
  isPlaying: boolean;
  selectedTemplateId: string;

  captionScale: number;
  captionY: number;
  fontOverride: CaptionFontFamily;
  motionLocked: boolean;

  selectedWordIndex: number | null;
  wordOverrides: Record<number, ElementStyleOverride>;

  isProUser: boolean;
  tokens: number;
  showUpgradeModal: boolean;
  lockedTemplateName: string | null;

  setVideo: (video: VideoFile | null) => void;
  setCaptions: (captions: CaptionSegment[]) => void;
  updateCaptionText: (id: string, newText: string) => void;
  setCurrentTimeMs: (time: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setSelectedTemplate: (templateId: string) => void;
  setCaptionScale: (scale: number) => void;
  setCaptionY: (y: number) => void;
  setFontOverride: (font: CaptionFontFamily) => void;
  setMotionLocked: (locked: boolean) => void;
  resetCaptionLayout: () => void;

  selectWordForEdit: (wordIdx: number | null) => void;
  setWordOverride: (wordIdx: number, patch: Partial<ElementStyleOverride>) => void;
  clearWordOverrides: () => void;

  openUpgradeModal: (templateName?: string) => void;
  closeUpgradeModal: () => void;
  unlockProDemo: () => void;
  consumeTokens: (amount: number) => boolean;
  resetEditor: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  video: null,
  captions: [],
  currentTimeMs: 0,
  isPlaying: false,
  selectedTemplateId: 'pro-01-shamani',

  captionScale: 1,
  captionY: 74,
  fontOverride: 'default',
  motionLocked: true,

  selectedWordIndex: null,
  wordOverrides: {},

  isProUser: false,
  tokens: 10,
  showUpgradeModal: false,
  lockedTemplateName: null,

  setVideo: (video) => set({ video }),
  setCaptions: (captions) =>
    set({
      captions,
      selectedWordIndex: null,
      wordOverrides: {},
    }),

  updateCaptionText: (id, newText) =>
    set((state) => ({
      captions: state.captions.map((cap) =>
        cap.id === id ? { ...cap, text: newText, word: newText } : cap
      ),
    })),

  setCurrentTimeMs: (currentTimeMs) => set({ currentTimeMs }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setSelectedTemplate: (selectedTemplateId) =>
    set({ selectedTemplateId, fontOverride: 'default' }),

  setCaptionScale: (scale) =>
    set({ captionScale: Math.min(1.5, Math.max(0.65, Number(scale.toFixed(2)))) }),

  setCaptionY: (y) =>
    set({ captionY: Math.min(88, Math.max(12, Math.round(y))) }),

  setFontOverride: (fontOverride) => set({ fontOverride }),
  setMotionLocked: (motionLocked) => set({ motionLocked }),

  resetCaptionLayout: () =>
    set({
      captionScale: 1,
      captionY: 74,
      fontOverride: 'default',
      motionLocked: true,
      wordOverrides: {},
      selectedWordIndex: null,
    }),

  selectWordForEdit: (wordIdx) => set({ selectedWordIndex: wordIdx }),

  setWordOverride: (wordIdx, patch) =>
    set((state) => ({
      wordOverrides: {
        ...state.wordOverrides,
        [wordIdx]: { ...state.wordOverrides[wordIdx], ...patch },
      },
    })),

  clearWordOverrides: () =>
    set({
      wordOverrides: {},
      selectedWordIndex: null,
    }),

  openUpgradeModal: (templateName) =>
    set({ showUpgradeModal: true, lockedTemplateName: templateName || null }),

  closeUpgradeModal: () =>
    set({ showUpgradeModal: false, lockedTemplateName: null }),

  unlockProDemo: () =>
    set((state) => ({
      isProUser: true,
      tokens: state.tokens + 700,
      showUpgradeModal: false,
      lockedTemplateName: null,
    })),

  consumeTokens: (amount) => {
    const current = get().tokens;
    if (current < amount) {
      set({ showUpgradeModal: true, lockedTemplateName: 'More Export Tokens' });
      return false;
    }
    set({ tokens: current - amount });
    return true;
  },

  resetEditor: () =>
    set({
      video: null,
      captions: [],
      currentTimeMs: 0,
      isPlaying: false,
      captionScale: 1,
      captionY: 74,
      fontOverride: 'default',
      motionLocked: true,
      wordOverrides: {},
      selectedWordIndex: null,
    }),
}));