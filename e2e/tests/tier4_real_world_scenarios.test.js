/**
 * E2E Test Suite - Tier 4: Real-World Scenarios
 * Simulates full user journeys, concurrent multi-user workloads, analytics data integrity, and session resilience.
 */

const {
  generateUniqueEmail,
  assertEqual,
  assertTrue,
  assertDefined,
  assertArray,
  createSampleSong
} = require('../utils/test-helpers');

async function runTier4(client) {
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

  await runTest('T4.1_Scenario_New_User_Onboarding_Journey', async () => {
    // 1. User registers
    const userCredentials = { email: generateUniqueEmail('e2e_journey'), password: 'Password123!' };
    const regRes = await client.post('/api/auth/register', userCredentials);
    assertEqual(regRes.status, 201);
    const token = regRes.data.token;

    // 2. User searches iTunes catalog for 'Synthwave'
    const searchRes = await client.get('/api/catalog/search?query=Synthwave');
    assertEqual(searchRes.status, 200);
    assertTrue(searchRes.data.length > 0);

    // 3. User saves 3 songs to library with custom ratings and notes
    const song1 = createSampleSong({ title: 'Midnight City', genre: 'Synthwave', userRating: 5, userNotes: 'Night drive anthem' });
    const song2 = createSampleSong({ title: 'Resonance', genre: 'Chillwave', userRating: 4, userNotes: 'Relaxing vibe' });
    const song3 = createSampleSong({ title: 'Tech Noir', genre: 'Synthwave', userRating: 5, userNotes: 'Cyberpunk soundtrack' });

    const save1 = await client.post('/api/library', song1, { headers: { Authorization: `Bearer ${token}` } });
    const save2 = await client.post('/api/library', song2, { headers: { Authorization: `Bearer ${token}` } });
    const save3 = await client.post('/api/library', song3, { headers: { Authorization: `Bearer ${token}` } });

    assertEqual(save1.status, 201);
    assertEqual(save2.status, 201);
    assertEqual(save3.status, 201);

    // 4. User views updated library
    const libRes = await client.get('/api/library', { headers: { Authorization: `Bearer ${token}` } });
    assertEqual(libRes.status, 200);
    assertEqual(libRes.data.length, 3);

    // 5. User requests AI recommendations based on curated library
    const recRes = await client.get('/api/recommendations', { headers: { Authorization: `Bearer ${token}` } });
    assertEqual(recRes.status, 200);
    assertArray(recRes.data.recommendations);
    assertTrue(recRes.data.recommendations.length > 0);
  });

  await runTest('T4.2_Scenario_MultiUser_Concurrent_Workloads', async () => {
    // Register 3 concurrent users
    const users = [
      { email: generateUniqueEmail('user_concurrent_1'), password: 'Password123!' },
      { email: generateUniqueEmail('user_concurrent_2'), password: 'Password123!' },
      { email: generateUniqueEmail('user_concurrent_3'), password: 'Password123!' }
    ];

    const tokens = await Promise.all(users.map(async (u) => {
      const res = await client.post('/api/auth/register', u);
      assertEqual(res.status, 201);
      return res.data.token;
    }));

    // Concurrent song creation across 3 users
    await Promise.all(tokens.map(async (tok, idx) => {
      for (let i = 0; i < 2; i++) {
        const song = createSampleSong({ title: `User ${idx} Song ${i}`, genre: idx === 0 ? 'Rock' : idx === 1 ? 'Pop' : 'Jazz' });
        const res = await client.post('/api/library', song, { headers: { Authorization: `Bearer ${tok}` } });
        assertEqual(res.status, 201);
      }
    }));

    // Verify each user has exactly 2 isolated songs in their library
    await Promise.all(tokens.map(async (tok) => {
      const res = await client.get('/api/library', { headers: { Authorization: `Bearer ${tok}` } });
      assertEqual(res.status, 200);
      assertEqual(res.data.length, 2);
    }));
  });

  await runTest('T4.3_Scenario_Analytics_Data_Integrity', async () => {
    const userCredentials = { email: generateUniqueEmail('analytics_user'), password: 'Password123!' };
    const regRes = await client.post('/api/auth/register', userCredentials);
    const token = regRes.data.token;

    // Save songs spanning multiple release years, genres, ratings, and durations for analytics charts
    const chartSongs = [
      createSampleSong({ genre: 'Rock', releaseDate: '1975-10-31', durationMs: 354000, userRating: 5 }),
      createSampleSong({ genre: 'Pop', releaseDate: '2020-03-27', durationMs: 200000, userRating: 4 }),
      createSampleSong({ genre: 'Rock', releaseDate: '1991-09-24', durationMs: 301000, userRating: 5 }),
      createSampleSong({ genre: 'Jazz', releaseDate: '1959-08-17', durationMs: 326000, userRating: 3 })
    ];

    for (const song of chartSongs) {
      await client.post('/api/library', song, { headers: { Authorization: `Bearer ${token}` } });
    }

    const libRes = await client.get('/api/library', { headers: { Authorization: `Bearer ${token}` } });
    assertEqual(libRes.status, 200);
    const library = libRes.data;
    assertEqual(library.length, 4);

    // Validate analytics chart pre-requisites: genres exist, release dates valid, ratings in 1-5 range, durations positive
    const genres = library.map(s => s.genre);
    assertTrue(genres.includes('Rock') && genres.includes('Pop') && genres.includes('Jazz'), 'Contains diverse genres for Pie/Bar charts');

    const years = library.map(s => new Date(s.releaseDate).getFullYear());
    assertTrue(years.includes(1975) && years.includes(2020), 'Contains release years for Histogram chart');

    const ratings = library.map(s => s.userRating);
    assertTrue(ratings.every(r => r >= 1 && r <= 5), 'Ratings within 1..5 bounds');
  });

  await runTest('T4.4_Scenario_Error_Resilience_Session_Recovery', async () => {
    const userCredentials = { email: generateUniqueEmail('resilience_user'), password: 'Password123!' };
    const regRes = await client.post('/api/auth/register', userCredentials);
    const token = regRes.data.token;

    // 1. Intentional bad request (invalid payload)
    const badRes = await client.post('/api/library', { invalidField: true }, { headers: { Authorization: `Bearer ${token}` } });
    assertEqual(badRes.status, 400);

    // 2. Immediate valid request using same token
    const goodRes = await client.post('/api/library', createSampleSong({ title: 'Recovery Song' }), { headers: { Authorization: `Bearer ${token}` } });
    assertEqual(goodRes.status, 201, 'Session remains active and recovers after 400 Bad Request');

    // 3. Intentional non-existent resource update (404)
    const err404 = await client.put('/api/library/99999999', { userRating: 3 }, { headers: { Authorization: `Bearer ${token}` } });
    assertEqual(err404.status, 404);

    // 4. Immediate valid GET library
    const fetchRes = await client.get('/api/library', { headers: { Authorization: `Bearer ${token}` } });
    assertEqual(fetchRes.status, 200, 'Session remains valid after 404 error');
    assertEqual(fetchRes.data.length, 1);
  });

  return results;
}

module.exports = runTier4;
