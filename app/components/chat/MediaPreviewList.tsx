import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Dialog, DialogContent } from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { X, Upload, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import type { MediaFile } from "~/types/chatbox/api";

interface MediaPreviewProps {
  media: MediaFile;
  onRemove: (mediaId: string) => void;
  onCaptionChange: (mediaId: string, caption: string) => void;
  showCaption?: boolean;
  compact?: boolean;
}

export function MediaPreview({ 
  media, 
  onRemove, 
  onCaptionChange, 
  showCaption = true,
  compact = false 
}: MediaPreviewProps) {
  const [caption, setCaption] = useState(media.caption || '');
  const [isEditingCaption, setIsEditingCaption] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleCaptionSubmit = () => {
    onCaptionChange(media.id, caption);
    setIsEditingCaption(false);
  };

  const handleCaptionKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCaptionSubmit();
    } else if (e.key === 'Escape') {
      setCaption(media.caption || '');
      setIsEditingCaption(false);
    }
  };

  const getStatusIcon = () => {
    switch (media.processing_status) {
      case 'uploading':
        return <Loader2 className="h-4 w-4 animate-spin text-foreground" />;
      case 'uploaded':
      case 'processing':
        return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
      case 'ready':
        return <CheckCircle className="h-4 w-4 text-foreground" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-destructive" />;
      default:
        return <Upload className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusText = () => {
    switch (media.processing_status) {
      case 'uploading':
        return `Uploading... ${media.upload_progress || 0}%`;
      case 'uploaded':
        return 'Uploaded';
      case 'processing':
        return 'Processing...';
      case 'ready':
        return 'Ready';
      case 'error':
        return 'Upload failed';
      default:
        return 'Pending';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const renderMediaContent = () => {
    if (!media.preview_url) {
      return (
        <div className={`flex items-center justify-center bg-muted rounded-lg ${compact ? 'h-16 w-16' : 'h-32 w-full'}`}>
          <div className="text-center">
            <Upload className={`${compact ? 'h-5 w-5' : 'h-8 w-8'} mx-auto ${compact ? '' : 'mb-2'} text-muted-foreground`} />
            {!compact && (
              <p className="text-sm text-muted-foreground">Processing...</p>
            )}
          </div>
        </div>
      );
    }

    switch (media.type) {
      case 'image':
        return (
          <div className={`overflow-hidden rounded-lg ${compact ? 'h-16 w-16' : 'h-32 w-full'}`}>
            <img 
              src={media.preview_url} 
              alt={media.filename}
              className="w-full h-full object-cover"
            />
          </div>
        );
      case 'video':
        return (
          <div className={`overflow-hidden rounded-lg ${compact ? 'h-16 w-16' : 'h-32 w-full'}`}>
            <video 
              src={media.preview_url} 
              className="w-full h-full object-cover"
              controls={!compact}
              muted
            />
          </div>
        );
      case 'audio':
        return (
          <div className={`flex items-center justify-center bg-muted rounded-lg ${compact ? 'h-16 w-16' : 'h-20'}`}>
            <div className="text-center">
              <div className={compact ? 'text-lg' : 'text-2xl mb-1'}>🎵</div>
              {!compact && (
                <audio 
                  src={media.preview_url} 
                  controls
                  className="w-full max-w-xs"
                />
              )}
            </div>
          </div>
        );
      case 'document':
        return (
          <div className={`flex items-center justify-center bg-muted rounded-lg ${compact ? 'h-16 w-16' : 'h-20'}`}>
            <div className="text-center">
              <div className={compact ? 'text-lg' : 'text-2xl mb-1'}>📄</div>
              {!compact && (
                <p className="text-xs text-muted-foreground truncate max-w-[100px]">
                  {media.filename}
                </p>
              )}
            </div>
          </div>
        );
      default:
        return (
          <div className={`flex items-center justify-center bg-muted rounded-lg ${compact ? 'h-16 w-16' : 'h-20'}`}>
            <div className="text-center">
              <div className={compact ? 'text-lg' : 'text-2xl mb-1'}>📎</div>
              {!compact && (
                <p className="text-xs text-muted-foreground">Unknown type</p>
              )}
            </div>
          </div>
        );
    }
  };

  if (compact) {
    return (
      <>
        <div className="relative group rounded-lg border bg-background/50 min-h-16 min-w-16 overflow-hidden">
          <div className="cursor-pointer" onClick={() => setPreviewOpen(true)}>
            {renderMediaContent()}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => { e.stopPropagation(); onRemove(media.id); }}
            className="absolute top-1 right-1 h-5 w-5 rounded-full p-0 opacity-80 hover:opacity-100 transition-opacity bg-background/90 border hover:bg-muted"
            title="Remove"
          >
            <X className="h-3 w-3 text-foreground" />
          </Button>
        </div>
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="p-2 max-w-sm">
            <div className="w-full">
              {media.preview_url ? (
                media.type === 'image' ? (
                  <img src={media.preview_url} alt={media.filename} className="w-full h-auto rounded" />
                ) : media.type === 'video' ? (
                  <video src={media.preview_url} controls className="w-full rounded" />
                ) : media.type === 'audio' ? (
                  <audio src={media.preview_url} controls className="w-full" />
                ) : (
                  <div className="text-sm text-muted-foreground">{media.filename}</div>
                )
              ) : (
                <div className="flex items-center justify-center h-48 bg-muted rounded">
                  <div className="text-center">
                    <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Processing...</p>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <Card className="w-full max-w-sm">
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Media Content */}
          {renderMediaContent()}
          
          {/* File Info */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getStatusIcon()}
                <span className="text-sm font-medium">{media.filename}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemove(media.id)}
                className="h-6 w-6 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{formatFileSize(media.size)}</span>
              <span>{getStatusText()}</span>
            </div>
            
            {/* Upload Progress */}
            {media.processing_status === 'uploading' && media.upload_progress !== undefined && (
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${media.upload_progress}%` }}
                />
              </div>
            )}
          </div>
          
          {/* Caption */}
          {showCaption && (
            <div className="space-y-2">
              {isEditingCaption ? (
                <div className="space-y-2">
                  <Input
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    onKeyDown={handleCaptionKeyPress}
                    placeholder="Add a caption..."
                    className="text-sm"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleCaptionSubmit}>
                      Save
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        setCaption(media.caption || '');
                        setIsEditingCaption(false);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div 
                  className="text-sm text-muted-foreground cursor-text border rounded px-2 py-1 min-h-[32px] flex items-center"
                  onClick={() => setIsEditingCaption(true)}
                >
                  {media.caption || 'Click to add caption...'}
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface MediaPreviewListProps {
  mediaFiles: MediaFile[];
  onRemove: (mediaId: string) => void;
  onCaptionChange: (mediaId: string, caption: string) => void;
  compact?: boolean;
}

export function MediaPreviewList({ 
  mediaFiles, 
  onRemove, 
  onCaptionChange, 
  compact = false 
}: MediaPreviewListProps) {
  if (mediaFiles.length === 0) {
    return null;
  }

  if (compact) {
    return (
      <div className="flex flex-wrap gap-1.5 mb-1.5 w-full overflow-hidden">
        {mediaFiles.map((media) => (
          <MediaPreview
            key={media.id}
            media={media}
            onRemove={onRemove}
            onCaptionChange={onCaptionChange}
            showCaption={false}
            compact
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
      {mediaFiles.map((media) => (
        <MediaPreview
          key={media.id}
          media={media}
          onRemove={onRemove}
          onCaptionChange={onCaptionChange}
        />
      ))}
    </div>
  );
}


