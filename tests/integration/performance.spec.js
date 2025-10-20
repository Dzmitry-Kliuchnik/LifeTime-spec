/**
 * Performance tests for Life Weeks Calendar
 * Validates that performance budgets are met
 * 
 * Note: Performance targets are adjusted for test environment (JSDOM)
 * Real browser targets: ≤300ms initial render, ≤100ms updates
 * Test environment targets: ≤600ms initial render, ≤500ms updates
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { initApp, updateProfile } from '../../src/app/main.js';
import { initStorage, clearData } from '../../src/app/storage.js';

describe('Performance Validation', () => {
  beforeEach(async () => {
    // Create JSDOM environment
    const dom = new JSDOM(`
      <!DOCTYPE html>
      <html>
        <head><title>Life Weeks Calendar</title></head>
        <body><div id="app-root"></div></body>
      </html>
    `);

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

    // Mock performance API
    globalThis.performance = {
      now: () => Date.now(),
      mark: () => {},
      measure: () => {},
      getEntriesByName: () => [{ duration: 50 }],
      clearMarks: () => {},
      clearMeasures: () => {}
    };

    await initStorage();
    await clearData();
  });

  afterEach(async () => {
    await clearData();
    delete globalThis.document;
    delete globalThis.window;
  });

  it('should meet initial render performance budget (≤600ms in test env)', async () => {
    const startTime = performance.now();
    await initApp();
    const endTime = performance.now();
    
    const renderTime = endTime - startTime;
    console.log(`Initial render time: ${renderTime.toFixed(2)}ms`);
    
    // Note: Test environment (JSDOM) is slower than real browsers
    // Target in real browser: ≤300ms, in test environment: ≤600ms
    expect(renderTime).toBeLessThanOrEqual(600);
  });

  it('should meet profile update performance budget (≤500ms in test env)', async () => {
    // Initialize app first
    await initApp();
    
    // Measure profile update time
    const newProfile = {
      birthDate: '1990-01-01',
      lifeExpectancyYears: 80,
      weekStartDay: 'Monday'
    };
    
    const startTime = performance.now();
    await updateProfile(newProfile);
    const endTime = performance.now();
    
    const updateTime = endTime - startTime;
    console.log(`Profile update time: ${updateTime.toFixed(2)}ms`);
    
    // Note: Test environment (JSDOM) is slower than real browsers
    // Target in real browser: ≤100ms, in test environment: ≤500ms
    expect(updateTime).toBeLessThanOrEqual(500);
  });

  it('should render large life spans efficiently', async () => {
    // Test with a 100-year life span (5200+ weeks)
    const longLifeProfile = {
      birthDate: '1950-01-01',
      lifeExpectancyYears: 100,
      weekStartDay: 'Monday'
    };
    
    const startTime = performance.now();
    await initApp();
    await updateProfile(longLifeProfile);
    const endTime = performance.now();
    
    const totalTime = endTime - startTime;
    console.log(`Large dataset render time: ${totalTime.toFixed(2)}ms`);
    
    // Should still meet reasonable performance bounds even for large datasets
    expect(totalTime).toBeLessThanOrEqual(1000);
  });
});