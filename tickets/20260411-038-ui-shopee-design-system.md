# Ticket 038 — UI: Shopee-level design system + full CSS rewrite

**Status:** done
**Priority:** high
**Area:** frontend / ui-ux

## Goal
Replace earthy/brown custom CSS with professional ecommerce design system matching Shopee/professional shop standards.

## Design System
- **Primary CTA**: #EE4D2D (Shopee orange-red)
- **Background**: #F5F5F5
- **Cards**: #FFFFFF white with subtle shadow
- **Typography**: Rubik (headings) + Nunito Sans (body) via Google Fonts
- **Radius**: 8px (cards), 4px (buttons), 99px (pills)
- **Shadows**: 0 1px 4px rgba(0,0,0,0.08)

## Layout
- Top sticky header: logo + nav + search + cart badge + user menu
- Content: max-width 1200px, centered, gray background
- Mobile responsive (hamburger at <768px)

## Files
- `frontend/index.html` — update font imports
- `frontend/src/styles.css` — complete rewrite
