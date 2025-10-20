import React from 'react';

/**
 * OAuth Diagnostics Component
 * Helps debug Google OAuth configuration issues
 */
function OAuthDiagnostics() {
  const clientId = import.meta.env.VITE_APP_GOOGLE_CLIENT_ID;
  const currentDomain = window.location.origin;
  
  const checkOAuthSetup = () => {
    console.log('🔍 TRIPMAVEN OAuth Diagnostics:');
    console.log('📧 Client ID:', clientId);
    console.log('🌐 Current Domain:', currentDomain);
    console.log('🔑 Expected Origins for OAuth:', [
      'http://localhost:5173',
      'http://127.0.0.1:5173'
    ]);
    
    // Check if Google OAuth API is loaded
    if (window.google) {
      console.log('✅ Google OAuth API loaded successfully');
      if (window.google.accounts) {
        console.log('✅ Google Accounts API available');
      } else {
        console.log('❌ Google Accounts API not available');
      }
    } else {
      console.log('❌ Google OAuth API not loaded');
    }
    
    // Check environment variables
    console.log('🔧 Environment Variables:');
    console.log('- VITE_APP_GOOGLE_CLIENT_ID:', !!clientId ? 'Set' : 'Missing');
    console.log('- Domain:', currentDomain);
    console.log('- Protocol:', window.location.protocol);
    console.log('- HTTPS Status:', window.location.protocol === 'https:' ? 'Secure' : 'Not Secure (OK for localhost)');
  };

  React.useEffect(() => {
    checkOAuthSetup();
  }, []);

  return (
    <div className="fixed bottom-4 right-4 bg-white/90 backdrop-blur-sm p-4 rounded-lg shadow-lg border border-gray-200 max-w-sm text-xs z-50">
      <h4 className="font-bold text-gray-800 mb-2">🔍 OAuth Debug</h4>
      <div className="space-y-1 text-gray-600">
        <div>Client ID: {clientId ? '✅ Set' : '❌ Missing'}</div>
        <div>Domain: {currentDomain}</div>
        <div>Google API: {window.google ? '✅' : '❌'}</div>
        <div>Accounts API: {window.google?.accounts ? '✅' : '❌'}</div>
      </div>
      <button 
        onClick={checkOAuthSetup}
        className="mt-2 px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
      >
        Check Console
      </button>
    </div>
  );
}

export default OAuthDiagnostics;