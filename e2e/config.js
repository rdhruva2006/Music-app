/**
 * E2E Test Infrastructure Configuration
 * Music Catalog Insights Platform
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';
const MOCK_PORT = parseInt(process.env.MOCK_PORT || '8089', 10);
const TIMEOUT_MS = parseInt(process.env.TIMEOUT_MS || '10000', 10);

module.exports = {
  baseUrl: BASE_URL,
  mockPort: MOCK_PORT,
  timeoutMs: TIMEOUT_MS,
  defaultHeaders: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
};
