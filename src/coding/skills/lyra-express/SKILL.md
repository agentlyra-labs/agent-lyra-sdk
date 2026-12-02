---
name: lyra-express
description: "Implement Express routes, middleware, validation, error handling, and service checks."
---

# Express

## Inspect the project

Identify the Express major version, router mount path, middleware order, body parser, proxy topology, and error response contract.

## Implementation practices

- Authenticate early and authorize against the resource and tenant on the server. Validate params, query, headers, and body. Put bounds on payload sizes and pagination.
- Keep handlers thin by reusing service logic. Map known failures to stable status codes and return a consistent public response shape.
- Route asynchronous errors through the project's error middleware according to its Express version. Preserve a single response per request and handle aborted streaming requests.

## Guardrails and trade-offs

- Configure trust proxy for the actual topology. Treat CORS as a browser control and enforce access checks independently. Protect cookie-authenticated mutations using the project's CSRF controls.
- Avoid exposing stack traces, secrets, raw request bodies, or internal database errors. Use request IDs and structured logs with safe fields.

## Decisions to check

Keep the fallback 404 and terminal error middleware after route registration. Validate content type where needed and distinguish client input errors from upstream errors. Make write retries safe through an idempotency strategy where retries are expected.

## Review scenario

For an update endpoint, verify that a valid user from a different tenant cannot mutate the resource and that invalid input fails before the store is called.

## Verification

Run integration tests through the mounted router. Exercise valid, malformed, unauthenticated, forbidden, missing, conflict, and unexpected failure cases as relevant.

## Reference

- [Express documentation](https://expressjs.com/en/advanced/best-practice-security.html)
