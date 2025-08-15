import { apiService } from '../api/api.js';
import { showNotification } from '../components/ui/notifications.js';
import { validateEmail, validatePassword } from '../utils/validation.js';

class AuthService {
  constructor() {
    this.currentUser = null;
    this.initAuthState();
  }

  async initAuthState() {
    const token = localStorage.getItem('jwt');
    if (token) {
      try {
        this.currentUser = await this.verifyToken(token);
      } catch (error) {
        this.clearAuth();
      }
    }
  }

  async login(email, password) {
    if (!validateEmail(email)) {
      throw new Error('Invalid email format');
    }
    
    if (!validatePassword(password)) {
      throw new Error('Password must be at least 8 characters');
    }

    try {
      const response = await apiService.login(email, password);
      this.setAuth(response.token, response.user);
      showNotification('Login successful', 'success');
      return response.user;
    } catch (error) {
      showNotification(error.message || 'Login failed', 'error');
      throw error;
    }
  }

  async register(userData) {
    // Validate all fields
    if (!validateEmail(userData.email)) {
      throw new Error('Invalid email format');
    }
    
    if (!validatePassword(userData.password)) {
      throw new Error('Password must be at least 8 characters');
    }
    
    if (userData.password !== userData.passwordConfirm) {
      throw new Error('Passwords do not match');
    }

    try {
      const response = await apiService.register(userData);
      this.setAuth(response.token, response.user);
      showNotification('Registration successful', 'success');
      return response.user;
    } catch (error) {
      showNotification(error.message || 'Registration failed', 'error');
      throw error;
    }
  }

  logout() {
    this.clearAuth();
    showNotification('Logged out successfully', 'success');
    window.location.href = '/login';
  }

  setAuth(token, user) {
    localStorage.setItem('jwt', token);
    localStorage.setItem('user', JSON.stringify(user));
    this.currentUser = user;
  }

  clearAuth() {
    localStorage.removeItem('jwt');
    localStorage.removeItem('user');
    this.currentUser = null;
  }

  async verifyToken(token) {
    try {
      const response = await apiService.request('/auth/verify', 'POST', { token });
      return response.user;
    } catch (error) {
      this.clearAuth();
      throw error;
    }
  }

  isAuthenticated() {
    return !!this.currentUser;
  }

  hasRole(role) {
    return this.currentUser?.roles?.includes(role);
  }
}

export const authService = new AuthService();

export function initAuth() {
  // Setup auth event listeners
  document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    await authService.login(email, password);
  });

  document.getElementById('register-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const userData = Object.fromEntries(formData.entries());
    await authService.register(userData);
  });

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    authService.logout();
  });
}