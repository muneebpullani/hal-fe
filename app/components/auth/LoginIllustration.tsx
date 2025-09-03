import { useState, useEffect } from 'react';

export function LoginIllustration() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary/5 via-tertiary/30 to-secondary p-12 items-center justify-center relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-32 h-32 bg-primary/20 rounded-full blur-xl"></div>
        <div className="absolute bottom-20 right-20 w-24 h-24 bg-primary/30 rounded-full blur-xl"></div>
        <div className="absolute top-1/2 left-1/3 w-16 h-16 bg-primary/25 rounded-full blur-lg"></div>
      </div>

      <div className={`max-w-md text-center space-y-8 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        {/* Main icon with animation */}
        <div className="relative">
          <div className="w-32 h-32 mx-auto bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center shadow-lg border border-primary/10">
            <svg 
              className="w-16 h-16 text-primary transition-transform duration-300 hover:scale-110" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={1.5} 
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
              />
            </svg>
          </div>
          
          {/* Floating elements around the icon */}
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary/30 rounded-full animate-pulse"></div>
          <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-primary/40 rounded-full animate-pulse delay-300"></div>
        </div>

        {/* Text content */}
        <div className="space-y-4">
          <h1 className="text-4xl font-bold text-gray-900 bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
            Welcome to HAL
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            Your intelligent assistant for seamless communication and workflow management
          </p>
        </div>

        {/* Feature highlights */}
        <div className="space-y-4">
          <div className="flex justify-center space-x-6 text-sm">
            <div className="flex items-center space-x-2 group">
              <div className="w-2 h-2 bg-primary rounded-full group-hover:scale-125 transition-transform duration-200"></div>
              <span className="text-gray-600 group-hover:text-gray-800 transition-colors duration-200">Smart Automation</span>
            </div>
            <div className="flex items-center space-x-2 group">
              <div className="w-2 h-2 bg-primary rounded-full group-hover:scale-125 transition-transform duration-200"></div>
              <span className="text-gray-600 group-hover:text-gray-800 transition-colors duration-200">24/7 Support</span>
            </div>
          </div>
          
          <div className="flex justify-center space-x-6 text-sm">
            <div className="flex items-center space-x-2 group">
              <div className="w-2 h-2 bg-primary rounded-full group-hover:scale-125 transition-transform duration-200"></div>
              <span className="text-gray-600 group-hover:text-gray-800 transition-colors duration-200">AI Powered</span>
            </div>
            <div className="flex items-center space-x-2 group">
              <div className="w-2 h-2 bg-primary rounded-full group-hover:scale-125 transition-transform duration-200"></div>
              <span className="text-gray-600 group-hover:text-gray-800 transition-colors duration-200">Secure</span>
            </div>
          </div>
        </div>

        {/* Decorative line */}
        <div className="w-24 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent mx-auto"></div>
      </div>
    </div>
  );
}

