# Ticket 20260411-017

- Name: Add dual runtime modes for real AWS and local Docker/LocalStack
- Date: 2026-04-11
- Status: Done
- Scope:
  - Support both real AWS and local Docker/LocalStack with explicit env files.
  - Add LocalStack to Docker compose and provide bootstrap scripts for queues and buckets.
  - Update shared SQS/S3 config to honor local endpoint settings without breaking AWS mode.
