/**
 * Test Helpers & Assertion Utilities
 * Music Catalog Insights Platform
 */

function generateUniqueEmail(prefix = 'user') {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `${prefix}_${timestamp}_${random}@example.com`;
}

function assertEqual(actual, expected, message = '') {
  if (actual !== expected) {
    throw new Error(`${message ? message + ': ' : ''}Expected ${JSON.stringify(expected)}, but got ${JSON.stringify(actual)}`);
  }
}

function assertNotEqual(actual, expected, message = '') {
  if (actual === expected) {
    throw new Error(`${message ? message + ': ' : ''}Expected values not to equal ${JSON.stringify(expected)}`);
  }
}

function assertTrue(condition, message = 'Expected condition to be true') {
  if (!condition) {
    throw new Error(message);
  }
}

function assertDefined(value, message = 'Expected value to be defined') {
  if (value === undefined || value === null) {
    throw new Error(message);
  }
}

function assertArray(value, message = 'Expected value to be an Array') {
  if (!Array.isArray(value)) {
    throw new Error(`${message}, got type ${typeof value}`);
  }
}

function assertIncludes(container, item, message = '') {
  if (typeof container === 'string' || Array.isArray(container)) {
    if (!container.includes(item)) {
      throw new Error(`${message ? message + ': ' : ''}Expected ${JSON.stringify(container)} to include ${JSON.stringify(item)}`);
    }
  } else {
    throw new Error('Container must be string or array');
  }
}

function createSampleSong(overrides = {}) {
  return {
    appleCatalogId: 1000000 + Math.floor(Math.random() * 9000000),
    title: 'Test Song ' + Math.floor(Math.random() * 1000),
    artistName: 'Test Artist',
    genre: 'Rock',
    releaseDate: '2023-01-01',
    artworkUrl: 'https://example.com/artwork.jpg',
    durationMs: 210000,
    trackCount: 1,
    userRating: 5,
    userNotes: 'Great track for testing',
    ...overrides
  };
}

module.exports = {
  generateUniqueEmail,
  assertEqual,
  assertNotEqual,
  assertTrue,
  assertDefined,
  assertArray,
  assertIncludes,
  createSampleSong
};
