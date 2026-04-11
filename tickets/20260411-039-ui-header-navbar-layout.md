# Ticket 039 — UI: Top header + app layout redesign

**Status:** done
**Priority:** high
**Area:** frontend / layout

## Goal
Replace sidebar (320px) layout with Shopee-style top header. Header includes:
- Logo (left)
- Search bar placeholder (center, flex-1)
- Cart icon with item count badge
- User display name + logout button

## Changes
- `AppShell`: remove sidebar, add `<header>` + `<main className="page-content">`
- `PublicShell`: add public header with login/register links
- Cart count badge derived from `cartItems.length` from AppState
- Logout clears auth state → redirects to `/`

## Files
- `frontend/src/App.tsx`
