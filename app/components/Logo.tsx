import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  src?: string;
  alt?: string;
}

export function Logo({ 
  size = 'md', 
  className = '', 
  src,
  alt = 'Logo'
}: LogoProps) {
  const sizeClasses = {
    sm: 'h-6 w-auto',
    md: 'h-8 w-auto', 
    lg: 'h-12 w-auto',
    xl: 'h-16 w-auto'
  };

  // Default logo path
  const defaultSrc = src || '/logos/logo.svg';

  return (
    <img
      src={defaultSrc}
      alt={alt}
      className={`${sizeClasses[size]} ${className}`}
      onError={(e) => {
        // Fallback to PNG if SVG fails
        const target = e.target as HTMLImageElement;
        if (target.src.endsWith('.svg')) {
          target.src = target.src.replace('.svg', '.png');
        }
      }}
    />
  );
} 