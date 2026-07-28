#!/usr/bin/env node

/**
 * E2E Test Suite Runner
 * Music Catalog Insights Platform
 *
 * Runs Tiers 1-4 End-to-End Tests against live backend or standalone mock server.
 * Returns exit code 0 when all tests pass, non-zero when tests fail.
 */

const HttpClient = require('./utils/http-client');
const MockServer = require('./mock-server');
const runTier1 = require('./tests/tier1_feature_coverage.test');
const runTier2 = require('./tests/tier2_boundary_corner.test');
const runTier3 = require('./tests/tier3_pairwise_interactions.test');
const runTier4 = require('./tests/tier4_real_world_scenarios.test');

async function isServerAvailable(url) {
  const client = new HttpClient(url);
  try {
    const res = await client.get('/api/catalog/search?query=test', { timeout: 2000 });
    return res.status === 200 || res.status === 400 || res.status === 401;
  } catch (e) {
    return false;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const isLiveFlag = args.includes('--live');
  const isMockFlag = args.includes('--mock');
  const tierArg = args.find(a => a.startsWith('--tier='));
  const selectedTier = tierArg ? parseInt(tierArg.split('=')[1], 10) : null;

  let baseUrl = process.env.BASE_URL || 'http://localhost:8080';
  const mockPort = parseInt(process.env.MOCK_PORT || '8089', 10);
  let mockServerInstance = null;

  console.log('====================================================');
  console.log('   MUSIC CATALOG INSIGHTS PLATFORM - E2E TEST SUITE  ');
  console.log('====================================================');

  if (isMockFlag) {
    console.log(`[INFO] --mock flag specified. Starting Mock Server on port ${mockPort}...`);
    mockServerInstance = new MockServer(mockPort);
    baseUrl = await mockServerInstance.start();
    console.log(`[INFO] Mock Server running at ${baseUrl}`);
  } else if (!isLiveFlag) {
    const liveAvailable = await isServerAvailable(baseUrl);
    if (liveAvailable) {
      console.log(`[INFO] Live backend detected at ${baseUrl}. Running against live server.`);
    } else {
      console.log(`[INFO] Live backend not detected at ${baseUrl}. Starting Mock Server on port ${mockPort} for standalone E2E validation...`);
      mockServerInstance = new MockServer(mockPort);
      baseUrl = await mockServerInstance.start();
      console.log(`[INFO] Mock Server running at ${baseUrl}`);
    }
  } else {
    console.log(`[INFO] --live flag specified. Running against backend at ${baseUrl}`);
  }

  const client = new HttpClient(baseUrl);
  const startTime = Date.now();
  const allResults = [];

  try {
    if (!selectedTier || selectedTier === 1) {
      console.log('\n--- Running Tier 1: Feature Coverage (>= 5 tests per feature) ---');
      const t1Results = await runTier1(client);
      allResults.push(...t1Results.map(r => ({ ...r, tier: 'Tier 1' })));
    }

    if (!selectedTier || selectedTier === 2) {
      console.log('\n--- Running Tier 2: Boundary & Corner Cases (>= 5 tests per feature) ---');
      const t2Results = await runTier2(client);
      allResults.push(...t2Results.map(r => ({ ...r, tier: 'Tier 2' })));
    }

    if (!selectedTier || selectedTier === 3) {
      console.log('\n--- Running Tier 3: Pairwise Cross-Feature Interactions ---');
      const t3Results = await runTier3(client);
      allResults.push(...t3Results.map(r => ({ ...r, tier: 'Tier 3' })));
    }

    if (!selectedTier || selectedTier === 4) {
      console.log('\n--- Running Tier 4: Real-World Scenarios ---');
      const t4Results = await runTier4(client);
      allResults.push(...t4Results.map(r => ({ ...r, tier: 'Tier 4' })));
    }
  } finally {
    if (mockServerInstance) {
      await mockServerInstance.stop();
      console.log('\n[INFO] Mock Server stopped cleanly.');
    }
  }

  const totalTime = Date.now() - startTime;
  let passedCount = 0;
  let failedCount = 0;

  console.log('\n====================================================');
  console.log('               TEST EXECUTION DETAILS               ');
  console.log('====================================================');

  allResults.forEach(r => {
    const statusStr = r.passed ? '✓ PASS' : '✗ FAIL';
    console.log(`[${r.tier}] ${statusStr} | ${r.name} (${r.durationMs}ms)`);
    if (!r.passed) {
      console.log(`      -> ERROR: ${r.error}`);
      failedCount++;
    } else {
      passedCount++;
    }
  });

  const totalCount = allResults.length;
  const passRate = totalCount > 0 ? ((passedCount / totalCount) * 100).toFixed(1) : '0.0';

  console.log('\n====================================================');
  console.log('                 E2E SUMMARY REPORT                 ');
  console.log('====================================================');
  console.log(`Total Tests Executed : ${totalCount}`);
  console.log(`Passed               : ${passedCount}`);
  console.log(`Failed               : ${failedCount}`);
  console.log(`Pass Rate            : ${passRate}%`);
  console.log(`Total Duration       : ${totalTime}ms`);
  console.log('====================================================');

  if (failedCount > 0) {
    console.error(`\n[RESULT] E2E Suite FAILED with ${failedCount} failure(s).`);
    process.exit(1);
  } else {
    console.log('\n[RESULT] All E2E Tests PASSED successfully (Exit Code 0).');
    process.exit(0);
  }
}

main().catch(err => {
  console.error('\n[FATAL ERROR] E2E runner encountered uncaught error:', err);
  process.exit(1);
});
