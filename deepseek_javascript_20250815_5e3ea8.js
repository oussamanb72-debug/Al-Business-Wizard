import { apiService } from '../api/api.js';
import { showNotification } from '../components/ui/notifications.js';
import { renderChart } from '../components/charts/chartRenderer.js';

class MarketingWidgets {
  constructor() {
    this.initCampaignCreator();
    this.initAutomationWorkflow();
    this.loadCampaignAnalytics();
    this.setupEventListeners();
  }

  initCampaignCreator() {
    const form = document.getElementById('campaign-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(form);
      const campaignData = {
        name: formData.get('campaign-name'),
        type: formData.get('campaign-type'),
        budget: parseFloat(formData.get('budget')),
        startDate: formData.get('start-date'),
        endDate: formData.get('end-date'),
        targetAudience: formData.get('target-audience'),
        objectives: formData.getAll('objectives'),
        content: formData.get('content')
      };
      
      try {
        this.showLoading('campaign-creator', 'Creating campaign...');
        
        const result = await apiService.createCampaign(campaignData);
        
        showNotification('Campaign created successfully!', 'success');
        this.addCampaignToUI(result);
        form.reset();
      } catch (error) {
        showNotification(error.message || 'Failed to create campaign', 'error');
      } finally {
        this.hideLoading('campaign-creator');
      }
    });
  }

  addCampaignToUI(campaign) {
    const campaignsList = document.getElementById('campaigns-list');
    if (!campaignsList) return;
    
    const campaignElement = document.createElement('div');
    campaignElement.className = 'campaign-card';
    campaignElement.innerHTML = `
      <h4>${campaign.name}</h4>
      <p><strong>Type:</strong> ${campaign.type}</p>
      <p><strong>Budget:</strong> $${campaign.budget}</p>
      <p><strong>Status:</strong> <span class="status-badge ${campaign.status.toLowerCase()}">${campaign.status}</span></p>
      <button class="view-analytics" data-campaign-id="${campaign.id}">View Analytics</button>
    `;
    
    campaignsList.appendChild(campaignElement);
    
    // Add event listener to the new button
    campaignElement.querySelector('.view-analytics').addEventListener('click', (e) => {
      this.showCampaignAnalytics(e.target.dataset.campaignId);
    });
  }

  async loadCampaignAnalytics() {
    try {
      const campaigns = await apiService.request('/marketing/campaigns');
      
      // Render campaign performance chart
      this.renderPerformanceChart(campaigns);
      
      // Update KPI metrics
      this.updateKPIMetrics(campaigns);
    } catch (error) {
      console.error('Failed to load campaign analytics:', error);
    }
  }

  renderPerformanceChart(campaigns) {
    const labels = campaigns.map(c => c.name);
    const budgets = campaigns.map(c => c.budget);
    const performances = campaigns.map(c => c.performance || Math.random() * 100);
    
    renderChart('campaign-performance-chart', {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Budget ($)',
            data: budgets,
            backgroundColor: 'rgba(54, 162, 235, 0.5)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1
          },
          {
            label: 'Performance (%)',
            data: performances,
            backgroundColor: 'rgba(75, 192, 192, 0.5)',
            borderColor: 'rgba(75, 192, 192, 1)',
            borderWidth: 1,
            type: 'line',
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Budget ($)'
            }
          },
          y1: {
            beginAtZero: true,
            position: 'right',
            title: {
              display: true,
              text: 'Performance (%)'
            },
            grid: {
              drawOnChartArea: false
            }
          }
        }
      }
    });
  }

  updateKPIMetrics(campaigns) {
    const totalBudget = campaigns.reduce((sum, c) => sum + c.budget, 0);
    const avgPerformance = campaigns.reduce((sum, c) => sum + (c.performance || 0), 0) / campaigns.length;
    const activeCampaigns = campaigns.filter(c => c.status === 'Active').length;
    
    document.getElementById('total-budget').textContent = `$${totalBudget.toLocaleString()}`;
    document.getElementById('avg-performance').textContent = `${avgPerformance.toFixed(1)}%`;
    document.getElementById('active-campaigns-count').textContent = activeCampaigns;
    
    // Update performance progress bars
    document.querySelectorAll('.kpi-progress').forEach(progress => {
      const metric = progress.dataset.metric;
      let value = 0;
      
      if (metric === 'performance') {
        value = avgPerformance;
      } else if (metric === 'budget-utilization') {
        value = (totalBudget / 10000) * 100; // Assuming max budget is 10,000 for demo
      }
      
      progress.style.width = `${value}%`;
      progress.setAttribute('aria-valuenow', value);
      progress.textContent = `${value.toFixed(1)}%`;
    });
  }

  async showCampaignAnalytics(campaignId) {
    try {
      this.showLoading('analytics-modal', 'Loading campaign data...');
      
      const analytics = await apiService.getCampaignAnalytics(campaignId);
      
      // Update modal content
      document.getElementById('analytics-modal-title').textContent = `Analytics: ${analytics.campaign.name}`;
      
      // Render detailed charts
      this.renderCampaignDetails(analytics);
      
      // Show modal
      document.getElementById('analytics-modal').classList.add('show');
    } catch (error) {
      showNotification(error.message || 'Failed to load campaign analytics', 'error');
    } finally {
      this.hideLoading('analytics-modal');
    }
  }

  renderCampaignDetails(analytics) {
    // Engagement chart
    renderChart('engagement-chart', {
      type: 'line',
      data: {
        labels: analytics.engagement.labels,
        datasets: [{
          label: 'Engagement Rate',
          data: analytics.engagement.values,
          borderColor: 'rgb(75, 192, 192)',
          tension: 0.1
        }]
      }
    });
    
    // Demographic chart
    renderChart('demographic-chart', {
      type: 'pie',
      data: {
        labels: analytics.demographics.labels,
        datasets: [{
          label: 'Audience Demographics',
          data: analytics.demographics.values,
          backgroundColor: [
            'rgb(255, 99, 132)',
            'rgb(54, 162, 235)',
            'rgb(255, 205, 86)',
            'rgb(75, 192, 192)'
          ]
        }]
      }
    });
    
    // Update metrics
    document.getElementById('impressions').textContent = analytics.metrics.impressions.toLocaleString();
    document.getElementById('clicks').textContent = analytics.metrics.clicks.toLocaleString();
    document.getElementById('ctr').textContent = `${analytics.metrics.ctr}%`;
    document.getElementById('conversions').textContent = analytics.metrics.conversions.toLocaleString();
  }

  initAutomationWorkflow() {
    const workflowContainer = document.getElementById('automation-workflow');
    if (!workflowContainer) return;
    
    // Initialize workflow steps
    const steps = [
      { id: 'trigger', title: 'Trigger', type: 'start' },
      { id: 'filter', title: 'Filter', type: 'action' },
      { id: 'action', title: 'Action', type: 'action' },
      { id: 'notification', title: 'Notification', type: 'end' }
    ];
    
    steps.forEach(step => {
      const stepElement = document.createElement('div');
      stepElement.className = `workflow-step ${step.type}`;
      stepElement.dataset.stepId = step.id;
      stepElement.innerHTML = `
        <div class="step-handle"></div>
        <div class="step-content">${step.title}</div>
      `;
      workflowContainer.appendChild(stepElement);
    });
    
    // Initialize connections between steps
    this.connectWorkflowSteps();
  }

  connectWorkflowSteps() {
    // In a real implementation, this would use a library like jsPlumb
    // For now, we'll just add some mock connections
    const steps = document.querySelectorAll('.workflow-step');
    
    steps.forEach((step, index) => {
      if (index < steps.length - 1) {
        const connector = document.createElement('div');
        connector.className = 'workflow-connector';
        step.appendChild(connector);
      }
    });
  }

  setupEventListeners() {
    // Close analytics modal
    document.getElementById('close-analytics-modal').addEventListener('click', () => {
      document.getElementById('analytics-modal').classList.remove('show');
    });
    
    // Add new workflow step
    document.getElementById('add-workflow-step').addEventListener('click', () => {
      this.addWorkflowStep();
    });
    
    // Save workflow
    document.getElementById('save-workflow').addEventListener('click', () => {
      this.saveWorkflow();
    });
  }

  addWorkflowStep() {
    const stepId = `step-${Date.now()}`;
    const workflowContainer = document.getElementById('automation-workflow');
    
    const stepElement = document.createElement('div');
    stepElement.className = 'workflow-step action';
    stepElement.dataset.stepId = stepId;
    stepElement.innerHTML = `
      <div class="step-handle"></div>
      <div class="step-content">
        <select class="step-type">
          <option value="action">Action</option>
          <option value="condition">Condition</option>
          <option value="delay">Delay</option>
        </select>
        <input type="text" class="step-name" placeholder="Step name">
      </div>
      <button class="delete-step">×</button>
    `;
    
    workflowContainer.appendChild(stepElement);
    
    // Add delete handler
    stepElement.querySelector('.delete-step').addEventListener('click', () => {
      workflowContainer.removeChild(stepElement);
    });
    
    // Reinitialize connections
    this.connectWorkflowSteps();
  }

  saveWorkflow() {
    const steps = Array.from(document.querySelectorAll('.workflow-step')).map(step => {
      return {
        id: step.dataset.stepId,
        type: step.classList.contains('start') ? 'start' : 
              step.classList.contains('end') ? 'end' : 'action',
        name: step.querySelector('.step-name')?.value || step.querySelector('.step-content').textContent
      };
    });
    
    showNotification('Workflow saved successfully!', 'success');
    console.log('Saved workflow steps:', steps);
    // In a real implementation, this would send to the API
  }

  showLoading(elementId, message) {
    const element = document.getElementById(elementId);
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'loading-overlay';
    loadingDiv.innerHTML = `
      <div class="spinner"></div>
      <p>${message}</p>
    `;
    element.appendChild(loadingDiv);
    element.classList.add('loading');
  }

  hideLoading(elementId) {
    const element = document.getElementById(elementId);
    const loadingDiv = element.querySelector('.loading-overlay');
    if (loadingDiv) {
      element.removeChild(loadingDiv);
    }
    element.classList.remove('loading');
  }
}

export function initMarketingWidgets() {
  if (document.getElementById('marketing-widgets-section')) {
    new MarketingWidgets();
  }
}