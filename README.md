# FeatherOS Website & Documentation

Unified public website for **[FeatherOS](https://github.com/nivas4506/FeatherOS)** covering **Explore**, **Download**, and **Documentation**, built with **Astro + Starlight + Tailwind CSS v4 + Preact**.

## Highlights

- **Explore (`/explore/`):** Real QEMU boot demo & screenshots, measured November 2026 Phoronix Test Suite benchmarks (vs. Ubuntu 26.04.1, CachyOS, Linux Mint 22.3, Zorin OS 18.1, and Windows 11 Pro 26H2), the 48-package `featheros-*` suite, hardware requirements, and 4-tier architecture overview.
- **Download (`/download/`):** Official GitHub Releases (`v2.6.0` through `v2.0.0`) with split-ISO downloads (`part.aa`, `part.ab`, `.sha256`), copyable reassembly & SHA-256 verification commands (Linux/macOS, Windows CMD, PowerShell), and Rufus DD mode instructions.
- **Documentation (`/docs/`):** 18 searchable Starlight MDX pages (Pagefind `Ctrl+K`) covering installation, Calamares LUKS2/Btrfs setup, 13-step OOBE, Feather AI CLI/SDK, Windows 11 RemoteApp mode, security, and building from source.

## Local Development

```bash
cd website
npm install
npm run dev
```

## Verification Commands

```bash
cd website
npm run validate      # Validate src/data/*.json manifests
npm run check         # Astro & TypeScript diagnostics
npm run build         # Static production build + Pagefind index + sitemap
npm run verify-links  # Verify all internal links in dist/
```

## Project Links

- **FeatherOS OS Repository:** https://github.com/nivas4506/FeatherOS
- **Releases:** https://github.com/nivas4506/FeatherOS/releases
- **Website Plan:** [PLAN.md](./PLAN.md)
