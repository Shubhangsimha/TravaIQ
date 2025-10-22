import { AdminApi } from '../services/GlobalApi.jsx';
import logger from './logger';

// User management store for admin dashboard - connects to real backend
class UserStore {
  constructor() {
    this.users = [];
    this.loading = false;
    this.lastFetch = null;
    this.cache = new Map();
    this.CACHE_DURATION = 30000; // 30 seconds
  }

  async getAllUsers(forceRefresh = false) {
    const cacheKey = 'all_users';
    const cached = this.cache.get(cacheKey);
    
    // Return cached data if valid and not forcing refresh
    if (!forceRefresh && cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      logger.debug('Returning cached user data');
      return cached.data;
    }

    try {
      this.loading = true;
      logger.info('🚀 USER STORE: Making API call to backend...');
      console.log('🌐 USER STORE: About to call AdminApi.getAllUsers()');
      
      const response = await AdminApi.getAllUsers();
      
      console.log('✅ USER STORE: API Response received:', {
        status: response?.status,
        dataType: typeof response?.data,
        hasUsers: !!response?.data?.users,
        userCount: response?.data?.users?.length || response?.data?.length || 0
      });
      this.users = response.data.users || response.data || [];
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: [...this.users],
        timestamp: Date.now()
      });
      
      logger.info(`Successfully fetched ${this.users.length} users from backend`);
      return [...this.users];
    } catch (error) {
      logger.error('Failed to fetch users from backend', {
        error: error.message,
        status: error.response?.status
      });
      
      // Return cached data if available, even if expired
      if (cached) {
        logger.warn('Using expired cache due to API error');
        return cached.data;
      }
      
      // Return empty array if no cache and API fails
      return [];
    } finally {
      this.loading = false;
    }
  }

  async getUserByEmail(email) {
    try {
      logger.info('Fetching user details from backend', { email });
      const response = await AdminApi.getUserDetails(email);
      return response.data;
    } catch (error) {
      logger.error('Failed to fetch user details', {
        email,
        error: error.message,
        status: error.response?.status
      });
      
      // Check cache for user data
      const users = await this.getAllUsers();
      return users.find(user => user.email.toLowerCase() === email.toLowerCase());
    }
  }

  async updateUser(userId, updates) {
    try {
      // Find user by ID in current data
      const users = await this.getAllUsers();
      const user = users.find(u => u._id === userId);
      
      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }
      
      logger.info('Updating user via backend API', { userId, updates });
      
      // Call backend API to update user
      const response = await AdminApi.updateUserCredits(user.email, updates);
      
      // Clear cache to force refresh
      this.cache.clear();
      
      return response.data;
    } catch (error) {
      logger.error('Failed to update user', {
        userId,
        error: error.message,
        status: error.response?.status
      });
      throw error;
    }
  }

  async addCreditsToUser(userId, amount, description, adminEmail) {
    try {
      // Find user by ID in current data
      const users = await this.getAllUsers();
      const user = users.find(u => u._id === userId);
      
      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }
      
      logger.info('Adding credits to user via backend API', {
        userId,
        userEmail: user.email,
        amount,
        description,
        adminEmail
      });
      
      // Call backend API to update credits
      const response = await AdminApi.updateUserCredits(user.email, {
        amount,
        description,
        adminEmail,
        action: amount > 0 ? 'admin_add' : 'admin_remove'
      });
      
      // Clear cache to force refresh
      this.cache.clear();
      
      return response.data;
    } catch (error) {
      logger.error('Failed to add credits to user', {
        userId,
        amount,
        error: error.message,
        status: error.response?.status
      });
      throw error;
    }
  }

  async toggleUserStatus(userId) {
    try {
      // Find user by ID in current data
      const users = await this.getAllUsers();
      const user = users.find(u => u._id === userId);
      
      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }
      
      logger.info('Toggling user status via backend API', {
        userId,
        userEmail: user.email,
        currentStatus: user.isActive
      });
      
      // For now, we'll use the update user endpoint
      // You may need to add a specific toggle endpoint in your backend
      const response = await AdminApi.updateUserCredits(user.email, {
        action: 'toggle_status',
        isActive: !user.isActive
      });
      
      // Clear cache to force refresh
      this.cache.clear();
      
      return response.data;
    } catch (error) {
      logger.error('Failed to toggle user status', {
        userId,
        error: error.message,
        status: error.response?.status
      });
      throw error;
    }
  }

  async getStats() {
    try {
      logger.info('Fetching admin statistics from backend');
      const response = await AdminApi.getAdminStats();
      return response.data;
    } catch (error) {
      logger.error('Failed to fetch admin stats from backend', {
        error: error.message,
        status: error.response?.status
      });
      
      // Fallback: calculate stats from cached user data
      const users = await this.getAllUsers();
      return {
        totalUsers: users.length,
        activeUsers: users.filter(u => u.isActive !== false).length,
        totalCredits: users.reduce((sum, u) => sum + (u.credits || 0), 0),
        totalTrips: users.reduce((sum, u) => sum + (u.tripCount || 0), 0),
        totalCreditsUsed: users.reduce((sum, u) => sum + (u.totalCreditsUsed || 0), 0)
      };
    }
  }

  async searchUsers(searchTerm) {
    const users = await this.getAllUsers();
    
    if (!searchTerm) return users;
    
    const term = searchTerm.toLowerCase();
    return users.filter(user => 
      (user.name || '').toLowerCase().includes(term) ||
      (user.email || '').toLowerCase().includes(term)
    );
  }

  // Clear all caches
  clearCache() {
    this.cache.clear();
    logger.info('User store cache cleared');
  }

  // Get loading state
  isLoading() {
    return this.loading;
  }
}

// Export singleton instance
export const userStore = new UserStore();