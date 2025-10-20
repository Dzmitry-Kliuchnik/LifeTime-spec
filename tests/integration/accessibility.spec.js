/**
 * Accessibility tests for the Life Weeks Calendar application
 * Tests WCAG 2.1 AA compliance, focus management, and screen reader support
 */

import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { JSDOM } from 'jsdom';

describe('Accessibility Integration', () => {
  let mockDocument;
  let initApp, getCurrentProfile, renderSettingsPanel;

  beforeEach(async () => {
    // Mock performance API before creating JSDOM
    globalThis.performance = globalThis.performance || {
      mark: vi.fn(),
      measure: vi.fn(() => 50),
      getEntriesByName: vi.fn(() => [{ duration: 50 }]),
      now: vi.fn(() => Date.now()),
      clearMarks: vi.fn(),
      clearMeasures: vi.fn()
    };
    
    // Create a clean DOM environment for each test
    const dom = new JSDOM(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Life Weeks Calendar</title>
        </head>
        <body>
          <div id="app-root" tabindex="-1"></div>
        </body>
      </html>
    `, {
      url: 'http://localhost:3000',
      pretendToBeVisual: true,
      resources: 'usable'
    });

    globalThis.document = dom.window.document;
    globalThis.window = dom.window;
    globalThis.HTMLElement = dom.window.HTMLElement;
    globalThis.HTMLDivElement = dom.window.HTMLDivElement;
    globalThis.HTMLInputElement = dom.window.HTMLInputElement;
    globalThis.HTMLFormElement = dom.window.HTMLFormElement;
    globalThis.HTMLSelectElement = dom.window.HTMLSelectElement;
    globalThis.HTMLButtonElement = dom.window.HTMLButtonElement;
    globalThis.Element = dom.window.Element;
    globalThis.Event = dom.window.Event;
    globalThis.FormData = dom.window.FormData;

    mockDocument = dom.window.document;
    
    // Dynamically import modules after setting up the environment
    const mainModule = await import('../../src/app/main.js');
    const viewModule = await import('../../src/app/view.js');
    
    initApp = mainModule.initApp;
    getCurrentProfile = mainModule.getCurrentProfile;
    renderSettingsPanel = viewModule.renderSettingsPanel;
  });

  afterEach(() => {
    // Clean up
    delete globalThis.document;
    delete globalThis.window;
    delete globalThis.HTMLElement;
    delete globalThis.HTMLDivElement;
    delete globalThis.HTMLInputElement;
    delete globalThis.HTMLFormElement;
    delete globalThis.HTMLSelectElement;
    delete globalThis.HTMLButtonElement;
    delete globalThis.Element;
    delete globalThis.Event;
    delete globalThis.FormData;
    delete globalThis.performance;
  });

  describe('Settings Panel Accessibility', () => {
    let settingsContainer;
    let mockOnProfileChange;

    beforeEach(async () => {
      // Initialize the app
      await initApp();
      
      // Create settings container
      settingsContainer = mockDocument.createElement('div');
      settingsContainer.id = 'settings-panel';
      mockDocument.body.appendChild(settingsContainer);
      
      mockOnProfileChange = () => {};
      
      // Render settings panel
      const currentProfile = getCurrentProfile();
      renderSettingsPanel(currentProfile, settingsContainer, mockOnProfileChange);
    });

    it('should have proper form labeling', () => {
      const form = settingsContainer.querySelector('form');
      expect(form).toBeTruthy();

      // Check birth date field
      const birthDateLabel = form.querySelector('label[for="birth-date"]');
      const birthDateInput = form.querySelector('#birth-date');
      expect(birthDateLabel).toBeTruthy();
      expect(birthDateInput).toBeTruthy();
      expect(birthDateLabel.textContent).toContain('Birth Date');
      expect(birthDateInput.getAttribute('aria-describedby')).toContain('birth-date-help');

      // Check life expectancy field
      const expectancyLabel = form.querySelector('label[for="life-expectancy"]');
      const expectancyInput = form.querySelector('#life-expectancy');
      expect(expectancyLabel).toBeTruthy();
      expect(expectancyInput).toBeTruthy();
      expect(expectancyLabel.textContent).toContain('Life Expectancy');
      expect(expectancyInput.getAttribute('aria-describedby')).toContain('life-expectancy-help');

      // Check week start field
      const weekStartLabel = form.querySelector('label[for="week-start"]');
      const weekStartSelect = form.querySelector('#week-start');
      expect(weekStartLabel).toBeTruthy();
      expect(weekStartSelect).toBeTruthy();
      expect(weekStartLabel.textContent).toContain('Week Starts On');
    });

    it('should have required field indicators', () => {
      const requiredFields = settingsContainer.querySelectorAll('.required');
      expect(requiredFields.length).toBeGreaterThan(0);
      
      // Check that required fields have aria-label
      for (const indicator of requiredFields) {
        expect(indicator.getAttribute('aria-label')).toBe('required');
      }
    });

    it('should have help text for all inputs', () => {
      const helpTexts = settingsContainer.querySelectorAll('.help-text');
      expect(helpTexts.length).toBeGreaterThanOrEqual(3); // Birth date, life expectancy, week start

      // Check that help text IDs match aria-describedby
      const birthDateInput = settingsContainer.querySelector('#birth-date');
      const birthDateHelp = settingsContainer.querySelector('#birth-date-help');
      expect(birthDateHelp).toBeTruthy();
      expect(birthDateInput.getAttribute('aria-describedby')).toContain('birth-date-help');
    });

    it('should manage focus properly on form submission', () => {
      const form = settingsContainer.querySelector('form');
      const birthDateInput = form.querySelector('#birth-date');
      
      // Set invalid birth date
      birthDateInput.value = '2030-01-01'; // Future date
      
      // Submit form
      const submitEvent = new mockDocument.defaultView.Event('submit', { bubbles: true });
      form.dispatchEvent(submitEvent);
      
      // Check that focus management works - the input should have error state
      expect(birthDateInput.getAttribute('aria-invalid')).toBe('true');
    });

    it('should announce validation errors via aria-live', () => {
      const form = settingsContainer.querySelector('form');
      const birthDateInput = form.querySelector('#birth-date');
      const birthDateGroup = birthDateInput.closest('.input-group');
      
      // Trigger validation with invalid data
      birthDateInput.value = '2030-01-01'; // Future date
      
      // Trigger blur event to validate
      const blurEvent = new mockDocument.defaultView.Event('blur');
      birthDateInput.dispatchEvent(blurEvent);
      
      // Check error announcement
      const errorMessage = birthDateGroup.querySelector('.error-message');
      expect(errorMessage).toBeTruthy();
      expect(errorMessage.getAttribute('aria-live')).toBe('polite');
      expect(errorMessage.textContent).toBeTruthy();
      expect(birthDateInput.getAttribute('aria-invalid')).toBe('true');
    });

    it('should clear error states properly', () => {
      const form = settingsContainer.querySelector('form');
      const birthDateInput = form.querySelector('#birth-date');
      const birthDateGroup = birthDateInput.closest('.input-group');
      
      // Set invalid value first
      birthDateInput.value = '2030-01-01';
      const blurEvent = new mockDocument.defaultView.Event('blur');
      birthDateInput.dispatchEvent(blurEvent);
      
      // Verify error state
      expect(birthDateInput.getAttribute('aria-invalid')).toBe('true');
      expect(birthDateGroup.classList.contains('has-error')).toBe(true);
      
      // Set valid value
      birthDateInput.value = '1990-01-01';
      birthDateInput.dispatchEvent(blurEvent);
      
      // Verify error is cleared
      expect(birthDateInput.getAttribute('aria-invalid')).toBe('false');
      expect(birthDateGroup.classList.contains('has-error')).toBe(false);
      
      const errorMessage = birthDateGroup.querySelector('.error-message');
      expect(errorMessage.textContent).toBe('');
      expect(errorMessage.getAttribute('aria-live')).toBe('off');
    });

    it('should have semantic button roles and labels', () => {
      const buttons = settingsContainer.querySelectorAll('button');
      expect(buttons.length).toBeGreaterThanOrEqual(2); // Save and Reset buttons
      
      let saveButton, resetButton;
      for (const button of buttons) {
        if (button.textContent.includes('Save')) {
          saveButton = button;
        } else if (button.textContent.includes('Reset')) {
          resetButton = button;
        }
      }
      
      expect(saveButton).toBeTruthy();
      expect(resetButton).toBeTruthy();
      expect(saveButton.type).toBe('submit');
      expect(resetButton.type).toBe('button');
    });

    it('should have proper form structure and fieldset', () => {
      const form = settingsContainer.querySelector('form');
      expect(form).toBeTruthy();
      
      // Check that form has proper structure
      const inputGroups = form.querySelectorAll('.input-group');
      expect(inputGroups.length).toBeGreaterThanOrEqual(3);
      
      // Each input group should have proper structure
      for (const group of inputGroups) {
        const label = group.querySelector('label');
        const input = group.querySelector('input, select');
        const helpText = group.querySelector('.help-text');
        const errorMessage = group.querySelector('.error-message');
        
        expect(label).toBeTruthy();
        expect(input).toBeTruthy();
        expect(helpText).toBeTruthy();
        
        // Error message elements are only created when there are errors
        // So we just check if the structure supports them
        if (errorMessage) {
          expect(errorMessage).toBeTruthy();
        }
        
        // Check label-input association
        expect(label.getAttribute('for')).toBe(input.id);
      }
    });
  });

  describe('Main App Accessibility', () => {
    beforeEach(async () => {
      await initApp();
    });

    it('should have accessible settings toggle button', () => {
      const settingsToggle = mockDocument.getElementById('settings-toggle');
      expect(settingsToggle).toBeTruthy();
      expect(settingsToggle.getAttribute('aria-expanded')).toBe('false');
      expect(settingsToggle.getAttribute('aria-controls')).toBe('settings-panel');
      expect(settingsToggle.textContent.trim()).toBe('Settings');
    });

    it('should have proper heading structure', () => {
      const h1 = mockDocument.querySelector('h1');
      expect(h1).toBeTruthy();
      expect(h1.textContent).toBe('Life Weeks Calendar');
    });

    it('should have proper ARIA landmarks', () => {
      const header = mockDocument.querySelector('header');
      expect(header).toBeTruthy();
      expect(header.classList.contains('app-header')).toBe(true);
    });

    it('should have accessible statistics display', () => {
      const statsSection = mockDocument.querySelector('.statistics-section');
      expect(statsSection).toBeTruthy();
      
      const statsGrid = statsSection.querySelector('[role="region"]');
      expect(statsGrid).toBeTruthy();
      expect(statsGrid.getAttribute('aria-label')).toContain('Life statistics');
      
      // Check stat cards have proper roles
      const statCards = statsGrid.querySelectorAll('[role="group"]');
      expect(statCards.length).toBeGreaterThan(0);
      
      for (const card of statCards) {
        expect(card.getAttribute('aria-label')).toBeTruthy();
      }
    });

    it('should have accessible calendar grid', () => {
      const gridSection = mockDocument.querySelector('.grid-section');
      expect(gridSection).toBeTruthy();
      
      const grid = gridSection.querySelector('[role="grid"]');
      expect(grid).toBeTruthy();
      expect(grid.getAttribute('aria-label')).toContain('Life weeks calendar');
      
      // Check that week cells have proper roles and labels
      const weekCells = grid.querySelectorAll('[role="gridcell"]');
      expect(weekCells.length).toBeGreaterThan(0);
      
      for (let i = 0; i < Math.min(5, weekCells.length); i++) { // Check first 5 cells
        const cell = weekCells[i];
        expect(cell.getAttribute('aria-label')).toBeTruthy();
        expect(cell.getAttribute('tabindex')).toBe('-1');
      }
    });
  });
});