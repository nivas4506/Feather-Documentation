# FeatherOS Website Plan (Explore, Download & Documentation)

> **Status:** Production-Synced with `nivas4506/FeatherOS` (v2.6.0) — Built & Verified  
> **Scope:** Unified public website for **FeatherOS** covering **Explore**, **Download**, and **Documentation**  
> **Workspace Note:** `FeatherOS` is currently empty. FeatherOS-specific inputs (OS base/type, ISO URLs, checksums, logo, screenshots, etc.) are marked `[TBD]` in Section 7 so they can be filled in before or during implementation.

---

## 1. Overview & Goals

Build a fast, lightweight, and accessible web platform that reflects FeatherOS's identity across three core pillars:

1. **Explore (`/explore`)** — Showcase FeatherOS features, desktop/UI tour, footprint and performance benchmarks, built-in apps, hardware requirements, and architecture overview.
2. **Download (`/download`)** — Provide a frictionless, trustworthy download hub with edition and architecture selection, release channel toggles, mirror/torrent options, one-click SHA-256 verification commands, USB flashing quick-starts, and release archives.
3. **Documentation (`/docs/*`)** — Deliver a fast, searchable, MDX-powered documentation portal covering installation, daily usage, administration, building/development, troubleshooting, and changelogs.

### Primary Success Criteria
- **Zero-friction onboarding:** First-time visitors can understand FeatherOS, pick the right image, verify it, and reach the install guide in under 60 seconds.
- **Ultra-fast performance:** Static-first architecture mirroring the "featherweight" ethos of the OS (target Lighthouse scores >= 95 across all categories).
- **Single source of truth for releases:** Updating `src/data/releases.json` updates download cards, checksums, release notes, and latest-version badges site-wide.
- **Easy maintainability:** Docs and release notes live in plain Markdown/MDX and JSON under version control.

---

## 2. Recommended Tech Stack

| Layer | Choice | Why |
| --- | --- | --- |
| **Framework** | **Astro 5 + Starlight** | Static-first output with minimal JS; native MDX docs portal with built-in **Pagefind** offline-capable search (`Ctrl+K`), sidebar routing, i18n support, and dark/light theming. |
| **Styling** | **Tailwind CSS v4** | Utility-first styling paired with CSS custom properties for clean "Feather" design tokens shared across marketing pages and Starlight docs. |
| **Interactive Islands** | **Preact** (or **React**) | Strictly hydrated only where interactivity is needed (e.g., Download edition/arch picker, channel toggle, Explore interactive UI tour, checksum verification tabs). |
| **Content & Data** | **MDX + `src/data/releases.json`** | Schema-validated Content Collections for docs/blog and a structured JSON manifest as the single source of truth for OS releases. |
| **Icons** | **Lucide** (`lucide-astro` / `lucide-preact`) | Crisp, lightweight, consistent vector icons. |
| **Hosting & CI/CD** | **Cloudflare Pages** (or Vercel / GitHub Pages) | Fast global CDN edge delivery, preview deployments on PRs, and automated builds via GitHub Actions. |

### Alternative Stacks (If Team Prefers React-First)
- **Next.js (App Router) + Fumadocs + Tailwind CSS** — Strong option if dynamic server features, API routes, or React-only team familiarity are priorities.
- **Docusaurus (React + Markdown)** — Battle-tested for versioned documentation, though custom marketing/explore pages require more styling effort than Astro + Starlight.

---

## 3. Information Architecture & Sitemap

```text
/                         Landing Page
/explore                  Feature Showcase, UI Tour, Benchmarks & Architecture
/download                 Download Hub, Verification, Flashing & Release Archive
/docs/                    Documentation Portal (Starlight)
  ├── /docs/getting-started/
  ├── /docs/installation/
  ├── /docs/user-guide/
  ├── /docs/administration/
  ├── /docs/developer/
  ├── /docs/troubleshooting/
  └── /docs/changelog/
```

### Route Breakdown

#### `/` — Landing Page
- **Sticky Navigation Bar:** Brand logo, `Explore`, `Download`, `Docs`, quick search trigger (`Ctrl+K`), theme toggle, and GitHub link.
- **Hero Section:** Concise headline & value proposition (`[TBD]` tagline), primary CTAs (`Download FeatherOS`, `Explore Features`, `Read Docs`), subtle visual preview of the desktop/UI, and latest stable version badge pulled from `releases.json`.
- **Lightweight Highlights Strip:** Key measurable metrics (e.g., idle RAM, image size, boot time, target footprint — `[TBD]`).
- **Core Pillars Preview:** Three concise cards linking directly into Explore, Download, and Documentation.
- **Quick-Start Snippet:** Copyable command or 3-step summary (`Download → Verify & Flash → Boot`).
- **Community & Footer:** Links to GitHub, issue tracker, discussion forum/Discord/Matrix (`[TBD]`), license, and security/privacy notice.

#### `/explore` — Explore FeatherOS
- **Interactive Feature & Desktop UI Tour:** Tabbed or hotspot-driven showcase (desktop shell, window management, settings, terminal, package manager) with light/dark screenshot toggle.
- **Performance & Footprint Metrics:** Clean comparison charts/tables (idle memory, disk footprint, cold boot time, installer size — `[TBD]` real measured data with methodology notes).
- **Built-in Apps Gallery:** Filterable grid of preinstalled applications and tools with short descriptions and screenshots/icons.
- **Hardware Requirements Matrix:** Side-by-side Minimum vs. Recommended specs per target architecture (`x86_64`, `ARM64`, etc.).
- **Architecture & Security Overview:** High-level diagram/explanation of the OS base (`[TBD]`), init system, update mechanism, sandboxing/security defaults, and design philosophy.
- *(Optional Future)* **In-Browser Preview:** Embedded WebAssembly / v86 / QEMU-wasm demo if feasible for the OS target.

#### `/download` — Download Hub
- **Release Channel Toggle:** `Stable` (default), `Beta`, and `Nightly` (with clear stability badges and disclaimers for pre-release channels).
- **Edition & Architecture Selector:**
  - Architectures: `x86_64` (PC/Laptop), `ARM64` (SBC/Apple Silicon VMs), Virtual Machine images (`.qcow2` / `.vmdk` / `.ova`) — `[TBD]` exact supported targets.
  - Editions: e.g., Standard / Minimal / Live ISO (`[TBD]`).
- **Download Card:** Image filename, version, release date, file size, primary **Direct Download** button, plus secondary **Mirror** and **Torrent / Magnet** links.
- **Integrity Verification Panel:**
  - One-click **SHA-256 checksum** copy button (plus optional GPG signature link).
  - OS-specific verification command tabs:
    - **Linux:** `sha256sum -c featheros-*.iso.sha256`
    - **macOS:** `shasum -a 256 featheros-*.iso`
    - **Windows (PowerShell):** `Get-FileHash .\featheros-*.iso -Algorithm SHA256`
- **USB Flashing Quick-Start:** Concise tabs/cards for **Ventoy**, **balenaEtcher**, **Rufus**, and `dd`, linking to the full `/docs/installation/` guide.
- **Release Notes & Archive:** Highlighted summary for the current release, expandable/linked previous releases table, and end-of-life/checksum archive.

#### `/docs/*` — Documentation Portal
- **Getting Started:** What is FeatherOS, core concepts, system requirements, choosing an edition.
- **Installation & Flashing:** Creating bootable media, BIOS/UEFI & Secure Boot notes, bare-metal install, dual-booting, running in VMs (QEMU, VirtualBox, VMware).
- **User Guide:** Desktop environment overview, keyboard shortcuts, installing & updating apps/packages, networking, display & audio, customization.
- **System Administration:** Updates & rollbacks, user/permission management, disk encryption & snapshots, firewall & security hardening, headless/SSH setup.
- **Developer & Build Guide:** Building FeatherOS from source, architecture internals, contributing guidelines, creating packages/apps, code of conduct.
- **Troubleshooting & FAQ:** Boot issues, GPU/Wi-Fi drivers, audio fixes, recovery mode, common questions, reporting bugs.
- **Changelog:** Chronological version history synced with `releases.json` / GitHub releases.

---

## 4. Visual Design System ("Feather" Identity)

- **Aesthetic Direction:** Airy, fast, crisp minimalism — generous whitespace, sharp hierarchy, subtle elevation, zero visual clutter, and restrained motion (respecting `prefers-reduced-motion`).
- **Color Tokens (Light & Dark Mode):**
  - *Light Mode:* Soft alabaster/white canvas (`#F8FAFC` / `#FFFFFF`), slate ink text (`#0F172A`), muted secondary text (`#475569`), crisp hairline borders (`#E2E8F0`).
  - *Dark Mode:* Deep slate/obsidian canvas (`#0B1120` / `#111827`), cool off-white text (`#F1F5F9`), muted slate secondary text (`#94A3B8`), subtle borders (`#1E293B`).
  - *Accent Palette:* Airy sky/cyan-indigo accent (`[TBD]` finalize brand hex, e.g., primary `#0EA5E9` / indigo hover `#4F46E5`) with semantic colors for Stable (emerald), Beta (amber), and Nightly (rose/violet).
- **Typography:**
  - **UI & Headings:** `Plus Jakarta Sans` or `Inter` (clean geometric legibility, self-hosted or subsetted variable font).
  - **Code, Checksums & CLI Snippets:** `JetBrains Mono` (clear distinction between `0`/`O` and `1`/`l` for hash verification).
- **Core Reusable Components:**
  - Sticky Header with `Ctrl+K` Pagefind search trigger and theme switcher.
  - Download Card & Edition/Arch Selector island.
  - Copyable Code & Checksum Block (with inline "Copied!" feedback).
  - Tabbed OS Command Switcher (Linux / macOS / Windows PowerShell).
  - Callout / Admonition boxes (`Note`, `Tip`, `Warning`, `Caution`).
  - Metric Stat Card & Hardware Spec Comparison Table.
  - Responsive Mobile Navigation & Docs Sidebar Drawer.

---

## 5. Proposed Project Directory Structure

> **Layout Note:** Defaulting to a `website/` subdirectory so FeatherOS kernel/OS source code can coexist cleanly in the same repository. If this repository is dedicated purely to the website, place these files directly at the repo root.

```text
FeatherOS/
├── PLAN.md
└── website/
    ├── astro.config.mjs              # Astro + Starlight + Tailwind config
    ├── package.json
    ├── tsconfig.json
    ├── public/
    │   ├── favicon.svg               # [TBD] Brand icon
    │   ├── og-image.png              # [TBD] Default social preview (1200x630)
    │   ├── robots.txt
    │   └── screenshots/              # [TBD] Light & dark desktop/app screenshots
    ├── src/
    │   ├── assets/                   # Optimized images & SVG logo marks
    │   ├── components/
    │   │   ├── Header.astro
    │   │   ├── Footer.astro
    │   │   ├── Hero.astro
    │   │   ├── CopyBlock.tsx         # Interactive copyable checksum / CLI snippet
    │   │   ├── DownloadPicker.tsx    # Interactive channel/arch/edition selector
    │   │   ├── FeatureTour.tsx       # Interactive desktop/UI tour island
    │   │   ├── BenchmarkChart.astro
    │   │   └── SpecMatrix.astro
    │   ├── content/
    │   │   └── docs/                 # Starlight MDX documentation
    │   │       ├── index.mdx
    │   │       ├── getting-started/
    │   │       ├── installation/
    │   │       ├── user-guide/
    │   │       ├── administration/
    │   │       ├── developer/
    │   │       ├── troubleshooting/
    │   │       └── changelog.mdx
    │   ├── content.config.ts         # Content collections schema
    │   ├── data/
    │   │   ├── releases.json         # Single source of truth for OS images
    │   │   ├── apps.json             # Built-in apps gallery metadata
    │   │   └── benchmarks.json       # Verified footprint & performance numbers
    │   ├── layouts/
    │   │   └── MarketingLayout.astro # Shared layout for /, /explore, /download
    │   ├── pages/
    │   │   ├── index.astro           # Landing page
    │   │   ├── explore.astro         # Explore showcase
    │   │   └── download.astro        # Download hub
    │   └── styles/
    │       ├── global.css            # Tailwind v4 + Feather design tokens
    │       └── starlight.css         # Starlight theme overrides matching marketing pages
    └── .github/
        └── workflows/
            ├── ci.yml                # Check, build, link-check on PRs
            └── deploy.yml            # Production deploy (Cloudflare/Vercel/GH Pages)
```

### Example `src/data/releases.json` Schema

```json
{
  "latestStable": "1.0.0",
  "channels": [
    {
      "id": "stable",
      "label": "Stable",
      "description": "Recommended for daily use and production environments.",
      "releases": [
        {
          "version": "1.0.0",
          "codename": "[TBD]",
          "releaseDate": "YYYY-MM-DD",
          "notesUrl": "/docs/changelog/#100",
          "highlights": [
            "[TBD] Key release highlight 1",
            "[TBD] Key release highlight 2"
          ],
          "artifacts": [
            {
              "id": "standard-x86_64",
              "edition": "Standard",
              "arch": "x86_64",
              "format": "ISO",
              "filename": "featheros-1.0.0-x86_64.iso",
              "size": "[TBD] e.g. 680 MB",
              "sha256": "[TBD] 64-char hex digest",
              "signatureUrl": "https://example.com/releases/featheros-1.0.0-x86_64.iso.asc",
              "directUrl": "https://example.com/releases/featheros-1.0.0-x86_64.iso",
              "mirrors": [
                { "name": "Primary Mirror", "url": "https://mirror.example.com/featheros-1.0.0-x86_64.iso" }
              ],
              "torrentUrl": ""
            }
          ]
        }
      ]
    },
    {
      "id": "beta",
      "label": "Beta",
      "description": "Upcoming release candidates for testing and feedback.",
      "releases": []
    },
    {
      "id": "nightly",
      "label": "Nightly",
      "description": "Automated builds for developers. Expect rough edges.",
      "releases": []
    }
  ]
}
```

---

## 6. Phased Implementation Roadmap

### Phase 1: Project Scaffolding & Design System
- [x] Confirm OS details, hosting target, and root vs. `website/` layout.
- [x] Initialize Astro 5 + Starlight + Tailwind CSS v4 + Preact (or React) + TypeScript strict mode.
- [x] Define shared design tokens (`global.css`, `starlight.css`) for light/dark themes, typography, spacing, and accent colors.
- [x] Build shared `MarketingLayout.astro`, `Header.astro`, `Footer.astro`, and `CopyBlock.tsx`.
- [x] **Deliverable:** Clean building starter site with consistent light/dark header/footer across marketing and docs shells.

### Phase 2: Landing Page (`/`) & Explore Experience (`/explore`)
- [x] Build landing page hero, highlights strip, 3-pillar cards, quick-start snippet, and community footer.
- [x] Create `src/data/apps.json` and `src/data/benchmarks.json` with schema validation (or placeholder markers until verified data is ready).
- [x] Implement `/explore` with interactive `FeatureTour.tsx` (light/dark screenshot toggle), performance metrics, built-in apps gallery, hardware specs matrix, and architecture overview.
- [x] Optimize all images (`astro:assets` / WebP / AVIF) with explicit dimensions to prevent layout shift (CLS).
- [x] **Deliverable:** Responsive, visually cohesive `/` and `/explore` pages ready for desktop and mobile review.

### Phase 3: Download Hub (`/download`) & Release Data Schema
- [x] Author `src/data/releases.json` schema and populate with initial release metadata (`[TBD]` placeholders or live artifacts).
- [x] Build interactive `DownloadPicker.tsx` supporting channel toggle (`Stable`/`Beta`/`Nightly`), edition/architecture filters, direct/mirror/torrent actions, and graceful empty states for channels without builds.
- [x] Implement SHA-256 copy block + OS-specific verification command tabs (Linux, macOS, Windows PowerShell).
- [x] Add USB flashing quick-start guide (Ventoy, balenaEtcher, Rufus, `dd`) and release archive table with links to release notes.
- [x] **Deliverable:** Fully functional `/download` page driven exclusively by `releases.json`.

### Phase 4: Documentation Portal (`/docs`) & Search
- [x] Configure Starlight sidebar navigation, edit links, last-updated timestamps, table of contents, and custom branding overrides.
- [x] Draft core documentation pages (`getting-started`, `installation`, `user-guide`, `administration`, `developer`, `troubleshooting`, `changelog`) in MDX.
- [x] Enable and verify Pagefind search indexing across all docs pages (and confirm `Ctrl+K` modal works cleanly).
- [x] Verify internal cross-links between `/download`, `/explore`, and `/docs/*`.
- [x] **Deliverable:** Complete, searchable documentation portal seamlessly styled with the marketing site.

### Phase 5: SEO, Accessibility, Performance & QA
- [x] Add page-level `<title>`, meta descriptions, canonical URLs, Open Graph / Twitter cards, `robots.txt`, and auto-generated `sitemap-index.xml`.
- [x] Audit WCAG AA color contrast in both light and dark modes, keyboard navigation, focus-visible rings, ARIA labels on interactive controls, and `prefers-reduced-motion` support.
- [x] Run automated broken-link checks and responsive viewport testing (mobile 375px, tablet 768px, desktop 1280px/1440px).
- [x] Optimize fonts, SVG assets, and bundle sizes to hit Lighthouse targets.
- [x] **Deliverable:** Production-quality build passing accessibility, SEO, and performance checks.

### Phase 6: Deployment & Release Automation (CI/CD)
- [x] Add `.github/workflows/ci.yml` to run type/Astro checks, build, and link validation on every PR.
- [x] Configure deployment target (Cloudflare Pages / Vercel / GitHub Pages) and custom domain + HTTPS.
- [x] Add preview deployments for pull requests.
- [x] Document (or automate) the release checklist: updating `src/data/releases.json` + `/docs/changelog.mdx` whenever a new FeatherOS image is published.
- [x] **Deliverable:** Automated CI/CD pipeline deploying FeatherOS website updates cleanly.

---

## 7. FeatherOS Assets & Information Checklist (`[TBD]` Inputs)

Gather these items before swapping out placeholders for production:

- [x] **OS Identity & Summary:** AI-native desktop Linux on Debian 13 (Trixie), KDE Plasma 6, custom Linux `7.3.4` kernel, offline local AI (`Qwen2.5-0.5B` + `SmolVLM-256M`), Windows 11 RemoteApp mode.
- [x] **Branding Assets:** Official SVG icons (`featheros-icon.svg`, `featheros-icon-light.svg`), obsidian + emerald-teal + amber-spark palette, and 1200x630 Open Graph SVG.
- [x] **Screenshots & Media:** Real QEMU boot demo (`featheros-demo.gif`) and screenshots (`01-grub-boot.png`, `02-desktop-live.png`, `03-app-launcher.png`).
- [x] **Verified Metrics:** Real November 2026 Phoronix Test Suite & `systemd-analyze` multi-OS benchmark logs (`benchmarks/results/`).
- [x] **Release Artifacts:** Official GitHub Releases `v2.6.0` through `v2.0.0` with split-part download URLs, byte sizes, per-part & combined SHA-256 checksums.
- [x] **Hardware Requirements:** Verified specs (`x86_64`, `2 GB` min / `4 GB+` RAM, `20 GB` min disk / `23 GB` dual boot, NVMe/VMD & Wi-Fi/GPU drivers).
- [x] **Project & Community Links:** GPL-3.0 license, GitHub repository (`https://github.com/nivas4506/FeatherOS`), issues, releases, and security advisory tab.

---

## 8. Verification & Quality Gates

Before every production release, validate:

1. **Static & Type Checks:** `npx astro check` passes with zero errors.
2. **Production Build:** `npm run build` succeeds cleanly and generates the full static site + Pagefind search index.
3. **JSON & Schema Validation:** `releases.json`, `apps.json`, and `benchmarks.json` validate cleanly (no missing URLs, sizes, or malformed 64-character SHA-256 digests).
4. **Link Verification:** Automated check (e.g., `lychee` or `linkinator`) confirms zero broken internal or anchor links across `/`, `/explore`, `/download`, and `/docs/*`.
5. **Search Verification:** Test `Ctrl+K` Pagefind search on the built output (`npm run preview`) for key queries (`install`, `sha256`, `usb`, `requirements`).
6. **Lighthouse Targets (Mobile & Desktop):** Performance >= 95, Accessibility >= 95, Best Practices >= 95, SEO >= 95.
7. **Responsive & Theme QA:** Verify navigation, DownloadPicker, FeatureTour, tables, and code blocks at `375px`, `768px`, `1280px`, and `1440px` in both light and dark modes.
8. **Cross-OS Verification Snippets:** Confirm the copyable SHA-256 commands match the actual artifact filenames and work on Linux, macOS, and Windows PowerShell.
