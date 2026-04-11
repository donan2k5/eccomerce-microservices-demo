# Ticket 042 — UI: Order status timeline

**Status:** done
**Priority:** medium
**Area:** frontend / orders

## Goal
Replace simple status pill with visual timeline:
- Steps: Order Placed → Inventory Reserved → Payment → Confirmed/Cancelled
- Active step highlighted in orange
- Cancelled step in red
- Order metadata: ID (truncated), total, userId

## Files
- `frontend/src/pages/OrdersPage.tsx`
