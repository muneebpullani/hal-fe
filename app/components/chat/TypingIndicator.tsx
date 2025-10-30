import React, { useState, useEffect } from 'react';

interface TypingIndicatorProps {
  isVisible: boolean;
}

export function TypingIndicator({ isVisible }: TypingIndicatorProps) {
  const [dots, setDots] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);

  // Animate dots count for more dynamic effect
  useEffect(() => {
    if (!isVisible) {
      setDots(1);
      setIsAnimating(false);
      return;
    }

    setIsAnimating(true);
    const interval = setInterval(() => {
      setDots(prev => (prev >= 3 ? 1 : prev + 1));
    }, 500);

    return () => {
      clearInterval(interval);
      setIsAnimating(false);
    };
  }, [isVisible]);

  if (!isVisible) {
    return null;
  }

  return (
    <div className="flex gap-2 px-4 py-2">
      {/* Avatar - matches MessageBubble structure */}
      <div className="h-8 w-8 flex-shrink-0"></div>

      {/* Message Content - matches MessageBubble structure */}
      <div className="flex flex-col max-w-[70%] items-start">
        {/* Typing indicator bubble */}
        <div className="bg-muted text-foreground rounded-lg px-3 py-2 inline-flex items-center gap-1">
          {Array.from({ length: 3 }, (_, i) => (
            <div
              key={i}
              className={`w-1 h-1 bg-muted-foreground rounded-full transition-all duration-300 ${
                i < dots ? 'opacity-100' : 'opacity-30'
              }`}
              style={{
                animationDelay: `${i * 150}ms`,
                animation: isAnimating ? `bounce 1.4s infinite` : 'none'
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}


