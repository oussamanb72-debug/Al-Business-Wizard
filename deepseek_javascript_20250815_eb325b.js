import { apiService } from '../api/api.js';
import { renderChart } from '../components/charts/chartRenderer.js';
import { showNotification } from '../components/ui/notifications.js';
import { initDataTable } from '../components/ui/dataTable.js';

class Dashboard {
  constructor() {
    this.initDashboard();
  }

  async initDashboard() {
    await this.loadUserData();
    this.initCharts();
    this.initDataTables();
    this.setupEventListeners();
  }

  async loadUserData() {
    try {
      const [userData, analytics] = await Promise.all([
        apiService.request('/users/me'),
        apiService.getUserAnalytics()
      ]);
      
      this.renderUserProfile(userData);
      this.updateDashboardMetrics(analytics);
    } catch (error) {
      showNotification('Failed to load dashboard data', 'error');
      console.error(error);
    }
  }

  renderUserProfile(userData) {
    document.getElementById('user-name').textContent = userData.name;
    document.getElementById('user-email').textContent = userData.email;
    document.getElementById('user-plan').textContent = userData.plan || 'Starter';
    
    // Update avatar if available
    if (userData.avatar) {
      document.getElementById('user-avatar').src = userData.avatar;
    }
  }

  updateDashboardMetrics(analytics) {
    document.getElementById('total-content').textContent = analytics.totalContent;
    document.getElementById('active-campaigns').textContent = analytics.activeCampaigns;
    document.getElementById('completion-rate').textContent = `${analytics.completionRate}%`;
    
    // Update progress bars
    document.querySelectorAll('.progress-bar').forEach(bar => {
      const metric = bar.dataset.metric;
      if (analytics[metric]) {
        bar.style.width = `${analytics[metric]}%`;
        bar.setAttribute('aria-valuenow', analytics[metric]);
      }
    });
  }

  initCharts() {
    // Main performance chart
    renderChart('performance-chart', {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Content Generated',
          data: [12, 19, 3, 5, 2, 3],
          borderColor: 'rgb(75, 192, 192)',
          tension: 0.1
        }]
      }
    });

    // Campaign distribution chart
    renderChart('campaign-distribution', {
      type: 'doughnut',
      data: {
        labels: ['Social', 'Email', 'Ads', 'SEO'],
        datasets: [{
          label: 'Campaign Types',
          data: [30, 20, 15, 35],
          backgroundColor: [
            'rgb(255, 99, 132)',
            'rgb(54, 162, 235)',
            'rgb(255, 205, 86)',
            'rgb(75, 192, 192)'
          ]
        }]
      }
    });
  }

  initDataTables() {
    // Content history table
    initDataTable('content-history', {
      ajax: async () => {
        const data = await apiService.getContentHistory();
        return data.map(item => ({
          id: item.id,
          type: item.type,
          title: item.title,
          date: new Date(item.createdAt).toLocaleDateString(),
          status: item.status
        }));
      },
      columns: [
        { title: 'ID', data: 'id' },
        { title: 'Type', data: 'type' },
        { title: 'Title', data: 'title' },
        { title: 'Date', data: 'date' },
        { title: 'Status', data: 'status' }
      ]
    });

    // Campaigns table
    initDataTable('campaigns-table', {
      ajax: async () => {
        const data = await apiService.request('/marketing/campaigns');
        return data.map(campaign => ({
          id: campaign.id,
          name: campaign.name,
          type: campaign.type,
          budget: `$${campaign.budget}`,
          status: campaign.status
        }));
      },
      columns: [
        { title: 'ID', data: 'id' },
        { title: 'Name', data: 'name' },
        { title: 'Type', data: 'type' },
        { title: 'Budget', data: 'budget' },
        { title: 'Status', data: 'status' }
      ]
    });
  }

  setupEventListeners() {
    // Refresh dashboard data
    document.getElementById('refresh-dashboard').addEventListener('click', () => {
      this.loadUserData();
    });

    // Tab switching
    document.querySelectorAll('.dashboard-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const tabId = tab.dataset.tab;
        this.switchTab(tabId);
      });
    });
  }

  switchTab(tabId) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.remove('active');
    });
    
    // Deactivate all tabs
    document.querySelectorAll('.dashboard-tab').forEach(tab => {
      tab.classList.remove('active');
    });
    
    // Activate selected tab
    document.getElementById(tabId).classList.add('active');
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
  }
}

export function initDashboard() {
  if (document.getElementById('dashboard-page')) {
    new Dashboard();
  }
}