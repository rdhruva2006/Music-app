/**
 * E2E Test Suite - Tier 1: Feature Coverage
 * Validates fundamental feature functionality across all 4 key domain areas.
 * Minimum 5 tests per feature.
 */

const {
  generateUniqueEmail,
  assertEqual,
  assertNotEqual,
  assertTrue,
  assertDefined,
  assertArray,
  createSampleSong
} = require('../utils/test-helpers');

async function runTier1(client) {
  const results = [];
  const runTest = async (name, fn) => {
    const start = Date.now();
    try {
      await fn();
      results.push({ name, passed: true, durationMs: Date.now() - start });
    } catch (error) {
      results.push({ name, passed: false, durationMs: Date.now() - start, error: error.message });
    }
  };

  // Shared state for multi-step feature tests
  let testUser = { email: generateUniqueEmail('t1_user'), password: 'password123' };
  let authToken = null;
  let savedSongId = null;

  // --- FEATURE 1: AUTH ENDPOINTS ---
  await runTest('T1.1_Auth_Register_Success', async () => {
    const res = await client.post('/api/auth/register', testUser);
    assertEqual(res.status, 201, 'Registration status code');
    assertDefined(res.data.token, 'Token in registration response');
    assertDefined(res.data.user, 'User object in registration response');
    assertEqual(res.data.user.email, testUser.email.toLowerCase(), 'User email match');
    authToken = res.data.token;
  });

  await runTest('T1.2_Auth_Login_Success', async () => {
    const res = await client.post('/api/auth/login', testUser);
    assertEqual(res.status, 200, 'Login status code');
    assertDefined(res.data.token, 'Token in login response');
    assertDefined(res.data.user.id, 'User ID in login response');
  });

  await runTest('T1.3_Auth_JWT_Token_Structure', async () => {
    assertTrue(typeof authToken === 'string', 'Token is string');
    const parts = authToken.split('.');
    assertEqual(parts.length, 3, 'JWT has 3 parts (header, payload, signature)');
  });

  await runTest('T1.4_Auth_Login_Case_Insensitivity', async () => {
    const upperEmailUser = { email: testUser.email.toUpperCase(), password: testUser.password };
    const res = await client.post('/api/auth/login', upperEmailUser);
    assertEqual(res.status, 200, 'Login with uppercase email status code');
    assertDefined(res.data.token, 'Token received on case-insensitive login');
  });

  await runTest('T1.5_Auth_Response_Payload_Format', async () => {
    const newEmail = generateUniqueEmail('t1_fmt');
    const res = await client.post('/api/auth/register', { email: newEmail, password: 'password123' });
    assertEqual(res.status, 201);
    assertTrue(typeof res.data.user.id === 'number' || typeof res.data.user.id === 'string', 'User ID exists');
    assertEqual(res.data.user.email, newEmail.toLowerCase());
  });

  // --- FEATURE 2: CATALOG SEARCH ENDPOINT ---
  await runTest('T1.6_Catalog_Search_Valid_Query', async () => {
    const res = await client.get('/api/catalog/search?query=Coldplay');
    assertEqual(res.status, 200, 'Catalog search status code');
    assertArray(res.data, 'Catalog search response array');
    assertTrue(res.data.length > 0, 'Returned non-empty catalog items');
  });

  await runTest('T1.7_Catalog_Search_Item_Schema', async () => {
    const res = await client.get('/api/catalog/search?query=Jazz');
    assertEqual(res.status, 200);
    assertArray(res.data);
    const item = res.data[0];
    assertDefined(item.appleCatalogId, 'appleCatalogId present');
    assertDefined(item.title, 'title present');
    assertDefined(item.artistName, 'artistName present');
    assertDefined(item.genre, 'genre present');
    assertDefined(item.releaseDate, 'releaseDate present');
  });

  await runTest('T1.8_Catalog_Search_Multiple_Keywords', async () => {
    const res = await client.get('/api/catalog/search?query=Michael%20Jackson');
    assertEqual(res.status, 200);
    assertArray(res.data);
  });

  await runTest('T1.9_Catalog_Search_URL_Encoded_Spaces', async () => {
    const res = await client.get('/api/catalog/search?query=Dua+Lipa');
    assertEqual(res.status, 200);
    assertArray(res.data);
  });

  await runTest('T1.10_Catalog_Search_Response_Types', async () => {
    const res = await client.get('/api/catalog/search?query=Pop');
    assertEqual(res.status, 200);
    const item = res.data[0];
    assertTrue(typeof item.appleCatalogId === 'number' || typeof item.appleCatalogId === 'string', 'appleCatalogId type');
    assertTrue(typeof item.title === 'string', 'title string type');
  });

  // --- FEATURE 3: LIBRARY CRUD ENDPOINTS ---
  await runTest('T1.11_Library_Create_Song', async () => {
    const sampleSong = createSampleSong({ title: 'T1 Song Save' });
    const res = await client.post('/api/library', sampleSong, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(res.status, 201, 'Create song status code');
    assertDefined(res.data.id, 'Saved song ID present');
    assertEqual(res.data.title, sampleSong.title, 'Saved song title match');
    savedSongId = res.data.id;
  });

  await runTest('T1.12_Library_Get_List', async () => {
    const res = await client.get('/api/library', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(res.status, 200, 'Get library status code');
    assertArray(res.data, 'Library songs array');
    const found = res.data.find(s => s.id === savedSongId);
    assertDefined(found, 'Saved song found in library list');
  });

  await runTest('T1.13_Library_Update_Rating_Notes', async () => {
    const updatePayload = { userRating: 4, userNotes: 'Updated note in T1 test' };
    const res = await client.put(`/api/library/${savedSongId}`, updatePayload, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(res.status, 200, 'Update song status code');
    assertEqual(res.data.userRating, 4, 'Updated userRating');
    assertEqual(res.data.userNotes, 'Updated note in T1 test', 'Updated userNotes');
  });

  await runTest('T1.14_Library_Delete_Song', async () => {
    const tempSong = createSampleSong({ title: 'Temp Song Delete' });
    const createRes = await client.post('/api/library', tempSong, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const tempId = createRes.data.id;

    const delRes = await client.delete(`/api/library/${tempId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(delRes.status, 204, 'Delete song status code 204');
  });

  await runTest('T1.15_Library_Verify_Deleted_Song_Absent', async () => {
    const tempSong = createSampleSong({ title: 'Verify Absence' });
    const createRes = await client.post('/api/library', tempSong, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const tempId = createRes.data.id;

    await client.delete(`/api/library/${tempId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    const listRes = await client.get('/api/library', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const found = listRes.data.find(s => s.id === tempId);
    assertEqual(found, undefined, 'Deleted song should not exist in library list');
  });

  // --- FEATURE 4: AI RECOMMENDATIONS ENDPOINT ---
  await runTest('T1.16_AI_Recommendations_With_Library', async () => {
    const res = await client.get('/api/recommendations', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(res.status, 200, 'AI Recommendations status code');
    assertDefined(res.data.recommendations, 'recommendations array in response');
    assertArray(res.data.recommendations);
    assertTrue(res.data.recommendations.length > 0, 'At least 1 recommendation returned');
  });

  await runTest('T1.17_AI_Recommendations_Schema_Validation', async () => {
    const res = await client.get('/api/recommendations', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(res.status, 200);
    const rec = res.data.recommendations[0];
    assertDefined(rec.title, 'Recommendation title');
    assertDefined(rec.artistName, 'Recommendation artistName');
    assertDefined(rec.genre, 'Recommendation genre');
    assertDefined(rec.rationale, 'Recommendation rationale');
  });

  await runTest('T1.18_AI_Recommendations_Empty_Library_Fallback', async () => {
    // New user with no saved songs
    const newUser = { email: generateUniqueEmail('t1_empty'), password: 'password123' };
    const regRes = await client.post('/api/auth/register', newUser);
    const newAuthToken = regRes.data.token;

    const res = await client.get('/api/recommendations', {
      headers: { Authorization: `Bearer ${newAuthToken}` }
    });
    assertEqual(res.status, 200, 'AI Recommendations empty library status');
    assertDefined(res.data.recommendations);
    assertArray(res.data.recommendations);
    assertTrue(res.data.recommendations.length > 0, 'Fallback recommendations provided');
  });

  await runTest('T1.19_AI_Recommendations_Requires_Auth', async () => {
    const res = await client.get('/api/recommendations');
    assertEqual(res.status, 401, 'Unauthenticated recommendations request should fail with 401');
  });

  await runTest('T1.20_AI_Recommendations_Content_Type', async () => {
    const res = await client.get('/api/recommendations', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(res.status, 200);
    assertDefined(res.headers['content-type']);
    assertTrue(res.headers['content-type'].includes('application/json'), 'Content-type is JSON');
  });

  return results;
}

module.exports = runTier1;
