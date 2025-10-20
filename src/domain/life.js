/**
 * Life calculation utilities for Life Weeks Calendar
 * Provides pure functions for calculating weeks lived, remaining, and classifications
 */

/**
 * Gets the start of the week for a given date
 * @param {Date} date - The date to get week start for
 * @param {string} weekStartDay - 'Monday' or 'Sunday'
 * @returns {Date} Start of the week
 */
export function getWeekStart(date, weekStartDay = 'Monday') {
  // Work with date string to avoid timezone issues
  const dateStr = date.toISOString().slice(0, 10);
  const inputDate = new Date(dateStr + 'T00:00:00.000Z');
  const dayOfWeek = inputDate.getUTCDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  
  let daysToSubtract;
  if (weekStartDay === 'Monday') {
    // For Monday start: Sunday(0)->6, Monday(1)->0, Tuesday(2)->1, ..., Saturday(6)->5
    daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  } else {
    // For Sunday start: Sunday(0)->0, Monday(1)->1, Tuesday(2)->2, ..., Saturday(6)->6
    daysToSubtract = dayOfWeek;
  }
  
  const startDate = new Date(inputDate);
  startDate.setUTCDate(startDate.getUTCDate() - daysToSubtract);
  return startDate;
}

/**
 * Gets the end of the week for a given date
 * @param {Date} date - The date to get week end for
 * @param {string} weekStartDay - 'Monday' or 'Sunday'
 * @returns {Date} End of the week
 */
export function getWeekEnd(date, weekStartDay = 'Monday') {
  const weekStart = getWeekStart(date, weekStartDay);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);
  return weekEnd;
}

/**
 * Calculates the number of weeks between two dates
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @param {string} weekStartDay - 'Monday' or 'Sunday'
 * @returns {number} Number of complete weeks
 */
export function getWeeksBetween(startDate, endDate, weekStartDay = 'Monday') {
  const firstWeekStart = getWeekStart(startDate, weekStartDay);
  const lastWeekStart = getWeekStart(endDate, weekStartDay);
  
  const diffTime = lastWeekStart.getTime() - firstWeekStart.getTime();
  const diffWeeks = Math.floor(diffTime / (7 * 24 * 60 * 60 * 1000));
  
  return Math.max(0, diffWeeks);
}

/**
 * Computes life weeks data for a user profile
 * @param {Object} profile - User profile
 * @param {string} profile.birthDate - Birth date in YYYY-MM-DD format
 * @param {number} profile.lifeExpectancyYears - Life expectancy in years
 * @param {string} profile.weekStartDay - Week start day preference
 * @param {Date} currentDate - Current date (defaults to now)
 * @returns {Object} Life weeks data
 */
export function computeLifeWeeks(profile, currentDate = new Date()) {
  const birthDate = new Date(profile.birthDate);
  const expectedDeathDate = new Date(birthDate);
  expectedDeathDate.setFullYear(expectedDeathDate.getFullYear() + profile.lifeExpectancyYears);
  
  const today = new Date(currentDate);
  today.setHours(12, 0, 0, 0); // Use noon to avoid timezone issues
  
  // Calculate total expected weeks
  const totalWeeks = getWeeksBetween(birthDate, expectedDeathDate, profile.weekStartDay) + 1;
  
  // Calculate weeks lived (including current week if past birth)
  let weeksLived = 0;
  if (today >= birthDate) {
    weeksLived = getWeeksBetween(birthDate, today, profile.weekStartDay) + 1;
  }
  
  // Calculate weeks remaining
  const weeksRemaining = Math.max(0, totalWeeks - weeksLived);
  
  // Calculate current week info
  const currentWeekStart = getWeekStart(today, profile.weekStartDay);
  const currentWeekEnd = getWeekEnd(today, profile.weekStartDay);
  const birthWeekStart = getWeekStart(birthDate, profile.weekStartDay);
  
  // Current week index (0-based)
  const currentWeekIndex = today >= birthDate 
    ? getWeeksBetween(birthDate, today, profile.weekStartDay)
    : -1;
  
  return {
    totalWeeks,
    weeksLived,
    weeksRemaining,
    currentWeekIndex,
    currentWeekStart,
    currentWeekEnd,
    birthWeekStart,
    expectedDeathDate,
  };
}

/**
 * Classifies a week relative to the current date
 * @param {number} weekIndex - 0-based week index from birth
 * @param {number} currentWeekIndex - Current week index
 * @param {number} totalWeeks - Total expected weeks
 * @returns {string} 'past', 'current', or 'future'
 */
export function classifyWeek(weekIndex, currentWeekIndex, totalWeeks) {
  if (weekIndex >= totalWeeks) {
    return 'future'; // Beyond life expectancy
  }
  
  if (currentWeekIndex < 0) {
    return 'future'; // Before birth
  }
  
  if (weekIndex < currentWeekIndex) {
    return 'past';
  } else if (weekIndex === currentWeekIndex) {
    return 'current';
  } else {
    return 'future';
  }
}

/**
 * Generates an array of all life weeks with their classifications
 * @param {Object} profile - User profile
 * @param {Date} currentDate - Current date (defaults to now)
 * @returns {Array} Array of week objects
 */
export function generateLifeWeeks(profile, currentDate = new Date()) {
  const lifeData = computeLifeWeeks(profile, currentDate);
  const weeks = [];
  
  const birthWeekStart = getWeekStart(new Date(profile.birthDate), profile.weekStartDay);
  
  for (let i = 0; i < lifeData.totalWeeks; i++) {
    const weekStart = new Date(birthWeekStart);
    weekStart.setDate(weekStart.getDate() + i * 7);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);
    
    const status = classifyWeek(i, lifeData.currentWeekIndex, lifeData.totalWeeks);
    
    weeks.push({
      index: i,
      startDate: weekStart.toISOString().slice(0, 10),
      endDate: weekEnd.toISOString().slice(0, 10),
      status,
    });
  }
  
  return weeks;
}

/**
 * Gets summary statistics for display
 * @param {Object} profile - User profile
 * @param {Date} currentDate - Current date (defaults to now)
 * @returns {Object} Summary statistics
 */
export function getLifeStatistics(profile, currentDate = new Date()) {
  const lifeData = computeLifeWeeks(profile, currentDate);
  const birthDate = new Date(profile.birthDate);
  const today = new Date(currentDate);
  
  // Calculate current age in years
  let currentAge = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    currentAge--;
  }
  
  return {
    currentAge: Math.max(0, currentAge),
    weeksLived: lifeData.weeksLived,
    weeksRemaining: lifeData.weeksRemaining,
    totalWeeks: lifeData.totalWeeks,
    percentLived: lifeData.totalWeeks > 0 
      ? Math.round((lifeData.weeksLived / lifeData.totalWeeks) * 100)
      : 0,
    expectedDeathDate: lifeData.expectedDeathDate.toISOString().slice(0, 10),
  };
}