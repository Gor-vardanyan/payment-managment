'use client';

import { useEffect } from 'react';
import { FolderX, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function AuthError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Authentication Error:', error);
  }, [error]);

  const isNotFound = error.message.includes('not found') || 
                     error.message.includes('ENOENT') ||
                     error.message.includes('404');

  const getErrorMessage = () => {
    if (isNotFound) {
      return 'The authentication page you&apos;re looking for doesn&apos;t exist or has been moved.';
    }
    
    if (error.message.includes('credentials')) {
      return 'Invalid email or password. Please check your credentials and try again.';
    }
    if (error.message.includes('registered')) {
      return 'This email is already registered. Please try logging in or use a different email.';
    }
    if (error.message.includes('required')) {
      return 'All required fields must be completed. Please check the form and try again.';
    }
    // Default error message
    return error.message || 'Something went wrong during authentication. Please try again.';
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-md">
        <div className="flex items-center justify-center mb-4">
          {isNotFound ? (
            <FolderX className="h-16 w-16 text-indigo-400" />
          ) : (
            <AlertTriangle className="h-10 w-10 text-amber-500" />
          )}
        </div>
        
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">
          {isNotFound ? "Page Not Found" : "Authentication Error"}
        </h2>
        
        <div className={`${isNotFound ? 'bg-blue-50 border-blue-200' : 'bg-amber-50 border-amber-200'} border p-4 rounded-md mb-6`}>
          <p className={isNotFound ? 'text-blue-800' : 'text-amber-800'}>
            {getErrorMessage()}
          </p>
        </div>
        
        <div className="flex flex-col space-y-4">
          {!isNotFound && (
            <button
              onClick={reset}
              className="w-full bg-indigo-600 text-white py-2 px-4 rounded hover:bg-indigo-700 
                transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              Try Again
            </button>
          )}
          
          {isNotFound ? (
            <>
              <Link 
                href="/login"
                className="w-full bg-indigo-600 text-white py-2 px-4 rounded text-center hover:bg-indigo-700 
                  transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Go to Login
              </Link>
              
              <Link 
                href="/signup"
                className="w-full border border-indigo-600 text-indigo-600 py-2 px-4 rounded text-center 
                  hover:bg-indigo-50 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Create Account
              </Link>
            </>
          ) : (
            <div className="flex justify-between">
              <Link 
                href="/login"
                className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
              >
                Back to Login
              </Link>
              
              <Link 
                href="/"
                className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
              >
                Return to Home
              </Link>
            </div>
          )}
          
          {isNotFound && (
            <Link 
              href="/"
              className="text-indigo-600 hover:text-indigo-800 text-sm font-medium text-center"
            >
              Return to Home
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
