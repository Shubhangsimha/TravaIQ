import axios from "axios";
import { API_BASE_URL } from "../config";
import logger from '../utils/logger';

// Google Places API Configuration
const PLACES_API_BASE_URL = "https://places.googleapis.com/v1/places:searchText";
const API_KEY = import.meta.env.VITE_APP_GOOGLE_PLACE_API_KEY;

// Validate API Key
if (!API_KEY) {
  logger.warn('Google Places API key missing', {
    environmentVariable: 'VITE_APP_GOOGLE_PLACE_API_KEY',
    impact: 'Place photo features will not work'
  });
} else {
  logger.info('Google Places API initialized', {
    hasApiKey: true,
    keyLength: API_KEY.length
  });
}

const placesConfig = {
  headers: {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": API_KEY,
    "X-Goog-FieldMask": "places.photos,places.displayName,places.formattedAddress",
  },
};

/**
 * Get place details from Google Places API
 * @param {Object} data - Search query data
 * @returns {Promise} - Axios promise
 */
export const GetPlaceDetails = async (data) => {
  const requestId = `places_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const requestStart = Date.now();
  
  logger.info('Places API request started', {
    requestId,
    query: data?.textQuery || 'unknown',
    hasApiKey: !!API_KEY
  });
  
  if (!API_KEY) {
    logger.error('Places API request failed - missing API key', {
      requestId,
      environmentVariable: 'VITE_APP_GOOGLE_PLACE_API_KEY'
    });
    throw new Error("Google Places API key is required");
  }
  
  try {
    const response = await axios.post(PLACES_API_BASE_URL, data, placesConfig);
    const requestDuration = Date.now() - requestStart;
    
    logger.info('Places API request successful', {
      requestId,
      duration: requestDuration,
      resultsCount: response.data?.places?.length || 0,
      status: response.status
    });
    
    return response;
  } catch (error) {
    const requestDuration = Date.now() - requestStart;
    
    logger.error('Places API request failed', {
      requestId,
      duration: requestDuration,
      error: {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      }
    });
    
    throw error;
  }
};

/**
 * Get photo URL for a place
 * @param {string} photoReference - Photo reference from Places API
 * @param {number} maxWidth - Maximum width for the photo
 * @returns {string} - Photo URL
 */
export const getPhotoUrl = (photoReference, maxWidth = 800) => {
  if (!API_KEY || !photoReference) {
    return null;
  }
  
  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photo_reference=${photoReference}&key=${API_KEY}`;
};

// Backend API calls with proper error handling
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor with comprehensive logging
apiClient.interceptors.request.use(
  (config) => {
    const requestId = `api_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    config.requestId = requestId;
    config.requestStart = Date.now();
    
    logger.apiCall(
      config.method?.toUpperCase() || 'UNKNOWN',
      config.url || 'unknown',
      config.data || config.params || {}
    );
    
    logger.debug('API request details', {
      requestId,
      method: config.method,
      url: config.url,
      baseURL: config.baseURL,
      headers: config.headers,
      timeout: config.timeout
    });
    
    return config;
  },
  (error) => {
    logger.error('API request interceptor error', {
      error: {
        message: error.message,
        code: error.code,
        stack: error.stack
      }
    });
    return Promise.reject(error);
  }
);

// Response interceptor with comprehensive logging
apiClient.interceptors.response.use(
  (response) => {
    const duration = response.config.requestStart ? Date.now() - response.config.requestStart : 0;
    
    logger.apiCall(
      response.config.method?.toUpperCase() || 'UNKNOWN',
      response.config.url || 'unknown',
      response.config.data || response.config.params || {},
      response,
      duration
    );
    
    logger.info('API response successful', {
      requestId: response.config.requestId,
      status: response.status,
      statusText: response.statusText,
      duration,
      responseSize: JSON.stringify(response.data).length,
      url: response.config.url
    });
    
    return response;
  },
  (error) => {
    const duration = error.config?.requestStart ? Date.now() - error.config.requestStart : 0;
    const message = error.response?.data?.error || error.message || 'Unknown error occurred';
    
    logger.apiError(
      error.config?.method?.toUpperCase() || 'UNKNOWN',
      error.config?.url || 'unknown',
      error,
      error.config?.data || error.config?.params || {}
    );
    
    logger.error('API response error', {
      requestId: error.config?.requestId,
      status: error.response?.status,
      statusText: error.response?.statusText,
      duration,
      url: error.config?.url,
      errorMessage: message,
      errorData: error.response?.data
    });
    
    // Enhanced error handling with logging
    if (error.response?.status === 503) {
      logger.warn('Database temporarily unavailable', {
        requestId: error.config?.requestId,
        url: error.config?.url,
        suggestion: 'Retry after a few seconds'
      });
    } else if (error.response?.status === 404) {
      logger.warn('Resource not found', {
        requestId: error.config?.requestId,
        url: error.config?.url,
        resource: error.config?.url?.split('/').pop()
      });
    } else if (error.response?.status >= 500) {
      logger.error('Server error occurred', {
        requestId: error.config?.requestId,
        status: error.response?.status,
        url: error.config?.url,
        severity: 'high'
      });
    } else if (error.code === 'NETWORK_ERROR' || !error.response) {
      logger.error('Network error', {
        requestId: error.config?.requestId,
        url: error.config?.url,
        errorCode: error.code,
        suggestion: 'Check network connectivity'
      });
    }
    
    return Promise.reject(error);
  }
);

/**
 * Trip API functions
 */
export const TripApi = {
  // Create a new trip
  createTrip: async (tripData) => {
    return apiClient.post('/trip/create', tripData);
  },
  
  // Get trip by ID
  getTripById: async (tripId) => {
    return apiClient.get(`/trip/view-trip/${tripId}`);
  },
  
  // Get trips by user email
  getTripsByUser: async (email) => {
    return apiClient.get(`/trip/my-trips/${email}`);
  },
  
  // Delete trip by ID
  deleteTrip: async (tripId) => {
    return apiClient.delete(`/trip/${tripId}`);
  },
  
  // Generate PDF for trip
  getTripPdf: async (tripId) => {
    return apiClient.get(`/trip/pdf/${tripId}`, {
      responseType: 'blob'
    });
  }
};

/**
 * Expense API functions
 */
export const ExpenseApi = {
  // Get all expenses for a trip
  getExpensesByTrip: (tripId) => {
    return apiClient.get(`/api/trips/${tripId}/expenses`);
  },
  
  // Add new expense to a trip
  addExpense: (tripId, expenseData) => {
    return apiClient.post(`/api/trips/${tripId}/expenses`, expenseData);
  },
  
  // Update an existing expense
  updateExpense: (expenseId, expenseData) => {
    return apiClient.put(`/api/expenses/${expenseId}`, expenseData);
  },
  
  // Delete an expense
  deleteExpense: (expenseId, userEmail) => {
    return apiClient.delete(`/api/expenses/${expenseId}`, { data: { userEmail } });
  },
  
  // Get trip analytics
  getTripAnalytics: (tripId) => {
    return apiClient.get(`/api/trips/${tripId}/expenses/analytics`);
  }
};

/**
 * User API functions
 */
export const UserApi = {
  // Get user by email
  getUserByEmail: async (email) => {
    return apiClient.get(`/user/${email}`);
  },
  
  // Update or create user profile
  updateUserProfile: async (email, userData) => {
    return apiClient.put(`/user/${email}`, userData);
  }
};

/**
 * Health check
 */
export const HealthApi = {
  checkHealth: async () => {
    return apiClient.get('/health');
  }
};

export default {
  GetPlaceDetails,
  getPhotoUrl,
  TripApi,
  ExpenseApi,
  UserApi,
  HealthApi
};
