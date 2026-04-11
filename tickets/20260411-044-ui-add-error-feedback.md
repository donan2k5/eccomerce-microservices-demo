# Ticket 044 — UI: Add error feedback after removing sidebar status console

**Status:** done
**Priority:** critical
**Area:** frontend / ux

## Problem
The sidebar (which showed `message` state) was removed in the Shopee redesign.
409 / 401 / 500 errors from the API are now silently swallowed — users see nothing.

## Fix
1. Add `error: string` to AppState — set on API failure, cleared on success
2. Auth pages (Login/Register): show inline error alert above submit button
3. AppShell: show a fixed-bottom toast when `error` is non-empty, auto-clear after 4s

## Files
- `frontend/src/state/AppState.tsx`
- `frontend/src/pages/LoginPage.tsx`
- `frontend/src/pages/RegisterPage.tsx`
- `frontend/src/App.tsx`
- `frontend/src/styles.css`
