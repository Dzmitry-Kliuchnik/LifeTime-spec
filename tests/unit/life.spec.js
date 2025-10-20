import { describe, it, expect } from 'vitest';
import {
  getWeekStart,
  getWeekEnd,
  getWeeksBetween,
  computeLifeWeeks,
  classifyWeek,
  generateLifeWeeks,
  getLifeStatistics,
} from '../../src/domain/life.js';

describe('getWeekStart', () => {
  it('should get Monday week start correctly', () => {
    // Tuesday, May 16, 2023
    const date = new Date('2023-05-16');
    const weekStart = getWeekStart(date, 'Monday');
    
    // Should be Monday, May 15, 2023
    expect(weekStart.getDay()).toBe(1); // Monday
    expect(weekStart.toISOString().slice(0, 10)).toBe('2023-05-15');
  });

  it('should get Sunday week start correctly', () => {
    // Tuesday, May 16, 2023
    const date = new Date('2023-05-16');
    const weekStart = getWeekStart(date, 'Sunday');
    
    // Should be Sunday, May 14, 2023
    expect(weekStart.getDay()).toBe(0); // Sunday
    expect(weekStart.toISOString().slice(0, 10)).toBe('2023-05-14');
  });

  it('should handle Sunday correctly for Monday week start', () => {
    // Sunday, May 14, 2023
    const date = new Date('2023-05-14');
    const weekStart = getWeekStart(date, 'Monday');
    
    // Should be Monday, May 8, 2023 (previous Monday)
    expect(weekStart.getDay()).toBe(1); // Monday
    expect(weekStart.toISOString().slice(0, 10)).toBe('2023-05-08');
  });

  it('should handle Monday correctly for Monday week start', () => {
    // Monday, May 15, 2023
    const date = new Date('2023-05-15');
    const weekStart = getWeekStart(date, 'Monday');
    
    // Should be the same Monday
    expect(weekStart.getDay()).toBe(1); // Monday
    expect(weekStart.toISOString().slice(0, 10)).toBe('2023-05-15');
  });
});

describe('getWeekEnd', () => {
  it('should get correct week end for Monday week start', () => {
    // Tuesday, May 16, 2023
    const date = new Date('2023-05-16');
    const weekEnd = getWeekEnd(date, 'Monday');
    
    // Should be Sunday, May 21, 2023
    expect(weekEnd.getDay()).toBe(0); // Sunday
    expect(weekEnd.toISOString().slice(0, 10)).toBe('2023-05-21');
  });

  it('should get correct week end for Sunday week start', () => {
    // Tuesday, May 16, 2023
    const date = new Date('2023-05-16');
    const weekEnd = getWeekEnd(date, 'Sunday');
    
    // Should be Saturday, May 20, 2023
    expect(weekEnd.getDay()).toBe(6); // Saturday
    expect(weekEnd.toISOString().slice(0, 10)).toBe('2023-05-20');
  });
});

describe('getWeeksBetween', () => {
  it('should calculate weeks between dates correctly', () => {
    const startDate = new Date('2023-01-01');
    const endDate = new Date('2023-01-15'); // 2 weeks later
    
    const weeks = getWeeksBetween(startDate, endDate, 'Monday');
    expect(weeks).toBe(2);
  });

  it('should handle same week dates', () => {
    const startDate = new Date('2023-05-15'); // Monday
    const endDate = new Date('2023-05-17'); // Wednesday same week
    
    const weeks = getWeeksBetween(startDate, endDate, 'Monday');
    expect(weeks).toBe(0);
  });

  it('should handle leap year correctly', () => {
    const startDate = new Date('2024-02-26'); // Monday in leap year
    const endDate = new Date('2024-03-04'); // Monday one week later, crossing leap day
    
    const weeks = getWeeksBetween(startDate, endDate, 'Monday');
    expect(weeks).toBe(1);
  });

  it('should return 0 for negative differences', () => {
    const startDate = new Date('2023-05-15');
    const endDate = new Date('2023-05-08'); // Earlier date
    
    const weeks = getWeeksBetween(startDate, endDate, 'Monday');
    expect(weeks).toBe(0);
  });
});

describe('computeLifeWeeks', () => {
  const profile = {
    birthDate: '1990-01-01',
    lifeExpectancyYears: 80,
    weekStartDay: 'Monday',
  };

  it('should compute life weeks correctly', () => {
    const currentDate = new Date('2023-01-01'); // 33 years after birth
    const result = computeLifeWeeks(profile, currentDate);
    
    expect(result.totalWeeks).toBeGreaterThan(0);
    expect(result.weeksLived).toBeGreaterThan(0);
    expect(result.weeksRemaining).toBeGreaterThan(0);
    expect(result.weeksLived + result.weeksRemaining).toBe(result.totalWeeks);
  });

  it('should handle current date before birth', () => {
    const currentDate = new Date('1989-01-01'); // Before birth
    const result = computeLifeWeeks(profile, currentDate);
    
    expect(result.weeksLived).toBe(0);
    expect(result.currentWeekIndex).toBe(-1);
  });

  it('should handle current date at birth', () => {
    const currentDate = new Date('1990-01-01'); // At birth
    const result = computeLifeWeeks(profile, currentDate);
    
    expect(result.weeksLived).toBe(1);
    expect(result.currentWeekIndex).toBe(0);
  });

  it('should calculate approximately correct total weeks', () => {
    const result = computeLifeWeeks(profile);
    
    // 80 years ≈ 80 * 52.17857 ≈ 4174 weeks
    expect(result.totalWeeks).toBeGreaterThan(4100);
    expect(result.totalWeeks).toBeLessThan(4200);
  });
});

describe('classifyWeek', () => {
  it('should classify past weeks correctly', () => {
    const status = classifyWeek(10, 20, 100);
    expect(status).toBe('past');
  });

  it('should classify current week correctly', () => {
    const status = classifyWeek(20, 20, 100);
    expect(status).toBe('current');
  });

  it('should classify future weeks correctly', () => {
    const status = classifyWeek(30, 20, 100);
    expect(status).toBe('future');
  });

  it('should classify weeks beyond life expectancy as future', () => {
    const status = classifyWeek(105, 20, 100);
    expect(status).toBe('future');
  });

  it('should handle before birth correctly', () => {
    const status = classifyWeek(10, -1, 100);
    expect(status).toBe('future');
  });
});

describe('generateLifeWeeks', () => {
  const profile = {
    birthDate: '2020-01-06', // A Monday
    lifeExpectancyYears: 2, // Short for testing
    weekStartDay: 'Monday',
  };

  it('should generate correct number of weeks', () => {
    const weeks = generateLifeWeeks(profile);
    
    // 2 years ≈ 104 weeks
    expect(weeks.length).toBeGreaterThan(100);
    expect(weeks.length).toBeLessThan(110);
  });

  it('should have sequential week indices', () => {
    const weeks = generateLifeWeeks(profile);
    
    for (let i = 0; i < weeks.length; i++) {
      expect(weeks[i].index).toBe(i);
    }
  });

  it('should have valid date formats', () => {
    const weeks = generateLifeWeeks(profile);
    
    for (const week of weeks.slice(0, 10)) {
      expect(week.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(week.endDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(['past', 'current', 'future']).toContain(week.status);
    }
  });

  it('should have consecutive week dates', () => {
    const weeks = generateLifeWeeks(profile);
    
    for (let i = 1; i < Math.min(10, weeks.length); i++) {
      const prevWeekStart = new Date(weeks[i - 1].startDate);
      const currentWeekStart = new Date(weeks[i].startDate);
      
      // Current week should start exactly 7 days after previous week
      const expectedStart = new Date(prevWeekStart);
      expectedStart.setDate(expectedStart.getDate() + 7);
      
      expect(currentWeekStart.getTime()).toBe(expectedStart.getTime());
    }
  });
});

describe('getLifeStatistics', () => {
  const profile = {
    birthDate: '1990-01-01',
    lifeExpectancyYears: 80,
    weekStartDay: 'Monday',
  };

  it('should calculate current age correctly', () => {
    const currentDate = new Date('2023-01-01');
    const stats = getLifeStatistics(profile, currentDate);
    
    expect(stats.currentAge).toBe(33);
  });

  it('should calculate current age before birthday', () => {
    const currentDate = new Date('2022-12-31'); // Day before 33rd birthday
    const stats = getLifeStatistics(profile, currentDate);
    
    expect(stats.currentAge).toBe(32);
  });

  it('should have consistent totals', () => {
    const stats = getLifeStatistics(profile);
    
    expect(stats.weeksLived + stats.weeksRemaining).toBe(stats.totalWeeks);
  });

  it('should calculate percent lived correctly', () => {
    const currentDate = new Date('2030-01-01'); // 40 years old
    const stats = getLifeStatistics(profile, currentDate);
    
    // 40/80 = 50%
    expect(stats.percentLived).toBeCloseTo(50, 0);
  });

  it('should handle age 0 correctly', () => {
    const currentDate = new Date('1990-01-01'); // At birth
    const stats = getLifeStatistics(profile, currentDate);
    
    expect(stats.currentAge).toBe(0);
    expect(stats.weeksLived).toBe(1);
  });

  it('should format expected death date correctly', () => {
    const stats = getLifeStatistics(profile);
    
    expect(stats.expectedDeathDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(stats.expectedDeathDate).toBe('2070-01-01');
  });
});