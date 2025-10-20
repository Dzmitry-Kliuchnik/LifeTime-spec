/**
 * Input validation utilities for Life Weeks Calendar
 * Provides pure functions for validating user inputs
 */

/**
 * Validates a date string in YYYY-MM-DD format
 * @param {string} dateString - Date in YYYY-MM-DD format
 * @returns {Object} Validation result with isValid boolean and error message
 */
export function validateBirthDate(dateString) {
  if (!dateString) {
    return {
      isValid: false,
      error: 'Birth date is required',
    };
  }

  // Check format YYYY-MM-DD
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) {
    return {
      isValid: false,
      error: 'Date must be in YYYY-MM-DD format',
    };
  }

  const date = new Date(dateString);
  
  // Check if date is valid
  if (Number.isNaN(date.getTime())) {
    return {
      isValid: false,
      error: 'Invalid date',
    };
  }

  // Check if date matches the input string (catches invalid dates like 2023-02-30)
  const isoString = date.toISOString().slice(0, 10);
  if (isoString !== dateString) {
    return {
      isValid: false,
      error: 'Invalid date',
    };
  }

  // Check if date is not in the future
  const today = new Date();
  today.setHours(23, 59, 59, 999); // Allow today's date
  
  if (date > today) {
    return {
      isValid: false,
      error: 'Birth date cannot be in the future',
    };
  }

  // Check if date is not too far in the past (more than 130 years)
  const minDate = new Date();
  minDate.setFullYear(minDate.getFullYear() - 130);
  
  if (date < minDate) {
    return {
      isValid: false,
      error: 'Birth date cannot be more than 130 years ago',
    };
  }

  return {
    isValid: true,
    error: null,
  };
}

/**
 * Validates life expectancy in years
 * @param {number} years - Life expectancy in years
 * @returns {Object} Validation result with isValid boolean and error message
 */
export function validateLifeExpectancy(years) {
  if (years == null || String(years).trim() === '') {
    return {
      isValid: false,
      error: 'Life expectancy is required',
    };
  }

  const numYears = Number(years);
  
  if (Number.isNaN(numYears)) {
    return {
      isValid: false,
      error: 'Life expectancy must be a number',
    };
  }

  if (!Number.isInteger(numYears)) {
    return {
      isValid: false,
      error: 'Life expectancy must be a whole number',
    };
  }

  if (numYears < 1) {
    return {
      isValid: false,
      error: 'Life expectancy must be at least 1 year',
    };
  }

  if (numYears > 130) {
    return {
      isValid: false,
      error: 'Life expectancy cannot exceed 130 years',
    };
  }

  return {
    isValid: true,
    error: null,
  };
}

/**
 * Validates week start day preference
 * @param {string} weekStartDay - Day of week ('Monday' or 'Sunday')
 * @returns {Object} Validation result with isValid boolean and error message
 */
export function validateWeekStartDay(weekStartDay) {
  const validDays = ['Monday', 'Sunday'];
  
  if (!validDays.includes(weekStartDay)) {
    return {
      isValid: false,
      error: 'Week start day must be either Monday or Sunday',
    };
  }

  return {
    isValid: true,
    error: null,
  };
}

/**
 * Validates a complete user profile
 * @param {Object} profile - User profile object
 * @param {string} profile.birthDate - Birth date in YYYY-MM-DD format
 * @param {number} profile.lifeExpectancyYears - Life expectancy in years
 * @param {string} profile.weekStartDay - Week start day preference
 * @returns {Object} Validation result with isValid boolean and errors object
 */
export function validateUserProfile(profile) {
  const errors = {};
  let isValid = true;

  const birthDateResult = validateBirthDate(profile.birthDate);
  if (!birthDateResult.isValid) {
    errors.birthDate = birthDateResult.error;
    isValid = false;
  }

  const expectancyResult = validateLifeExpectancy(profile.lifeExpectancyYears);
  if (!expectancyResult.isValid) {
    errors.lifeExpectancyYears = expectancyResult.error;
    isValid = false;
  }

  const weekStartResult = validateWeekStartDay(profile.weekStartDay);
  if (!weekStartResult.isValid) {
    errors.weekStartDay = weekStartResult.error;
    isValid = false;
  }

  // Cross-validation: check if life expectancy makes sense given birth date
  if (isValid) {
    const birthDate = new Date(profile.birthDate);
    const currentAge = Math.floor((Date.now() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
    
    if (profile.lifeExpectancyYears <= currentAge) {
      errors.lifeExpectancyYears = `Life expectancy (${profile.lifeExpectancyYears}) should be greater than current age (${currentAge})`;
      isValid = false;
    }
  }

  return {
    isValid,
    errors: isValid ? null : errors,
  };
}