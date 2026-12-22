/**
 * Vitest setup file
 */

import { afterEach } from 'vitest';

// Mock fetch for tests that don't use MSW
if (typeof globalThis.fetch === 'undefined') {
  globalThis.fetch = async () => {
    throw new Error('fetch is not mocked');
  };
}

// Clean up after tests
afterEach(() => {
  // Reset any global state if needed
});
