import { DEFAULT_SEQUENCE_CONFIG, STORAGE_KEY } from '../config/defaults.js';

function loadPersistedConfig() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function savePersistedConfig(config) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota or private-browsing errors cleanly
  }
}

/**
 * Simple reactive state store for studio configuration.
 */
export function createStudioState(initialOverrides = {}) {
  const persisted = typeof window !== 'undefined' ? loadPersistedConfig() : {};
  let state = {
    ...DEFAULT_SEQUENCE_CONFIG,
    ...persisted,
    ...initialOverrides,
  };

  const listeners = new Set();

  function emit(changedKeys) {
    const snapshot = { ...state };
    listeners.forEach((fn) => fn(snapshot, changedKeys));
  }

  return {
    get() {
      return { ...state };
    },
    update(partial = {}, { persist = true } = {}) {
      const changedKeys = Object.keys(partial);
      if (!changedKeys.length) return { ...state };
      state = { ...state, ...partial };
      if (persist && typeof window !== 'undefined') {
        savePersistedConfig(state);
      }
      emit(changedKeys);
      return { ...state };
    },
    reset() {
      state = { ...DEFAULT_SEQUENCE_CONFIG };
      if (typeof window !== 'undefined') {
        savePersistedConfig(state);
      }
      emit(Object.keys(state));
      return { ...state };
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
