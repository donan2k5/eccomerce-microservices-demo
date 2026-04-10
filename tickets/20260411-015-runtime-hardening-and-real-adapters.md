# Ticket 20260411-015

- Name: Replace in-memory skeletons with real DB, Redis, and SQS runtime adapters
- Date: 2026-04-11
- Status: Done
- Scope:
  - Add TypeORM entities and repositories for service-owned databases.
  - Replace in-memory Redis/cart/product adapters with real Redis-backed implementations.
  - Wire AWS SQS send/receive/delete behavior into the service consumers and outbox relays.
  - Keep the branch buildable and push the hardened implementation.
