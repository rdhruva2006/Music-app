/**
 * E2E Test Suite - Tier 2: Boundary & Corner Cases
 * Validates system resilience against invalid inputs, edge conditions, malformed tokens, and error states.
 * Minimum 5 tests per feature area.
 */

const {
  generateUniqueEmail,
  assertEqual,
  assertTrue,
  createSampleSong
} = require('../utils/test-helpers');

async function runTier2(client) {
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

  let registeredUser = { email: generateUniqueEmail('t2_user'), password: 'Password123!' };
  let authToken = null;

  // Setup user for Tier 2 tests
  await runTest('T2.0_Setup_User', async () => {
    const regRes = await client.post('/api/auth/register', registeredUser);
    assertEqual(regRes.status, 201);
    authToken = regRes.data.token;
  });

  // --- FEATURE 1: AUTH BOUNDARY & CORNER CASES ---
  await runTest('T2.1_Auth_Register_Duplicate_Email', async () => {
    const res = await client.post('/api/auth/register', registeredUser);
    assertTrue(res.status === 400 || res.status === 409, `Expected 400 or 409 for duplicate email, got ${res.status}`);
  });

  await runTest('T2.2_Auth_Login_Invalid_Password', async () => {
    const res = await client.post('/api/auth/login', { email: registeredUser.email, password: 'WrongPassword' });
    assertEqual(res.status, 401, 'Login with incorrect password returns 401');
  });

  await runTest('T2.3_Auth_Login_Nonexistent_User', async () => {
    const res = await client.post('/api/auth/login', { email: 'nonexistent_user_9999@example.com', password: 'password123' });
    assertEqual(res.status, 401, 'Login with non-existent email returns 401');
  });

  await runTest('T2.4_Auth_Register_Malformed_Email', async () => {
    const res = await client.post('/api/auth/register', { email: 'not-an-email-address', password: 'password123' });
    assertEqual(res.status, 400, 'Register with malformed email returns 400');
  });

  await runTest('T2.5_Auth_Register_Short_Password', async () => {
    const res = await client.post('/api/auth/register', { email: generateUniqueEmail('short_pass'), password: '123' });
    assertEqual(res.status, 400, 'Register with password < 6 chars returns 400');
  });

  // --- FEATURE 2: CATALOG SEARCH BOUNDARY & CORNER CASES ---
  await runTest('T2.6_Catalog_Search_Empty_Query', async () => {
    const res = await client.get('/api/catalog/search?query=');
    assertTrue(res.status === 400 || (res.status === 200 && Array.isArray(res.data) && res.data.length === 0), 'Empty search query handling');
  });

  await runTest('T2.7_Catalog_Search_Special_Characters', async () => {
    const res = await client.get('/api/catalog/search?query=%40%23%24%25%5E%26*()');
    assertEqual(res.status, 200, 'Special characters search returns 200 OK');
    assertTrue(Array.isArray(res.data), 'Returns valid JSON array');
  });

  await runTest('T2.8_Catalog_Search_No_Results_Gibberish', async () => {
    const res = await client.get('/api/catalog/search?query=qwerty12345zxysdf');
    assertEqual(res.status, 200, 'No results search returns 200 OK');
    assertTrue(Array.isArray(res.data), 'Returns array');
    assertEqual(res.data.length, 0, 'No matching results array is empty');
  });

  await runTest('T2.9_Catalog_Search_Very_Long_Query', async () => {
    const longQuery = 'A'.repeat(300);
    const res = await client.get(`/api/catalog/search?query=${encodeURIComponent(longQuery)}`);
    assertTrue(res.status === 200 || res.status === 400, 'Long query handled gracefully without server crash');
  });

  await runTest('T2.10_Catalog_Search_Missing_Param', async () => {
    const res = await client.get('/api/catalog/search');
    assertEqual(res.status, 400, 'Missing query parameter returns 400');
  });

  // --- FEATURE 3: LIBRARY CRUD BOUNDARY & CORNER CASES ---
  await runTest('T2.11_Library_Create_Missing_Required_Fields', async () => {
    const invalidSong = { genre: 'Rock' }; // Missing title, artistName, appleCatalogId
    const res = await client.post('/api/library', invalidSong, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(res.status, 400, 'Create song with missing fields returns 400');
  });

  await runTest('T2.12_Library_Update_Invalid_Rating_Range', async () => {
    // Save a valid song first
    const createRes = await client.post('/api/library', createSampleSong(), {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const songId = createRes.data.id;

    // Try setting userRating to 10 (valid range 1..5)
    const res = await client.put(`/api/library/${songId}`, { userRating: 10 }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(res.status, 400, 'Out-of-range user rating (10) returns 400 Bad Request');
  });

  await runTest('T2.13_Library_Update_Nonexistent_ID', async () => {
    const res = await client.put('/api/library/999999', { userRating: 5 }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(res.status, 404, 'Update non-existent song returns 404');
  });

  await runTest('T2.14_Library_Delete_Nonexistent_ID', async () => {
    const res = await client.delete('/api/library/999999', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(res.status, 404, 'Delete non-existent song returns 404');
  });

  await runTest('T2.15_Library_Access_Unauthenticated', async () => {
    const res = await client.get('/api/library');
    assertEqual(res.status, 401, 'Unauthenticated library GET returns 401');
  });

  // --- FEATURE 4: AI RECOMMENDATIONS BOUNDARY & CORNER CASES ---
  await runTest('T2.16_AI_Recommendations_Invalid_Token', async () => {
    const res = await client.get('/api/recommendations', {
      headers: { Authorization: 'Bearer invalid_token_12345' }
    });
    assertEqual(res.status, 401, 'Invalid Bearer token returns 401');
  });

  await runTest('T2.17_AI_Recommendations_Expired_Token', async () => {
    const res = await client.get('/api/recommendations', {
      headers: { Authorization: 'Bearer expired_token' }
    });
    assertEqual(res.status, 401, 'Expired Bearer token returns 401');
  });

  await runTest('T2.18_AI_Recommendations_Malformed_Auth_Header', async () => {
    const res = await client.get('/api/recommendations', {
      headers: { Authorization: 'Basic dXNlcjpwYXNz' }
    });
    assertEqual(res.status, 401, 'Non-Bearer Authorization scheme returns 401');
  });

  await runTest('T2.19_AI_Recommendations_Special_Characters_In_Notes', async () => {
    // Save song with special characters & SQL injection vectors in userNotes
    const song = createSampleSong({
      title: 'Special Note Song',
      userNotes: 'Great! <script>alert("xss")</script> DROP TABLE users; -- \'"'
    });
    await client.post('/api/library', song, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    const res = await client.get('/api/recommendations', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(res.status, 200, 'Special characters in library notes handled safely');
    assertTrue(Array.isArray(res.data.recommendations));
  });

  await runTest('T2.20_AI_Recommendations_Multiple_Genres_Library', async () => {
    // Add songs with different genres
    await client.post('/api/library', createSampleSong({ genre: 'Jazz' }), { headers: { Authorization: `Bearer ${authToken}` } });
    await client.post('/api/library', createSampleSong({ genre: 'Electronic' }), { headers: { Authorization: `Bearer ${authToken}` } });

    const res = await client.get('/api/recommendations', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assertEqual(res.status, 200);
    assertTrue(res.data.recommendations.length > 0);
  });

  return results;
}

module.exports = runTier2;
