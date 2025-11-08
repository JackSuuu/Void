import AsyncStorage from '@react-native-async-storage/async-storage';
import uuid from 'react-native-uuid';

const STORAGE_KEY = '@void_journal_entries';

/**
 * Get all journal entries
 * @returns {Promise<Array>} Array of journal entries
 */
export const getEntries = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    const entries = jsonValue != null ? JSON.parse(jsonValue) : [];
    // Sort by timestamp, newest first
    return entries.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error('Error loading entries:', error);
    return [];
  }
};

/**
 * Get a single journal entry by ID
 * @param {string} id - Entry ID
 * @returns {Promise<Object|null>} The entry object or null
 */
export const getEntry = async (id) => {
  try {
    const entries = await getEntries();
    return entries.find(entry => entry.id === id) || null;
  } catch (error) {
    console.error('Error loading entry:', error);
    return null;
  }
};

/**
 * Save a journal entry (create or update)
 * @param {string} content - Entry content
 * @param {string} id - Entry ID (optional, for updates)
 * @returns {Promise<Object>} The saved entry
 */
export const saveEntry = async (content, id = null) => {
  try {
    const entries = await getEntries();
    
    if (id) {
      // Update existing entry
      const index = entries.findIndex(entry => entry.id === id);
      if (index !== -1) {
        entries[index] = {
          ...entries[index],
          content,
          updatedAt: Date.now(),
        };
      }
    } else {
      // Create new entry
      const newEntry = {
        id: uuid.v4(),
        content,
        timestamp: Date.now(),
        updatedAt: Date.now(),
      };
      entries.push(newEntry);
    }
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return id ? entries.find(e => e.id === id) : entries[entries.length - 1];
  } catch (error) {
    console.error('Error saving entry:', error);
    throw error;
  }
};

/**
 * Delete a journal entry
 * @param {string} id - Entry ID
 * @returns {Promise<boolean>} Success status
 */
export const deleteEntry = async (id) => {
  try {
    const entries = await getEntries();
    const filteredEntries = entries.filter(entry => entry.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filteredEntries));
    return true;
  } catch (error) {
    console.error('Error deleting entry:', error);
    return false;
  }
};

/**
 * Clear all entries (use with caution!)
 * @returns {Promise<boolean>} Success status
 */
export const clearAllEntries = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing entries:', error);
    return false;
  }
};
