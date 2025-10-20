/**
 * TravaIQ Performance Monitoring Utility
 * Tracks page loads, user interactions, API calls, and component rendering
 */

import logger from './logger';

class PerformanceMonitor {
  constructor() {
    this.marks = new Map();
    this.measures = new Map();
    this.vitals = {
      fcp: null, // First Contentful Paint
      lcp: null, // Largest Contentful Paint
      fid: null, // First Input Delay
      cls: null  // Cumulative Layout Shift
    };
    
    this.thresholds = {
      pageLoad: 3000,    // 3 seconds
      apiCall: 5000,     // 5 seconds
      userAction: 100,   // 100ms
      rendering: 16      // 16ms (60fps)
    };
    
    this.initializeWebVitals();
    this.initializePerformanceObserver();
    
    logger.info('Performance Monitor initialized', {
      supported: {
        performance: !!window.performance,
        observer: !!window.PerformanceObserver,
        navigation: !!window.performance?.navigation,
        timing: !!window.performance?.timing
      }
    });
  }
  
  initializeWebVitals() {
    // Monitor Core Web Vitals if supported
    if ('PerformanceObserver' in window) {
      // First Contentful Paint
      try {
        const fcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const fcpEntry = entries.find(entry => entry.name === 'first-contentful-paint');
          if (fcpEntry) {
            this.vitals.fcp = fcpEntry.startTime;
            logger.performance('First Contentful Paint', fcpEntry.startTime, {
              metric: 'FCP',
              classification: this.classifyFCP(fcpEntry.startTime)
            });
          }
        });
        fcpObserver.observe({ entryTypes: ['paint'] });
      } catch (e) {
        logger.debug('FCP observer not supported', { error: e.message });
      }
      
      // Largest Contentful Paint
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          if (lastEntry) {
            this.vitals.lcp = lastEntry.startTime;
            logger.performance('Largest Contentful Paint', lastEntry.startTime, {
              metric: 'LCP',
              classification: this.classifyLCP(lastEntry.startTime),
              element: lastEntry.element?.tagName
            });
          }
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (e) {
        logger.debug('LCP observer not supported', { error: e.message });
      }
      
      // First Input Delay
      try {
        const fidObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(entry => {
            if (entry.processingStart && entry.startTime) {
              const fid = entry.processingStart - entry.startTime;
              this.vitals.fid = fid;
              logger.performance('First Input Delay', fid, {
                metric: 'FID',
                classification: this.classifyFID(fid),
                eventType: entry.name
              });
            }
          });
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
      } catch (e) {
        logger.debug('FID observer not supported', { error: e.message });
      }
      
      // Cumulative Layout Shift
      try {
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(entry => {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          });
          this.vitals.cls = clsValue;
          logger.performance('Cumulative Layout Shift', clsValue, {
            metric: 'CLS',
            classification: this.classifyCLS(clsValue)
          });
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (e) {
        logger.debug('CLS observer not supported', { error: e.message });
      }
    }
  }
  
  initializePerformanceObserver() {
    if ('PerformanceObserver' in window) {
      try {
        // Monitor long tasks (blocking the main thread for >50ms)
        const longTaskObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(entry => {
            logger.warn('Long task detected', entry.duration, {
              metric: 'LongTask',
              duration: entry.duration,
              startTime: entry.startTime,
              attribution: entry.attribution?.[0]?.name
            });
          });
        });
        longTaskObserver.observe({ entryTypes: ['longtask'] });
      } catch (e) {
        logger.debug('Long task observer not supported', { error: e.message });
      }
    }
  }
  
  // Performance timing utilities
  startTiming(name) {
    const markName = `${name}-start`;
    if (window.performance && window.performance.mark) {
      performance.mark(markName);
    }
    this.marks.set(name, Date.now());
    
    logger.debug('Performance timing started', {
      operation: name,
      timestamp: Date.now()
    });
    
    return name;
  }
  
  endTiming(name) {
    const startTime = this.marks.get(name);
    if (!startTime) {
      logger.warn('Performance timing not found', { operation: name });
      return null;
    }
    
    const duration = Date.now() - startTime;
    this.marks.delete(name);
    
    if (window.performance && window.performance.mark && window.performance.measure) {
      const endMarkName = `${name}-end`;
      const measureName = `${name}-duration`;
      
      try {
        performance.mark(endMarkName);
        performance.measure(measureName, `${name}-start`, endMarkName);
        
        // Clean up marks
        performance.clearMarks(`${name}-start`);
        performance.clearMarks(endMarkName);
      } catch (e) {
        logger.debug('Performance measurement failed', { 
          operation: name, 
          error: e.message 
        });
      }
    }
    
    this.measures.set(name, duration);
    
    // Log with appropriate level based on duration
    const threshold = this.getThreshold(name);
    const level = duration > threshold ? 'warn' : 'info';
    
    logger[level](`Performance: ${name} completed`, duration, {
      operation: name,
      duration,
      threshold,
      classification: this.classifyPerformance(duration, threshold)
    });
    
    return duration;
  }
  
  // Measure component rendering time
  measureComponent(componentName, renderFn) {
    const timingName = `component-${componentName}`;
    this.startTiming(timingName);
    
    try {
      const result = renderFn();
      this.endTiming(timingName);
      return result;
    } catch (error) {
      this.endTiming(timingName);
      logger.error(`Component ${componentName} render failed`, 0, {
        component: componentName,
        error: error.message
      });
      throw error;
    }
  }
  
  // Measure async operations
  async measureAsync(operationName, asyncFn) {
    const timingName = `async-${operationName}`;
    this.startTiming(timingName);
    
    try {
      const result = await asyncFn();
      this.endTiming(timingName);
      return result;
    } catch (error) {
      this.endTiming(timingName);
      logger.error(`Async operation ${operationName} failed`, 0, {
        operation: operationName,
        error: error.message
      });
      throw error;
    }
  }
  
  // Monitor page load performance
  measurePageLoad() {
    if (!window.performance || !window.performance.timing) {
      logger.warn('Performance timing API not supported');
      return null;
    }
    
    const timing = performance.timing;
    const navigation = performance.navigation;
    
    // Wait for load event
    if (document.readyState === 'complete') {
      this.calculatePageMetrics(timing, navigation);
    } else {
      window.addEventListener('load', () => {
        setTimeout(() => this.calculatePageMetrics(timing, navigation), 0);
      });
    }
  }
  
  calculatePageMetrics(timing, navigation) {
    const metrics = {
      // Navigation timing
      redirectTime: timing.redirectEnd - timing.redirectStart,
      dnsTime: timing.domainLookupEnd - timing.domainLookupStart,
      connectionTime: timing.connectEnd - timing.connectStart,
      tlsTime: timing.connectEnd - timing.secureConnectionStart,
      requestTime: timing.responseStart - timing.requestStart,
      responseTime: timing.responseEnd - timing.responseStart,
      
      // Page load timing
      domParseTime: timing.domInteractive - timing.domLoading,
      domContentLoadedTime: timing.domContentLoadedEventEnd - timing.domContentLoadedEventStart,
      loadEventTime: timing.loadEventEnd - timing.loadEventStart,
      
      // Overall metrics
      totalTime: timing.loadEventEnd - timing.navigationStart,
      domReadyTime: timing.domContentLoadedEventEnd - timing.navigationStart,
      pageLoadTime: timing.loadEventEnd - timing.navigationStart,
      
      // Navigation type
      navigationType: this.getNavigationType(navigation.type),
      redirectCount: navigation.redirectCount
    };
    
    logger.performance('Page Load Complete', metrics.totalTime, {
      metric: 'PageLoad',
      ...metrics,
      classification: this.classifyPageLoad(metrics.totalTime)
    });
    
    // Check for performance issues
    this.analyzePagePerformance(metrics);
    
    return metrics;
  }
  
  analyzePagePerformance(metrics) {
    const issues = [];
    
    if (metrics.dnsTime > 200) {
      issues.push({ type: 'dns', time: metrics.dnsTime, threshold: 200 });
    }
    
    if (metrics.connectionTime > 500) {
      issues.push({ type: 'connection', time: metrics.connectionTime, threshold: 500 });
    }
    
    if (metrics.requestTime > 1000) {
      issues.push({ type: 'request', time: metrics.requestTime, threshold: 1000 });
    }
    
    if (metrics.domParseTime > 1000) {
      issues.push({ type: 'dom_parse', time: metrics.domParseTime, threshold: 1000 });
    }
    
    if (metrics.totalTime > this.thresholds.pageLoad) {
      issues.push({ 
        type: 'page_load', 
        time: metrics.totalTime, 
        threshold: this.thresholds.pageLoad 
      });
    }
    
    if (issues.length > 0) {
      logger.warn('Performance issues detected', 0, {
        issues,
        totalTime: metrics.totalTime,
        suggestion: 'Consider optimizing slow operations'
      });
    }
  }
  
  // Get metrics summary
  getMetrics() {
    return {
      vitals: this.vitals,
      measures: Object.fromEntries(this.measures),
      timing: window.performance?.timing ? {
        navigationStart: performance.timing.navigationStart,
        loadComplete: performance.timing.loadEventEnd,
        totalTime: performance.timing.loadEventEnd - performance.timing.navigationStart
      } : null
    };
  }
  
  // Classification helpers
  classifyFCP(time) {
    if (time <= 1800) return 'good';
    if (time <= 3000) return 'needs_improvement';
    return 'poor';
  }
  
  classifyLCP(time) {
    if (time <= 2500) return 'good';
    if (time <= 4000) return 'needs_improvement';
    return 'poor';
  }
  
  classifyFID(time) {
    if (time <= 100) return 'good';
    if (time <= 300) return 'needs_improvement';
    return 'poor';
  }
  
  classifyCLS(value) {
    if (value <= 0.1) return 'good';
    if (value <= 0.25) return 'needs_improvement';
    return 'poor';
  }
  
  classifyPageLoad(time) {
    if (time <= 1000) return 'excellent';
    if (time <= 3000) return 'good';
    if (time <= 5000) return 'acceptable';
    return 'poor';
  }
  
  classifyPerformance(duration, threshold) {
    if (duration <= threshold * 0.5) return 'excellent';
    if (duration <= threshold * 0.8) return 'good';
    if (duration <= threshold) return 'acceptable';
    return 'poor';
  }
  
  getThreshold(operationName) {
    if (operationName.includes('api') || operationName.includes('request')) {
      return this.thresholds.apiCall;
    }
    if (operationName.includes('component') || operationName.includes('render')) {
      return this.thresholds.rendering;
    }
    if (operationName.includes('user') || operationName.includes('action')) {
      return this.thresholds.userAction;
    }
    return this.thresholds.pageLoad;
  }
  
  getNavigationType(type) {
    const types = {
      0: 'navigate',
      1: 'reload',
      2: 'back_forward',
      255: 'reserved'
    };
    return types[type] || 'unknown';
  }
}

// Create and export singleton instance
const performanceMonitor = new PerformanceMonitor();

// Start page load monitoring
if (typeof window !== 'undefined') {
  performanceMonitor.measurePageLoad();
}

export default performanceMonitor;

// Export convenient methods
export const {
  startTiming,
  endTiming,
  measureComponent,
  measureAsync,
  getMetrics
} = performanceMonitor;