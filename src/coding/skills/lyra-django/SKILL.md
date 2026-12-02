---
name: lyra-django
description: "Implement Django models, migrations, views, forms, and permissions."
---

# Django

## Inspect the project

Read the Django release, app structure, settings modules, middleware, and ORM usage. Trace the URL, view, form or serializer, and database writes.

## Implementation practices

- Use Django's validation and built-in CSRF protections for browser mutations. Scope querysets by authorization and enforce object-level checks on reads and writes.
- Treat schema and data migrations as separate concerns where useful. Use historical models in migration code and keep changes compatible with the rollout order.
- Manage atomicity deliberately and schedule external effects only after a successful commit where appropriate. Avoid repeated ORM queries with measured joins or prefetching.

## Guardrails and trade-offs

- Keep autoescaping active and use explicit validation for user-controlled file access. Redact sensitive data from logs and keep debug settings out of production.
- Preserve URL names, forms, permissions, status codes, and template context contracts that existing callers use.

## Decisions to check

Review how queryset operations evaluate and where lazy relations can lead to repeated queries. Preserve intended authorization when adding custom model managers or bulk operations. Ensure permission tests cover authenticated users without access as well as anonymous users.

## Review scenario

For an owner-only edit, verify owner access and another authenticated user's rejection. Include invalid form data and ensure no partial writes.

## Verification

Run Django checks and targeted tests. Rehearse migrations and inspect query count or plans for performance-sensitive changes.

## Reference

- [Django documentation](https://docs.djangoproject.com/en/stable/)
