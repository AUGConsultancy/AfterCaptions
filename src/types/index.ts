// src/types/index.ts

export interface CaptionSegment {
  id: string;
  text: string;
  word?: string;
  startMs: number;
  endMs: number;
  start?: number;
  end?: number;
}

export interface VideoFile {
  url: string;
  name: string;
  type: string;
}

export type TemplateCategory =
  | 'All'
  | 'Podcast Master'
  | 'PR & News'
  | 'Retention'
  | 'Cinema & Doc'
  | 'Reel Hooks'
  | 'Editorial'
  | 'Kinetic Pop'
  | 'Boxed & Glass'
  | 'Real Estate'
  | 'Shayari & Music'
  | 'Depth & Behind'
  | 'Cinema';

export interface CaptionTemplate {
  id: string;
  number: string;
  name: string;
  category: Exclude<TemplateCategory, 'All'>;
  isPro: boolean;
  layerMode: 'foreground' | 'backdrop-depth';
  previewText: string;
  previewBadge: string;
  previewClass: string;
  activeClass: string;
  inactiveClass: string;
  activeShadow?: string;
  inactiveShadow?: string;
  uppercase?: boolean;
  ffmpegStyle: {
    primaryHex: string;
    highlightHex: string;
    outlineHex: string;
    backHex?: string;
    bold: boolean;
    italic: boolean;
    borderStyle: 1 | 3;
  };
}