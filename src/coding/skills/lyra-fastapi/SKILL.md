---
name: lyra-fastapi
description: "Maintain FastAPI endpoints, Pydantic models, dependency wiring, and OpenAPI contracts."
---

# FastAPI

## Inspect the project

Inspect the FastAPI and Pydantic versions, router wiring, exception handlers, and lifespan configuration. Trace request data and permission dependencies.

## Implementation practices

- Use request and response schemas to validate and shape the public contract. Distinguish optional from nullable fields and deliberately exclude private model fields.
- Authorize each resource using the current identity and tenant. Reuse existing dependency injection and return consistent error responses.
- Use async handlers with async clients. Handle blocking work through the team's established sync or worker path. Scope and release sessions and clients predictably.

## Guardrails and trade-offs

- Set limits for uploads, pagination, and expensive queries. Keep raw exception text and credentials outside public responses and structured logs.
- Treat status codes, response shapes, and generated OpenAPI as compatibility surfaces. Review client generation or event consumers before changing them.

## Decisions to check

Model pagination and error responses explicitly when clients depend on them. Use dependency overrides only in tests and reset overrides between cases. Use the project job mechanism for durable work that must survive restarts.

## Review scenario

For a partial update, test omitted fields separately from fields explicitly set to null. Verify response serialization excludes internal fields.

## Verification

Run API tests with the project test client and override dependencies at the test boundary. Verify authorization failures, validation errors, response shape, and lifespan cleanup.

## Reference

- [FastAPI documentation](https://fastapi.tiangolo.com/)
