# Ticket 045 — Fix image-service wildcard route crash

**Status:** done
**Priority:** high
**Area:** backend / image-service

## Problem
`@Get(':key(*)')` causes a route registration crash in NestJS 11 / Express 5.
The service fails to start at all.

## Fix
Replace `:key(*)` with `**` wildcard and read the full path from `req.params[0]`.

## Files
- `apps/image-service/src/images/images.controller.ts`
