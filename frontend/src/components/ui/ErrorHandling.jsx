import React from 'react';
import { Button } from './button';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from './dialog';
import { AlertCircle, RefreshCw, Zap, Clock } from 'lucide-react';

/**
 * TRIPMAVEN Enhanced Error Dialog with Retry Options
 */
export const TripErrorDialog = ({ 
  isOpen, 
  onClose, 
  onRetry, 
  onRetryWithFaster, 
  error, 
  isRetrying = false,
  retryAttempt = 0,
  maxRetries = 4 
}) => {
  const isApiOverloaded = error?.message?.includes('overloaded') || 
                         error?.message?.includes('503') || 
                         error?.message?.includes('UNAVAILABLE');
  
  const isNetworkError = error?.name === 'TypeError' || 
                        error?.message?.includes('network') ||
                        error?.message?.includes('fetch');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertCircle className="h-5 w-5" />
            Trip Generation Failed
          </DialogTitle>
          <DialogDescription className="space-y-4">
            {isApiOverloaded && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-yellow-800 mb-2">
                  <Clock className="h-4 w-4" />
                  <span className="font-medium">AI Service Temporarily Busy</span>
                </div>
                <p className="text-yellow-700 text-sm">
                  Our AI travel planner is experiencing high demand. This usually resolves in a few minutes.
                </p>
              </div>
            )}
            
            {isNetworkError && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-blue-800 mb-2">
                  <RefreshCw className="h-4 w-4" />
                  <span className="font-medium">Connection Issue</span>
                </div>
                <p className="text-blue-700 text-sm">
                  Please check your internet connection and try again.
                </p>
              </div>
            )}

            {!isApiOverloaded && !isNetworkError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700 text-sm">
                  An unexpected error occurred while generating your travel plan. Please try again.
                </p>
              </div>
            )}

            {retryAttempt > 0 && (
              <div className="text-center text-sm text-gray-600">
                Attempt {retryAttempt} of {maxRetries}
              </div>
            )}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col gap-3 mt-4">
          <Button
            onClick={onRetry}
            disabled={isRetrying}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isRetrying ? (
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin" />
                Retrying...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4" />
                Try Again
              </div>
            )}
          </Button>
          
          {isApiOverloaded && (
            <Button
              onClick={onRetryWithFaster}
              disabled={isRetrying}
              variant="outline"
              className="border-yellow-400 text-yellow-600 hover:bg-yellow-50"
            >
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Try Faster AI Model
              </div>
            </Button>
          )}
          
          <Button
            onClick={onClose}
            variant="outline"
            disabled={isRetrying}
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

/**
 * TRIPMAVEN Retry Toast Notification
 */
export const RetryToast = ({ 
  attempt, 
  maxAttempts, 
  model, 
  delay,
  onCancel 
}) => (
  <div className="fixed top-4 right-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 min-w-80">
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0">
        <RefreshCw className="h-5 w-5 text-blue-500 animate-spin" />
      </div>
      <div className="flex-grow">
        <h4 className="font-medium text-gray-900">
          Retrying Trip Generation
        </h4>
        <p className="text-sm text-gray-600 mt-1">
          AI is busy, trying again with {model} (attempt {attempt}/{maxAttempts})
        </p>
        {delay && (
          <p className="text-xs text-gray-500 mt-1">
            Next attempt in {Math.round(delay / 1000)}s
          </p>
        )}
      </div>
      {onCancel && (
        <button
          onClick={onCancel}
          className="flex-shrink-0 text-gray-400 hover:text-gray-600"
        >
          ×
        </button>
      )}
    </div>
    
    <div className="mt-3 bg-gray-200 rounded-full h-2 overflow-hidden">
      <div 
        className="h-full bg-blue-500 transition-all duration-300"
        style={{ width: `${(attempt / maxAttempts) * 100}%` }}
      />
    </div>
  </div>
);

/**
 * TRIPMAVEN Status Banner for Service Issues
 */
export const ServiceStatusBanner = ({ 
  show, 
  onDismiss,
  type = 'info' // 'info', 'warning', 'error'
}) => {
  if (!show) return null;

  const styles = {
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800', 
    error: 'bg-red-50 border-red-200 text-red-800'
  };

  return (
    <div className={`border rounded-lg p-4 mb-6 ${styles[type]}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {type === 'warning' && <Clock className="h-4 w-4" />}
          {type === 'error' && <AlertCircle className="h-4 w-4" />}
          <span className="font-medium">
            {type === 'warning' && 'AI Service Status'}
            {type === 'error' && 'Service Issue'}
            {type === 'info' && 'Service Update'}
          </span>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-current opacity-70 hover:opacity-100"
          >
            ×
          </button>
        )}
      </div>
      <p className="text-sm mt-1">
        {type === 'warning' && 
          'Our AI travel planner is experiencing higher than usual demand. Generation may take longer than expected.'}
        {type === 'error' && 
          'AI services are temporarily unavailable. Please try again in a few minutes.'}
        {type === 'info' && 
          'All systems operating normally. Your perfect trip is being crafted!'}
      </p>
    </div>
  );
};

export default {
  TripErrorDialog,
  RetryToast,
  ServiceStatusBanner
};