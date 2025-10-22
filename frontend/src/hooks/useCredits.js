import { useState, useEffect, useCallback } from 'react';
import { SessionManager } from '../utils/sessionManager';
import { UserApi } from '../services/GlobalApi';

// Simple credit hook to manage credits across the app
export const useCredits = () => {
  const [credits, setCredits] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const profile = SessionManager.getCurrentUser();

  const fetchCredits = useCallback(async (forceRefresh = false) => {
    if (!profile?.email) return;
    
    // Prevent concurrent requests
    if (loading && !forceRefresh) return;

    setLoading(true);
    setError(null);

    try {
      console.log('🔄 CREDITS: Fetching credits for', profile.email, forceRefresh ? '(forced refresh)' : '');
      
      // Clear cache if forcing refresh
      if (forceRefresh) {
        UserApi.clearCreditCache(profile.email);
      }
      
      const creditData = await UserApi.getUserCredits(profile.email);
      console.log('✅ CREDITS: Received credit data:', creditData);
      setCredits(creditData.credits || 0);
    } catch (err) {
      console.error('❌ CREDITS: Error fetching credits:', err);
      setError('Failed to load credits');
      setCredits(0); // Show 0 credits on error
    } finally {
      setLoading(false);
    }
  }, [profile?.email]);

  const updateCredits = useCallback((newCredits) => {
    setCredits(newCredits);
  }, []);

  const decrementCredits = useCallback(() => {
    setCredits(prev => Math.max(0, prev - 1));
  }, []);

  const incrementCredits = useCallback((amount = 1) => {
    setCredits(prev => prev + amount);
  }, []);

  // Load credits once when profile is available
  useEffect(() => {
    if (profile?.email) {
      fetchCredits();
    } else {
      setCredits(0);
    }
  }, [profile?.email]);

  return {
    credits,
    loading,
    error,
    updateCredits,
    decrementCredits,
    incrementCredits,
    refetch: fetchCredits
  };
};