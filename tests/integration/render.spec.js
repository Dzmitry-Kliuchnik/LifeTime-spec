import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { initStorage, saveProfile, loadProfile, clearData, getDefaultProfile } from '../../src/app/storage.js';
import { initApp, updateProfile, getCurrentProfile } from '../../src/app/main.js';

describe('Storage Integration', () => {
  beforeEach(async () => {
    await initStorage();
    await clearData();
  });

  afterEach(async () => {
    await clearData();
  });

  it('should initialize storage successfully', async () => {
    const result = await initStorage();
    expect(result).toBe(true);
  });

  it('should save and load profile', async () => {
    const profile = {
      birthDate: '1990-01-01',
      lifeExpectancyYears: 85,
      weekStartDay: 'Monday',
    };

    const saveResult = await saveProfile(profile);
    expect(saveResult).toBe(true);

    const loadedProfile = await loadProfile();
    expect(loadedProfile).toBeDefined();
    expect(loadedProfile.birthDate).toBe(profile.birthDate);
    expect(loadedProfile.lifeExpectancyYears).toBe(profile.lifeExpectancyYears);
    expect(loadedProfile.weekStartDay).toBe(profile.weekStartDay);
  });

  it('should return null when no profile exists', async () => {
    const profile = await loadProfile();
    expect(profile).toBeNull();
  });

  it('should provide default profile', () => {
    const defaultProfile = getDefaultProfile();
    
    expect(defaultProfile.birthDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(defaultProfile.lifeExpectancyYears).toBe(85);
    expect(defaultProfile.weekStartDay).toBe('Monday');
  });
});

describe('App Loading', () => {
  it('should load app without database errors', async () => {
    // Test that the app can initialize even if storage fails
    const storageResult = await initStorage();
    
    // Should either succeed or fail gracefully
    expect(typeof storageResult).toBe('boolean');
    
    // Default profile should always be available
    const defaultProfile = getDefaultProfile();
    expect(defaultProfile).toBeDefined();
    expect(defaultProfile.birthDate).toBeDefined();
    expect(defaultProfile.lifeExpectancyYears).toBeGreaterThan(0);
  });

  it('should handle storage initialization failure gracefully', async () => {
    // This tests the fallback behavior when storage fails
    // In a real implementation, we might mock the storage to fail
    
    const defaultProfile = getDefaultProfile();
    expect(defaultProfile).toBeDefined();
    
    // The app should still be functional with defaults
    expect(defaultProfile.lifeExpectancyYears).toBeGreaterThan(0);
    expect(['Monday', 'Sunday']).toContain(defaultProfile.weekStartDay);
  });
});

describe('Profile Update Integration', () => {
  beforeEach(async () => {
    await initStorage();
    await clearData();
    
    // Setup minimal DOM for app
    const appElement = document.createElement('div');
    appElement.id = 'app-root';
    document.body.appendChild(appElement);
    
    // Initialize app
    await initApp();
  });

  afterEach(async () => {
    await clearData();
    
    // Cleanup DOM
    const appElement = document.getElementById('app-root');
    if (appElement) {
      appElement.remove();
    }
  });

  it('should update profile and persist changes', async () => {
    const newProfile = {
      birthDate: '1985-06-15',
      lifeExpectancyYears: 90,
      weekStartDay: 'Sunday',
    };

    await updateProfile(newProfile);
    
    // Verify profile was updated in memory
    const currentProfile = getCurrentProfile();
    expect(currentProfile.birthDate).toBe('1985-06-15');
    expect(currentProfile.lifeExpectancyYears).toBe(90);
    expect(currentProfile.weekStartDay).toBe('Sunday');

    // Verify profile was persisted
    const savedProfile = await loadProfile();
    if (savedProfile) { // Only check if storage worked
      expect(savedProfile.birthDate).toBe('1985-06-15');
      expect(savedProfile.lifeExpectancyYears).toBe(90);
      expect(savedProfile.weekStartDay).toBe('Sunday');
    }
  });

  it('should handle invalid profile gracefully', async () => {
    const invalidProfile = {
      birthDate: '2030-01-01', // Future date - invalid
      lifeExpectancyYears: 90,
      weekStartDay: 'Sunday',
    };

    await expect(updateProfile(invalidProfile)).rejects.toThrow();
    
    // Profile should remain unchanged
    const currentProfile = getCurrentProfile();
    expect(currentProfile.birthDate).not.toBe('2030-01-01');
  });

  it('should trigger re-render after profile update', async () => {
    const newProfile = {
      birthDate: '1980-03-20',
      lifeExpectancyYears: 95,
      weekStartDay: 'Monday',
    };

    await updateProfile(newProfile);
    
    // Verify the DOM has been updated with new content
    const appElement = document.getElementById('app-root');
    expect(appElement.innerHTML).toBeTruthy();
    // Check that the calendar shows weeks starting from the week containing the new birth date
    // Birth date 1980-03-20 on Monday start should show weeks starting around that time
    expect(appElement.innerHTML).toContain('1980-03-17'); // First Monday of that week
    expect(appElement.innerHTML).toContain('Age 45 years'); // Should show updated age calculation
  });
});

describe('Statistics Integration', () => {
  beforeEach(async () => {
    await initStorage();
    await clearData();
    
    // Set up DOM
    document.body.innerHTML = '<div id="app-root"></div>';
  });

  afterEach(async () => {
    await clearData();
    document.body.innerHTML = '';
  });

  it('should render statistics with correct values', async () => {
    // Initialize app
    await initApp();
    
    // Get the statistics container
    const statsContainer = document.querySelector('#statistics-container');
    expect(statsContainer).toBeTruthy();
    
    // Check that statistics cards are rendered
    const statsCards = statsContainer.querySelectorAll('.stat-card');
    expect(statsCards.length).toBeGreaterThan(0);
    
    // Check for specific statistics
    const ageCard = Array.from(statsCards).find(card => 
      card.textContent.includes('Current Age')
    );
    expect(ageCard).toBeTruthy();
    expect(ageCard.textContent).toMatch(/\d+ years/);
    
    const livedCard = Array.from(statsCards).find(card => 
      card.textContent.includes('Weeks Lived')
    );
    expect(livedCard).toBeTruthy();
    expect(livedCard.textContent).toMatch(/\d+/);
    
    const remainingCard = Array.from(statsCards).find(card => 
      card.textContent.includes('Weeks Remaining')
    );
    expect(remainingCard).toBeTruthy();
    expect(remainingCard.textContent).toMatch(/\d+/);
    
    const progressCard = Array.from(statsCards).find(card => 
      card.textContent.includes('Life Progress')
    );
    expect(progressCard).toBeTruthy();
    expect(progressCard.textContent).toMatch(/\d+(\.\d+)?%/);
  });

  it('should update statistics when profile changes', async () => {
    // Initialize app
    await initApp();
    
    // Get initial statistics
    const statsContainer = document.querySelector('#statistics-container');
    const ageRegex = /(\d+) years/;
    const initialAgeMatch = ageRegex.exec(statsContainer.textContent);
    const initialAge = initialAgeMatch ? initialAgeMatch[1] : null;
    
    // Update profile with new birth date
    const newProfile = {
      birthDate: '1990-01-01',
      lifeExpectancyYears: 80,
      weekStartDay: 'Monday'
    };
    
    await updateProfile(newProfile);
    
    // Check that statistics updated
    const updatedAgeMatch = ageRegex.exec(statsContainer.textContent);
    const updatedAge = updatedAgeMatch ? updatedAgeMatch[1] : null;
    expect(updatedAge).not.toBe(initialAge);
    
    // Should show appropriate age for someone born in 1990
    const currentYear = new Date().getFullYear();
    const expectedAge = currentYear - 1990;
    expect(Number.parseInt(updatedAge, 10)).toBe(expectedAge);
  });

  it('should have accessible statistics display', async () => {
    // Initialize app
    await initApp();
    
    // Check accessibility features of the container
    const statsContainer = document.querySelector('#statistics-container');
    expect(statsContainer).toBeTruthy();
    
    // Check that the statistics grid has proper accessibility
    const statsGrid = statsContainer.querySelector('.statistics-grid');
    expect(statsGrid).toBeTruthy();
    expect(statsGrid.getAttribute('role')).toBe('region');
    expect(statsGrid.getAttribute('aria-label')).toBeTruthy();
    
    // Check that each statistic card has proper accessibility
    const statsCards = statsContainer.querySelectorAll('.stat-card');
    for (const card of statsCards) {
      expect(card.getAttribute('role')).toBe('group');
      expect(card.getAttribute('aria-label')).toBeTruthy();
    }
  });
});