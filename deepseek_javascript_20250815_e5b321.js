import { apiService } from '../api/api.js';
import { showNotification } from '../components/ui/notifications.js';
import { initEditor } from '../components/ui/richEditor.js';

class AIWidgets {
  constructor() {
    this.initContentGenerator();
    this.initBlogEditor();
    this.initVideoGenerator();
  }

  initContentGenerator() {
    const form = document.getElementById('content-generator-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(form);
      const options = {
        audience: formData.get('audience'),
        tone: formData.get('tone'),
        industry: formData.get('industry'),
        goal: formData.get('goal')
      };
      
      const prompt = formData.get('prompt');
      
      try {
        this.showLoading('content-generator', 'Generating content...');
        
        const result = await apiService.generateContent(prompt, options);
        
        this.displayGeneratedContent(result.content);
        showNotification('Content generated successfully!', 'success');
      } catch (error) {
        showNotification(error.message || 'Failed to generate content', 'error');
      } finally {
        this.hideLoading('content-generator');
      }
    });
  }

  displayGeneratedContent(content) {
    const preview = document.getElementById('content-preview');
    preview.innerHTML = content;
    
    // Enable copy button
    document.getElementById('copy-content').addEventListener('click', () => {
      navigator.clipboard.writeText(content);
      showNotification('Content copied to clipboard!', 'success');
    });
    
    // Enable download button
    document.getElementById('download-content').addEventListener('click', () => {
      this.downloadAsFile(content, 'generated-content.txt');
    });
  }

  initBlogEditor() {
    const editorElement = document.getElementById('blog-editor');
    if (!editorElement) return;
    
    const editor = initEditor(editorElement, {
      placeholder: 'Start writing your blog post or generate content using AI...',
      tools: [
        'heading', 'bold', 'italic', 'link', 'bulletedList', 'numberedList',
        'blockQuote', 'imageUpload', 'mediaEmbed', 'undo', 'redo'
      ]
    });
    
    // Setup AI generation for blog
    document.getElementById('generate-blog').addEventListener('click', async () => {
      const topic = document.getElementById('blog-topic').value;
      if (!topic) {
        showNotification('Please enter a blog topic', 'warning');
        return;
      }
      
      try {
        this.showLoading('blog-generator', 'Generating blog post...');
        
        const result = await apiService.generateContent(
          `Write a comprehensive blog post about ${topic}`,
          { type: 'blog', length: 'long' }
        );
        
        editor.setData(result.content);
        showNotification('Blog post generated successfully!', 'success');
      } catch (error) {
        showNotification(error.message || 'Failed to generate blog post', 'error');
      } finally {
        this.hideLoading('blog-generator');
      }
    });
  }

  initVideoGenerator() {
    const form = document.getElementById('video-script-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(form);
      const scriptPrompt = formData.get('script-prompt');
      const videoStyle = formData.get('video-style');
      
      try {
        this.showLoading('video-generator', 'Generating video script...');
        
        // First generate the script
        const scriptResult = await apiService.generateContent(
          `Create a video script about ${scriptPrompt} in ${videoStyle} style`,
          { type: 'video-script' }
        );
        
        document.getElementById('video-script').value = scriptResult.content;
        
        // Then generate video (mock for now)
        this.generateVideoFromScript(scriptResult.content);
        
        showNotification('Video script generated successfully!', 'success');
      } catch (error) {
        showNotification(error.message || 'Failed to generate video', 'error');
      } finally {
        this.hideLoading('video-generator');
      }
    });
  }

  generateVideoFromScript(script) {
    // In a real implementation, this would call a video generation API
    const videoPreview = document.getElementById('video-preview');
    videoPreview.innerHTML = `
      <div class="video-placeholder">
        <h4>Video Preview</h4>
        <p>${script.substring(0, 200)}...</p>
        <button id="export-video" class="btn btn-primary">Export Video</button>
      </div>
    `;
    
    document.getElementById('export-video').addEventListener('click', () => {
      showNotification('Video export started. You will be notified when ready.', 'info');
      // Simulate video processing
      setTimeout(() => {
        showNotification('Video exported successfully!', 'success');
        this.downloadAsFile(script, 'video-script.txt');
      }, 3000);
    });
  }

  downloadAsFile(content, filename) {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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

export function initAIWidgets() {
  if (document.getElementById('ai-widgets-section')) {
    new AIWidgets();
  }
}