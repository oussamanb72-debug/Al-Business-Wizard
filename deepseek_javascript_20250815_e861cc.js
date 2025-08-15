import Chart from 'chart.js/auto';

export function renderChart(canvasId, config) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  
  // Destroy existing chart if it exists
  if (canvas.chart) {
    canvas.chart.destroy();
  }
  
  // Create new chart
  const ctx = canvas.getContext('2d');
  canvas.chart = new Chart(ctx, config);
  
  return canvas.chart;
}

export function updateChart(canvasId, newData) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !canvas.chart) return;
  
  const chart = canvas.chart;
  
  if (newData.labels) {
    chart.data.labels = newData.labels;
  }
  
  if (newData.datasets) {
    chart.data.datasets = newData.datasets;
  }
  
  chart.update();
}

export function initRealTimeCharts() {
  // Initialize any real-time updating charts
  const realTimeCharts = document.querySelectorAll('[data-real-time="true"]');
  
  realTimeCharts.forEach(chartElement => {
    const chartId = chartElement.id;
    const dataUrl = chartElement.dataset.source;
    
    if (chartId && dataUrl) {
      this.loadAndRenderRealTimeChart(chartId, dataUrl);
    }
  });
}

export async function loadAndRenderRealTimeChart(chartId, dataUrl) {
  try {
    const response = await fetch(dataUrl);
    const data = await response.json();
    
    renderChart(chartId, {
      type: data.type || 'line',
      data: {
        labels: data.labels,
        datasets: data.datasets
      },
      options: data.options || {}
    });
    
    // Set up periodic refresh if needed
    if (data.refreshInterval) {
      setInterval(() => {
        this.refreshChartData(chartId, dataUrl);
      }, data.refreshInterval * 1000);
    }
  } catch (error) {
    console.error(`Failed to load chart data for ${chartId}:`, error);
  }
}

export async function refreshChartData(chartId, dataUrl) {
  try {
    const response = await fetch(dataUrl);
    const data = await response.json();
    
    updateChart(chartId, {
      labels: data.labels,
      datasets: data.datasets
    });
  } catch (error) {
    console.error(`Failed to refresh chart data for ${chartId}:`, error);
  }
}