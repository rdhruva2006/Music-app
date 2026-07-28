/**
 * E2E Test Suite - Tier 3: Pairwise Cross-Feature Interactions & Isolation
 * Tests inter-component interactions, multi-tenant security boundaries, and token authorization across workflows.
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

async function runTier3(client) {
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

  // State for Multi-Tenant Isolation Tests
  let userA = { email: generateUniqueEmail('user_a'), password: 'Password123!' };
  let userB = { email: generateUniqueEmail('user_b'), password: 'Password123!' };
  let tokenA = null;
  let tokenB = null;
  let songAId = null;

  await runTest('T3.1_Setup_MultiTenant_Users', async () => {
    const regA = await client.post('/api/auth/register', userA);
    assertEqual(regA.status, 201, 'User A registered');
    tokenA = regA.data.token;

    const regB = await client.post('/api/auth/register', userB);
    assertEqual(regB.status, 201, 'User B registered');
    tokenB = regB.data.token;
  });

  await runTest('T3.2_UserA_Saves_Private_Song', async () => {
    const songData = createSampleSong({ title: "User A Confidential Track", genre: "Ambient" });
    const res = await client.post('/api/library', songData, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    assertEqual(res.status, 201);
    assertDefined(res.data.id);
    songAId = res.data.id;
  });

  // MULTI-TENANT ISOLATION TESTS
  await runTest('T3.3_MultiTenant_Isolation_GET_Read_Protection', async () => {
    const resB = await client.get('/api/library', {
      headers: { Authorization: `Bearer ${tokenB}` }
    });
    assertEqual(resB.status, 200, 'User B fetch library status');
    assertArray(resB.data);
    const leakedSong = resB.data.find(s => s.id === songAId);
    assertEqual(leakedSong, undefined, 'User B must NOT see User A\'s saved song');
  });

  await runTest('T3.4_MultiTenant_Isolation_PUT_Update_Protection', async () => {
    const resB = await client.put(`/api/library/${songAId}`, { userRating: 1, userNotes: 'Hacked note' }, {
      headers: { Authorization: `Bearer ${tokenB}` }
    });
    assertTrue(resB.status === 403 || resB.status === 404, `User B updating User A's song must return 403 or 404, got ${resB.status}`);
  });

  await runTest('T3.5_MultiTenant_Isolation_DELETE_Protection', async () => {
    const resB = await client.delete(`/api/library/${songAId}`, {
      headers: { Authorization: `Bearer ${tokenB}` }
    });
    assertTrue(resB.status === 403 || resB.status === 404, `User B deleting User A's song must return 403 or 404, got ${resB.status}`);

    // Verify User A's song is intact
    const resA = await client.get('/api/library', {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    const found = resA.data.find(s => s.id === songAId);
    assertDefined(found, 'User A\'s song must still exist after User B\'s failed delete attempt');
  });

  // CROSS-FEATURE INTERACTIONS
  await runTest('T3.6_CrossFeature_Search_To_Library_Save', async () => {
    // 1. Search catalog
    const searchRes = await client.get('/api/catalog/search?query=Rock');
    assertEqual(searchRes.status, 200);
    assertTrue(searchRes.data.length > 0);

    const catalogItem = searchRes.data[0];

    // 2. Save searched item directly into library
    const savePayload = {
      appleCatalogId: catalogItem.appleCatalogId,
      title: catalogItem.title,
      artistName: catalogItem.artistName,
      genre: catalogItem.genre,
      releaseDate: catalogItem.releaseDate,
      artworkUrl: catalogItem.artworkUrl,
      durationMs: catalogItem.durationMs,
      userRating: 5,
      userNotes: 'Saved directly from iTunes catalog search'
    };

    const saveRes = await client.post('/api/library', savePayload, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    assertEqual(saveRes.status, 201);
    assertEqual(saveRes.data.appleCatalogId, catalogItem.appleCatalogId);
  });

  await runTest('T3.7_CrossFeature_Library_Genre_Feeds_AI_Recommendations', async () => {
    const jazzUser = { email: generateUniqueEmail('jazz_fan'), password: 'Password123!' };
    const regRes = await client.post('/api/auth/register', jazzUser);
    const jazzToken = regRes.data.token;

    // Save Jazz song to library
    await client.post('/api/library', createSampleSong({ genre: 'Jazz', title: 'Blue in Green' }), {
      headers: { Authorization: `Bearer ${jazzToken}` }
    });

    // Request AI recommendations
    const recRes = await client.get('/api/recommendations', {
      headers: { Authorization: `Bearer ${jazzToken}` }
    });
    assertEqual(recRes.status, 200);
    assertArray(recRes.data.recommendations);
    const jazzRec = recRes.data.recommendations.find(r => r.genre.toLowerCase() === 'jazz');
    assertDefined(jazzRec, 'AI recommendations should reflect the user\'s saved Jazz genre');
  });

  await runTest('T3.8_CrossFeature_Auth_Revocation_Token_Rejection', async () => {
    const invalidToken = tokenA + '_tampered';
    const res = await client.get('/api/library', {
      headers: { Authorization: `Bearer ${invalidToken}` }
    });
    assertEqual(res.status, 401, 'Tampered token is rejected with 401 across endpoints');
  });

  return results;
}

module.exports = runTier3;
