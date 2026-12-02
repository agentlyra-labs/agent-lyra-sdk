---
name: lyra-dotnet
description: "Implement .NET services and APIs with compatible hosting, dependency injection, and data access."
---

# .NET

## Inspect the project

Check the target framework, SDK pin, hosting model, test projects, nullable settings, and installed framework features.

## Implementation practices

- Model configuration with typed options and validate important settings at startup. Respect transient, scoped, and singleton lifetimes, especially for DbContext.
- Propagate CancellationToken to supported operations. Keep server-side I/O asynchronous and bound resource use and retries.
- Validate payloads and centralize error mapping. Enforce resource authorization independently of endpoint authentication and keep sensitive data out of Problem Details.

## Guardrails and trade-offs

- Use EF Core transactions and projections intentionally. Review migration ordering, parameterization, and data-loading cost before changing queries.
- Keep logging structured and redact credentials and private request data. Reuse application health and metrics conventions.

## Decisions to check

Validate configuration in the effective hosted environment and use the project's forwarded-header policy behind proxies. Review middleware order when changing authentication, authorization, exception handling, or routing. Test behavior through the HTTP host when middleware forms part of the contract.

## Review scenario

For a cancellation-sensitive endpoint, cancel a test request and verify downstream work observes cancellation and releases its resources.

## Verification

Run dotnet build and the relevant tests through the project's solution or scripts. Verify integration tests against the actual hosting and data boundaries.

## Reference

- [.NET documentation](https://learn.microsoft.com/en-us/aspnet/core/)
