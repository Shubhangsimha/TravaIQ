/**
 * TravaIQ Professional Logging System
 * Provides structured logging with different levels and consistent formatting
 */

class Logger {
  constructor() {
    this.appName = 'TravaIQ';
    this.version = '1.0.0';
    this.isDevelopment = process.env.NODE_ENV === 'development';
    this.isProduction = process.env.NODE_ENV === 'production';
    
    // Initialize session ID for tracking user sessions
    this.sessionId = this.generateSessionId();
    
    // Log levels
    this.levels = {
      DEBUG: 0,
      INFO: 1,
      WARN: 2,
      ERROR: 3,
      CRITICAL: 4
    };
    
    // Current log level (can be configured)
    this.currentLevel = this.isDevelopment ? this.levels.DEBUG : this.levels.INFO;
    
    this.info('🚀 TravaIQ Logger initialized', {
      sessionId: this.sessionId,
      environment: process.env.NODE_ENV,
      version: this.version,
      timestamp: new Date().toISOString()
    });
  }
  
  generateSessionId() {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
  
  formatMessage(level, message, context = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      sessionId: this.sessionId,
      app: this.appName,
      version: this.version,
      message,
      context,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Server',
      url: typeof window !== 'undefined' ? window.location.href : 'N/A'
    };
    
    return logEntry;
  }
  
  shouldLog(level) {
    return this.levels[level] >= this.currentLevel;
  }
  
  log(level, message, context = {}) {
    if (!this.shouldLog(level)) return;
    
    const formattedLog = this.formatMessage(level, message, context);
    const consoleMessage = `[${formattedLog.timestamp}] ${level} ${this.appName}: ${message}`;
    
    switch (level) {
      case 'DEBUG':
        console.debug(consoleMessage, formattedLog.context);
        break;
      case 'INFO':
        console.info(consoleMessage, formattedLog.context);
        break;
      case 'WARN':
        console.warn(consoleMessage, formattedLog.context);
        break;
      case 'ERROR':
      case 'CRITICAL':
        console.error(consoleMessage, formattedLog.context);
        // In production, you might want to send critical errors to a monitoring service
        if (this.isProduction && level === 'CRITICAL') {
          this.sendToMonitoringService(formattedLog);
        }
        break;
      default:
        console.log(consoleMessage, formattedLog.context);
    }
    
    // Store logs in session storage for debugging (development only)
    if (this.isDevelopment && typeof window !== 'undefined') {
      this.storeLogInSession(formattedLog);
    }
  }
  
  debug(message, context = {}) {
    this.log('DEBUG', message, context);
  }
  
  info(message, context = {}) {
    this.log('INFO', message, context);
  }
  
  warn(message, context = {}) {
    this.log('WARN', message, context);
  }
  
  error(message, context = {}) {
    this.log('ERROR', message, context);
  }
  
  critical(message, context = {}) {
    this.log('CRITICAL', message, context);
  }
  
  // Specialized logging methods for different contexts
  
  apiCall(method, url, params = {}, response = null, duration = null) {
    this.info(`API ${method} ${url}`, {
      method,
      url,
      params: this.sanitizeParams(params),
      responseStatus: response?.status,
      responseSize: response?.data ? JSON.stringify(response.data).length : 0,
      duration: duration ? `${duration}ms` : null
    });
  }
  
  apiError(method, url, error, params = {}) {
    this.error(`API ${method} ${url} Failed`, {
      method,
      url,
      params: this.sanitizeParams(params),
      error: {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        code: error.code,
        stack: this.isDevelopment ? error.stack : undefined
      }
    });
  }
  
  userAction(action, details = {}) {
    this.info(`User Action: ${action}`, {
      action,
      details,
      userId: details.userId || 'anonymous',
      timestamp: new Date().toISOString()
    });
  }
  
  componentLifecycle(componentName, lifecycle, props = {}) {
    this.debug(`Component ${componentName} - ${lifecycle}`, {
      component: componentName,
      lifecycle,
      props: this.sanitizeProps(props)
    });
  }
  
  stateChange(componentName, oldState, newState) {
    this.debug(`State Change: ${componentName}`, {
      component: componentName,
      oldState,
      newState,
      changes: this.getStateChanges(oldState, newState)
    });
  }
  
  performance(operation, duration, details = {}) {
    const level = duration > 3000 ? 'WARN' : 'INFO';
    this.log(level, `Performance: ${operation} took ${duration}ms`, {
      operation,
      duration,
      details,
      performanceClassification: this.classifyPerformance(duration)
    });
  }
  
  aiInteraction(provider, model, prompt, response, duration, tokens = null) {
    this.info(`AI Interaction: ${provider}/${model}`, {
      provider,
      model,
      promptLength: prompt ? prompt.length : 0,
      responseLength: response ? JSON.stringify(response).length : 0,
      duration: `${duration}ms`,
      tokens,
      timestamp: new Date().toISOString()
    });
  }
  
  // Utility methods
  
  sanitizeParams(params) {
    const sensitiveKeys = ['password', 'token', 'key', 'secret', 'apikey'];
    const sanitized = { ...params };
    
    for (const key of Object.keys(sanitized)) {
      if (sensitiveKeys.some(sensitive => key.toLowerCase().includes(sensitive))) {
        sanitized[key] = '[REDACTED]';
      }
    }
    
    return sanitized;
  }
  
  sanitizeProps(props) {
    if (!props || typeof props !== 'object') return props;
    
    const sanitized = { ...props };
    delete sanitized.children; // Remove children to reduce noise
    
    return this.sanitizeParams(sanitized);
  }
  
  getStateChanges(oldState, newState) {
    if (!oldState || !newState) return {};
    
    const changes = {};
    const allKeys = new Set([...Object.keys(oldState), ...Object.keys(newState)]);
    
    for (const key of allKeys) {
      if (oldState[key] !== newState[key]) {
        changes[key] = {
          from: oldState[key],
          to: newState[key]
        };
      }
    }
    
    return changes;
  }
  
  classifyPerformance(duration) {
    if (duration < 100) return 'excellent';
    if (duration < 500) return 'good';
    if (duration < 1000) return 'acceptable';
    if (duration < 3000) return 'slow';
    return 'very_slow';
  }
  
  storeLogInSession(logEntry) {
    try {
      const logs = JSON.parse(sessionStorage.getItem('tripMavenLogs') || '[]');
      logs.push(logEntry);
      
      // Keep only last 1000 logs to prevent memory issues
      if (logs.length > 1000) {
        logs.splice(0, logs.length - 1000);
      }
      
      sessionStorage.setItem('tripMavenLogs', JSON.stringify(logs));
    } catch (error) {
      console.warn('Failed to store log in session storage:', error);
    }
  }
  
  sendToMonitoringService(logEntry) {
    // In a real application, you would send critical errors to a monitoring service
    // like Sentry, LogRocket, or your custom error tracking system
    console.error('CRITICAL ERROR - Would send to monitoring service:', logEntry);
  }
  
  // Method to export logs for debugging
  exportLogs() {
    if (typeof window === 'undefined') return null;
    
    try {
      const logs = JSON.parse(sessionStorage.getItem('tripMavenLogs') || '[]');
      return logs;
    } catch (error) {
      this.error('Failed to export logs', { error: error.message });
      return null;
    }
  }
  
  // Method to clear logs
  clearLogs() {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('tripMavenLogs');
      this.info('Logs cleared from session storage');
    }
  }
}

// Create and export singleton instance
const logger = new Logger();

export default logger;

// Export individual methods for convenience
export const {
  debug,
  info,
  warn,
  error,
  critical,
  apiCall,
  apiError,
  userAction,
  componentLifecycle,
  stateChange,
  performance,
  aiInteraction,
  exportLogs,
  clearLogs
} = logger;