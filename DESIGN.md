# PostStream design

How PostStream looks as built, for agents making visual changes. Every value below is read from the code and names its file. The repo has no `DECISIONS.md`; the design verdicts live in the commit messages quoted under Do's and don'ts.

## 1. Overview

PostStream is an "undesigned", text-only social network that reads like a text-mode program: one dark background, monospaced Courier text, and structure drawn with characters (`[ buttons ]`, `------` dividers, `> ` quoted replies, IRC log lines, a figlet wordmark, a man-page about page). The interface itself is monochrome white and gray; the only color on the page is each author's color on their own name and posts (`app/components/shared/styles/base.module.scss`, header comment).

It is not a styled app: no cards, no shadows, no rounded corners, no images, no icons, no animation, no light theme.

## 2. Colors

All defined as custom properties on `:root` in `app/components/shared/styles/base.module.scss`. The page is dark only (`color-scheme: only dark` there, plus `<meta name="color-scheme" content="only dark">` and `<meta name="darkreader-lock">` in `app/index.html`).

| Name | Hex | Role | Source |
|---|---|---|---|
| `--color-bg` | `#2a2937` | Page background; text color of inverted (hovered/focused) links and buttons; `theme-color` | `base.module.scss`, `app/index.html`, `app/public/site.webmanifest` |
| `--color-bar` | `#232230` | Header, footer and skip-link background | `base.module.scss` |
| `--color-field` | `#353445` | Input and textarea fill, inline `code` background | `base.module.scss` |
| `--color-text` | `#ffffff` | Body text; background of inverted links and buttons; focus outline; radio `accent-color` | `base.module.scss` |
| `--color-muted` | `#a8a8b3` | Labels, log lines, timestamps, counter, captions, input borders, `hr` dashes, footer text, demo banner background | `base.module.scss` |
| `--color-teal` | `#00b8a9` | Author color | `base.module.scss` |
| `--color-red` | `#fb5c5c` | Author color; also every error (`[role="alert"]`, `.fieldError`, `PostList` `.error`) | `base.module.scss` |
| `--color-purple` | `#a58bcc` | Author color | `base.module.scss` |
| `--color-orange` | `#e6834a` | Author color | `base.module.scss` |
| `--color-pink` | `#e661ba` | Author color | `base.module.scss` |
| `--color-light-green` | `#61d76b` | Author color | `base.module.scss` |
| `--color-forest-green` | `#00ce58` | Author color | `base.module.scss` |

**How color is rationed:** chrome is never colored. Each username is hashed (djb2, `app/utils/authorColor.ts`) to one of the seven author colors, applied through `app/components/shared/styles/authorColors.module.scss` to that author's name in log lines, post and reply bodies, the People list and the profile's `Login:` value. The palette is "the original 2016 palette, lightened only where needed for contrast", and every text color is commented as clearing WCAG AA 4.5:1 on `--color-bg`, `--color-bar` and `--color-field`. Red doubles as the error color.

## 3. Typography

One family everywhere: `--font-body: "Courier New", Courier, monospace` (`base.module.scss`), system fonts only, nothing loaded. The root is `html { font-size: 62.5% }` so `1rem = 10px`.

| Role | Font | Size | Weight | Line height | Where used | Source |
|---|---|---|---|---|---|---|
| Body | Courier New | 1.6rem (16px) | 400 | 1.6 | Everything by default, inputs (`font: inherit`, so iOS doesn't zoom) | `base.module.scss` |
| h1 | Courier New | 3.6rem (36px), 4.8rem (48px) from 550px | 400 | 1.25, letter-spacing -0.1rem | Page titles (`people`, `404`, `about PostStream`) | `base.module.scss` |
| h2 | Courier New | 2.2rem (22px) | 400 | 1.25, letter-spacing -0.1rem | Section headings | `base.module.scss` |
| h2 on About | Courier New | 1.6rem | 400 | letter-spacing normal | Man-page section names (NAME, DESCRIPTION...) | `app/components/static/about/About.module.scss` |
| h3 | Courier New | 1.8rem (18px) | 400 | 1.25 | | `base.module.scss` |
| Wordmark | Courier New | `min(1.6rem, (100vw - 2 * gutter) / 33.6)` | 700 | 1.1, `white-space: pre` | Figlet "PostStream" in the home page h1 | `app/components/posts/allPosts/AllPosts.module.scss`, `wordmark.ts` |
| Logo | Courier New | 1.8rem | 400 | 2.4rem | "PostStream" link in the header | `app/components/shared/header/Header.module.scss` |
| Post body | Courier New | 2rem (20px) | 400 | 1.5 | Post text, in the author's color: the biggest text after the masthead | `app/components/posts/singlePost/Post.module.scss` |
| Reply body | Courier New | 1.8rem (18px) | 400 | 1.5 | Reply text, in the author's color | `Post.module.scss` |
| Stack trace | Courier New | 1.4rem | 400 | inherited | Error boundary `<pre>` | `app/components/shared/error/ErrorBoundary.module.scss` |

Copy is lowercase throughout ("create a new post", "sign in", "no comments yet"), except the About page's man-page section names and the profile's finger labels (`Login:`, `Plan:`).

## 4. Layout

- **One centered column** for header, main and footer: `--page-max: 70ch`, `--page-padding: max(var(--gutter), calc((100% - var(--page-max)) / 2))`, `--gutter: 1.6rem` (`base.module.scss`). Header and footer bars span the full width; their content sits in the same 70ch column. Main content uses `.container { padding: 2rem var(--page-padding) 4rem }`.
- **Page frame**: flex column, `min-height: 100svh`, main grows so the footer sits at the bottom (`app/components/App.module.scss`).
- **Spacing**: no scale tokens; values in use are 0.5, 1, 1.5, 2, 2.5, 3 and 4rem (5 to 40px). Block elements (`p, ul, ol, dl, form`) get `margin: 0 0 2rem`; `hr` gets `3rem 0`. Indents are in characters: lists `2ch` with `"- "` bullets, quoted replies `2ch`, man-page body `4ch`.
- **Grids**: profile details are a `finger`-style `dl` grid, 2 columns (`max-content 1fr`), 4 columns from `min-width: 60ch` (`app/components/profile/profilePage/ProfileDetails.module.scss`). The About page's KEYS list is `6ch 1fr`.
- **Header**: flex, wraps, `space-between`, logo left and `[ nav ]` right, `gap: 1rem`, nav items `gap: 0 1.5rem` (`Header.module.scss`).

## 5. Responsive behavior

- **Breakpoints**: two, both `min-width`, no container queries or JS width checks.
  - `550px` (`app/components/shared/styles/base.module.scss:64`): h1 grows from 3.6rem to 4.8rem.
  - `60ch` (`app/components/profile/profilePage/ProfileDetails.module.scss:24`): the profile's finger-style `dl` goes from 2 columns (`max-content 1fr`) to 4.
  - No breakpoint for the wordmark: the 56-column figlet art sets `font-size: min(1.6rem, calc((100vw - 2 * var(--gutter)) / 33.6))` (`app/components/posts/allPosts/AllPosts.module.scss:7`), so it shrinks to fit the column instead of wrapping.
- **Phone (390 px) and 320 px**: 16px gutters, the header nav wraps under the logo, the profile grid stays at 2 columns, and long words and URLs in posts and profile fields wrap (`overflow-wrap: anywhere`, `Post.module.scss:45`, `ProfileDetails.module.scss:16`). The demo build's feed, People and About pages have no sideways scroll at 320, 390 or 1440 px (checked headless, 2026-12-08).
- **Wide (2560 px)**: header, main and footer content stay in the centered 70ch column (`--page-padding`); the header and footer bars stretch edge to edge on the page background.
- **Touch**: every control is drawn on a 24px line (`--tap-target: 2.4rem`, the WCAG 2.2 AA minimum, `base.module.scss`) and gets a 44px hit area on touch screens only. `@media (pointer: coarse)` sets `--tap-pad-y: 1rem` and `--tap-pad-x: 0.8rem` (both `0px` otherwise, so desktop is unchanged); text buttons, header links, usernames, People and profile links take them as padding with a matching negative side margin, and the timestamp takes the vertical padding only. Each uses `background-clip: content-box`, so the inverted hover/focus fill stays the size of the text. Reply choice rows get `min-height` 44px. On a phone the rows they sit on (header nav, log lines, post actions, People list) are 44px apart. `tests/e2e/demo.spec.ts` taps out from each control's center at 390px under touch emulation and checks 44x44.

## 6. Shapes and depth

- Corner radius: 0 (inputs set `border-radius: 0`; nothing else is rounded) (`base.module.scss`).
- Borders: inputs and textareas only, `1px solid var(--color-muted)`. Fieldsets have `border: 0` (`Reply.module.scss`).
- Dividers: `hr` is a line of `-` characters in muted gray, drawn with `::before` content and alt text `""` (`base.module.scss`).
- Shadows: none, except the keyboard focus marker on a post (a `box-shadow` used as a margin cursor, see Components).
- Depth comes only from the three dark fills: `--color-bar` (header/footer) is darker than `--color-bg`, `--color-field` is lighter.

## 7. Components

### Text button, `[ label ]` (`app/components/shared/textButton/TextButton.tsx`, `TextButton.module.scss`)

PostStream's one control style: a real `<button>` styled as underlined text, wrapped in literal `[ ` and ` ]`, `margin-right: 2ch`, `white-space: nowrap`.

| Variant | Rest | Hover | Pressed | Keyboard focus | Disabled |
|---|---|---|---|---|---|
| Default (`post`, `reply`, `edit`, `destroy`, `follow`, `logout`, `read more`, `show more`) | Inherited text color, underline offset 0.2em, no background | Inverted: `--color-bg` text on `--color-text` background, no underline | not styled | Same inversion as hover, plus the global 2px white outline, offset 2px | `--color-muted` text, default cursor, no hover fill (`:hover:not(:disabled)`) |
| Inside the demo banner (`reset demo`) | `--color-bg` text on the muted banner | `--color-muted` text on `--color-bg` | not styled | Same as its hover | not used |

Submit buttons change their label while working: `one sec...` (login), `loading...` (show more).

### Links (`base.module.scss`)

| Variant | Rest | Hover | Pressed | Keyboard focus | Disabled |
|---|---|---|---|---|---|
| Default | Inherited color, underlined, offset 0.2em | Inverted (`--color-bg` on `--color-text`), no underline | not styled | Inverted plus 2px white outline, offset 2px | n/a |
| Nav link (`NavLink.tsx`) | Inside literal `[ ]`; current page prefixed with `*` (`[ *about ]`) plus `aria-current="page"` | as default | not styled | as default | n/a |
| Username in a log line (`Post.module.scss` `.username`) | Author color, no underline | Inverted, underlined | not styled | Inverted, underlined, outline | n/a |
| Timestamp permalink (`.timeStamp`) | Muted, underlined, `[2026-11-06 19:17]` | Inverted | not styled | Inverted plus outline | n/a |
| Skip link (`App.module.scss`) | Off screen (`top: -100px`) on `--color-bar` | n/a | n/a | Drops to `top: 0.5rem`, inverted | n/a |

### Inputs (`base.module.scss`, `Reply.module.scss`)

| Variant | Rest | Hover | Pressed | Keyboard focus | Disabled | Invalid |
|---|---|---|---|---|---|---|
| Text input / textarea | `--color-field` fill, 1px muted border, padding `0.8rem 1ch`, full width, white text, muted placeholder; textarea min-height 6.5rem, resizes vertically | not styled | n/a | 2px white outline, offset 2px | not styled | `aria-invalid` set; red message below (`LoginForm.module.scss` `.fieldError`), field itself not styled |
| Label | Block, muted, `margin-bottom: 0.5rem` | | | | | |
| Reply choice (radio row, `.choice`) | Whole line is the label, `gap: 1ch`, white text, native radio with `accent-color: #fff` | not styled | n/a | Outline on the radio | n/a | n/a |

### Character counter (`app/components/posts/charCounter/`)

`[##########..........] 142/255` under the new-post box, muted, `margin: -0.5rem 0 1rem`. At the limit it turns `--color-text` (`.full`). The bar is `aria-hidden`; the numbers are the textarea's description.

### Post (`app/components/posts/singlePost/Post.tsx`, `Post.module.scss`)

| Part | Look |
|---|---|
| Log line | Muted: `[timestamp] <username> (edited)`; username in the author's color |
| Body | 20px, author's color, Markdown rendered; long posts cut at 256 chars with `[ read more ]` |
| Actions | Text buttons: `edit`, `destroy` (owner), `reply`, `N comments` |
| Replies | Indented 2ch, first paragraph prefixed with a muted `> ` hanging in the margin; 18px, author's color |
| End | An `hr` of dashes |
| Keyboard focus (j/k) | Outline removed; a 0.25ch white bar drawn 1ch left of the post with two `box-shadow`s, "like a cursor in the margin" |

### Other distinctive pieces

| Piece | Look | Source |
|---|---|---|
| Wordmark | Figlet Standard "PostStream", 56 columns, bold, `aria-hidden` with an `sr-only` h1 | `AllPosts.tsx`, `wordmark.ts` |
| Profile | `finger` output: muted `dt` labels, `Plan:` on its own lines, `No Plan.` when empty | `ProfileDetails.tsx` |
| About | Man page: muted `POSTSTREAM(7) ... PostStream Manual` header row, uppercase section names, body indented 4ch | `About.tsx`, `About.module.scss` |
| Footer | Email signature: `-- ` line, credits, key help and a `[ turn keys off ]` switch | `Footer.tsx`, `Footer.module.scss` |
| Demo banner | Full-width strip above the header, `--color-bg` text on `--color-muted` | `app/demo/DemoBanner.tsx` |
| New-posts notice | `[ 3 new posts ]` text button in a polite live region above the feed | `AllPosts.tsx` |
| Errors | Red text, `role="alert"`, often with `[ dismiss ]` | `base.module.scss`, `PostList.tsx` |
| Loading | The word `loading...`; no spinner | `People.tsx`, `PostList.tsx` |

## 8. Motion

None. No transitions, animations or keyframes anywhere in `app/`; hover and focus inversions are instant. `scrollIntoView({ block: "nearest" })` for j/k uses the default instant scroll (`app/components/shared/keyboard/shortcuts.ts`). With nothing animated, `prefers-reduced-motion` needs no handling. The feed checks for new posts every 15 s but shows them only when the reader clicks the notice, so nothing moves on its own.

## 9. Do's and don'ts

From the design commits (no `DECISIONS.md` exists):

- **2026-11-06 (`d7c02f1`)**: the interface is white and gray; "the only color is each author's, on their name and their posts". Don't color chrome, buttons, headings or links.
- **2026-11-06 (`d7c02f1`)**: structure comes from characters: dividers are dashes, bullets `- `, indents in `ch`, `[ buttons ]`, starred current nav item. Don't add boxes, cards, icons or rules drawn with borders.
- **2026-11-06 (`d7c02f1`)**: plain-text formats are the components: IRC log lines, `> ` email quoting, `finger` profiles, `-- ` signature, man-page about. New screens should borrow a plain-text format the same way.
- **2026-11-06 (`4faf3d3`)**: each author keeps one color everywhere, hashed from the username; posts are the biggest text on the page (20px posts, 18px replies over a 16px log line). The original purple and the headings' original letter-spacing came back after a pass "swapped out for reasons outside PostStream's own spec".
- **2026-11-06 (`a025ce8`)**: every text color WCAG AA; "no shadows, negative tracking or uppercase buttons; one [ text button ] component"; 16px text and inputs; 24px tap targets; axe clean; no sideways scroll at 320px; dark only.
- **2026-12-08 (Joe)**: controls get a 44 px tap target on touch screens only; desktop unchanged. Joe: "y".
- Do keep links underlined and inverting on hover and focus, like a terminal selection.
- Do keep single-key shortcuts switchable from the footer (WCAG 2.1.4, `shortcuts.ts`).
- Don't add images, avatars, GIFs or video (the About page lists "no video/images/gifs" as a concept), or any visible count of likes or followers.
- Don't add a web font, a light theme or motion.

## 10. Example prompts

1. "Add a `[ mute ]` action to each post in PostStream: use the existing `TextButton` component so it renders `[ mute ]` as underlined Courier text that inverts to `#2a2937` on `#ffffff` on hover and focus; put it in `.actions` after `reply`; no color, no icon."
2. "Add a settings page to PostStream laid out like a plain-text config file: lowercase h1, `--color-muted` labels above `--color-field` inputs with a 1px `#a8a8b3` border and no radius, 16px Courier New, inside the existing 70ch `.container`, and a `[ save ]` TextButton; mark it in the header nav as `[ settings ]` with the `*` current-page star."
3. "Show a post's reply list collapsed to one muted log line per reply, `[2026-11-06 19:17] <username> agree`, username in its author color from `authorColor()`, indented 2ch with the `> ` prefix, and keep the 24px `--tap-target` line height on every link."

## 11. Known gaps

- Pressed (`:active`) state: not styled for buttons or links.
- Input hover: not styled. Disabled inputs: not styled. Invalid inputs: only the message under the field is red; the field's border doesn't change.
- No `DECISIONS.md`; the don'ts above are taken from commit messages, not from dated verdicts by Joe.
- Spacing has no named scale; the list in Layout is what the stylesheets use.
- The class `forrestGreen` (`authorColors.module.scss`, `authorColor.ts`) is spelled differently from its variable `--color-forest-green`; harmless, but search for both.
- Visual snapshot tests (`tests/e2e/visual.spec.ts`) cover 404, about, footer, header and login, not the feed, a post or a profile.
