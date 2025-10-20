/**
 * Tests for view.js rendering utilities
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { renderWeekGrid, renderStatistics, updateCurrentWeek } from '../../src/app/view.js';

// Mock DOM environment
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
  url: 'http://localhost',
});

globalThis.document = dom.window.document;
globalThis.window = dom.window;

describe('view.js rendering', () => {
  let container;
  let mockProfile;

  beforeEach(() => {
    // Create a fresh container for each test
    container = document.createElement('div');
    document.body.appendChild(container);

    // Standard test profile
    mockProfile = {
      birthDate: '1990-01-01',
      lifeExpectancyYears: 80,
      weekStartDay: 'Monday',
    };

    // Clear any existing content
    document.body.innerHTML = '<div id="test-container"></div>';
    container = document.getElementById('test-container');
  });

  describe('renderWeekGrid', () => {
    it('should render grid with proper structure', () => {
      renderWeekGrid(mockProfile, container);

      const grid = container.querySelector('.life-weeks-grid');
      expect(grid).toBeTruthy();
      expect(grid.getAttribute('role')).toBe('grid');
      expect(grid.getAttribute('aria-label')).toContain('Life weeks calendar');
    });

    it('should create year sections with labels', () => {
      renderWeekGrid(mockProfile, container);

      const yearSections = container.querySelectorAll('.year-section');
      expect(yearSections.length).toBeGreaterThan(0);

      const firstYearLabel = container.querySelector('.year-label');
      expect(firstYearLabel).toBeTruthy();
      expect(firstYearLabel.textContent).toBe('0'); // First year of life
    });

    it('should create week cells with proper attributes', () => {
      renderWeekGrid(mockProfile, container);

      const weekCells = container.querySelectorAll('.week-cell');
      expect(weekCells.length).toBeGreaterThan(0);

      const firstCell = weekCells[0];
      expect(firstCell.getAttribute('role')).toBe('gridcell');
      expect(firstCell.getAttribute('aria-label')).toContain('Week 1');
      expect(firstCell.dataset.weekIndex).toBe('0');
      expect(firstCell.dataset.status).toMatch(/past|current|future/);
    });

    it('should highlight current week', () => {
      renderWeekGrid(mockProfile, container);

      const currentWeeks = container.querySelectorAll('.week-current');
      expect(currentWeeks.length).toBeLessThanOrEqual(1); // Should be 0 or 1

      if (currentWeeks.length === 1) {
        const currentWeek = currentWeeks[0];
        expect(currentWeek.getAttribute('aria-current')).toBe('true');
        expect(currentWeek.getAttribute('tabindex')).toBe('0');
        expect(currentWeek.querySelector('.current-indicator')).toBeTruthy();
      }
    });

    it('should handle keyboard navigation setup', () => {
      renderWeekGrid(mockProfile, container);

      const grid = container.querySelector('.life-weeks-grid');
      expect(grid).toBeTruthy();

      // Check that event listener is added (can't directly test event listener)
      // But we can verify that focusable elements exist
      const focusableElements = container.querySelectorAll('[tabindex="0"]');
      expect(focusableElements.length).toBeGreaterThan(0);
    });

    it('should throw error for missing parameters', () => {
      expect(() => renderWeekGrid(null, container)).toThrow();
      expect(() => renderWeekGrid(mockProfile, null)).toThrow();
    });
  });

  describe('renderStatistics', () => {
    it('should render statistics grid', () => {
      renderStatistics(mockProfile, container);

      const statsGrid = container.querySelector('.statistics-grid');
      expect(statsGrid).toBeTruthy();
      expect(statsGrid.getAttribute('role')).toBe('region');
      expect(statsGrid.getAttribute('aria-label')).toContain('Life statistics');
    });

    it('should create stat cards with correct structure', () => {
      renderStatistics(mockProfile, container);

      const statCards = container.querySelectorAll('.stat-card');
      expect(statCards.length).toBe(4); // Age, Lived, Remaining, Progress

      for (const card of statCards) {
        expect(card.getAttribute('role')).toBe('group');
        expect(card.querySelector('.stat-label')).toBeTruthy();
        expect(card.querySelector('.stat-value')).toBeTruthy();
      }
    });

    it('should display current age correctly', () => {
      // Test with a known date
      const fixedDate = new Date('2025-01-01');
      renderStatistics(mockProfile, container, fixedDate);

      const ageCard = container.querySelector('.age-stat .stat-value');
      expect(ageCard).toBeTruthy();
      expect(ageCard.textContent).toBe('35 years'); // 2025 - 1990 = 35
    });

    it('should format large numbers with separators', () => {
      renderStatistics(mockProfile, container);

      const livedCard = container.querySelector('.lived-stat .stat-value');
      expect(livedCard).toBeTruthy();
      // Check that it contains formatted numbers (commas for thousands)
      expect(livedCard.textContent).toMatch(/^[\d,]+$/);
    });

    it('should calculate progress percentage', () => {
      renderStatistics(mockProfile, container);

      const progressCard = container.querySelector('.progress-stat .stat-value');
      expect(progressCard).toBeTruthy();
      expect(progressCard.textContent).toMatch(/^\d+\.\d%$/); // Format: XX.X%
    });

    it('should throw error for missing parameters', () => {
      expect(() => renderStatistics(null, container)).toThrow();
      expect(() => renderStatistics(mockProfile, null)).toThrow();
    });
  });

  describe('updateCurrentWeek', () => {
    beforeEach(() => {
      // Set up a grid first
      renderWeekGrid(mockProfile, container);
    });

    it('should remove previous current week indicators', () => {
      // Manually add a current week indicator
      const firstCell = container.querySelector('.week-cell');
      firstCell.classList.add('current-week');
      firstCell.setAttribute('aria-current', 'true');
      
      const indicator = document.createElement('span');
      indicator.className = 'current-indicator';
      firstCell.appendChild(indicator);

      // Update current week
      updateCurrentWeek(container, mockProfile);

      // Check that the manual indicator was removed
      expect(firstCell.querySelector('.current-indicator')).toBeFalsy();
    });

    it('should handle missing grid gracefully', () => {
      container.innerHTML = '';
      expect(() => updateCurrentWeek(container, mockProfile)).not.toThrow();
    });
  });

  describe('accessibility', () => {
    it('should provide comprehensive ARIA labels', () => {
      renderWeekGrid(mockProfile, container);

      const grid = container.querySelector('.life-weeks-grid');
      expect(grid.getAttribute('aria-label')).toContain('weeks');

      const cells = container.querySelectorAll('.week-cell');
      for (const cell of Array.from(cells).slice(0, 5)) { // Test first 5 cells
        expect(cell.getAttribute('aria-label')).toBeTruthy();
        expect(cell.getAttribute('aria-label')).toContain('Week');
      }
    });

    it('should set proper tabindex values', () => {
      renderWeekGrid(mockProfile, container);

      const cells = container.querySelectorAll('.week-cell');
      let focusableCount = 0;

      for (const cell of cells) {
        const tabindex = cell.getAttribute('tabindex');
        expect(['0', '-1']).toContain(tabindex);
        if (tabindex === '0') {
          focusableCount++;
        }
      }

      // Should have exactly one focusable element (current week) or none
      expect(focusableCount).toBeLessThanOrEqual(1);
    });
  });

  describe('responsive behavior', () => {
    it('should handle large number of weeks', () => {
      const longLifeProfile = {
        ...mockProfile,
        lifeExpectancyYears: 100,
      };

      renderWeekGrid(longLifeProfile, container);

      const cells = container.querySelectorAll('.week-cell');
      expect(cells.length).toBeGreaterThan(4000); // ~100 years * 52 weeks
    });

    it('should group weeks by years correctly', () => {
      renderWeekGrid(mockProfile, container);

      const yearSections = container.querySelectorAll('.year-section');
      expect(yearSections.length).toBe(80); // 80 years of life expectancy

      // Check that each year has weeks
      for (const section of Array.from(yearSections).slice(0, 5)) { // Check first 5 years
        const weeksInYear = section.querySelectorAll('.week-cell');
        expect(weeksInYear.length).toBeGreaterThan(50); // At least 50 weeks per year
        expect(weeksInYear.length).toBeLessThan(54); // At most 53 weeks per year
      }
    });
  });
});