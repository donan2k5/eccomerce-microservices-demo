# Ticket 040 — UI: Product catalog — Shopee-style cards

**Status:** done
**Priority:** high
**Area:** frontend / products

## Goal
Redesign product grid to match professional ecommerce standard:
- 5-column grid on desktop, 2 on mobile
- White card with image placeholder (gradient with icon)
- Product name (2-line truncate)
- Price in orange (#EE4D2D), large font
- "Add to Cart" button (full-width, orange)
- Hover: card lifts (translateY -2px) + shadow deepens
- cursor-pointer on all interactive elements

## Files
- `frontend/src/pages/ProductsPage.tsx`
