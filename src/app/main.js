/**
 * Life Weeks Calendar - Main Application
 * Bootstrap and coordinate the application components
 */

import { initStorage, loadProfile, getDefaultProfile, saveProfile } from './storage.js';
import { validateUserProfile } from '../domain/validation.js';
import { renderWeekGrid, renderStatistics, renderSettingsPanel } from './view.js';
import './styles.css';

// Performance measurement utilities
export const perf = {
  /**
   * Mark the start of a performance measurement
   * @param {string} name - Measurement name
   */
  mark(name) {
    if (typeof performance !== 'undefined' && performance.mark) {
      performance.mark(name);
    }
  },

  /**
   * Measure time between two marks or from a mark to now
   * @param {string} name - Measurement name
   * @param {string} startMark - Start mark name
   * @param {string} endMark - End mark name (optional, defaults to now)
   * @returns {number} Duration in milliseconds
   */
  measure(name, startMark, endMark) {
    if (typeof performance !== 'undefined' && performance.measure) {
      try {
        if (endMark) {
          performance.measure(name, startMark, endMark);
        } else {
          performance.measure(name, startMark);
        }
        
        const entries = performance.getEntriesByName(name);
        return entries.length > 0 ? entries.at(-1).duration : 0;
      } catch (error) {
        console.warn('Performance measurement failed:', error);
        return 0;
      }
    }
    return 0;
  },

  /**
   * Get all measurements for analysis
   * @returns {Array} Performance entries
   */
  getEntries() {
    if (typeof performance !== 'undefined' && performance.getEntriesByType) {
      return performance.getEntriesByType('measure');
    }
    return [];
  },

  /**
   * Clear performance data
   */
  clear() {
    if (typeof performance !== 'undefined' && performance.clearMeasures) {
      performance.clearMeasures();
      performance.clearMarks();
    }
  }
};

// Application state
let currentProfile = null;
let appElement = null;

/**
 * Initialize the application
 */
export async function initApp() {
  console.log('🚀 initApp() called');
  perf.mark('app-init-start');
  
  try {
    console.log('📱 Getting app root element...');
    // Get app root element
    appElement = document.getElementById('app-root');
    if (!appElement) {
      throw new Error('App root element not found');
    }
    console.log('✅ App root element found:', appElement);

    // Initialize storage
    console.log('💾 Initializing storage...');
    perf.mark('storage-init-start');
    const storageReady = await initStorage();
    perf.measure('storage-init', 'storage-init-start');
    console.log('💾 Storage initialization result:', storageReady);
    
    if (storageReady) {
      console.log('✅ Storage initialized successfully');
    } else {
      console.warn('⚠️ Storage initialization failed, using session-only data');
    }

    // Load or create profile
    console.log('👤 Loading profile...');
    perf.mark('profile-load-start');
    currentProfile = await loadProfile();
    
    if (currentProfile === null) {
      currentProfile = getDefaultProfile();
      console.log('👤 Using default profile:', currentProfile);
    } else {
      console.log('👤 Loaded saved profile:', currentProfile);
    }
    perf.measure('profile-load', 'profile-load-start');

    // Validate profile
    console.log('🔍 Validating profile...');
    const validation = validateUserProfile(currentProfile);
    if (!validation.isValid) {
      console.warn('⚠️ Loaded profile is invalid, using defaults:', validation.errors);
      currentProfile = getDefaultProfile();
    }
    console.log('✅ Profile validation complete');

    // Initial render
    console.log('🎨 Starting initial render...');
    await renderApp();
    console.log('✅ Initial render complete');
    
    perf.measure('app-init', 'app-init-start');
    const initTime = perf.measure('app-init-total', 'app-init-start');
    
    console.log(`App initialized in ${initTime.toFixed(2)}ms`);
    
    // Report if initialization is slow
    if (initTime > 300) {
      console.warn(`Slow initialization: ${initTime.toFixed(2)}ms (target: <300ms)`);
    }
    
    return true;
  } catch (error) {
    console.error('Failed to initialize app:', error);
    
    // Fallback render
    if (appElement) {
      appElement.innerHTML = `
        <div class="error-state">
          <h2>Application Error</h2>
          <p>Failed to initialize the Life Weeks Calendar.</p>
          <p>Please refresh the page to try again.</p>
          <button onclick="location.reload()" class="btn btn--primary">Refresh</button>
        </div>
      `;
    }
    
    return false;
  }
}

/**
 * Handle profile changes from settings panel
 * @param {Object} newProfile - New profile data
 */
async function handleProfileChange(newProfile) {
  perf.mark('profile-change-start');
  
  try {
    // Validate the new profile
    const validation = validateUserProfile(newProfile);
    if (!validation.isValid) {
      throw new Error(`Invalid profile: ${Object.values(validation.errors).join(', ')}`);
    }
    
    // Update current profile
    currentProfile = newProfile;
    
    // Save to storage
    const saveResult = await saveProfile(newProfile);
    if (!saveResult) {
      console.warn('⚠️ Failed to save profile to storage, continuing with session-only data');
    }
    
    // Perform fast, targeted updates instead of full re-render
    await updateAppContent();
    
    // Close settings panel
    const settingsContainer = document.getElementById('settings-panel');
    const settingsToggle = document.getElementById('settings-toggle');
    if (settingsContainer && settingsToggle) {
      settingsContainer.hidden = true;
      settingsToggle.setAttribute('aria-expanded', 'false');
      settingsToggle.textContent = 'Settings';
    }
    
    const changeTime = perf.measure('profile-change', 'profile-change-start');
    console.log(`Profile updated and re-rendered in ${changeTime.toFixed(2)}ms`);
    
    // Report if update is slow
    if (changeTime > 100) {
      console.warn(`Slow profile update: ${changeTime.toFixed(2)}ms (target: <100ms)`);
    }
    
  } catch (error) {
    console.error('Failed to update profile:', error);
    
    // Show error to user (could be improved with better UI)
    alert(`Failed to update profile: ${error.message}`);
  }
}

/**
 * Fast update for app content when profile changes
 * Only updates the statistics and grid, not the entire layout
 */
async function updateAppContent() {
  perf.mark('content-update-start');
  
  // Get existing containers
  const statsContainer = document.getElementById('statistics-container');
  const gridContainer = document.getElementById('grid-container');
  
  if (!statsContainer || !gridContainer) {
    // Fallback to full render if containers don't exist
    await renderApp();
    return;
  }
  
  // Update statistics
  renderStatistics(currentProfile, statsContainer);
  
  // Update grid
  renderWeekGrid(currentProfile, gridContainer);
  
  const updateTime = perf.measure('content-update', 'content-update-start');
  console.log(`Content updated in ${updateTime.toFixed(2)}ms`);
}

/**
 * Render the application with current profile
 */
async function renderApp() {
  perf.mark('render-start');
  
  if (!appElement || !currentProfile) {
    throw new Error('App not properly initialized');
  }

  try {
    // Create main layout structure
    console.log('🏗️ Creating main layout structure...');
    appElement.innerHTML = `
      <div class="app-content">
        <header class="app-header">
          <h1>Life Weeks Calendar</h1>
          <button id="settings-toggle" class="btn btn--secondary" aria-expanded="false" aria-controls="settings-panel">
            Settings
          </button>
        </header>
        
        <div id="settings-panel" class="settings-panel-wrapper" hidden aria-labelledby="settings-toggle"></div>
        
        <div id="statistics-container" class="statistics-section"></div>
        <div id="grid-container" class="grid-section"></div>
      </div>
    `;
    console.log('✅ Main layout created');

    // Get container elements
    const statsContainer = document.getElementById('statistics-container');
    const gridContainer = document.getElementById('grid-container');
    const settingsContainer = document.getElementById('settings-panel');
    const settingsToggle = document.getElementById('settings-toggle');

    // Setup settings panel toggle
    let settingsOpen = false;
    settingsToggle.addEventListener('click', () => {
      settingsOpen = !settingsOpen;
      settingsContainer.hidden = !settingsOpen;
      settingsToggle.setAttribute('aria-expanded', settingsOpen.toString());
      settingsToggle.textContent = settingsOpen ? 'Close Settings' : 'Settings';
      
      if (settingsOpen) {
        // Render settings panel when opened
        renderSettingsPanel(currentProfile, settingsContainer, handleProfileChange);
        
        // Focus first input
        const firstInput = settingsContainer.querySelector('input, select');
        if (firstInput) {
          firstInput.focus();
        }
      }
    });

    // Render components using view.js
    perf.mark('stats-render-start');
    renderStatistics(currentProfile, statsContainer);
    perf.measure('stats-render', 'stats-render-start');

    perf.mark('grid-render-start');
    renderWeekGrid(currentProfile, gridContainer);
    perf.measure('grid-render', 'grid-render-start');

    const renderTime = perf.measure('render', 'render-start');
    console.log(`Rendered in ${renderTime.toFixed(2)}ms`);
    
    // Report if rendering is slow
    if (renderTime > 300) {
      console.warn(`Slow render: ${renderTime.toFixed(2)}ms (target: <300ms)`);
    }

  } catch (error) {
    console.error('Render failed:', error);
    appElement.innerHTML = `
      <div class="error-state">
        <h2>Rendering Error</h2>
        <p>Failed to display the life calendar.</p>
        <details>
          <summary>Error Details</summary>
          <pre>${error.message}</pre>
        </details>
      </div>
    `;
  }
}

/**
 * Get current profile
 * @returns {Object} Current user profile
 */
export function getCurrentProfile() {
  return currentProfile;
}

/**
 * Update profile and re-render
 * @param {Object} newProfile - New profile data
 */
export async function updateProfile(newProfile) {
  perf.mark('profile-update-start');
  
  const validation = validateUserProfile(newProfile);
  if (!validation.isValid) {
    throw new Error(`Invalid profile: ${Object.values(validation.errors).join(', ')}`);
  }
  
  currentProfile = newProfile;
  await updateAppContent();
  
  const updateTime = perf.measure('profile-update', 'profile-update-start');
  console.log(`Profile updated and re-rendered in ${updateTime.toFixed(2)}ms`);
  
  // Report if update is slow
  if (updateTime > 100) {
    console.warn(`Slow profile update: ${updateTime.toFixed(2)}ms (target: <100ms)`);
  }
}

// Initialize app when DOM is ready
console.log('🔄 Module loaded, checking DOM state...');
if (typeof document === 'undefined') {
  console.log('❌ Document is not available');
} else {
  console.log('📄 Document is available, readyState:', document.readyState);
  if (document.readyState === 'loading') {
    console.log('⏳ DOM is loading, adding event listener...');
    document.addEventListener('DOMContentLoaded', () => {
      console.log('🎯 DOMContentLoaded event fired, calling initApp...');
      initApp().catch(error => {
        console.error('❌ initApp failed:', error);
      });
    });
  } else {
    console.log('✅ DOM is already ready, calling initApp immediately...');
    // DOM is already ready, initialize immediately
    initApp().catch(error => {
      console.error('❌ Failed to initialize app:', error);
    });
  }
}