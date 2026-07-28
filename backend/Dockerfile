# Stage 1: Build application with Maven and JDK 17
FROM maven:3.9.6-eclipse-temurin-17-alpine AS builder
WORKDIR /app

# Copy pom.xml and source code
COPY pom.xml .
COPY src ./src

# Build production JAR skipping unit tests (tested separately in CI/CD)
RUN mvn clean package -DskipTests

# Stage 2: Minimal runtime image with Temurin JRE 17
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Expose backend port
EXPOSE 8080

# Copy executable jar from builder stage
COPY --from=builder /app/target/*.jar app.jar

# Run the Spring Boot application
ENTRYPOINT ["java", "-jar", "app.jar"]
