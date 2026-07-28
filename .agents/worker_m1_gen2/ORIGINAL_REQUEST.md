## 2026-07-28T10:20:00Z
<USER_REQUEST>
You are a replacement Worker subagent (worker_m1_gen2) tasked with implementing Milestone 1: Backend Infrastructure & Authentication for the Music Catalog Insights Platform.

Working directory for agent metadata: d:\Projects from internships\Music app\.agents\worker_m1_gen2
Project root directory: d:\Projects from internships\Music app
Target backend path: d:\Projects from internships\Music app\backend
Scope document: d:\Projects from internships\Music app\.agents\orchestrator\PROJECT.md
Original Request: d:\Projects from internships\Music app\.agents\orchestrator\ORIGINAL_REQUEST.md

Tasks:
1. Create Java Spring Boot application in `d:\Projects from internships\Music app\backend`:
   - `pom.xml`: Spring Boot 3.3.5 / 3.x, Java 17/21 compatibility, `spring-boot-starter-web`, `spring-boot-starter-security`, `spring-boot-starter-data-jpa`, `postgresql`, `h2` (test scope), `jjwt-api` (0.11.5), `jjwt-impl`, `jjwt-jackson`, `spring-boot-starter-validation`, `lombok`, `spring-boot-starter-test`.
   - Include Maven wrapper files (`mvnw.cmd`, `mvnw`, `.mvn/wrapper/`) so build commands work reproducibly.
2. Configuration (`src/main/resources/application.yml`):
   - `server.port`: 8080
   - Datasource PostgreSQL: `jdbc:postgresql://localhost:5432/music_db` (env `SPRING_DATASOURCE_URL`, username `postgres`, password `postgres` or env).
   - Hibernate DDL: `update`.
   - JWT Secret: `MusicCatalogInsightsPlatformSecretKeyForJWTAuth2026SecureKey!` (256+ bit secret) and expiration `86400000`.
   - `application-test.yml`: H2 datasource `jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1`, username `sa`, password ``, H2 dialect for unit/integration tests.
3. Package structure (`src/main/java/com/musicapp/`):
   - `MusicAppApplication.java` (`@SpringBootApplication`).
   - `entity/User.java` (`@Entity`, `@Table(name="users")`, `@Id` `@GeneratedValue`, `@Column(unique=true)` `email`, `password`, `createdAt`).
   - `repository/UserRepository.java` (`findByEmail(String email)`, `existsByEmail(String email)`).
   - `dto/`: `RegisterRequest` (`@NotBlank @Email email`, `@NotBlank @Size(min=6) password`), `LoginRequest` (`@NotBlank @Email email`, `@NotBlank password`), `UserDto` (`id`, `email`), `AuthResponse` (`token`, `user`), `ErrorResponse` (`status`, `error`, `timestamp`).
   - `security/`: `JwtTokenProvider` (generate token from email, validate token, extract email), `JwtAuthenticationFilter` (extract Bearer token, validate, set SecurityContext authentication), `SecurityConfig` (Bean `SecurityFilterChain`: CSRF disabled, CORS enabled for frontend localhost:3000, Stateless session management, Permit `/api/auth/**` and `/api/catalog/**`, Protect `/api/library/**` and `/api/recommendations/**`, PasswordEncoder BCrypt).
   - `service/AuthService.java`: `registerUser` (checks duplicate email, hashes password, saves User, generates JWT token), `loginUser` (verifies credentials, generates JWT token).
   - `controller/AuthController.java`: `@RestController` `@RequestMapping("/api/auth")`, `@PostMapping("/register")`, `@PostMapping("/login")`.
   - `exception/GlobalExceptionHandler.java`: `@RestControllerAdvice` handling `MethodArgumentNotValidException`, `BadCredentialsException`, `IllegalArgumentException`, `RuntimeException`.
4. Tests (`src/test/java/com/musicapp/`):
   - `AuthControllerTest.java` (`@SpringBootTest`, `@AutoConfigureMockMvc`, `@ActiveProfiles("test")`) testing register endpoint, login endpoint, duplicate email error (400 Bad Request), wrong password error (401 Unauthorized), and JWT token validation.
5. Verification:
   - Run Maven test command (`.\mvnw.cmd test` or `./mvnw test` or system mvn) to compile and run tests. Ensure all tests pass.
6. Progress & Handoff:
   - Update `d:\Projects from internships\Music app\.agents\worker_m1_gen2\progress.md` after each task step.
   - Deliver handoff report to `d:\Projects from internships\Music app\.agents\worker_m1_gen2\handoff.md`.

MANDATORY INTEGRITY WARNING: DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A Forensic Auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.
</USER_REQUEST>
