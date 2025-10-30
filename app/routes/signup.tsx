import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { Logo } from '../components/Logo';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Separator } from '../components/ui/separator';
import { Spinner } from '../components/ui/spinner';
import { GoogleSignInButton } from '../components/auth/GoogleSignInButton';
import { signInWithGoogle as firebaseSignInWithGoogle } from '../lib/firebase';
import { Eye, EyeOff } from 'lucide-react';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('SIGNUP');

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const { signup, login, error: authError, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const passwordRef = useRef<HTMLInputElement | null>(null);
  const confirmRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    clearError();
    setSignupError(null);
    setEmailError(null);
    setPasswordError(null);
    setConfirmPasswordError(null);
    setNameError(null);
  }, [clearError]);

  const validateEmailFormat = (val: string) => /[^\s@]+@[^\s@]+\.[^\s@]+/.test(val);

  const focusFirstError = () => {
    if (nameError && nameRef.current) return nameRef.current.focus();
    if (emailError && emailRef.current) return emailRef.current.focus();
    if (passwordError && passwordRef.current) return passwordRef.current.focus();
    if (confirmPasswordError && confirmRef.current) return confirmRef.current.focus();
  };

  const mapBackendErrorToFields = (detail?: string, status?: number) => {
    console.log('🔍 mapBackendErrorToFields called with:', { detail, status });
    
    if (!detail) {
      console.log('🔍 No detail provided, returning false');
      return false;
    }
    
    const lower = detail.toLowerCase();
    console.log('🔍 Processing error:', { detail, lower, status });

    if (status === 409 || lower.includes('already exists') || lower.includes('already registered')) {
      console.log('🔍 Setting email error: Email address already exists');
      setEmailError('Email address already exists');
      return true;
    }

    if (lower.includes('invalid email')) {
      console.log('🔍 Setting email error: Invalid email format');
      setEmailError('Invalid email format');
      return true;
    }

    if (lower.includes('password must be at least')) {
      console.log('🔍 Setting password error:', detail);
      setPasswordError(detail);
      return true;
    }

    console.log('🔍 Setting global signup error:', detail);
    setSignupError(detail);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setSignupError(null);
    setEmailError(null);
    setPasswordError(null);
    setConfirmPasswordError(null);
    setNameError(null);

    let hasError = false;

    if (!name.trim()) {
      setNameError('Full name is required');
      hasError = true;
    }

    if (!email.trim()) {
      setEmailError('Email is required');
      hasError = true;
    } else if (!validateEmailFormat(email)) {
      setEmailError('Invalid email format');
      hasError = true;
    }

    if (!password) {
      setPasswordError('Password is required');
      hasError = true;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters long');
      hasError = true;
    }

    if (!confirmPassword) {
      setConfirmPasswordError('Please confirm your password');
      hasError = true;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match');
      hasError = true;
    }

    if (hasError) {
      focusFirstError();
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await signup({
        auth_method: 'email',
        email,
        password,
        display_name: name,
        tenant_role: 'viewer'
      });

      // Auto-login the user after successful signup
      try {
        await login({ email, password });
        // If login succeeds, user will be automatically redirected to dashboard/onboarding
        // by the AuthContext and UserStateRouter
      } catch (loginError) {
        // If auto-login fails, show appropriate message based on verification requirement
        // 'requires_verification' may not be present depending on the response structure,
        // so guard for its existence safely
        if ('requires_verification' in response && (response as any).requires_verification) {
          setSignupError('Account created successfully! Please check your email for verification, then sign in.');
          setTimeout(() => navigate('/login'), 3000);
        } else {
          setSignupError('Account created successfully! Please sign in to continue.');
          setTimeout(() => navigate('/login'), 2000);
        }
      }
    } catch (err: any) {
      console.log('🚨 Signup error caught:', {
        error: err,
        response: err?.response,
        data: err?.response?.data,
        status: err?.status || err?.response?.status,
        authError: authError
      });
      
      const detail = err?.response?.data?.detail ?? authError ?? err?.message;
      const status = err?.status || err?.response?.status;
      
      console.log('🚨 Error details:', { detail, status });
      
      const handled = mapBackendErrorToFields(detail, status);
      if (!handled) {
        setSignupError('Signup failed. Please try again.');
      }
      focusFirstError();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      setIsSubmitting(true);
      setSignupError(null);
      setEmailError(null);
      setPasswordError(null);
      setConfirmPasswordError(null);
      setNameError(null);

      const firebaseUser = await firebaseSignInWithGoogle();
      const idToken = await firebaseUser.getIdToken();

      await signup({ 
        auth_method: 'google', 
        google_token: idToken,
        tenant_role: 'viewer'
      });
    } catch (err) {
      setSignupError('Google sign-up failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const showGlobalError = signupError || authError;
  
  // Debug logging for error states
  console.log('🔍 Error states:', {
    signupError,
    authError,
    showGlobalError,
    emailError,
    passwordError,
    nameError,
    confirmPasswordError
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="flex justify-center">
            <Logo size="lg" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Join HAL and start your intelligent workflow journey
          </p>
        </div>

        {showGlobalError && (
          <div className={`rounded-lg border p-3 ${signupError?.includes('successfully') ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`} role="alert" aria-live="assertive">
            <div className="flex items-start gap-2">
              {signupError?.includes('successfully') ? (
                <svg className="h-5 w-5 text-green-500 mt-0.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                </svg>
              ) : (
                <svg className="h-5 w-5 text-red-500 mt-0.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.721-1.36 3.486 0l6.518 11.59c.75 1.335-.214 2.99-1.743 2.99H3.482c-1.53 0-2.494-1.655-1.744-2.99L8.257 3.1zM11 14a1 1 0 10-2 0 1 1 0 002 0zm-1-2a1 1 0 01-1-1V7a1 1 0 112 0v4a1 1 0 01-1 1z" clipRule="evenodd"/></svg>
              )}
              <div>
                <p className={`text-sm font-medium ${signupError?.includes('successfully') ? 'text-green-800' : 'text-red-800'}`}>{showGlobalError}</p>
                {authError?.toLowerCase?.().includes('already exists') && (
                  <p className="text-xs text-red-700 mt-1">Already have an account? <Link to="/login" className="underline">Sign in</Link>.</p>
                )}
              </div>
            </div>
          </div>
        )}

        <form className="mt-4 space-y-6" onSubmit={handleSubmit} noValidate>
          <div className="space-y-4">
            <div className="space-y-2 group">
              <Label htmlFor="name" className="text-sm font-medium text-gray-700 group-focus-within:text-primary transition-colors duration-200">
                Full name
              </Label>
              <Input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                ref={nameRef}
                aria-invalid={!!nameError}
                aria-describedby={nameError ? 'name-error' : undefined}
                value={name}
                onChange={(e) => { setName(e.target.value); if (nameError) setNameError(null); }}
                placeholder="Enter your full name"
                className="w-full border-gray-200 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-200 hover:border-gray-300"
              />
              {nameError && (
                <p id="name-error" className="text-sm text-red-600 -mt-1">{nameError}</p>
              )}
            </div>
            <div className="space-y-2 group">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700 group-focus-within:text-primary transition-colors duration-200">
                Email address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                ref={emailRef}
                aria-invalid={!!emailError}
                aria-describedby={emailError ? 'email-error' : undefined}
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (emailError) setEmailError(null); }}
                placeholder="Enter your email"
                className="w-full border-gray-200 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-200 hover:border-gray-300"
              />
              {emailError && (
                <p id="email-error" className="text-sm text-red-600 -mt-1">{emailError}</p>
              )}
            </div>
            <div className="space-y-2 group">
              <Label htmlFor="password" className="text-sm font-medium text-gray-700 group-focus-within:text-primary transition-colors duration-200">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  ref={passwordRef}
                  aria-invalid={!!passwordError}
                  aria-describedby={passwordError ? 'password-error' : 'password-help'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); if (passwordError) setPasswordError(null); }}
                  placeholder="Create a password"
                  className="w-full border-gray-200 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-200 hover:border-gray-300 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {!passwordError && (
                <p id="password-help" className="text-xs text-gray-500 -mt-1">At least 6 characters.</p>
              )}
              {passwordError && (
                <p id="password-error" className="text-sm text-red-600 -mt-1">{passwordError}</p>
              )}
            </div>
            <div className="space-y-2 group">
              <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700 group-focus-within:text-primary transition-colors duration-200">
                Confirm password
              </Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                ref={confirmRef}
                aria-invalid={!!confirmPasswordError}
                aria-describedby={confirmPasswordError ? 'confirmPassword-error' : undefined}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); if (confirmPasswordError) setConfirmPasswordError(null); }}
                placeholder="Confirm your password"
                className="w-full border-gray-200 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-200 hover:border-gray-300"
              />
              {confirmPasswordError && (
                <p id="confirmPassword-error" className="text-sm text-red-600 -mt-1">{confirmPasswordError}</p>
              )}
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
          >
            {isSubmitting ? (
              <div className="flex items-center">
                <Spinner className="size-4 mr-2" />
                Creating account...
              </div>
            ) : (
              'Create account'
            )}
          </Button>
        </form>

        <div className="space-y-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-secondary px-3 text-gray-500 font-medium">
                Or sign up with Google
              </span>
            </div>
          </div>

        <GoogleSignInButton onSignIn={handleGoogleSignUp} buttonText="Sign up with Google" />
          
          <div className="text-center">
            <p className="text-xs text-gray-500">
              Google will create your account instantly and securely
            </p>
          </div>
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-primary hover:text-primary/80 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2 rounded cursor-pointer"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
