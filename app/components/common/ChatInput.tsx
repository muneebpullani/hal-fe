import { useState, useRef, useEffect } from 'react';
import { Paperclip, ArrowUp, Loader2 } from 'lucide-react';

interface ChatInputProps {
  onSendMessage?: (message: string) => void;
  onFileUpload?: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  placeholder?: string;
  className?: string;
}

export function ChatInput({ 
  onSendMessage, 
  onFileUpload,
  disabled = false, 
  isLoading = false,
  placeholder = "Type a message...",
  className = ""
}: ChatInputProps) {
  const [inputMessage, setInputMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim() || disabled || isLoading) return;
    
    onSendMessage?.(inputMessage.trim());
    setInputMessage('');
  };

  const handleFileUpload = () => {
    if (onFileUpload) {
      onFileUpload();
    } else {
      // Default file upload behavior
      const input = document.createElement('input');
      input.type = 'file';
      input.multiple = true;
      input.accept = 'image/*,.pdf,.doc,.docx,.txt';
      input.onchange = (e) => {
        const files = (e.target as HTMLInputElement).files;
        if (files && files.length > 0) {
          console.log('Files selected:', files);
          alert(`Selected ${files.length} file(s). File upload functionality will be implemented.`);
        }
      };
      input.click();
    }
  };

  // Focus the textarea after message is sent
  useEffect(() => {
    if (!isLoading && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isLoading]);

  return (
    <div className={`px-2 pt-1 pb-2 flex-shrink-0 ${className}`}>
      <div className="relative bg-white border border-gray-200 rounded-xl min-h-[80px] flex flex-col">
        {/* Text area with proper spacing for buttons */}
        <textarea
          ref={textareaRef}
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder={placeholder}
          disabled={disabled || isLoading}
          className="flex-1 resize-none bg-transparent border-0 outline-none px-3 py-2 text-sm placeholder:text-gray-500 disabled:opacity-50"
          style={{ minHeight: '60px' }}
        />
        
        {/* Bottom bar with buttons */}
        <div className="flex items-center justify-between px-2 py-2">
          {/* Left side - Attachment button */}
          <button
            onClick={handleFileUpload}
            disabled={disabled || isLoading}
            className="p-1.5 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Paperclip className="h-4 w-4 text-gray-600" />
          </button>
          
          {/* Right side - Send button */}
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || disabled || isLoading}
            className="p-1.5 rounded-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowUp className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
