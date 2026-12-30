---
paths:
  - "apps/web/**/*.component.ts"
  - "apps/web/**/*.page.ts"
  - "apps/web/**/*.view.ts"
  - "application/ui/packages/web-kit/**/*.component.ts"
  - "application/ui/packages/web-kit/**/*.view.ts"
  - "application/ui/packages/web-kit/styles.css"
  - "apps/web/index.html"
---

# A user interface: what a screen ranks and where its controls sit

### screen-ranks-its-elements
- **Subject:** a screen of a user interface, each container on it, and its controls.
- **Requirement:** each screen and container ranks its elements, one lead, its supports and the
  quiet rest, so the eye meets them in that order and nothing competes with the lead (an order's
  page: its lines lead, the pay action supports them, the account menu stays quiet); a control
  sits on the object it acts on, where a pointer or a thumb reaches it (on a phone, the lower
  third of the screen).
- **Applicability:** every screen drawn or themed. A look alone (a colour, a material, a radius)
  does not meet it. A control that acts on the whole screen sits where the platform's convention
  puts it. It is judged on the rendered screen blurred, where the lead still stands out first.
- **Purpose:** the reader finds what the screen is for first, and the next action sits where the
  hand already is.
- **Tier:** form.
