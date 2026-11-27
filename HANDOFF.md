# Handoff State — System Programming in Linux

## 1. Part & Chapter
- **Part 1 — Core Concepts:** 6 modules (`a` through `f`) — **Complete**.
- **Part 2 — Fundamentals of System Programming:** 6 modules (`a` through `f`) — **Complete**.
  - `2a`: Object Libraries, Shared Objects & `glibc`
  - `2b`: System Calls, Wrappers & Kernel Traps
  - `2c`: Error Handling: `errno`, `perror` & Library Conventions
  - `2d`: Portability, Feature Test Macros, Limits & Locales
  - `2e`: Command-Line Arguments, `environ` & Program Names
  - `2f`: Parsing Options with `getopt()` & Numeric Conversions
- **Next Chapter:** **Part 3** (awaiting Chapter 3 PDF attachment).

## 2. Completed Files
- **Shared Core:** `index.html`, `assets/styles.css`, `assets/nav.js` (including `#theme-toggle` fix for dark/light mode on all part pages), `vite.config.ts` (copies `assets/` and `parts/` into `dist/`).
- **Part 1 (`parts/part-1/`, IDs `part-1-a`–`part-1-f`):** `module-a.html`, `module-b.html`, `module-c.html`, `module-d.html`, `module-e.html`, `module-f.html` (all generated in full; `index.html` `.part-card[data-part="1"]` updated and output).
- **Part 2 (`parts/part-2/`, IDs `part-2-a`–`part-2-f`):** `module-a.html`, `module-b.html`, `module-c.html`, `module-d.html`, `module-e.html`, `module-f.html` (all generated in full; `index.html` `.part-card[data-part="2"]` updated, `#completion-count` set to `0 / 85 modules completed`, and `.part-card` snippet already output).

## 3. Remaining Work
- **Part 2:** None (0 modules remaining). Optional polish when Part 3 is added: update `parts/part-2/module-f.html` `data-next-link` from `../../index.html` to `../part-3/module-a.html`.
- **Parts 3–19:** Currently placeholder cards in `index.html` (`parts/part-03/3a.html` etc.). Attach Chapter 3 PDF next to generate `parts/part-3/module-a.html`..`module-[k].html` (`part-3-*`), replace the Part 3 `.part-card` in `index.html`, and update `#completion-count` total.
- **How Part 2 Was Split:** Divided Chapter 2 (44 PDF pages) across 6 boundaries: (a) libraries/`glibc`/ELF inspection, (b) syscalls/wrappers/`syscall()`, (c) `errno`/`perror`/`strerror` & 4 library error models, (d) portability/feature test macros/limits/locales, (e) shell word splitting/`argc`/`argv`/`environ`/`basename`, (f) `getopt()` & `strtol()` validation. Exercises `2.1`–`2.13` cover all 6 chapter exercises plus reinforced labs.

## 4. Style & Rule Lock
- **Paths & Assets:** Every module must live at `parts/part-[N]/module-[letter].html`, link `../../assets/styles.css` and `../../assets/nav.js`, and set `data-module-id="part-[N]-[letter]"` on `<body>`.
- **Theme Button:** Keep `<button type="button" id="theme-toggle" aria-label="Toggle dark mode">Dark</button>` inside `.top-nav` (matched by `assets/nav.js`).
- **Strict Class Contract:** Use **only** the 8 scaffold classes: `top-nav`, `reader-container`, `module-header`, `module-pill-nav` (with `active`/`completed` on pills), `callout-intuition`, `callout-note`, `exercise-card`, `module-footer-nav`. Do not invent new CSS class names.
- **Pedagogy & Prose:** Faithful to the PDF but **never verbatim**; start every module with `.callout-intuition`, keep paragraphs to 3–4 lines, use modern ISO C (`int main(void)` / `int main(int argc, char *argv[])`), and include 2–3 `.exercise-card` blocks per module with `<details><summary>Hint & Walkthrough</summary>...</details>`.
