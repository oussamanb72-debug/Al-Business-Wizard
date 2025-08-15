import { apiService } from '../api/api.js';
import { showNotification } from '../components/ui/notifications.js';
import interact from 'interactjs';

class DesignWidgets {
  constructor() {
    this.initDragAndDrop();
    this.initDesignGenerator();
    this.initBrandSettings();
    this.setupExportHandlers();
  }

  initDragAndDrop() {
    interact('.design-element')
      .draggable({
        inertia: true,
        modifiers: [
          interact.modifiers.restrictRect({
            restriction: 'parent',
            endOnly: true
          })
        ],
        autoScroll: true,
        listeners: {
          move: this.dragMoveListener
        }
      })
      .resizable({
        edges: { left: true, right: true, bottom: true, top: true },
        listeners: {
          move: this.resizeListener
        },
        modifiers: [
          interact.modifiers.aspectRatio({
            ratio: 'preserve'
          })
        ]
      });
  }

  dragMoveListener(event) {
    const target = event.target;
    const x = (parseFloat(target.getAttribute('data-x')) || 0) + event.dx;
    const y = (parseFloat(target.getAttribute('data-y')) || 0) + event.dy;

    target.style.transform = `translate(${x}px, ${y}px)`;
    target.setAttribute('data-x', x);
    target.setAttribute('data-y', y);
  }

  resizeListener(event) {
    const target = event.target;
    let x = (parseFloat(target.getAttribute('data-x')) || 0);
    let y = (parseFloat(target.getAttribute('data-y')) || 0;

    target.style.width = `${event.rect.width}px`;
    target.style.height = `${event.rect.height}px`;

    x += event.deltaRect.left;
    y += event.deltaRect.top;

    target.style.transform = `translate(${x}px, ${y}px)`;
    target.setAttribute('data-x', x);
    target.setAttribute('data-y', y);
  }

  initDesignGenerator() {
    const form = document.getElementById('design-generator-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(form);
      const designType = formData.get('design-type');
      const theme = formData.get('theme');
      const colors = formData.getAll('colors');
      
      try {
        this.showLoading('design-generator', 'Generating design...');
        
        const result = await apiService.generateDesign({
          type: designType,
          theme,
          colors,
          brand: this.getBrandSettings()
        });
        
        this.displayGeneratedDesign(result);
        showNotification('Design generated successfully!', 'success');
      } catch (error) {
        showNotification(error.message || 'Failed to generate design', 'error');
      } finally {
        this.hideLoading('design-generator');
      }
    });
  }

  displayGeneratedDesign(design) {
    const canvas = document.getElementById('design-canvas');
    canvas.innerHTML = '';
    
    // In a real implementation, this would render the design
    // For now, we'll create a mock design
    design.elements.forEach(element => {
      const el = document.createElement('div');
      el.className = 'design-element';
      el.style.backgroundColor = element.color;
      el.style.width = `${element.width}px`;
      el.style.height = `${element.height}px`;
      el.style.left = `${element.x}px`;
      el.style.top = `${element.y}px`;
      el.innerHTML = element.text || '';
      canvas.appendChild(el);
    });
    
    // Reinitialize drag and drop for new elements
    this.initDragAndDrop();
  }

  initBrandSettings() {
    const brandForm = document.getElementById('brand-settings-form');
    if (!brandForm) return;
    
    // Load saved brand settings
    const savedSettings = localStorage.getItem('brandSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      Object.entries(settings).forEach(([key, value]) => {
        const input = brandForm.querySelector(`[name="${key}"]`);
        if (input) {
          input.value = value;
        }
      });
    }
    
    brandForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(brandForm);
      const settings = {
        primaryColor: formData.get('primary-color'),
        secondaryColor: formData.get('secondary-color'),
        font: formData.get('font'),
        logo: formData.get('logo-url'),
        brandName: formData.get('brand-name')
      };
      
      localStorage.setItem('brandSettings', JSON.stringify(settings));
      showNotification('Brand settings saved!', 'success');
    });
  }

  getBrandSettings() {
    const savedSettings = localStorage.getItem('brandSettings');
    return savedSettings ? JSON.parse(savedSettings) : {
      primaryColor: '#4F46E5',
      secondaryColor: '#10B981',
      font: 'Inter',
      logo: '',
      brandName: 'My Brand'
    };
  }

  setupExportHandlers() {
    document.getElementById('export-png').addEventListener('click', () => {
      this.exportDesign('png');
    });
    
    document.getElementById('export-jpg').addEventListener('click', () => {
      this.exportDesign('jpg');
    });
    
    document.getElementById('export-svg').addEventListener('click', () => {
      this.exportDesign('svg');
    });
  }

  exportDesign(format) {
    // In a real implementation, this would use html2canvas or similar
    showNotification(`Exporting design as ${format.toUpperCase()}...`, 'info');
    
    setTimeout(() => {
      showNotification(`Design exported as ${format.toUpperCase()}!`, 'success');
      
      // Mock download
      const link = document.createElement('a');
      link.download = `design.${format}`;
      link.href = '#';
      link.click();
    }, 1500);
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

export function initDesignWidgets() {
  if (document.getElementById('design-widgets-section')) {
    new DesignWidgets();
  }
}