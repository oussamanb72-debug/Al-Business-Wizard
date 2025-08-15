import { initAuth } from './auth/auth.js';
import { initDashboard } from './components/dashboard/dashboard.js';
import { initAIWidgets } from './components/widgets/aiWidgets.js';
import { initDesignWidgets } from './components/widgets/designWidgets.js';
import { initMarketingWidgets } from './components/widgets/marketingWidgets.js';
import { setupThemeToggle } from './utils/helpers.js';
import { connectWebSocket } from './api/websocket.js';

class AIBusinessWizard {
  constructor() {
    this.initApp();
  }

  async initApp() {
    // Initialize authentication
    await initAuth();
    
    // Initialize UI components
    this.initUI();
    
    // Initialize WebSocket for real-time updates
    connectWebSocket();
    
    // Setup theme toggle
    setupThemeToggle();
    
    console.log('AI Business Wizard initialized');
  }

  initUI() {
    // Initialize all UI components
    initDashboard();
    initAIWidgets();
    initDesignWidgets();
    initMarketingWidgets();
    
    // Setup global event listeners
    this.setupGlobalListeners();
  }

  setupGlobalListeners() {
    // Handle global click events for analytics
    document.addEventListener('click', this.trackUserInteraction);
    
    // Setup performance metrics
    this.setupPerformanceMonitoring();
  }

  trackUserInteraction(event) {
    // Send interaction data to analytics API
    // Implemented in analytics module
  }

  setupPerformanceMonitoring() {
    // Track page load performance
    window.addEventListener('load', () => {
      const timing = performance.timing;
      const loadTime = timing.loadEventEnd - timing.navigationStart;
      console.log(`Page loaded in ${loadTime}ms`);
      
      // Send to analytics API
    });
  }
}

// Initialize the application
new AIBusinessWizard();