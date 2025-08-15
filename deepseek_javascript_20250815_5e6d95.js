const API_BASE_URL = 'https://api.aibusinesswizard.com/v1';

class ApiService {
  constructor() {
    this.cache = new Map();
  }

  async request(endpoint, method = 'GET', data = null, headers = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const cacheKey = `${method}:${url}`;
    
    // Check cache for GET requests
    if (method === 'GET' && this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const config = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('jwt')}`,
        ...headers
      }
    };

    if (data) {
      config.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'API request failed');
      }

      const result = await response.json();
      
      // Cache GET responses
      if (method === 'GET') {
        this.cache.set(cacheKey, result);
      }
      
      return result;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Auth endpoints
  async login(email, password) {
    return this.request('/auth/login', 'POST', { email, password });
  }

  async register(userData) {
    return this.request('/auth/register', 'POST', userData);
  }

  // AI Content endpoints
  async generateContent(prompt, options = {}) {
    return this.request('/ai/generate', 'POST', { prompt, ...options });
  }

  async getContentHistory() {
    return this.request('/ai/history');
  }

  // Design endpoints
  async generateDesign(params) {
    return this.request('/design/generate', 'POST', params);
  }

  // Marketing endpoints
  async createCampaign(campaignData) {
    return this.request('/marketing/campaigns', 'POST', campaignData);
  }

  async getCampaignAnalytics(campaignId) {
    return this.request(`/marketing/campaigns/${campaignId}/analytics`);
  }

  // Analytics endpoints
  async getUserAnalytics() {
    return this.request('/analytics/user');
  }

  async getPlatformAnalytics() {
    return this.request('/analytics/platform');
  }
}

export const apiService = new ApiService();