import { Spinner } from '~/components/ui/spinner';
import { cn } from '../utils';

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AppSpinnerProps {
  size?: SpinnerSize;
  className?: string;
  color?: 'default' | 'muted' | 'primary' | 'destructive' | 'success';
}

const sizeClasses: Record<SpinnerSize, string> = {
  xs: 'size-3',   // 12px - for small inline elements
  sm: 'size-4',   // 16px - for buttons and small components
  md: 'size-6',   // 24px - for cards and medium components
  lg: 'size-8',   // 32px - for large loading states
  xl: 'size-12',  // 48px - for full page loading
};

const colorClasses: Record<string, string> = {
  default: 'text-foreground',
  muted: 'text-muted-foreground',
  primary: 'text-primary',
  destructive: 'text-destructive',
  success: 'text-green-600',
};

/**
 * Centralized spinner component with consistent sizing and colors
 * 
 * Usage examples:
 * - <AppSpinner size="sm" /> - for buttons
 * - <AppSpinner size="md" /> - for cards
 * - <AppSpinner size="lg" /> - for loading states
 * - <AppSpinner size="xl" /> - for full page loading
 */
export function AppSpinner({ 
  size = 'md', 
  className, 
  color = 'default' 
}: AppSpinnerProps) {
  return (
    <Spinner 
      className={cn(
        sizeClasses[size],
        colorClasses[color],
        className
      )} 
    />
  );
}

/**
 * Spinner with text - commonly used pattern
 */
interface SpinnerWithTextProps extends AppSpinnerProps {
  text: string;
  textClassName?: string;
}

export function SpinnerWithText({ 
  size = 'sm', 
  text, 
  textClassName,
  className,
  color = 'muted' 
}: SpinnerWithTextProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <AppSpinner size={size} color={color} />
      <span className={cn('text-sm', textClassName)}>{text}</span>
    </div>
  );
}

/**
 * Button spinner - optimized for button usage
 */
interface ButtonSpinnerProps {
  size?: 'xs' | 'sm';
  className?: string;
}

export function ButtonSpinner({ size = 'sm', className }: ButtonSpinnerProps) {
  return (
    <AppSpinner 
      size={size} 
      className={cn('mr-2', className)} 
      color="default"
    />
  );
}

/**
 * Loading state spinner - for cards and components
 */
interface LoadingSpinnerProps {
  size?: 'md' | 'lg' | 'xl';
  className?: string;
  text?: string;
}

export function LoadingSpinner({ 
  size = 'lg', 
  className, 
  text = 'Loading...' 
}: LoadingSpinnerProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-4 py-8', className)}>
      <AppSpinner size={size} color="muted" />
      {text && (
        <p className="text-sm text-muted-foreground">{text}</p>
      )}
    </div>
  );
}

/**
 * Inline spinner - for small inline loading states
 */
interface InlineSpinnerProps {
  className?: string;
}

export function InlineSpinner({ className }: InlineSpinnerProps) {
  return (
    <AppSpinner 
      size="xs" 
      className={className} 
      color="muted"
    />
  );
}
