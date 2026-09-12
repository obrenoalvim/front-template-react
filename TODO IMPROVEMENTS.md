# TODO Improvements

### Remove or wire up unused dependencies

- **Category:** Dependency
- **What:** `@radix-ui/react-select` and `i18next-browser-languagedetector` are declared in `package.json` but never imported anywhere in `src/`. Every other Radix primitive listed (`@radix-ui/react-dialog`) is used by the UI kit; these two aren't.
- **Where:** `package.json` (dependencies)
- **Why:** Either they're leftover from scaffolding and should be dropped to keep install size and `npm audit` surface down, or they were meant to back a `Select` component / browser-language auto-detection that never got built — worth deciding intentionally rather than leaving them dangling.
- **Risk:** Low to remove (nothing imports them), but touching `package.json`/lockfile is a dependency change, so flagging instead of doing it directly.
- **Effort:** Low

### No favicon/OG image asset in `public/`

- **Category:** UI-UX
- **What:** `public/` only has `favicon.svg`, `icons.svg`, `llms.txt` — no raster favicon (`favicon.ico`/PNG) for browsers/clients that don't support SVG favicons, and no default social-share image. The `Seo` component's hardcoded `og-default.png` fallback was removed in this pass (it 404'd since the file never existed); pages now simply omit `og:image`/`twitter:image` unless a page passes one explicitly.
- **Where:** `public/`, `src/components/seo.tsx`
- **Why:** A production template's first-run experience would benefit from a real branded OG/share image and a `.ico` fallback, but generating actual artwork is outside a safe automated pass.
- **Risk:** Low — purely additive.
- **Effort:** Low (once art exists)
