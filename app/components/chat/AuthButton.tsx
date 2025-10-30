// Placeholder for AuthButton - will be implemented in Phase 2.2
interface AuthButtonProps {
  onShowAuthPrompt?: () => void;
}

export function AuthButton({ onShowAuthPrompt }: AuthButtonProps) {
  return (
    <div className="text-xs text-muted-foreground">
      AuthButton - Coming in Phase 2.2
    </div>
  );
}


