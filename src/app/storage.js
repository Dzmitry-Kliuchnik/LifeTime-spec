/**
 * SQLite WASM storage for Life Weeks Calendar
 * Handles local persistence of user profile data using SQLite in the browser
 */

let sqlite3;
let db;

/**
 * Initialize SQLite WASM with OPFS support
 * @returns {Promise<boolean>} Success status
 */
export async function initStorage() {
  try {
    // Lazy load SQLite WASM
    if (!sqlite3) {
      // For now, we'll use a mock implementation until SQLite WASM is properly integrated
      // In production, this would dynamically import the SQLite WASM module
      sqlite3 = createMockSQLite();
    }

    // Try to open/create database with OPFS if available, fallback to in-memory
    const dbPath = 'opfs-file:life-weeks.db';
    
    try {
      db = new sqlite3.Database(dbPath);
    } catch (opfsError) {
      console.warn('OPFS not available, using in-memory database:', opfsError.message);
      db = new sqlite3.Database(':memory:');
    }

    // Create schema
    await createSchema();
    
    return true;
  } catch (error) {
    console.error('Failed to initialize storage:', error);
    return false;
  }
}

/**
 * Create database schema
 */
async function createSchema() {
  const schema = `
    CREATE TABLE IF NOT EXISTS user_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      birth_date TEXT NOT NULL,
      life_expectancy_years INTEGER NOT NULL CHECK (life_expectancy_years BETWEEN 1 AND 130),
      week_start_day TEXT NOT NULL CHECK (week_start_day IN ('Monday','Sunday')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `;
  
  db.exec(schema);
}

/**
 * Save user profile (singleton)
 * @param {Object} profile - User profile data
 * @param {string} profile.birthDate - Birth date in YYYY-MM-DD format
 * @param {number} profile.lifeExpectancyYears - Life expectancy in years
 * @param {string} profile.weekStartDay - Week start day preference
 * @returns {Promise<boolean>} Success status
 */
export async function saveProfile(profile) {
  try {
    if (!db) {
      throw new Error('Storage not initialized');
    }

    const stmt = db.prepare(`
      INSERT OR REPLACE INTO user_profile (id, birth_date, life_expectancy_years, week_start_day, updated_at)
      VALUES (1, ?, ?, ?, CURRENT_TIMESTAMP)
    `);
    
    stmt.run([
      profile.birthDate,
      profile.lifeExpectancyYears,
      profile.weekStartDay
    ]);
    
    stmt.finalize();
    return true;
  } catch (error) {
    console.error('Failed to save profile:', error);
    return false;
  }
}

/**
 * Load user profile
 * @returns {Promise<Object|null>} User profile or null if not found
 */
export async function loadProfile() {
  try {
    if (!db) {
      throw new Error('Storage not initialized');
    }

    const stmt = db.prepare('SELECT * FROM user_profile WHERE id = 1');
    const row = stmt.get();
    stmt.finalize();
    
    if (!row) {
      return null;
    }
    
    return {
      birthDate: row.birth_date,
      lifeExpectancyYears: row.life_expectancy_years,
      weekStartDay: row.week_start_day,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  } catch (error) {
    console.error('Failed to load profile:', error);
    return null;
  }
}

/**
 * Check if profile exists
 * @returns {Promise<boolean>} True if profile exists
 */
export async function hasProfile() {
  try {
    if (!db) {
      return false;
    }

    const stmt = db.prepare('SELECT COUNT(*) as count FROM user_profile WHERE id = 1');
    const row = stmt.get();
    stmt.finalize();
    
    return row.count > 0;
  } catch (error) {
    console.error('Failed to check profile existence:', error);
    return false;
  }
}

/**
 * Clear all data (for testing or reset)
 * @returns {Promise<boolean>} Success status
 */
export async function clearData() {
  try {
    if (!db) {
      throw new Error('Storage not initialized');
    }

    db.exec('DELETE FROM user_profile');
    return true;
  } catch (error) {
    console.error('Failed to clear data:', error);
    return false;
  }
}

/**
 * Close database connection
 * @returns {Promise<void>}
 */
export async function closeStorage() {
  try {
    if (db) {
      db.close();
      db = null;
    }
  } catch (error) {
    console.error('Failed to close storage:', error);
  }
}

/**
 * Get default profile for new users
 * @returns {Object} Default profile
 */
export function getDefaultProfile() {
  const defaultBirthDate = new Date();
  defaultBirthDate.setFullYear(defaultBirthDate.getFullYear() - 30); // 30 years old by default
  
  return {
    birthDate: defaultBirthDate.toISOString().slice(0, 10),
    lifeExpectancyYears: 85,
    weekStartDay: 'Monday',
  };
}

/**
 * Mock SQLite implementation for development/testing
 * In production, this would be replaced with the actual SQLite WASM module
 */
function createMockSQLite() {
  const inMemoryData = new Map();
  
  return {
    Database: class MockDatabase {
      constructor(path) {
        this.path = path;
        this.isOpfs = path.startsWith('opfs-file:');
        
        // Simulate OPFS availability check
        if (this.isOpfs && typeof navigator !== 'undefined' && !navigator.storage?.getDirectory) {
          throw new Error('OPFS not supported');
        }
      }
      
      exec(sql) {
        // Mock schema creation - no-op for this implementation
        if (sql.includes('CREATE TABLE')) {
          // Schema creation handled
        } else if (sql.includes('DELETE FROM user_profile')) {
          inMemoryData.clear();
        }
      }
      
      prepare(sql) {
        return {
          run: (params = []) => {
            if (sql.includes('INSERT OR REPLACE')) {
              inMemoryData.set('profile', {
                id: 1,
                birth_date: params[0],
                life_expectancy_years: params[1],
                week_start_day: params[2],
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              });
            }
          },
          
          get: () => {
            if (sql.includes('SELECT * FROM user_profile')) {
              return inMemoryData.get('profile') || null;
            }
            
            if (sql.includes('SELECT COUNT')) {
              return { count: inMemoryData.has('profile') ? 1 : 0 };
            }
            
            return null;
          },
          
          finalize: () => {
            // No-op for mock
          }
        };
      }
      
      close() {
        // No-op for mock
      }
    }
  };
}