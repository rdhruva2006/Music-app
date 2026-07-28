## 2026-07-28T10:04:00Z
<USER_REQUEST>
You are a Worker subagent tasked with implementing Milestone 1: Backend Infrastructure & Authentication for the Music Catalog Insights Platform.

Working directory for agent metadata: d:\Projects from internships\Music app\.agents\worker_m1_1
Project root directory: d:\Projects from internships\Music app
Scope document: d:\Projects from internships\Music app\.agents\orchestrator\PROJECT.md
Original Request: d:\Projects from internships\Music app\.agents\orchestrator\ORIGINAL_REQUEST.md

Tasks:
1. Initialize Java/Spring Boot project in `d:\Projects from internships\Music app\backend` with Maven (`pom.xml`). Include dependencies: `spring-boot-starter-web`, `spring-boot-starter-security`, `spring-boot-starter-data-jpa`, `postgresql`, `h2` (test/fallback scope), `jjwt-api` (0.11.5+), `jjwt-impl`, `jjwt-jackson`, `spring-boot-starter-validation`, `lombok` (optional/standard DTOs), `spring-boot-starter-test`.
2. Configure `src/main/resources/application.yml` or `application.properties`:
   - Server port 8080.
   - PostgreSQL datasource configuration (configurable via ENV vars `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` with local fallback `jdbc:postgresql://localhost:5432/musicdb`).
   - H2 in-memory profile or auto-configuration for unit/integration testing when PostgreSQL is unavailable.
   - JWT secret key and expiration time configuration.
   - JPA / Hibernate DDL auto set to `update`.
3. Create Domain Models & Repositories:
   - `User` entity (`id` Long/UUID, `email` String unique, `password` String, `createdAt` LocalDateTime) mapped to `users` table.
   - `UserRepository` with `Optional<User> findByEmail(String email)` and `Boolean existsByEmail(String email)`.
4. Security & JWT Implementation:
   - `JwtTokenProvider` for generating and parsing JWT tokens using `io.jsonwebtoken.*`.
   - `JwtAuthenticationFilter` extending `OncePerRequestFilter` to extract Bearer tokens from `Authorization` header and populate `SecurityContextHolder`.
   - `SecurityConfig` configuring Spring Security (stateless session, BCryptPasswordEncoder bean, CORS configuration allowing frontend requests, public endpoints `/api/auth/**`, `/api/catalog/**`, protected `/api/library/**`, `/api/recommendations/**`).
5. Auth Controller & Service:
   - `POST /api/auth/register` accepting `@Valid RegisterRequest` (`email`, `password`), returning `AuthResponse` (`token`, `user`).
   - `POST /api/auth/login` accepting `@Valid LoginRequest` (`email`, `password`), validating credentials, returning `AuthResponse`.
6. Exception Handling & Input Validation:
   - `GlobalExceptionHandler` with `@RestControllerAdvice` handling `MethodArgumentNotValidException`, `BadCredentialsException`, `EmailAlreadyExistsException`, returning standardized `ErrorResponse` (`status`, `error`, `timestamp`).
7. Unit & Integration Tests:
   - Write Spring Boot tests (`@SpringBootTest`, `@AutoConfigureMockMvc`) for `AuthController` verifying register, login, duplicate email rejection, invalid credential handling, and JWT authentication.
8. Execute build & tests:
   - Run Maven test command (`mvn test` or `./mvnw test` or `mvn package`) and verify 100% of tests pass.
9. Write progress to `d:\Projects from internships\Music app\.agents\worker_m1_1\progress.md` and deliver handoff report to `d:\Projects from internships\Music app\.agents\worker_m1_1\handoff.md`.

MANDATORY INTEGRITY WARNING: DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A Forensic Auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.
</USER_REQUEST>
