import React from "react";
import { Loader2 } from "lucide-react";

/**
 * Professional Loading Spinner Component
 */
export const LoadingSpinner = ({ size = "md", className = "" }) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6", 
    lg: "w-8 h-8",
    xl: "w-12 h-12"
  };

  return (
    <Loader2 
      className={`${sizeClasses[size]} animate-spin text-slate-600 ${className}`} 
    />
  );
};

/**
 * Professional Trip Loading Card
 */
export const TripLoadingCard = ({ isVisible, title = "Creating Your Travel Plan", subtitle = "Please wait while we generate your personalized itinerary." }) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-8 text-center">
        {/* Loading Icon */}
        <div className="relative mb-6">
          <div className="relative bg-slate-100 rounded-full p-6 mx-auto w-20 h-20 flex items-center justify-center">
            <LoadingSpinner size="xl" className="text-slate-600" />
          </div>
        </div>
        
        {/* Title */}
        <h2 className="text-2xl font-semibold text-slate-800 mb-3">
          {title}
        </h2>
        
        {/* Subtitle */}
        <p className="text-slate-600 mb-6 leading-relaxed">
          {subtitle}
        </p>
        
        {/* Progress Animation */}
        <div className="bg-slate-200 rounded-full h-2 mb-4 overflow-hidden">
          <div className="bg-slate-600 h-full rounded-full animate-pulse w-3/4"></div>
        </div>
        
        {/* Loading Steps */}
        <div className="space-y-3 text-sm text-slate-500">
          <div className="flex items-center justify-center space-x-3">
            <div className="w-2 h-2 bg-slate-600 rounded-full animate-pulse"></div>
            <span>Analyzing preferences</span>
          </div>
          <div className="flex items-center justify-center space-x-3">
            <div className="w-2 h-2 bg-slate-600 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <span>Researching destinations</span>
          </div>
          <div className="flex items-center justify-center space-x-3">
            <div className="w-2 h-2 bg-slate-600 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            <span>Building itinerary</span>
          </div>
        </div>
        
        {/* Time Estimate */}
        <p className="mt-6 text-xs text-slate-400">
          This usually takes 30-60 seconds
        </p>
      </div>
    </div>
  );
};

/**
 * Professional Skeleton Loading for Trip Cards
 */
export const TripCardSkeleton = () => {
  return (
    <div className="rounded-xl shadow-sm bg-white overflow-hidden animate-pulse border border-slate-200">
      <div className="w-full h-48 bg-slate-200"></div>
      <div className="p-6">
        <div className="h-6 bg-slate-300 rounded mb-3"></div>
        <div className="h-4 bg-slate-200 rounded mb-2"></div>
        <div className="h-4 bg-slate-200 rounded w-3/4"></div>
      </div>
    </div>
  );
};

/**
 * Professional Page Loading Component
 */
export const PageLoading = ({ message = "Loading..." }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <div className="relative mb-6">
          <div className="relative bg-slate-100 rounded-full p-6 mx-auto w-24 h-24 flex items-center justify-center">
            <LoadingSpinner size="xl" className="text-slate-600" />
          </div>
        </div>
        <h2 className="text-xl font-medium text-slate-700">{message}</h2>
      </div>
    </div>
  );
};

export default {
  LoadingSpinner,
  TripLoadingCard,
  TripCardSkeleton,
  PageLoading
};