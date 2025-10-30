import { LoadingSpinner as AppLoadingSpinner } from '../lib/utils/spinner';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  // Map old size names to new size names
  const sizeMap = {
    sm: 'md' as const,
    md: 'lg' as const,
    lg: 'xl' as const,
  };

  return (
    <AppLoadingSpinner 
      size={sizeMap[size]} 
      className={className}
    />
  );
} 