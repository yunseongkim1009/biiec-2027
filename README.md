# BIIEC 2027

Website for the BERA International Invitational Economics Competition, a free one-day online economics case competition for students in grades 7–12, solo or in teams of up to three. Saturday, February 27, 2027, on Zoom (KST).

Plain static site: `index.html` plus `assets/`. No build step.

## Editing

- **Registration link:** https://forms.gle/46VKJPVf8BfEftv26 (used by the three Register buttons; search `forms.gle` in `index.html` to change it).
- **Schedule:** edit the `blocks` array in the script at the bottom of `index.html`. Times are KST.
- **Sponsors:** put each logo in `assets/sponsors/` (SVG or PNG with a transparent background works best), then add a line to the `SPONSORS` list near the bottom of `index.html`:
  `{ name: 'Example Co', logo: 'assets/sponsors/example.svg', url: 'https://example.com', tier: 'title' }`.
  `tier: 'title'` shows next to "Presented with" at the top of the page; anything else shows under "Supported by". Every sponsor also appears in the Sponsors row, followed by one "Your logo here" spot. Add `dark: true` for white logos and `text: true` to write the name next to an icon-only logo.
- **Contact:** yskim29@kis.ac

## Hosting

Served with GitHub Pages from the `main` branch root.

Brand assets (logos, Earth background, badges) come from the BIIEC brand kit.
