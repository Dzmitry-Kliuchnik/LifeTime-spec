import { describe, it, expect } from 'vitest';
import {
  validateBirthDate,
  validateLifeExpectancy,
  validateWeekStartDay,
  validateUserProfile,
} from '../../src/domain/validation.js';

describe('validateBirthDate', () => {
  it('should accept valid birth date', () => {
    const result = validateBirthDate('1990-05-15');
    expect(result.isValid).toBe(true);
    expect(result.error).toBeNull();
  });

  it('should reject empty date', () => {
    const result = validateBirthDate('');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Birth date is required');
  });

  it('should reject invalid format', () => {
    const result = validateBirthDate('15/05/1990');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Date must be in YYYY-MM-DD format');
  });

  it('should reject invalid date', () => {
    const result = validateBirthDate('2023-02-30');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Invalid date');
  });

  it('should reject future date', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const futureDate = tomorrow.toISOString().slice(0, 10);
    
    const result = validateBirthDate(futureDate);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Birth date cannot be in the future');
  });

  it('should reject date more than 130 years ago', () => {
    const oldDate = new Date();
    oldDate.setFullYear(oldDate.getFullYear() - 131);
    const dateString = oldDate.toISOString().slice(0, 10);
    
    const result = validateBirthDate(dateString);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Birth date cannot be more than 130 years ago');
  });

  it('should accept today as birth date', () => {
    const today = new Date().toISOString().slice(0, 10);
    const result = validateBirthDate(today);
    expect(result.isValid).toBe(true);
  });
});

describe('validateLifeExpectancy', () => {
  it('should accept valid life expectancy', () => {
    const result = validateLifeExpectancy(85);
    expect(result.isValid).toBe(true);
    expect(result.error).toBeNull();
  });

  it('should reject null/undefined', () => {
    expect(validateLifeExpectancy(null).isValid).toBe(false);
    expect(validateLifeExpectancy(undefined).isValid).toBe(false);
  });

  it('should reject empty string', () => {
    const result = validateLifeExpectancy('');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Life expectancy is required');
  });

  it('should reject non-numeric values', () => {
    const result = validateLifeExpectancy('abc');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Life expectancy must be a number');
  });

  it('should reject decimal numbers', () => {
    const result = validateLifeExpectancy(85.5);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Life expectancy must be a whole number');
  });

  it('should reject values less than 1', () => {
    const result = validateLifeExpectancy(0);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Life expectancy must be at least 1 year');
  });

  it('should reject values greater than 130', () => {
    const result = validateLifeExpectancy(131);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Life expectancy cannot exceed 130 years');
  });

  it('should accept boundary values', () => {
    expect(validateLifeExpectancy(1).isValid).toBe(true);
    expect(validateLifeExpectancy(130).isValid).toBe(true);
  });

  it('should accept string numbers', () => {
    const result = validateLifeExpectancy('85');
    expect(result.isValid).toBe(true);
    expect(result.error).toBeNull();
  });
});

describe('validateWeekStartDay', () => {
  it('should accept Monday', () => {
    const result = validateWeekStartDay('Monday');
    expect(result.isValid).toBe(true);
    expect(result.error).toBeNull();
  });

  it('should accept Sunday', () => {
    const result = validateWeekStartDay('Sunday');
    expect(result.isValid).toBe(true);
    expect(result.error).toBeNull();
  });

  it('should reject other days', () => {
    const result = validateWeekStartDay('Tuesday');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Week start day must be either Monday or Sunday');
  });

  it('should reject empty string', () => {
    const result = validateWeekStartDay('');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Week start day must be either Monday or Sunday');
  });
});

describe('validateUserProfile', () => {
  const validProfile = {
    birthDate: '1990-05-15',
    lifeExpectancyYears: 85,
    weekStartDay: 'Monday',
  };

  it('should accept valid profile', () => {
    const result = validateUserProfile(validProfile);
    expect(result.isValid).toBe(true);
    expect(result.errors).toBeNull();
  });

  it('should reject profile with invalid birth date', () => {
    const profile = { ...validProfile, birthDate: 'invalid' };
    const result = validateUserProfile(profile);
    expect(result.isValid).toBe(false);
    expect(result.errors.birthDate).toBeDefined();
  });

  it('should reject profile with invalid life expectancy', () => {
    const profile = { ...validProfile, lifeExpectancyYears: 0 };
    const result = validateUserProfile(profile);
    expect(result.isValid).toBe(false);
    expect(result.errors.lifeExpectancyYears).toBeDefined();
  });

  it('should reject profile with invalid week start day', () => {
    const profile = { ...validProfile, weekStartDay: 'Tuesday' };
    const result = validateUserProfile(profile);
    expect(result.isValid).toBe(false);
    expect(result.errors.weekStartDay).toBeDefined();
  });

  it('should reject when life expectancy is less than current age', () => {
    const birthDate = new Date();
    birthDate.setFullYear(birthDate.getFullYear() - 50); // 50 years old
    const profile = {
      ...validProfile,
      birthDate: birthDate.toISOString().slice(0, 10),
      lifeExpectancyYears: 45, // Less than current age
    };
    
    const result = validateUserProfile(profile);
    expect(result.isValid).toBe(false);
    expect(result.errors.lifeExpectancyYears).toContain('should be greater than current age');
  });

  it('should accumulate multiple errors', () => {
    const profile = {
      birthDate: 'invalid',
      lifeExpectancyYears: 0,
      weekStartDay: 'Invalid',
    };
    
    const result = validateUserProfile(profile);
    expect(result.isValid).toBe(false);
    expect(result.errors.birthDate).toBeDefined();
    expect(result.errors.lifeExpectancyYears).toBeDefined();
    expect(result.errors.weekStartDay).toBeDefined();
  });
});