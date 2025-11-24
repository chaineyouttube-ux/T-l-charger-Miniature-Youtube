export interface ThumbnailResult {
  originalUrl: string;
  processedBlob: Blob | null;
  processedUrl: string | null;
  width: number;
  height: number;
  quality: string;
}

export interface VideoData {
  id: string;
  url: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface ApiError {
  error: string;
}

// Definitions for the icons
export interface IconProps {
  className?: string;
}