import { PromoCodeApi } from '../services/GlobalApi.jsx';
import logger from './logger';

// Shared promo code store to maintain consistency between admin and user interfaces
class PromoCodeStore {
  constructor() {
    this.promoCodes = new Map();
    this.loading = false;
    this.cache = new Map();
    this.CACHE_DURATION = 30000; // 30 seconds
  }

  async addPromoCode(code, data) {
    try {
      logger.info('Creating new promo code via backend API', { code, data });
      
      const response = await PromoCodeApi.createPromoCode({
        code: code.toUpperCase(),
        ...data
      });
      
      // Clear cache to force refresh
      this.cache.clear();
      
      return response.data;
    } catch (error) {
      logger.error('Failed to create promo code', {
        code,
        error: error.message,
        status: error.response?.status
      });
      throw error;
    }
  }

  async getPromoCode(code) {
    try {
      // First try to get from current cached data
      const allCodes = await this.getAllPromoCodes();
      return allCodes.find(promo => promo.code.toUpperCase() === code.toUpperCase());
    } catch (error) {
      logger.error('Failed to get promo code', {
        code,
        error: error.message
      });
      return null;
    }
  }

  async getAllPromoCodes(forceRefresh = false) {
    const cacheKey = 'all_promo_codes';
    const cached = this.cache.get(cacheKey);
    
    // Return cached data if valid and not forcing refresh
    if (!forceRefresh && cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      logger.debug('Returning cached promo code data');
      return cached.data;
    }

    try {
      this.loading = true;
      logger.info('Fetching promo codes from backend API');
      
      const response = await PromoCodeApi.getAllPromoCodes();
      const promoCodes = response.data.promoCodes || response.data || [];
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: promoCodes,
        timestamp: Date.now()
      });
      
      logger.info(`Successfully fetched ${promoCodes.length} promo codes from backend`);
      return promoCodes;
    } catch (error) {
      logger.error('Failed to fetch promo codes from backend', {
        error: error.message,
        status: error.response?.status
      });
      
      // Return cached data if available, even if expired
      if (cached) {
        logger.warn('Using expired promo code cache due to API error');
        return cached.data;
      }
      
      // Return empty array if no cache and API fails
      return [];
    } finally {
      this.loading = false;
    }
  }

  async isValidPromoCode(code) {
    try {
      const promoCode = await this.getPromoCode(code);
      return promoCode && promoCode.isActive !== false;
    } catch (error) {
      logger.error('Failed to validate promo code', {
        code,
        error: error.message
      });
      return false;
    }
  }

  async removePromoCode(codeId) {
    try {
      logger.info('Deleting promo code via backend API', { codeId });
      
      const response = await PromoCodeApi.deletePromoCode(codeId);
      
      // Clear cache to force refresh
      this.cache.clear();
      
      return response.data;
    } catch (error) {
      logger.error('Failed to delete promo code', {
        codeId,
        error: error.message,
        status: error.response?.status
      });
      throw error;
    }
  }

  async togglePromoCode(codeId) {
    try {
      logger.info('Toggling promo code status via backend API', { codeId });
      
      const response = await PromoCodeApi.togglePromoCode(codeId);
      
      // Clear cache to force refresh
      this.cache.clear();
      
      return response.data;
    } catch (error) {
      logger.error('Failed to toggle promo code status', {
        codeId,
        error: error.message,
        status: error.response?.status
      });
      throw error;
    }
  }

  async getPromoCodeStats() {
    try {
      logger.info('Fetching promo code statistics from backend');
      const response = await PromoCodeApi.getPromoCodeStats();
      return response.data;
    } catch (error) {
      logger.error('Failed to fetch promo code stats', {
        error: error.message,
        status: error.response?.status
      });
      
      // Fallback: calculate basic stats from current data
      const promoCodes = await this.getAllPromoCodes();
      return {
        totalCodes: promoCodes.length,
        activeCodes: promoCodes.filter(p => p.isActive !== false).length,
        totalRedemptions: promoCodes.reduce((sum, p) => sum + (p.usageCount || 0), 0)
      };
    }
  }

  // Clear all caches
  clearCache() {
    this.cache.clear();
    logger.info('Promo code store cache cleared');
  }

  // Get loading state
  isLoading() {
    return this.loading;
  }
}

// Export singleton instance
export const promoCodeStore = new PromoCodeStore();