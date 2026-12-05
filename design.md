# Website design

This maintenance reference is excluded from the published site. The canonical implementation is `assets/css/site.css`.

## Direction: Salmon Notebook

A sheet of cream paper floats on a grainy salmon-to-violet dusk. The typography takes its cue from Edmund’s default editor face, Iowan Old Style: upright, familiar, and comfortable for sustained reading. Modest headings, fine warm rules, and the existing frog mark give the site character. Content, navigation, section order, and page templates remain unchanged.

## Typography

- Editorial stack: `"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif`. Iowan is used where installed; other platforms use the local fallbacks. No proprietary font files are distributed.
- Interface: self-hosted Inter, with system sans-serif fallbacks. Its preload is retained.
- Code and dates: self-hosted Roboto Mono, with system monospace fallbacks.
- Body: `clamp(1.0625rem, 1rem + 0.25vw, 1.1875rem)`, line height `1.7`, article measure capped at `66ch`.
- Headings: weight `700`, line height `1.15`, tracking `-0.025em`.
- Main title: `clamp(2.5rem, 6vw, 4rem)`.
- Home title: `clamp(2.6rem, 7vw, 4.5rem)`, capped at `13ch` on mobile. Above `760px`, remove the cap and use `clamp(2.6rem, 5.2vw, 3.8rem)` so the current name fits on one line. Allow natural wrapping for zoom and alternate font metrics.
- Post title: `clamp(2.25rem, 5.5vw, 3.5rem)`.
- Home introduction: `clamp(1.2rem, 2.4vw, 1.4rem)`, line height `1.6`, capped at `43ch`.
- Body paragraphs have no decorative drop caps. Quotations use upright text at `1.05em`, line height `1.65`, and a `3px` accent rule.

The Newsreader font files remain available in the repository, but this design does not load or preload them.

## Palette

Use semantic CSS tokens in components.

| Token | Light | Dark |
| --- | --- | --- |
| Canvas | `#f2a17d` | `#1b1619` |
| Surface | `#fffcf8` | `#231d21` |
| Muted surface | `#f7e7d5` | `#33292f` |
| Ink | `#302820` | `#f7ecdb` |
| Muted ink | `#75604d` | `#cdbaa8` |
| Accent / personal-name links | `#984423` | `#f3ab80` |
| Violet accent | `#5f4c86` | `#c3aeea` |
| Rule | `#d7bba0` | `#5e4851` |
| Focus | `#5f4c86` | `#c3aeea` |
| Media | `#f0deca` | `#1d181b` |

The dark paper is plum-tinted so it sits on the aubergine backdrop. The violet accent is borrowed from the backdrop's corners and is used sparingly: eyebrows, post-kind labels, the focus ring, and as the far end of two-stop accent gradients (the current-page nav underline and the blockquote rule). Body links stay rust.

Canvas values must stay synchronized in the pre-paint script, runtime theme code, and web manifest. Theme selection continues to follow the operating system unless the reader selects a preference.

## Paper

The shell has no outline. A ribbon (`--ribbon`) in the backdrop's colours runs along its top edge: `4px` on desktop, `6px` at `760px` and below, where it is the only trace of the backdrop. Above `760px` the paper carries one soft violet-tinted shadow (`--paper-shadow`) so it lifts off the gradient; this is the site's only shadow. Print drops both.

## Background

Above `760px`, a grainy salmon gradient fills the window behind the shell on a fixed layer, with a dimmed variant in the dark theme. The flat canvas color stays underneath as the fallback and is all that shows at `760px` and below and in print.

Versions live in `assets/backgrounds/` with a `-vN` suffix. Never edit a published version in place: copy it to the next number, tweak the copy, and point `--canvas-texture`, `--canvas-grain`, and `--canvas-grain-size` in `assets/css/site.css` at it. The dark theme sets the same three variables in both of its token blocks (`data-theme="dark"` and `auto` under `prefers-color-scheme: dark`); a version without a dark variant sets `--canvas-texture` and `--canvas-grain` to `none` there. Going back means changing those variables; set `--canvas-grain: none` for a version with the grain built in.

| Version | Files | Notes |
| --- | --- | --- |
| `v1` | `salmon-grain-v1.svg` | Live SVG filters with built-in grain: salmon base with coral, cream, plum, and navy bands; blur 30, displacement 170, channel split ±22px, grain frequency 0.75. Rendering differs between browsers (soft in Safari, edge smearing in Ladybird). |
| `v2` | `salmon-grain-v2-source.svg`, `salmon-grain-v2.webp`, `grain-v2.webp` | v1 without its grain, rendered once in Chromium at 2400×1500 and saved as WebP (quality 80), so every browser shows the same pixels. Grain is a seamless 256px tile of mid-grey noise from `bin/grain-tile 43 … 0.55`, drawn at 128px (`--canvas-grain-size: 128px`) and overlay-blended like v1's, so specks take the hue of the colour beneath and fade in highlights and shadows. Browsers without `background-blend-mode` get the gradient alone. |
| `v3` | `salmon-grain-v3-source.svg`, `salmon-grain-v3.webp`, `grain-v2.webp` | New palette on v2's shapes, mirrored so the sweep runs the other way. Salmon stays the main colour, joined by a marigold crest `#f9dc94` (close to the selection highlight), plus rose-coral `#e9806f` and a lilac band `#a98bc9` that deepens into dusky violet corners `#7d63a3` / `#5f4c86`. No green or teal. Reuses v2's grain unchanged at 128px. Dark variant `salmon-grain-v3-dark-source.svg` / `salmon-grain-v3-dark.webp`: the same shapes with each band dimmed but keeping its hue (deep rust `#6a3a2e`, brick `#83443a`, amber crest `#b8874f`, violet `#5c4880`, aubergine corners `#3a2d55` / `#2a2140`), with the same grain. |

## Layout and components

The standard shell remains `960px`; photo essays retain the `1320px` wide shell and existing image arrangements. Main padding is `clamp(3rem, 7vw, 5rem)` vertically and `clamp(1.25rem, 7vw, 5.25rem)` horizontally. The shell, masthead, and section dividers use fine warm rules.

Post indexes retain a `9rem` metadata column and flexible title column. Read next retains its three-column desktop arrangement and existing recommendation behavior. About, portfolio, archive, offline, error, and photo-essay pages keep their established structure.

At `760px` and below, the outer padding disappears, the ribbon thickens to `6px`, the written brand hides, and existing lists and figure layouts stack. At `480px`, header spacing tightens and secondary metadata adapts. Keep article text comfortably sized and let code and tables scroll horizontally.

## Accessibility, performance, and behavior

Preserve semantic landmarks, the skip link, keyboard focus outlines, current-page navigation, meaningful labels, and responsive media. Links remain underlined. Links to other sites end in a small `↗` set in the interface face, announced to screen readers as “external”. Hover behavior has keyboard equivalents. Pages and the masthead remain still on load. The one page animation is the Turbo navigation transition: the new page spreads from the clicked link (its centre for keyboard activation) through a radial mask whose soft edge widens as it grows, while the old page dims and sinks back slightly, over `460ms` with `cubic-bezier(0.32, 0.72, 0, 1)`. The theme toggle reuses the spread from the toggle's centre, with the old view held still because the layout does not change; without view transitions or under reduced motion, theme colours fade in place as before. Smooth scrolling is turned off while Turbo marks the page busy, so a visit jumps to the new page's top rather than gliding under the transition. It uses the View Transitions API through Turbo's `view-transition` meta tag; back and forward visits keep the browser's default crossfade, and Turbo skips the transition under reduced motion and in browsers without the API. Under a mouse, a hovered link gathers a soft round bloom of the accent colour beneath its text, centred on the pointer and trailing it, so the spread that follows a click visibly grows from the same spot. It is one element per page inside the paper (`.link-bloom`, added by `turbo-config.js`), scaled with the link's font size down to a `64px` floor, and moved only with `translate` and `scale`; touch, keyboard, and no-JavaScript readers keep the underline change alone. There are no other click or page-entry animations. Existing reduced-motion handling, Turbo navigation, theme switching, copy controls, and offline support remain in place.

Core reading and navigation must work without JavaScript. Reuse existing assets and avoid additional font downloads, decorative imagery, cards, further shadows, or new dependencies. Print continues to remove navigation and page chrome and render a narrow reading column.

## Validation

Run `bundle exec jekyll build --trace` and `git diff --check`. Compare generated content and structure, allowing for existing randomized Read next selections. Inspect desktop and mobile pages and both themes. Verify text contrast on the actual reading surface.

Reference: [Edmund default typography](https://github.com/I7T5/Edmund/blob/main/Sources/EdmundCore/Model/EditorTheme.swift).
