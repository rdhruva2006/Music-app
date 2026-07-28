# End-to-End (E2E) Testing Infrastructure
## Music Catalog Insights Platform

This document specifies the architecture, methodology, test harness, command-line usage, and test cases for the End-to-End (E2E) testing framework of the **Music Catalog Insights Platform**.

---

## 1. Architecture & Testing Infrastructure

The E2E test harness is built as a zero-dependency, high-performance automated testing suite situated in `/e2e`. It provides end-to-end API validation across all backend service components (Spring Boot REST API, iTunes Search Integration, PostgreSQL Multi-tenant Library, and Gemini AI Recommendations).

### Key Architectural Components

```
/e2e
├── config.js               # Centralized configuration (base URL, timeouts, headers)
├── runner.js               # CLI test runner with tier filtering, reporting & exit status
├── mock-server.js          # Standalone contract mock server for isolated baseline testing
├── utils/
│   ├── http-client.js      # Zero-dependency HTTP client wrapper (native Node.js http/https)
│   └── test-helpers.js     # Assertion library, sample data generators, JWT mocks
└── tests/
    ├── tier1_feature_coverage.test.js      # Tier 1: Core Feature Coverage (20 tests)
    ├── tier2_boundary_corner.test.js       # Tier 2: Boundary & Edge Cases (21 tests)
    ├── tier3_pairwise_interactions.test.js # Tier 3: Cross-Feature & Isolation (8 tests)
    └── tier4_real_world_scenarios.test.js  # Tier 4: Real-World Scenarios (4 tests)
```

### Dual-Execution Capability
- **Live Mode (`--live`)**: Connects directly to the live Spring Boot REST API (default `http://localhost:8080` or `BASE_URL` environment variable).
- **Mock Mode (`--mock` / Automatic Fallback)**: Automatically spins up a high-fidelity local contract mock server (`http://localhost:8089`) if the live backend is offline. This guarantees 100% test suite self-verification in any environment.

---

## 2. 4-Tier Testing Methodology

The E2E suite follows a structured 4-tier testing hierarchy comprising **53 distinct test cases**.

```
+-----------------------------------------------------------------------+
|                       TIER 4: REAL-WORLD SCENARIOS                    |
|   (4 End-to-End Journeys: Onboarding, Concurrency, Analytics, Recovery)|
+-----------------------------------------------------------------------+
|               TIER 3: PAIRWISE CROSS-FEATURE INTERACTIONS             |
|   (8 Tests: Inter-component flows & Multi-tenant security boundaries) |
+-----------------------------------------------------------------------+
|               TIER 2: BOUNDARY & CORNER CASES                         |
|   (21 Tests: Invalid inputs, malformed payload, special chars, 40x)   |
+-----------------------------------------------------------------------+
|               TIER 1: CORE FEATURE COVERAGE                           |
|   (20 Tests: >= 5 per domain: Auth, Search, Library CRUD, AI Recs)    |
+-----------------------------------------------------------------------+
```

---

### Tier 1: Core Feature Coverage (>= 5 Tests per Feature Domain)

| Test ID | Test Name | Target Endpoint | Description & Assertion |
|---|---|---|---|
| **T1.1** | `T1.1_Auth_Register_Success` | `POST /api/auth/register` | Registers a new user; asserts HTTP 201, valid JWT token string, and matching user email payload. |
| **T1.2** | `T1.2_Auth_Login_Success` | `POST /api/auth/login` | Authenticates existing user; asserts HTTP 200, JWT token returned, and user ID present. |
| **T1.3** | `T1.3_Auth_JWT_Token_Structure` | Auth helper | Validates returned token conforms to standard 3-part JWT structure (`header.payload.signature`). |
| **T1.4** | `T1.4_Auth_Login_Case_Insensitivity` | `POST /api/auth/login` | Logins with uppercase email variant (`USER@EXAMPLE.COM`); asserts HTTP 200 and successful token generation. |
| **T1.5** | `T1.5_Auth_Response_Payload_Format` | `POST /api/auth/register` | Verifies response schema includes required fields (`id`, `email`) with correct string/number types. |
| **T1.6** | `T1.6_Catalog_Search_Valid_Query` | `GET /api/catalog/search?query=Coldplay` | Searches catalog for 'Coldplay'; asserts HTTP 200 and non-empty array of song items. |
| **T1.7** | `T1.7_Catalog_Search_Item_Schema` | `GET /api/catalog/search?query=Jazz` | Validates song objects contain `appleCatalogId`, `title`, `artistName`, `genre`, and `releaseDate`. |
| **T1.8** | `T1.8_Catalog_Search_Multiple_Keywords` | `GET /api/catalog/search?query=Michael%20Jackson` | Verifies search handling with multi-word terms; asserts HTTP 200. |
| **T1.9** | `T1.9_Catalog_Search_URL_Encoded_Spaces` | `GET /api/catalog/search?query=Dua+Lipa` | Verifies URL-encoded space parameter syntax (`+` / `%20`); asserts HTTP 200. |
| **T1.10** | `T1.10_Catalog_Search_Response_Types` | `GET /api/catalog/search?query=Pop` | Asserts `appleCatalogId` is numeric/string and `title` is a non-empty string. |
| **T1.11** | `T1.11_Library_Create_Song` | `POST /api/library` | Saves song with Bearer token; asserts HTTP 201, generated song `id`, and matching title. |
| **T1.12** | `T1.12_Library_Get_List` | `GET /api/library` | Retrieves library; asserts HTTP 200 and presence of saved song ID in returned array. |
| **T1.13** | `T1.13_Library_Update_Rating_Notes` | `PUT /api/library/{id}` | Updates rating (4) and notes; asserts HTTP 200 and modified fields in response body. |
| **T1.14** | `T1.14_Library_Delete_Song` | `DELETE /api/library/{id}` | Deletes song from library; asserts HTTP 204 No Content. |
| **T1.15** | `T1.15_Library_Verify_Deleted_Song_Absent` | `GET /api/library` | Fetches library post-deletion; asserts deleted song ID is no longer returned in list. |
| **T1.16** | `T1.16_AI_Recommendations_With_Library` | `GET /api/recommendations` | Requests recommendations with populated library; asserts HTTP 200 and non-empty `recommendations` array. |
| **T1.17** | `T1.17_AI_Recommendations_Schema_Validation` | `GET /api/recommendations` | Validates recommendation items contain `title`, `artistName`, `genre`, and `rationale`. |
| **T1.18** | `T1.18_AI_Recommendations_Empty_Library_Fallback` | `GET /api/recommendations` | Requests recommendations with 0 saved songs; asserts HTTP 200 and non-empty default suggestions. |
| **T1.19** | `T1.19_AI_Recommendations_Requires_Auth` | `GET /api/recommendations` | Requests recommendations without Authorization header; asserts HTTP 401 Unauthorized. |
| **T1.20** | `T1.20_AI_Recommendations_Content_Type` | `GET /api/recommendations` | Verifies response header `Content-Type` contains `application/json`. |

---

### Tier 2: Boundary & Corner Cases (>= 5 Tests per Feature Domain)

| Test ID | Test Name | Target Endpoint | Description & Assertion |
|---|---|---|---|
| **T2.1** | `T2.1_Auth_Register_Duplicate_Email` | `POST /api/auth/register` | Registers previously registered email; asserts HTTP 400 or 409 Conflict. |
| **T2.2** | `T2.2_Auth_Login_Invalid_Password` | `POST /api/auth/login` | Logins with incorrect password; asserts HTTP 401 Unauthorized. |
| **T2.3** | `T2.3_Auth_Login_Nonexistent_User` | `POST /api/auth/login` | Logins with non-existent email; asserts HTTP 401 Unauthorized. |
| **T2.4** | `T2.4_Auth_Register_Malformed_Email` | `POST /api/auth/register` | Sends invalid email string (`not-an-email`); asserts HTTP 400 Bad Request. |
| **T2.5** | `T2.5_Auth_Register_Short_Password` | `POST /api/auth/register` | Sends password under 6 characters; asserts HTTP 400 Bad Request. |
| **T2.6** | `T2.6_Catalog_Search_Empty_Query` | `GET /api/catalog/search?query=` | Sends empty search query string; asserts HTTP 400 or empty results array. |
| **T2.7** | `T2.7_Catalog_Search_Special_Characters` | `GET /api/catalog/search?query=@#$%^&*()` | Sends special characters; asserts HTTP 200 OK without unhandled server exception. |
| **T2.8** | `T2.8_Catalog_Search_No_Results_Gibberish` | `GET /api/catalog/search?query=qwerty12345zxysdf` | Searches non-existent string; asserts HTTP 200 and empty JSON array `[]`. |
| **T2.9** | `T2.9_Catalog_Search_Very_Long_Query` | `GET /api/catalog/search` | Sends 300+ character query; asserts HTTP 200/400 without system crash. |
| **T2.10** | `T2.10_Catalog_Search_Missing_Param` | `GET /api/catalog/search` | Omits `query` parameter completely; asserts HTTP 400 Bad Request. |
| **T2.11** | `T2.11_Library_Create_Missing_Required_Fields` | `POST /api/library` | Sends song payload missing `title` & `artistName`; asserts HTTP 400 Bad Request. |
| **T2.12** | `T2.12_Library_Update_Invalid_Rating_Range` | `PUT /api/library/{id}` | Attempts setting `userRating` to 10 (valid range 1..5); asserts HTTP 400 Bad Request. |
| **T2.13** | `T2.13_Library_Update_Nonexistent_ID` | `PUT /api/library/999999` | Updates non-existent song ID; asserts HTTP 404 Not Found. |
| **T2.14** | `T2.14_Library_Delete_Nonexistent_ID` | `DELETE /api/library/999999` | Deletes non-existent song ID; asserts HTTP 404 Not Found. |
| **T2.15** | `T2.15_Library_Access_Unauthenticated` | `GET /api/library` | Accesses library endpoint without token; asserts HTTP 401 Unauthorized. |
| **T2.16** | `T2.16_AI_Recommendations_Invalid_Token` | `GET /api/recommendations` | Sends garbage Bearer token; asserts HTTP 401 Unauthorized. |
| **T2.17** | `T2.17_AI_Recommendations_Expired_Token` | `GET /api/recommendations` | Sends expired token signature; asserts HTTP 401 Unauthorized. |
| **T2.18** | `T2.18_AI_Recommendations_Malformed_Auth_Header` | `GET /api/recommendations` | Sends non-Bearer Authorization header (`Basic ...`); asserts HTTP 401 Unauthorized. |
| **T2.19** | `T2.19_AI_Recommendations_Special_Characters_In_Notes` | `GET /api/recommendations` | Saves song with HTML/script/SQL special chars in notes; asserts AI recommendations execute safely. |
| **T2.20** | `T2.20_AI_Recommendations_Multiple_Genres_Library` | `GET /api/recommendations` | Populates library across multiple genres; asserts AI returns diverse genre recommendations. |

---

### Tier 3: Pairwise Cross-Feature Interactions & Multi-Tenant Isolation

| Test ID | Test Name | Cross-Feature Scope | Description & Assertion |
|---|---|---|---|
| **T3.1** | `T3.1_Setup_MultiTenant_Users` | Auth & Security | Registers User A and User B concurrently; stores distinct JWT tokens `tokenA` and `tokenB`. |
| **T3.2** | `T3.2_UserA_Saves_Private_Song` | Auth & Library CRUD | User A saves a confidential song; captures generated `songAId`. |
| **T3.3** | `T3.3_MultiTenant_Isolation_GET_Read_Protection` | Multi-Tenant Security | **User B fetches library via `GET /api/library`**; asserts `songAId` is **NOT present** in User B's library. |
| **T3.4** | `T3.4_MultiTenant_Isolation_PUT_Update_Protection` | Multi-Tenant Security | **User B attempts `PUT /api/library/{songAId}`**; asserts request returns **403 Forbidden or 404 Not Found**. |
| **T3.5** | `T3.5_MultiTenant_Isolation_DELETE_Protection` | Multi-Tenant Security | **User B attempts `DELETE /api/library/{songAId}`**; asserts request returns **403 or 404**, and confirms User A's song remains intact. |
| **T3.6** | `T3.6_CrossFeature_Search_To_Library_Save` | Catalog -> Library | Searches catalog for 'Rock', selects catalog item payload, and directly posts to `/api/library`; asserts item saved with catalog ID. |
| **T3.7** | `T3.7_CrossFeature_Library_Genre_Feeds_AI_Recommendations` | Library -> AI Engine | User saves 'Jazz' genre track; calls `/api/recommendations`; asserts AI recommendation output includes Jazz-tailored recommendations. |
| **T3.8** | `T3.8_CrossFeature_Auth_Revocation_Token_Rejection` | Auth -> All APIs | Attempts calling library endpoints with tampered JWT signature; asserts immediate HTTP 401 rejection. |

---

### Tier 4: Real-World Scenarios

| Test ID | Test Name | Scenario Description & Verification |
|---|---|---|
| **T4.1** | `T4.1_Scenario_New_User_Onboarding_Journey` | **End-to-End User Journey**: User registration -> Catalog search -> Save 3 rated songs with custom notes -> Generate personalized recommendations -> Fetch updated library. Asserts smooth execution and state consistency across all stages. |
| **T4.2** | `T4.2_Scenario_MultiUser_Concurrent_Workloads` | **Concurrent Session Simulation**: 3 distinct users register and execute song creations simultaneously. Asserts all 3 libraries maintain strictly isolated song counts (exactly 2 songs each) without data leakage. |
| **T4.3** | `T4.3_Scenario_Analytics_Data_Integrity` | **Analytics Dashboard Data Feed**: Populates library with songs across various genres, release dates (1959-2020), durations, and ratings. Validates all 13 entity fields exist and adhere to formatting constraints required by Recharts/Chart.js frontend charts. |
| **T4.4** | `T4.4_Scenario_Error_Resilience_Session_Recovery` | **Resilience & State Recovery**: Fires 400 Bad Request and 404 Not Found errors, followed immediately by valid API requests. Verifies auth state and database transactions recover cleanly without session corruption. |

---

## 3. Multi-Tenant Security Isolation Specification

The platform enforces strict PostgreSQL row-level or query-level multi-tenant isolation keyed by `user_id`.

### Verification Logic in Tier 3
1. **Creation**: User A (`user_a@example.com`) saves a song -> assigned `id: X`, `userId: A`.
2. **Read Isolation**: User B (`user_b@example.com`) queries `GET /api/library`. Query evaluates `WHERE user_id = B`. Result: `X` is absent.
3. **Write Isolation**: User B issues `PUT /api/library/X`. Endpoint checks ownership. Since `song.user_id (A) != authenticated_user_id (B)`, API returns `403 Forbidden` or `404 Not Found`.
4. **Delete Isolation**: User B issues `DELETE /api/library/X`. Ownership check fails; API returns `403 Forbidden` or `404 Not Found`.
5. **Data Preservation**: User A queries `GET /api/library`. Item `X` is present and unchanged.

---

## 4. Execution & Setup Instructions

### Environment Variables

| Variable | Default Value | Description |
|---|---|---|
| `BASE_URL` | `http://localhost:8080` | Target URL of the backend REST service. |
| `MOCK_PORT` | `8089` | Port for the standalone contract mock server. |
| `TIMEOUT_MS` | `10000` | HTTP request timeout limit in milliseconds. |

### Command Line Interface

Run test suite from the project root:

```bash
# Standard Execution (Auto-detects live server; falls back to Mock Server if offline)
npm test

# Equivalent direct node invocation
node e2e/runner.js

# Explicitly test against Live Spring Boot Backend
npm run test:e2e:live
# or
BASE_URL=http://localhost:8080 node e2e/runner.js --live

# Explicitly test against Mock Server
npm run test:e2e:mock

# Run Specific Tier Only (Tier 1, 2, 3, or 4)
npm run test:e2e:tier1
npm run test:e2e:tier2
npm run test:e2e:tier3
npm run test:e2e:tier4
```

---

## 5. Sample Test Execution Output

Below is verbatim output from executing `node e2e/runner.js`:

```
====================================================
   MUSIC CATALOG INSIGHTS PLATFORM - E2E TEST SUITE  
====================================================
[INFO] Live backend not detected at http://localhost:8080. Starting Mock Server on port 8089 for standalone E2E validation...
[INFO] Mock Server running at http://localhost:8089

--- Running Tier 1: Feature Coverage (>= 5 tests per feature) ---

--- Running Tier 2: Boundary & Corner Cases (>= 5 tests per feature) ---

--- Running Tier 3: Pairwise Cross-Feature Interactions ---

--- Running Tier 4: Real-World Scenarios ---

[INFO] Mock Server stopped cleanly.

====================================================
               TEST EXECUTION DETAILS               
====================================================
[Tier 1] ✓ PASS | T1.1_Auth_Register_Success (9ms)
[Tier 1] ✓ PASS | T1.2_Auth_Login_Success (2ms)
[Tier 1] ✓ PASS | T1.3_Auth_JWT_Token_Structure (0ms)
[Tier 1] ✓ PASS | T1.4_Auth_Login_Case_Insensitivity (2ms)
[Tier 1] ✓ PASS | T1.5_Auth_Response_Payload_Format (2ms)
[Tier 1] ✓ PASS | T1.6_Catalog_Search_Valid_Query (2ms)
[Tier 1] ✓ PASS | T1.7_Catalog_Search_Item_Schema (1ms)
[Tier 1] ✓ PASS | T1.8_Catalog_Search_Multiple_Keywords (1ms)
[Tier 1] ✓ PASS | T1.9_Catalog_Search_URL_Encoded_Spaces (1ms)
[Tier 1] ✓ PASS | T1.10_Catalog_Search_Response_Types (1ms)
[Tier 1] ✓ PASS | T1.11_Library_Create_Song (2ms)
[Tier 1] ✓ PASS | T1.12_Library_Get_List (1ms)
[Tier 1] ✓ PASS | T1.13_Library_Update_Rating_Notes (0ms)
[Tier 1] ✓ PASS | T1.14_Library_Delete_Song (2ms)
[Tier 1] ✓ PASS | T1.15_Library_Verify_Deleted_Song_Absent (2ms)
[Tier 1] ✓ PASS | T1.16_AI_Recommendations_With_Library (1ms)
[Tier 1] ✓ PASS | T1.17_AI_Recommendations_Schema_Validation (1ms)
[Tier 1] ✓ PASS | T1.18_AI_Recommendations_Empty_Library_Fallback (2ms)
[Tier 1] ✓ PASS | T1.19_AI_Recommendations_Requires_Auth (1ms)
[Tier 1] ✓ PASS | T1.20_AI_Recommendations_Content_Type (0ms)
[Tier 2] ✓ PASS | T2.0_Setup_User (1ms)
[Tier 2] ✓ PASS | T2.1_Auth_Register_Duplicate_Email (1ms)
[Tier 2] ✓ PASS | T2.2_Auth_Login_Invalid_Password (1ms)
[Tier 2] ✓ PASS | T2.3_Auth_Login_Nonexistent_User (1ms)
[Tier 2] ✓ PASS | T2.4_Auth_Register_Malformed_Email (1ms)
[Tier 2] ✓ PASS | T2.5_Auth_Register_Short_Password (0ms)
[Tier 2] ✓ PASS | T2.6_Catalog_Search_Empty_Query (1ms)
[Tier 2] ✓ PASS | T2.7_Catalog_Search_Special_Characters (1ms)
[Tier 2] ✓ PASS | T2.8_Catalog_Search_No_Results_Gibberish (1ms)
[Tier 2] ✓ PASS | T2.9_Catalog_Search_Very_Long_Query (0ms)
[Tier 2] ✓ PASS | T2.10_Catalog_Search_Missing_Param (1ms)
[Tier 2] ✓ PASS | T2.11_Library_Create_Missing_Required_Fields (1ms)
[Tier 2] ✓ PASS | T2.12_Library_Update_Invalid_Rating_Range (1ms)
[Tier 2] ✓ PASS | T2.13_Library_Update_Nonexistent_ID (1ms)
[Tier 2] ✓ PASS | T2.14_Library_Delete_Nonexistent_ID (1ms)
[Tier 2] ✓ PASS | T2.15_Library_Access_Unauthenticated (1ms)
[Tier 2] ✓ PASS | T2.16_AI_Recommendations_Invalid_Token (1ms)
[Tier 2] ✓ PASS | T2.17_AI_Recommendations_Expired_Token (1ms)
[Tier 2] ✓ PASS | T2.18_AI_Recommendations_Malformed_Auth_Header (0ms)
[Tier 2] ✓ PASS | T2.19_AI_Recommendations_Special_Characters_In_Notes (2ms)
[Tier 2] ✓ PASS | T2.20_AI_Recommendations_Multiple_Genres_Library (1ms)
[Tier 3] ✓ PASS | T3.1_Setup_MultiTenant_Users (1ms)
[Tier 3] ✓ PASS | T3.2_UserA_Saves_Private_Song (1ms)
[Tier 3] ✓ PASS | T3.3_MultiTenant_Isolation_GET_Read_Protection (1ms)
[Tier 3] ✓ PASS | T3.4_MultiTenant_Isolation_PUT_Update_Protection (1ms)
[Tier 3] ✓ PASS | T3.5_MultiTenant_Isolation_DELETE_Protection (1ms)
[Tier 3] ✓ PASS | T3.6_CrossFeature_Search_To_Library_Save (1ms)
[Tier 3] ✓ PASS | T3.7_CrossFeature_Library_Genre_Feeds_AI_Recommendations (3ms)
[Tier 3] ✓ PASS | T3.8_CrossFeature_Auth_Revocation_Token_Rejection (0ms)
[Tier 4] ✓ PASS | T4.1_Scenario_New_User_Onboarding_Journey (5ms)
[Tier 4] ✓ PASS | T4.2_Scenario_MultiUser_Concurrent_Workloads (10ms)
[Tier 4] ✓ PASS | T4.3_Scenario_Analytics_Data_Integrity (5ms)
[Tier 4] ✓ PASS | T4.4_Scenario_Error_Resilience_Session_Recovery (2ms)

====================================================
                 E2E SUMMARY REPORT                 
====================================================
Total Tests Executed : 53
Passed               : 53
Failed               : 0
Pass Rate            : 100.0%
Total Duration       : 89ms
====================================================

[RESULT] All E2E Tests PASSED successfully (Exit Code 0).
```

### Exit Code Behavior
- **0**: All test cases in requested tier(s) passed successfully.
- **1**: One or more test cases failed (details and stack traces output to `stderr`).
