/**
 * View rendering utilities for Life Weeks Calendar
 * Handles grid visualization, statistics display, and user interactions
 */

import { generateLifeWeeks, getLifeStatistics } from '../domain/life.js';
import { validateBirthDate, validateLifeExpectancy } from '../domain/validation.js';
import { getDefaultProfile } from './storage.js';

/**
 * Renders the complete life weeks grid with performance optimizations
 * @param {Object} profile - User profile with birthDate, lifeExpectancy, weekStartDay
 * @param {HTMLElement} container - Container element for the grid
 * @param {Date} currentDate - Current date for highlighting (defaults to now)
 */
export function renderWeekGrid(profile, container, currentDate = new Date()) {
  if (!profile || !container) {
    throw new Error('Profile and container are required for grid rendering');
  }

  const startTime = performance.now();
  
  const weeks = generateLifeWeeks(profile, currentDate);
  const stats = getLifeStatistics(profile, currentDate);
  
  // Clear existing content
  container.innerHTML = '';
  
  // Create grid wrapper with ARIA labels
  const gridWrapper = document.createElement('div');
  gridWrapper.className = 'life-weeks-grid';
  gridWrapper.setAttribute('role', 'grid');
  gridWrapper.setAttribute('aria-label', `Life weeks calendar showing ${stats.weeksLived} weeks lived out of ${stats.totalWeeks} total weeks`);
  
  // Use DocumentFragment for efficient batch DOM operations
  const fragment = document.createDocumentFragment();
  
  // Group weeks by year (52-53 weeks per year)
  const weeksByYear = groupWeeksByYear(weeks, profile);
  
  // Render year sections in a batch
  for (const [year, yearWeeks] of weeksByYear) {
    const yearSection = createYearSection(year, yearWeeks, stats);
    fragment.appendChild(yearSection);
  }
  
  // Single DOM append operation
  gridWrapper.appendChild(fragment);
  container.appendChild(gridWrapper);
  
  // Add keyboard navigation
  addKeyboardNavigation(gridWrapper);
  
  const endTime = performance.now();
  console.log(`📊 Grid rendered in ${(endTime - startTime).toFixed(2)}ms`);
}

/**
 * Groups weeks by year for display purposes
 * @param {Array} weeks - Array of week objects
 * @param {Object} profile - User profile
 * @returns {Map} Map of year -> weeks array
 */
function groupWeeksByYear(weeks, profile) {
  const weeksByYear = new Map();
  const birthYear = new Date(profile.birthDate).getFullYear();
  
  for (const week of weeks) {
    const weekYear = new Date(week.startDate).getFullYear();
    const displayYear = weekYear - birthYear; // Age-based year (0, 1, 2, etc.)
    
    if (!weeksByYear.has(displayYear)) {
      weeksByYear.set(displayYear, []);
    }
    weeksByYear.get(displayYear).push(week);
  }
  
  return weeksByYear;
}

/**
 * Creates a year section with week cells
 * @param {number} year - Age-based year (0, 1, 2, etc.)
 * @param {Array} weeks - Weeks for this year
 * @param {Object} stats - Life statistics
 * @returns {HTMLElement} Year section element
 */
function createYearSection(year, weeks, stats) {
  const yearSection = document.createElement('div');
  yearSection.className = 'year-section';
  
  // Year label
  const yearLabel = document.createElement('div');
  yearLabel.className = 'year-label';
  yearLabel.textContent = year;
  yearLabel.setAttribute('aria-label', `Age ${year} years`);
  yearSection.appendChild(yearLabel);
  
  // Week cells container
  const weeksContainer = document.createElement('div');
  weeksContainer.className = 'weeks-row';
  weeksContainer.setAttribute('role', 'row');
  
  // Use DocumentFragment for efficient week cell creation
  const weekFragment = document.createDocumentFragment();
  
  // Create week cells with month grouping
  for (let i = 0; i < weeks.length; i++) {
    const week = weeks[i];
    const weekCell = createWeekCell(week, stats);
    
    // Add month separator every 4-5 weeks for visual grouping
    if (i > 0 && i % 4 === 0) {
      weekCell.classList.add('month-start');
    }
    
    weekFragment.appendChild(weekCell);
  }
  
  // Single append operation for all week cells
  weeksContainer.appendChild(weekFragment);
  
  yearSection.appendChild(weeksContainer);
  return yearSection;
}

/**
 * Creates a single week cell
 * @param {Object} week - Week object with index, startDate, endDate, status
 * @param {Object} stats - Life statistics for context
 * @returns {HTMLElement} Week cell element
 */
function createWeekCell(week, _stats) {
  const cell = document.createElement('div');
  cell.className = `week-cell week-${week.status}`;
  cell.setAttribute('role', 'gridcell');
  cell.setAttribute('tabindex', week.status === 'current' ? '0' : '-1');
  
  // Accessibility attributes
  const weekNumber = week.index + 1;
  const dateRange = `${formatDate(week.startDate)} to ${formatDate(week.endDate)}`;
  cell.setAttribute('aria-label', `Week ${weekNumber}, ${dateRange}, ${week.status}`);
  
  // Add current week indicator
  if (week.status === 'current') {
    cell.classList.add('current-week');
    cell.setAttribute('aria-current', 'true');
    
    // Add visual indicator for current week
    const indicator = document.createElement('span');
    indicator.className = 'current-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    cell.appendChild(indicator);
  }
  
  // Add data attributes for potential interactions
  cell.dataset.weekIndex = week.index;
  cell.dataset.startDate = week.startDate;
  cell.dataset.endDate = week.endDate;
  cell.dataset.status = week.status;
  
  return cell;
}

/**
 * Renders statistics summary
 * @param {Object} profile - User profile
 * @param {HTMLElement} container - Container element for statistics
 * @param {Date} currentDate - Current date (defaults to now)
 */
export function renderStatistics(profile, container, currentDate = new Date()) {
  if (!profile || !container) {
    throw new Error('Profile and container are required for statistics rendering');
  }

  const stats = getLifeStatistics(profile, currentDate);
  
  // Clear existing content
  container.innerHTML = '';
  
  // Create statistics grid
  const statsGrid = document.createElement('div');
  statsGrid.className = 'statistics-grid';
  statsGrid.setAttribute('role', 'region');
  statsGrid.setAttribute('aria-label', 'Life statistics summary');
  
  // Current age
  const ageCard = createStatCard(
    'Current Age',
    `${stats.currentAge} years`,
    'age-stat',
    `You are currently ${stats.currentAge} years old`
  );
  
  // Weeks lived
  const livedCard = createStatCard(
    'Weeks Lived',
    formatNumber(stats.weeksLived),
    'lived-stat',
    `You have lived ${stats.weeksLived} weeks since birth`
  );
  
  // Weeks remaining
  const remainingCard = createStatCard(
    'Weeks Remaining',
    formatNumber(stats.weeksRemaining),
    'remaining-stat',
    `Approximately ${stats.weeksRemaining} weeks remaining based on life expectancy`
  );
  
  // Percentage completed
  const percentage = ((stats.weeksLived / stats.totalWeeks) * 100).toFixed(1);
  const percentageCard = createStatCard(
    'Life Progress',
    `${percentage}%`,
    'progress-stat',
    `${percentage}% of expected life weeks have been lived`
  );
  
  statsGrid.appendChild(ageCard);
  statsGrid.appendChild(livedCard);
  statsGrid.appendChild(remainingCard);
  statsGrid.appendChild(percentageCard);
  
  container.appendChild(statsGrid);
}

/**
 * Creates a statistics card
 * @param {string} label - Card label
 * @param {string} value - Card value
 * @param {string} className - CSS class name
 * @param {string} description - Accessibility description
 * @returns {HTMLElement} Statistics card element
 */
function createStatCard(label, value, className, description) {
  const card = document.createElement('div');
  card.className = `stat-card ${className}`;
  card.setAttribute('role', 'group');
  card.setAttribute('aria-label', description);
  
  const labelElement = document.createElement('div');
  labelElement.className = 'stat-label';
  labelElement.textContent = label;
  
  const valueElement = document.createElement('div');
  valueElement.className = 'stat-value';
  valueElement.textContent = value;
  
  card.appendChild(labelElement);
  card.appendChild(valueElement);
  
  return card;
}

/**
 * Adds keyboard navigation support to the grid
 * @param {HTMLElement} grid - Grid container element
 */
function addKeyboardNavigation(grid) {
  grid.addEventListener('keydown', (event) => {
    const currentCell = grid.querySelector('.week-cell[tabindex="0"]');
    if (!currentCell) return;
    
    let nextCell = null;
    
    switch (event.key) {
    case 'ArrowRight':
      nextCell = currentCell.nextElementSibling;
      break;
    case 'ArrowLeft':
      nextCell = currentCell.previousElementSibling;
      break;
    case 'ArrowDown':
      // Move to same position in next row (next year)
      nextCell = findCellInDirection(currentCell, 'down');
      break;
    case 'ArrowUp':
      // Move to same position in previous row (previous year)
      nextCell = findCellInDirection(currentCell, 'up');
      break;
    case 'Home':
      nextCell = grid.querySelector('.week-cell');
      break;
    case 'End': {
      const cells = grid.querySelectorAll('.week-cell');
      nextCell = cells.at(-1);
      break;
    }
    default:
      return; // Don't prevent default for other keys
    }
    
    if (nextCell) {
      event.preventDefault();
      moveFocus(currentCell, nextCell);
    }
  });
}

/**
 * Finds a cell in a specific direction for keyboard navigation
 * @param {HTMLElement} currentCell - Current focused cell
 * @param {string} direction - 'up' or 'down'
 * @returns {HTMLElement|null} Next cell or null
 */
function findCellInDirection(currentCell, direction) {
  const currentRow = currentCell.parentElement;
  const currentIndex = Array.from(currentRow.children).indexOf(currentCell);
  
  const yearSection = currentRow.parentElement;
  const allYearSections = Array.from(yearSection.parentElement.children);
  const currentYearIndex = allYearSections.indexOf(yearSection);
  
  let targetYearIndex;
  if (direction === 'down') {
    targetYearIndex = currentYearIndex + 1;
  } else {
    targetYearIndex = currentYearIndex - 1;
  }
  
  if (targetYearIndex < 0 || targetYearIndex >= allYearSections.length) {
    return null;
  }
  
  const targetYear = allYearSections[targetYearIndex];
  const targetRow = targetYear.querySelector('.weeks-row');
  const targetCells = targetRow.children;
  
  // Return cell at same index, or last cell if index is too high
  return targetCells[Math.min(currentIndex, targetCells.length - 1)] || null;
}

/**
 * Moves focus between cells
 * @param {HTMLElement} oldCell - Previously focused cell
 * @param {HTMLElement} newCell - Cell to focus
 */
function moveFocus(oldCell, newCell) {
  oldCell.setAttribute('tabindex', '-1');
  newCell.setAttribute('tabindex', '0');
  newCell.focus();
}

/**
 * Formats a date string for display
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Formats a number with thousands separators
 * @param {number} number - Number to format
 * @returns {string} Formatted number
 */
function formatNumber(number) {
  return number.toLocaleString('en-US');
}

/**
 * Re-renders the current week highlight when time changes
 * @param {HTMLElement} gridContainer - Grid container element
 * @param {Object} profile - User profile
 * @param {Date} currentDate - New current date
 */
export function updateCurrentWeek(gridContainer, profile, currentDate = new Date()) {
  const weeks = generateLifeWeeks(profile, currentDate);
  const currentWeek = weeks.find(week => week.status === 'current');
  
  // Remove previous current week indicators
  const previousCurrent = gridContainer.querySelectorAll('.current-week');
  for (const cell of previousCurrent) {
    cell.classList.remove('current-week');
    cell.removeAttribute('aria-current');
    cell.setAttribute('tabindex', '-1');
    
    // Remove current indicator span
    const indicator = cell.querySelector('.current-indicator');
    if (indicator) {
      indicator.remove();
    }
  }
  
  // Add new current week indicator
  if (currentWeek) {
    const newCurrentCell = gridContainer.querySelector(`[data-week-index="${currentWeek.index}"]`);
    if (newCurrentCell) {
      newCurrentCell.classList.add('current-week');
      newCurrentCell.setAttribute('aria-current', 'true');
      newCurrentCell.setAttribute('tabindex', '0');
      
      // Add visual indicator
      const indicator = document.createElement('span');
      indicator.className = 'current-indicator';
      indicator.setAttribute('aria-hidden', 'true');
      newCurrentCell.appendChild(indicator);
    }
  }
}

/**
 * Validate a single field
 * @param {string} fieldType - Type of field to validate
 * @param {any} value - Field value
 * @param {HTMLElement} fieldGroup - Field group element
 * @returns {boolean} Whether field is valid
 */
function validateField(fieldType, value, fieldGroup) {
  let result;
  if (fieldType === 'birthDate') {
    result = validateBirthDate(value);
  } else if (fieldType === 'lifeExpectancy') {
    result = validateLifeExpectancy(value);
  }
  
  const errorElement = fieldGroup.querySelector('.error-message');
  const inputElement = fieldGroup.querySelector('input');
  
  if (result.isValid) {
    // Clear error state
    fieldGroup.classList.remove('has-error');
    inputElement.setAttribute('aria-invalid', 'false');
    errorElement.textContent = '';
    errorElement.setAttribute('aria-live', 'off');
  } else {
    // Set error state
    fieldGroup.classList.add('has-error');
    inputElement.setAttribute('aria-invalid', 'true');
    errorElement.textContent = result.error;
    errorElement.setAttribute('aria-live', 'polite');
    inputElement.focus();
  }
  
  return result.isValid;
}

/**
 * Render settings panel for user profile configuration
 * @param {Object} profile - Current user profile
 * @param {HTMLElement} container - Container element
 * @param {Function} onProfileChange - Callback when profile changes
 */
export function renderSettingsPanel(profile, container, onProfileChange) {
  container.innerHTML = '';
  container.className = 'settings-panel';
  
  // Create settings form
  const settingsForm = document.createElement('form');
  settingsForm.className = 'settings-form';
  settingsForm.setAttribute('aria-label', 'Profile settings');
  settingsForm.setAttribute('novalidate', ''); // We handle validation manually
  
  // Birth date input
  const birthDateGroup = createInputGroup({
    id: 'birth-date',
    label: 'Birth Date',
    type: 'date',
    value: profile.birthDate,
    required: true,
    describedBy: 'birth-date-help birth-date-error',
    helpText: 'Enter your birth date in YYYY-MM-DD format',
  });
  
  // Life expectancy input
  const expectancyGroup = createInputGroup({
    id: 'life-expectancy',
    label: 'Life Expectancy (years)',
    type: 'number',
    value: profile.lifeExpectancyYears,
    min: 1,
    max: 130,
    required: true,
    describedBy: 'life-expectancy-help life-expectancy-error',
    helpText: 'Enter your expected lifespan in years (1-130)',
  });
  
  // Week start day select
  const weekStartGroup = createSelectGroup({
    id: 'week-start',
    label: 'Week Starts On',
    value: profile.weekStartDay,
    options: [
      { value: 'Monday', label: 'Monday' },
      { value: 'Sunday', label: 'Sunday' },
    ],
    describedBy: 'week-start-help',
    helpText: 'Choose which day starts the week',
  });
  
  // Form buttons
  const buttonGroup = document.createElement('div');
  buttonGroup.className = 'button-group';
  
  const saveButton = document.createElement('button');
  saveButton.type = 'submit';
  saveButton.className = 'btn btn--primary';
  saveButton.textContent = 'Save Changes';
  
  const resetButton = document.createElement('button');
  resetButton.type = 'button';
  resetButton.className = 'btn btn--secondary';
  resetButton.textContent = 'Reset to Defaults';
  
  buttonGroup.appendChild(saveButton);
  buttonGroup.appendChild(resetButton);
  
  // Assemble form
  settingsForm.appendChild(birthDateGroup);
  settingsForm.appendChild(expectancyGroup);
  settingsForm.appendChild(weekStartGroup);
  settingsForm.appendChild(buttonGroup);
  
  // Event handlers
  settingsForm.addEventListener('submit', handleFormSubmit);
  resetButton.addEventListener('click', handleReset);
  
  // Real-time validation
  const birthDateInput = settingsForm.querySelector('#birth-date');
  const expectancyInput = settingsForm.querySelector('#life-expectancy');
  
  birthDateInput.addEventListener('blur', () => validateField('birthDate', birthDateInput.value, birthDateGroup));
  expectancyInput.addEventListener('blur', () => validateField('lifeExpectancy', expectancyInput.value, expectancyGroup));
  
  container.appendChild(settingsForm);
  
  /**
   * Handle form submission
   * @param {Event} event - Form submit event
   */
  function handleFormSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(settingsForm);
    const newProfile = {
      birthDate: formData.get('birth-date'),
      lifeExpectancyYears: Number.parseInt(formData.get('life-expectancy'), 10),
      weekStartDay: formData.get('week-start'),
    };
    
    // Validate all fields
    const birthDateValid = validateField('birthDate', newProfile.birthDate, birthDateGroup);
    const expectancyValid = validateField('lifeExpectancy', newProfile.lifeExpectancyYears, expectancyGroup);
    
    if (birthDateValid && expectancyValid) {
      // Clear any previous errors
      clearAllErrors();
      onProfileChange(newProfile);
    } else {
      // Focus first invalid field
      const firstError = settingsForm.querySelector('.input-error');
      if (firstError) {
        firstError.focus();
      }
    }
  }
  
  /**
   * Handle reset to defaults
   */
  function handleReset() {
    const defaultProfile = getDefaultProfile();
    onProfileChange(defaultProfile);
  }
  
  /**
   * Clear all error states
   */
  function clearAllErrors() {
    const errorGroups = settingsForm.querySelectorAll('.has-error');
    for (const group of errorGroups) {
      group.classList.remove('has-error');
      const input = group.querySelector('input');
      const errorElement = group.querySelector('.error-message');
      
      if (input) input.setAttribute('aria-invalid', 'false');
      if (errorElement) {
        errorElement.textContent = '';
        errorElement.setAttribute('aria-live', 'off');
      }
    }
  }
}

/**
 * Create an input group with label, input, help text, and error message
 * @param {Object} config - Input configuration
 * @returns {HTMLElement} Input group element
 */
function createInputGroup(config) {
  const group = document.createElement('div');
  group.className = 'input-group';
  
  // Label
  const label = document.createElement('label');
  label.htmlFor = config.id;
  label.className = 'input-label';
  label.textContent = config.label;
  if (config.required) {
    label.innerHTML += ' <span class="required" aria-label="required">*</span>';
  }
  
  // Input
  const input = document.createElement('input');
  input.id = config.id;
  input.name = config.id;
  input.type = config.type;
  input.value = config.value;
  input.className = 'input-field';
  input.setAttribute('aria-describedby', config.describedBy);
  
  if (config.required) input.required = true;
  if (config.min !== undefined) input.min = config.min;
  if (config.max !== undefined) input.max = config.max;
  
  // Help text
  const helpText = document.createElement('div');
  helpText.id = `${config.id}-help`;
  helpText.className = 'help-text';
  helpText.textContent = config.helpText;
  
  // Error message
  const errorMessage = document.createElement('div');
  errorMessage.id = `${config.id}-error`;
  errorMessage.className = 'error-message';
  errorMessage.setAttribute('aria-live', 'off');
  
  group.appendChild(label);
  group.appendChild(input);
  group.appendChild(helpText);
  group.appendChild(errorMessage);
  
  return group;
}

/**
 * Create a select group with label, select, help text
 * @param {Object} config - Select configuration
 * @returns {HTMLElement} Select group element
 */
function createSelectGroup(config) {
  const group = document.createElement('div');
  group.className = 'input-group';
  
  // Label
  const label = document.createElement('label');
  label.htmlFor = config.id;
  label.className = 'input-label';
  label.textContent = config.label;
  
  // Select
  const select = document.createElement('select');
  select.id = config.id;
  select.name = config.id;
  select.className = 'input-field';
  select.setAttribute('aria-describedby', config.describedBy);
  
  // Options
  for (const option of config.options) {
    const optionElement = document.createElement('option');
    optionElement.value = option.value;
    optionElement.textContent = option.label;
    if (option.value === config.value) {
      optionElement.selected = true;
    }
    select.appendChild(optionElement);
  }
  
  // Help text
  const helpText = document.createElement('div');
  helpText.id = `${config.id}-help`;
  helpText.className = 'help-text';
  helpText.textContent = config.helpText;
  
  group.appendChild(label);
  group.appendChild(select);
  group.appendChild(helpText);
  
  return group;
}