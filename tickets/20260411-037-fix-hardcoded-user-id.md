# Ticket 037 — Fix hardcoded USER_ID in AppState

**Status:** done
**Priority:** critical
**Area:** frontend / auth

## Problem
`AppState.tsx:49` hardcodes `USER_ID = 'demo-user'` for all cart and order API calls. This means all users share the same Redis cart and order user attribution.

## Root Cause
Auth state doesn't extract `sub` (userId UUID) from the JWT after login/register.

## Fix
1. Decode JWT payload after login/register: `JSON.parse(atob(token.split('.')[1]))`
2. Store `userId: string` in `AuthState`
3. Replace all `USER_ID` references with `auth.userId`
4. Add `logout()` function that clears token and userId

## Files
- `frontend/src/state/AppState.tsx`
