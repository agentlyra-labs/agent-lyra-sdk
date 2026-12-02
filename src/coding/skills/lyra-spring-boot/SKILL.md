---
name: lyra-spring-boot
description: "Implement Spring Boot controllers, configuration, services, persistence, and tests."
---

# Spring Boot

## Inspect the project

Check the Java and Spring Boot versions, build tool, MVC or WebFlux stack, Security configuration, and existing test slices.

## Implementation practices

- Use constructor injection and typed configuration. Keep controllers focused on validation and response mapping, and define transaction boundaries around service invariants.
- Reuse the application's request validation and error model. Enforce authorization for each operation and resource using the project's policy.
- Respect the execution model. Avoid blocking I/O on reactive execution paths, and set explicit downstream timeouts with bounded retries.

## Guardrails and trade-offs

- Keep secrets outside source configuration and limit exposure of management endpoints. Include structured correlation fields without logging sensitive payloads.
- Check migration compatibility, query behavior, and configuration precedence when changing persistence or environment behavior.

## Decisions to check

Keep public controller DTOs independent from persistence entities. Check whether interception applies when transaction or security annotations move to another method. Verify real database behavior when a test slice cannot reproduce isolation or constraints.

## Review scenario

For a controller validation change, use an MVC or WebFlux test slice for request mapping and a service integration test for transaction behavior.

## Verification

Run the Maven or Gradle wrapper and targeted tests. Verify application startup, configuration binding, and packaged behavior when deployment inputs change.

## Reference

- [Spring Boot documentation](https://docs.spring.io/spring-boot/)
