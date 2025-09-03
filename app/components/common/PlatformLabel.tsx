import React from 'react';
import { PlatformIcon } from './PlatformIcon';

interface PlatformLabelProps {
  platform: string;
  size?: number;
  color?: string;
  className?: string;
}

export const PlatformLabel: React.FC<PlatformLabelProps> = ({ platform, size = 18, color = 'inherit', className }) => {
  if (!platform) return null;
  const label = platform.charAt(0).toUpperCase() + platform.slice(1);
  return (
    <span className={className} style={{ display: 'inline-flex', alignItems: 'center' }}>
      <PlatformIcon platform={platform} size={size} color={color} />
      {label}
    </span>
  );
}; 