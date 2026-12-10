# 0006 Light and dark versions follow the device

Status: accepted 2026-12-10. Supersedes the Nov 13 "light only" and the Dec 2 dusk-to-dawn scroll fade.

## Decision
The site has a light version (cream paper) and a dark version (purple paper). It follows the device setting until the visitor uses the header toggle, and then it remembers their choice in `localStorage` (`lb-theme`). `public/theme-init.js` applies the theme before the page paints. It's an external file because the content security policy allows no inline scripts. A saved choice pins `color-scheme` so that a phone in dark mode can't re-tint the light version.
