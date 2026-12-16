# TRUSTFLOW — Adaptive Zero-Trust Decision & Policy Simulation Engine

TRUSTFLOW is a portfolio-grade security platform built around continuous, context-aware access decisions. It separates authentication, authorization, risk evaluation, policy evaluation, enforcement and auditing.

## Stack

- Java 25
- Spring Boot 3.5
- Spring Security + JWT
- Spring Data JPA
- Flyway
- MySQL 8.4
- React + JavaScript
- Tailwind CSS
- Recharts (planned for security analytics)

No Kafka, Redis, Kubernetes, Python, Node.js backend or MongoDB.

## Phase 1 implemented

- Layered Spring Boot foundation
- Stateless Spring Security JWT authentication
- Normalized MySQL/Flyway domain schema
- Users, roles and permissions
- Devices and adaptive sessions
- Resources and resource types
- Access requests and request context
- Risk assessments, factors and history
- Behavioral profiles/events
- Versioned policies, rules, conditions and actions
- Decisions and explainability reasons
- Security events, session restrictions and audit logs
- Permission → resource graph relationship
- React/Tailwind security console shell
- Local MySQL Docker Compose setup
- Deterministic demo seed data

## Local setup

### 1. Start MySQL

```bash
docker compose up -d mysql
```

### 2. Start backend

```bash
cd backend
./mvnw spring-boot:run
```

If Maven Wrapper has not been generated yet, use an installed Maven 3.9+:

```bash
mvn spring-boot:run
```

Backend: `http://localhost:8080`

Health: `http://localhost:8080/api/health`

Demo login:

- username: `demo`
- password: `Trustflow@123`

### 3. Start frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## Architecture

```text
React Console
     |
     v
REST API
     |
Spring Security / Authentication
     |
Access Request Service
     |
Context Collection
     |
Risk Engine
     |
Policy Engine
     |
Decision Engine
     |
Enforcement / Session Adaptation
     |
Audit + Risk History
     |
MySQL
```

## Domain principle

Authentication establishes identity. It does not establish permanent trust. Sensitive requests are evaluated using current identity, device, session, behavior, resource, action, risk and policy context.

## Roadmap

Phase 2 — access-request pipeline + modular risk engine

Phase 3 — behavioral baseline/anomaly detection + risk trajectory

Phase 4 — dynamic policy evaluation + explainable decisions

Phase 5 — adaptive sessions + step-up/revocation

Phase 6 — permission graph + BFS/DFS + blast-radius analysis

Phase 7 — policy simulation + decision replay

Phase 8 — security-event scenario generator + demo lab

Phase 9 — complete React security analytics console

Phase 10 — automated tests, API documentation, threat model, performance tests and interview documentation
