import React, { useEffect, useState } from 'react';
import { SessionManager } from '../utils/sessionManager';

/**
 * SessionProvider - Manages user session state across the app
 * Validates session on app startup and provides session context
 */
function SessionProvider({ children }) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const initializeSession = async () => {
      console.log('🚀 TRIPMAVEN - Initializing session...');
      
      try {
        // Check if we should reset session in development
        const shouldReset = import.meta.env.VITE_DEV_RESET_SESSION === 'true';
        if (shouldReset) {
          console.log('🔄 Development mode: Clearing previous session');
          SessionManager.clearSession();
        }

        // Validate existing session
        const validatedUser = await SessionManager.initializeSession();
        setUser(validatedUser);
        
        if (validatedUser) {
          console.log('✅ User session restored:', validatedUser.name);
        } else {
          console.log('👤 No valid session - user needs to sign in');
        }
        
      } catch (error) {
        console.error('❌ Session initialization failed:', error);
        SessionManager.clearSession();
      } finally {
        setIsInitialized(true);
      }
    };

    initializeSession();
  }, []);

  // Show loading screen while initializing
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🌍</div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            TRIPMAVEN
          </h2>
          <p className="text-gray-600 mt-2">Initializing your session...</p>
        </div>
      </div>
    );
  }

  return children;
}

export default SessionProvider;