// Media utilities for chatbox functionality
import { toast } from "sonner";
import type { MediaFile } from "~/types/chatbox/api";

export const MediaToast = {
  success: (message: string) => toast.success(message),
  error: (message: string) => toast.error(message),
  info: (message: string) => toast.info(message),
};

export const MEDIA_SUCCESS_MESSAGES = {
  FILE_UPLOADED: 'File uploaded successfully',
  FILE_REMOVED: 'File removed successfully',
  CAPTION_UPDATED: 'Caption updated successfully',
} as const;

export function parseMediaError(error: any): string {
  if (typeof error === 'string') return error;
  if (error?.message) return error.message;
  if (error?.error) return error.error;
  return 'An unknown error occurred';
}

export function createMediaFileFromFile(file: File): MediaFile {
  return {
    id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    filename: file.name,
    size: file.size,
    type: file.type.split('/')[0] as any,
    mime_type: file.type,
    preview_url: URL.createObjectURL(file),
    processing_status: 'uploading',
    upload_progress: 0,
  };
}


