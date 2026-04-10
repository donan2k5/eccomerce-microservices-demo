# Ticket 20260411-013

- Name: Wire service-level SQS consumers and outbox relays
- Date: 2026-04-11
- Status: Done
- Scope:
  - Add service-level event dispatchers for order, inventory, and payment services.
  - Add relay classes that resolve queue fan-out according to saga choreography.
  - Keep the event routing behavior covered by unit tests first.
