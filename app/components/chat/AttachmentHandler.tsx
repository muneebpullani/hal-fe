import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { X, Download, AlertCircle } from "lucide-react";
import { useState, useRef } from "react";
import { MediaPreviewList } from "./MediaPreviewList";
import { uploadMedia, validateMediaFile, updateMediaCaption, deleteMedia } from "~/lib/chatbox/api-service";
import type { MediaFile } from "~/types/chatbox/api";
import { MediaToast, parseMediaError, createMediaFileFromFile, MEDIA_SUCCESS_MESSAGES } from "~/lib/chatbox/media-utils";

interface FileAttachment {
  id: string;
  file: File;
  name: string;
  size: string;
  type: string;
  url?: string;
}

interface AttachmentHandlerProps {
  attachments: FileAttachment[];
  onAttachmentsChange: (attachments: FileAttachment[]) => void;
  mediaFiles: MediaFile[];
  onMediaFilesChange: (mediaFiles: MediaFile[] | ((prev: MediaFile[]) => MediaFile[])) => void;
  userId: string;
  disabled?: boolean;
  fileInputRef?: React.RefObject<HTMLInputElement | null>;
  compact?: boolean;
  tenantSlug?: string;
}

export function AttachmentHandler({ 
  attachments, 
  onAttachmentsChange, 
  mediaFiles, 
  onMediaFilesChange, 
  userId,
  disabled = false,
  fileInputRef: externalFileInputRef,
  compact = false,
  tenantSlug
}: AttachmentHandlerProps) {
  const [previewFile, setPreviewFile] = useState<FileAttachment | null>(null);
  const [uploading, setUploading] = useState(false);
  const internalFileInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = externalFileInputRef || internalFileInputRef;

  const openFilePreview = (attachment: FileAttachment) => {
    setPreviewFile(attachment);
  };

  const closeFilePreview = () => {
    setPreviewFile(null);
  };

  const downloadFile = (attachment: FileAttachment) => {
    const url = URL.createObjectURL(attachment.file);
    const a = document.createElement('a');
    a.href = url;
    a.download = attachment.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    
    try {
      // First, validate all files and create temp media objects
      const validFilesData = [];
      for (const file of Array.from(files)) {
        const validation = validateMediaFile(file);
        if (!validation.isValid) {
          MediaToast.error(validation.error || 'Invalid file');
          continue;
        }

        const tempMediaFile = createMediaFileFromFile(file);
        validFilesData.push({ file, tempMediaFile });
      }

      // Add all temp files to the media files list at once
      const newTempFiles = validFilesData.map(data => data.tempMediaFile);
      onMediaFilesChange([...mediaFiles, ...newTempFiles]);

      // Now upload each file and update its status
      for (const { file, tempMediaFile } of validFilesData) {
        try {
          // Upload file
          const result = await uploadMedia({
            file,
            user_id: userId,
            quality: 'auto'
          }, tenantSlug);

          if (result.success) {
            // Update media file with server response
            const uploadedMediaFile: MediaFile = {
              id: result.media_id,
              filename: result.file_info.filename,
              size: result.file_info.size,
              type: result.file_info.type as any,
              mime_type: result.file_info.mime_type,
              preview_url: result.preview_url,
              processing_status: 'ready',
              upload_progress: 100
            };

            // Replace temp file with uploaded file using callback to get latest state
            onMediaFilesChange(currentMediaFiles => 
              currentMediaFiles.map((media: MediaFile) => 
                media.id === tempMediaFile.id ? uploadedMediaFile : media
              )
            );

            MediaToast.success(`${file.name} uploaded successfully`);
          } else {
            throw new Error('Upload failed');
          }
        } catch (error) {
          console.error('Upload error:', error);
          
          // Update media file to show error state using callback to get latest state
          onMediaFilesChange(currentMediaFiles => 
            currentMediaFiles.map((media: MediaFile) => 
              media.id === tempMediaFile.id 
                ? { ...media, processing_status: 'error' as const }
                : media
            )
          );

          MediaToast.error(`Failed to upload ${file.name}: ${parseMediaError(error)}`);
        }
      }
    } finally {
      setUploading(false);
      // Reset input value to allow selecting the same file again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeAttachment = (id: string) => {
    const attachment = attachments.find(att => att.id === id);
    if (attachment?.url) {
      URL.revokeObjectURL(attachment.url);
    }
    onAttachmentsChange(attachments.filter(att => att.id !== id));
  };

  const removeMediaFile = async (mediaId: string) => {
    const mediaFile = mediaFiles.find(media => media.id === mediaId);
    if (!mediaFile) return;

    try {
      // Only call delete API if the file was successfully uploaded
      if (mediaFile.processing_status === 'uploaded' || mediaFile.processing_status === 'ready') {
        await deleteMedia({ media_id: mediaId }, tenantSlug);
      }
      
      // Remove from local state using callback to get latest state
      onMediaFilesChange(currentMediaFiles => 
        currentMediaFiles.filter(media => media.id !== mediaId)
      );
      MediaToast.success(MEDIA_SUCCESS_MESSAGES.FILE_REMOVED);
    } catch (error) {
      console.error('Error removing media:', error);
      MediaToast.error('Failed to remove file');
    }
  };

  const updateCaptionForMedia = async (mediaId: string, caption: string) => {
    try {
      await updateMediaCaption({ media_id: mediaId, caption }, tenantSlug);
      
      // Update local state using callback to get latest state
      onMediaFilesChange(currentMediaFiles => 
        currentMediaFiles.map((media: MediaFile) => 
          media.id === mediaId ? { ...media, caption } : media
        )
      );
      
      MediaToast.success(MEDIA_SUCCESS_MESSAGES.CAPTION_UPDATED);
    } catch (error) {
      console.error('Error updating caption:', error);
      MediaToast.error('Failed to update caption');
    }
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image':
        return '🖼️';
      case 'video':
        return '🎥';
      case 'audio':
        return '🎵';
      case 'application':
        return '📄';
      default:
        return '📎';
    }
  };

  const renderFilePreview = (file: FileAttachment) => {
    switch (file.type) {
      case 'image':
        return (
          <div className="max-w-md max-h-96 overflow-hidden rounded-lg">
            <img 
              src={file.url} 
              alt={file.name}
              className="w-full h-auto object-contain"
            />
          </div>
        );
      case 'video':
        return (
          <div className="max-w-md max-h-96">
            <video 
              src={file.url} 
              controls
              className="w-full h-auto rounded-lg"
            >
              Your browser does not support the video tag.
            </video>
          </div>
        );
      case 'audio':
        return (
          <div className="max-w-md">
            <audio 
              src={file.url} 
              controls
              className="w-full"
            >
              Your browser does not support the audio tag.
            </audio>
          </div>
        );
      default:
        return (
          <div className="max-w-md p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{getFileIcon(file.type)}</span>
              <div>
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-muted-foreground">{file.size}</p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <>
      {/* File Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg p-4 max-w-2xl max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">{previewFile.name}</h3>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => downloadFile(previewFile)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={closeFilePreview}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {renderFilePreview(previewFile)}
          </div>
        </div>
      )}

      {/* Media Files Preview */}
      <div className={compact ? "px-3 pt-2" : ""}>
        <MediaPreviewList
          mediaFiles={mediaFiles}
          onRemove={removeMediaFile}
          onCaptionChange={updateCaptionForMedia}
          compact={compact}
        />
      </div>

      {/* Legacy File Attachments Display */}
      {attachments.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachments.map((attachment) => (
            <Badge key={attachment.id} variant="secondary" className="flex items-center gap-1 cursor-pointer hover:bg-secondary/80" onClick={() => openFilePreview(attachment)}>
              <span>{getFileIcon(attachment.type)}</span>
              <span className="max-w-[120px] truncate">{attachment.name}</span>
              <span className="text-xs text-muted-foreground">({attachment.size})</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  removeAttachment(attachment.id);
                }}
                className="h-4 w-4 p-0 ml-1"
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
        </div>
      )}

      {/* Upload Status */}
      {uploading && (
        <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
          <AlertCircle className="h-4 w-4 animate-pulse" />
          <span>Uploading files...</span>
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || uploading}
      />
    </>
  );
}
