import { Button } from '../ui/button';
import { FcGoogle } from 'react-icons/fc';

interface GoogleSignInButtonProps {
  onSignIn: () => Promise<void>;
  isLoading?: boolean;
  disabled?: boolean;
  buttonText?: string;
}

export function GoogleSignInButton({ onSignIn, isLoading = false, disabled = false, buttonText = "Continue with Google" }: GoogleSignInButtonProps) {
  return (
    <Button
      variant="outline"
      type="button"
      onClick={onSignIn}
      disabled={disabled || isLoading}
      className="w-full bg-white hover:bg-gray-50 border-gray-200 text-gray-700 font-medium py-3 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
    >
      {isLoading ? (
        <div className="flex items-center">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-700 mr-2"></div>
          Signing in...
        </div>
      ) : (
        <div className="flex items-center justify-center">
          <FcGoogle className="w-5 h-5 mr-2" />
          {buttonText}
        </div>
      )}
    </Button>
  );
}
