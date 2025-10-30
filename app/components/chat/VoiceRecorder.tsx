import { Button } from "~/components/ui/button";
import { Play, Pause, Trash2, Mic, Square } from "lucide-react";
import { useState, useRef } from "react";

interface VoiceNote {
  id: string;
  file: File;
  duration: number;
  blob: Blob;
}

interface VoiceRecorderProps {
  onVoiceNoteChange: (voiceNote: VoiceNote | null) => void;
  onRecordingChange?: (isRecording: boolean) => void;
  className?: string;
  showButton?: boolean;
  disabled?: boolean;
  // External state props
  isRecording?: boolean;
  voiceNote?: VoiceNote | null;
  recordingTime?: number;
  onIsRecordingChange?: (isRecording: boolean) => void;
  onVoiceNoteChangeInternal?: (voiceNote: VoiceNote | null) => void;
  onRecordingTimeChange?: (time: number) => void;
  // External refs for sharing between instances
  mediaRecorderRef?: React.MutableRefObject<MediaRecorder | null>;
  recordingIntervalRef?: React.MutableRefObject<NodeJS.Timeout | null>;
  audioChunksRef?: React.MutableRefObject<Blob[]>;
  currentRecordingTimeRef?: React.MutableRefObject<number>;
}

export function VoiceRecorder({ 
  onVoiceNoteChange, 
  onRecordingChange, 
  className = "", 
  showButton = true,
  disabled = false,
  isRecording: externalIsRecording,
  voiceNote: externalVoiceNote,
  recordingTime: externalRecordingTime,
  onIsRecordingChange,
  onVoiceNoteChangeInternal,
  onRecordingTimeChange,
  mediaRecorderRef: externalMediaRecorderRef,
  recordingIntervalRef: externalRecordingIntervalRef,
  audioChunksRef: externalAudioChunksRef,
  currentRecordingTimeRef: externalCurrentRecordingTimeRef
}: VoiceRecorderProps) {
  // Use external state if provided, otherwise use internal state
  const [internalIsRecording, setInternalIsRecording] = useState(false);
  const [internalVoiceNote, setInternalVoiceNote] = useState<VoiceNote | null>(null);
  const [internalRecordingTime, setInternalRecordingTime] = useState(0);
  
  const isRecording = externalIsRecording !== undefined ? externalIsRecording : internalIsRecording;
  const voiceNote = externalVoiceNote !== undefined ? externalVoiceNote : internalVoiceNote;
  const recordingTime = externalRecordingTime !== undefined ? externalRecordingTime : internalRecordingTime;
  
  // Use external refs if provided, otherwise use internal refs
  const mediaRecorderRef = externalMediaRecorderRef || useRef<MediaRecorder | null>(null);
  const recordingIntervalRef = externalRecordingIntervalRef || useRef<NodeJS.Timeout | null>(null);
  const audioChunksRef = externalAudioChunksRef || useRef<Blob[]>([]);
  const currentRecordingTimeRef = externalCurrentRecordingTimeRef || useRef<number>(0);
  
  const setIsRecording = (value: boolean) => {
    if (onIsRecordingChange) {
      onIsRecordingChange(value);
    } else {
      setInternalIsRecording(value);
    }
  };
  
  const setVoiceNote = (value: VoiceNote | null) => {
    if (onVoiceNoteChangeInternal) {
      onVoiceNoteChangeInternal(value);
    } else {
      setInternalVoiceNote(value);
    }
    onVoiceNoteChange(value);
  };

  const setRecordingTime = (value: number) => {
    if (onRecordingTimeChange) {
      onRecordingTimeChange(value);
    } else {
      setInternalRecordingTime(value);
    }
  };

  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackTime, setPlaybackTime] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playbackIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = async () => {
    console.log('VoiceRecorder - startRecording called');
    // Set recording state immediately to update UI
    setIsRecording(true);
    onRecordingChange?.(true);
    setRecordingTime(0);
    currentRecordingTimeRef.current = 0;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        console.log('VoiceRecorder - mediaRecorder.onstop called');
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });

        const newVoiceNote: VoiceNote = {
          id: Math.random().toString(36).substr(2, 9),
          file: new File([audioBlob], `voice-message-${Date.now()}.wav`, { type: 'audio/wav' }),
          duration: currentRecordingTimeRef.current,
          blob: audioBlob
        };

        console.log('VoiceRecorder - Creating voice note with duration:', currentRecordingTimeRef.current);
        setVoiceNote(newVoiceNote);
        onVoiceNoteChange(newVoiceNote);
        setIsRecording(false);
        onRecordingChange?.(false);
        setRecordingTime(0);
        currentRecordingTimeRef.current = 0;

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
        console.log('VoiceRecorder - All tracks stopped');
      };

      mediaRecorder.start();

      // Start timer
      recordingIntervalRef.current = setInterval(() => {
        currentRecordingTimeRef.current += 1;
        setRecordingTime(currentRecordingTimeRef.current);
      }, 1000);

    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Unable to access microphone. Please check permissions.');
      setIsRecording(false);
      onRecordingChange?.(false);
    }
  };

  const stopRecording = () => {
    console.log('VoiceRecorder - stopRecording called');
    console.log('VoiceRecorder - mediaRecorderRef.current:', mediaRecorderRef.current);
    console.log('VoiceRecorder - isRecording:', isRecording);
    console.log('VoiceRecorder - recordingIntervalRef.current:', recordingIntervalRef.current);
    
    if (mediaRecorderRef.current && isRecording) {
      console.log('VoiceRecorder - Stopping media recorder');
      mediaRecorderRef.current.stop();
      
      if (recordingIntervalRef.current) {
        console.log('VoiceRecorder - Clearing interval');
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
      
      // Also manually stop the recording state
      setIsRecording(false);
      onRecordingChange?.(false);
      setRecordingTime(0);
      currentRecordingTimeRef.current = 0;
    } else {
      console.log('VoiceRecorder - Cannot stop: mediaRecorder not available or not recording');
    }
  };

  const playVoiceNote = () => {
    if (!voiceNote || !audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current);
        playbackIntervalRef.current = null;
      }
    } else {
      audioRef.current.src = URL.createObjectURL(voiceNote.blob);
      audioRef.current.play();
      setIsPlaying(true);
      setPlaybackTime(0);

      playbackIntervalRef.current = setInterval(() => {
        if (audioRef.current) {
          setPlaybackTime(audioRef.current.currentTime);
          if (audioRef.current.ended) {
            setIsPlaying(false);
            setPlaybackTime(0);
            clearInterval(playbackIntervalRef.current!);
            playbackIntervalRef.current = null;
          }
        }
      }, 100);
    }
  };

  const removeVoiceNote = () => {
    setVoiceNote(null);
    onVoiceNoteChange(null);
    setIsPlaying(false);
    setPlaybackTime(0);
    if (playbackIntervalRef.current) {
      clearInterval(playbackIntervalRef.current);
      playbackIntervalRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Don't render anything if we shouldn't show the button and there's no active recording/voice note
  if (!showButton && !isRecording && !voiceNote) {
    return null;
  }

  // Show recording interface or voice note interface
  if (isRecording || voiceNote) {
    return (
      <div className={className}>
        {/* Voice Recording Interface */}
        {isRecording ? (
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg border h-10 w-full">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-muted-foreground">
                Recording... {formatTime(recordingTime)}
              </span>
            </div>

            <div className="flex-1" />

            <Button
              variant="destructive"
              size="icon"
              onClick={() => {
                console.log('Stop button clicked');
                stopRecording();
              }}
              className="flex-shrink-0 h-8 w-8"
            >
              <Square className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          /* Voice Note Interface */
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg border h-10 w-full">
            <Button
              variant="outline"
              size="icon"
              onClick={playVoiceNote}
              className="h-6 w-6"
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            </Button>

            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">Voice Message</span>
                <span className="text-xs text-muted-foreground">
                  {isPlaying ? formatTime(playbackTime) : formatTime(voiceNote!.duration)}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-muted-foreground/20 rounded-full h-1">
                <div
                  className="bg-primary h-1 rounded-full transition-all duration-100"
                  style={{
                    width: isPlaying
                      ? `${(playbackTime / voiceNote!.duration) * 100}%`
                      : '0%'
                  }}
                />
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={removeVoiceNote}
              className="h-6 w-6 text-destructive"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        )}

        {/* Hidden audio element for playback */}
        <audio ref={audioRef} />
      </div>
    );
  }

  // Show the voice button
  return (
    <div className={className}>
      {/* Voice Button - Match other buttons */}
      <Button
        variant="ghost"
        size="icon"
        onClick={startRecording}
        disabled={disabled}
        className="flex-shrink-0 h-9 w-9"
      >
        <Mic className="h-4 w-4" />
      </Button>

      {/* Hidden audio element for playback */}
      <audio ref={audioRef} />
    </div>
  );
}


