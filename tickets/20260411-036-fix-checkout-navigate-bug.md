# Ticket 036 — Fix checkout navigate bug

**Status:** done
**Priority:** critical
**Area:** frontend / routing

## Problem
`CheckoutRoute` in `App.tsx:310` calls `navigate('/orders/${orderId}')` which is a public-shell route that doesn't exist. The protected route is `/app/orders/:orderId`.

## Root Cause
Missing `/app` prefix in navigate path after successful checkout.

## Fix
```diff
- navigate(`/orders/${orderId}`);
+ navigate(`/app/orders/${orderId}`);
```

## Files
- `frontend/src/App.tsx` — line 310
