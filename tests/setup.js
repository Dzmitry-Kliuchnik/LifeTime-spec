// Test setup file
import { afterEach } from 'vitest';

// Cleanup DOM after each test
afterEach(() => {
  // DOM cleanup will be handled when testing library is imported
  if (typeof document !== 'undefined' && document.body) {
    document.body.innerHTML = '';
  }
});

// Global test utilities
globalThis.ResizeObserver = class ResizeObserver {
  observe() {
    // Mock implementation
  }
  unobserve() {
    // Mock implementation
  }
  disconnect() {
    // Mock implementation
  }
};

// Mock Performance API for testing
globalThis.performance.mark = globalThis.performance.mark || (() => {});
globalThis.performance.measure = globalThis.performance.measure || (() => {});
globalThis.performance.getEntriesByName = globalThis.performance.getEntriesByName || (() => []);