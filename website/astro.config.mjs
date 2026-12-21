import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import starlight from '@astrojs/starlight';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://featheros.org',
  vite: {
    plugins: [tailwindcss()],
    build: {
      chunkSizeWarningLimit: 600,
    },
  },
  integrations: [
    preact(),
    starlight({
      title: 'FeatherOS',
      description:
        'Official documentation for FeatherOS — AI-native Debian 13 desktop Linux with custom Linux 7.3.4 kernel, KDE Plasma 6, local AI, and Windows 11 RemoteApp mode.',
      logo: {
        light: './src/assets/feather-logo-light.svg',
        dark: './src/assets/feather-logo.svg',
      },
      favicon: '/favicon.svg',
      head: [
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'preconnect',
            href: 'https://fonts.gstatic.com',
            crossorigin: '',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap',
          },
        },
      ],
      customCss: ['./src/styles/global.css', './src/styles/starlight.css'],
      components: {
        Header: './src/components/starlight/Header.astro',
      },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/nivas4506/FeatherOS',
        },
      ],
      editLink: {
        baseUrl: 'https://github.com/nivas4506/Feather-Documentation/edit/main/website/',
      },
      lastUpdated: true,
      sidebar: [
        {
          label: 'Welcome',
          items: [{ label: 'Documentation Home', slug: 'docs' }],
        },
        {
          label: 'Getting Started',
          items: [
            { label: 'Overview', slug: 'docs/getting-started/overview' },
            { label: 'System Requirements', slug: 'docs/getting-started/requirements' },
            { label: 'Live ISO & OOBE Setup', slug: 'docs/getting-started/editions' },
          ],
        },
        {
          label: 'Installation & Flashing',
          items: [
            { label: 'Reassemble, Verify & Flash USB', slug: 'docs/installation/usb-flashing' },
            { label: 'Calamares Bare-Metal Install', slug: 'docs/installation/bare-metal' },
            { label: 'Virtual Machines (QEMU / VBox)', slug: 'docs/installation/virtual-machines' },
          ],
        },
        {
          label: 'User Guide',
          items: [
            { label: 'KDE Plasma 6 & Feather AI', slug: 'docs/user-guide/desktop-tour' },
            { label: 'Store, Models & AI CLI', slug: 'docs/user-guide/packages' },
            { label: 'Keyboard Shortcuts', slug: 'docs/user-guide/shortcuts' },
          ],
        },
        {
          label: 'System Administration',
          items: [
            { label: 'Updates & Btrfs Rollback', slug: 'docs/administration/updates' },
            { label: 'Security & Agent Sandbox', slug: 'docs/administration/security' },
            { label: 'Networking & Windows Mode', slug: 'docs/administration/networking' },
          ],
        },
        {
          label: 'Developer & Build Guide',
          items: [
            { label: '4-Tier Architecture', slug: 'docs/developer/architecture' },
            { label: 'Building ISO & Kernel', slug: 'docs/developer/building' },
            { label: 'Contributing & Releases', slug: 'docs/developer/contributing' },
          ],
        },
        {
          label: 'Reference',
          items: [
            { label: 'Troubleshooting & FAQ', slug: 'docs/troubleshooting/faq' },
            { label: 'Changelog', slug: 'docs/changelog' },
          ],
        },
      ],
    }),
    sitemap(),
  ],
});
