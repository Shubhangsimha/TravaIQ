import axios from 'axios';
import { toast } from 'sonner';

/**
 * Session Management Utility for TRIPMAVEN
 * Handles user authentication state and session validation
 */

export class SessionManager {
  static SESSION_KEY = 'user';
  static LAST_ACTIVITY_KEY = 'lastActivity';
  static SESSION_TIMEOUT = 24 * 60 * 60 * 1000; // 24 hours

  /**
   * Get current user from localStorage
   */
  static getCurrentUser() {
    try {
      const user = localStorage.getItem(this.SESSION_KEY);
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('❌ Error parsing user session:', error);
      this.clearSession();
      return null;
    }
  }

  /**
   * Set user session
   */
  static setUser(userData) {
    try {
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(userData));
      localStorage.setItem(this.LAST_ACTIVITY_KEY, Date.now().toString());
    } catch (error) {
      console.error('❌ Error saving user session:', error);
    }
  }

  /**
   * Clear user session
   */
  static clearSession() {
    localStorage.removeItem(this.SESSION_KEY);
    localStorage.removeItem(this.LAST_ACTIVITY_KEY);
  }

  /**
   * Check if session is expired
   */
  static isSessionExpired() {
    try {
      const lastActivity = localStorage.getItem(this.LAST_ACTIVITY_KEY);
      if (!lastActivity) return true;

      const timeSinceActivity = Date.now() - parseInt(lastActivity);
      return timeSinceActivity > this.SESSION_TIMEOUT;
    } catch {
      return true;
    }
  }

  /**
   * Validate current session with Google
   */
  static async validateSession() {
    const user = this.getCurrentUser();
    if (!user) return false;

    // Check if session is expired
    if (this.isSessionExpired()) {
      console.log('⚠️ Session expired, clearing...');
      this.clearSession();
      return false;
    }

    // Update last activity
    localStorage.setItem(this.LAST_ACTIVITY_KEY, Date.now().toString());
    return true;
  }

  /**
   * Initialize session on app startup
   */
  static async initializeSession() {
    console.log('🔐 Initializing session...');
    
    const isValid = await this.validateSession();
    if (!isValid) {
      console.log('❌ Invalid session, user needs to login');
      return null;
    }

    const user = this.getCurrentUser();
    console.log('✅ Valid session found:', user?.name);
    return user;
  }

  /**
   * Logout user
   */
  static logout() {
    this.clearSession();
    toast.success('Logged out successfully');
    window.location.href = '/';
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated() {
    const user = this.getCurrentUser();
    return user && !this.isSessionExpired();
  }
}