import { useState } from 'preact/hooks';
import {
  ArrowUpRight,
  Download,
  ExternalLink,
  Info,
  ShieldCheck,
  Terminal,
  Usb,
} from 'lucide-preact';
import CopyBlock from './CopyBlock';

export interface ArtifactPart {
  name: string;
  size: string;
  sizeBytes?: number;
  url: string;
  sha256: string;
}

export interface Artifact {
  id: string;
  edition: string;
  arch: string;
  archLabel: string;
  format: string;
  filename: string;
  size: string;
  sizeBytes?: number;
  sha256: string;
  checksumUrl: string;
  releaseUrl: string;
  parts: ArtifactPart[];
}

export interface Release {
  version: string;
  isoBuild?: string;
  codename: string;
  releaseDate: string;
  releaseUrl: string;
  notesUrl: string;
  highlights: string[];
  artifacts: Artifact[];
}

export interface Channel {
  id: string;
  label: string;
  description: string;
  releases: Release[];
}

export interface ReleasesManifest {
  latestStable: string;
  isSampleData?: boolean;
  repoUrl: string;
  channels: Channel[];
}

interface DownloadPickerProps {
  manifest: ReleasesManifest;
}

type JoinOS = 'cmd' | 'powershell' | 'unix';
type FlashTool = 'rufus' | 'etcher' | 'ventoy' | 'dd';

function channelBadgeClass(id: string): string {
  if (id === 'stable') return 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30';
  return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
}

export default function DownloadPicker({ manifest }: DownloadPickerProps) {
  const [channelId, setChannelId] = useState(manifest.channels[0]?.id ?? 'stable');
  const [selectedVersion, setSelectedVersion] = useState(manifest.latestStable);
  const [joinOs, setJoinOs] = useState<JoinOS>('unix');
  const [flashTool, setFlashTool] = useState<FlashTool>('rufus');

  const channel = manifest.channels.find((c) => c.id === channelId) ?? manifest.channels[0];
  const activeRelease: Release | undefined =
    channel?.releases.find((r) => r.version === selectedVersion) ?? channel?.releases[0];
  const activeArtifact: Artifact | undefined = activeRelease?.artifacts[0];

  const joinCommand = activeArtifact
    ? joinOs === 'cmd'
      ? `copy /b ${activeArtifact.parts.map((p) => p.name).join(' + ')} ${activeArtifact.filename}\ncertutil -hashfile ${activeArtifact.filename} SHA256`
      : joinOs === 'powershell'
        ? `cmd /c "copy /b ${activeArtifact.parts.map((p) => p.name).join(' + ')} ${activeArtifact.filename}"\n(Get-FileHash .\\${activeArtifact.filename} -Algorithm SHA256).Hash.ToLower() -eq "${activeArtifact.sha256}"`
        : `cat ${activeArtifact.filename}.part.* > ${activeArtifact.filename}\nsha256sum -c ${activeArtifact.filename}.sha256`
    : '';

  const allStable = manifest.channels.find((c) => c.id === 'stable')?.releases ?? [];

  return (
    <div class="space-y-10">
      {/* Channel Selector */}
      <section aria-label="Release channel selector">
        <div class="flex flex-wrap items-center gap-3">
          {manifest.channels.map((ch) => {
            const isActive = ch.id === channelId;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setChannelId(ch.id)}
                aria-pressed={isActive}
                class={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 ${
                  isActive
                    ? 'border-teal-500 bg-teal-500/10 text-teal-700 dark:border-teal-400 dark:bg-teal-400/15 dark:text-teal-200 shadow-xs'
                    : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0b131e] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <span>{ch.label}</span>
                <span class={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${channelBadgeClass(ch.id)}`}>
                  {ch.releases.length > 0 ? `v${ch.releases[0].version}` : 'None active'}
                </span>
              </button>
            );
          })}
        </div>
        <p class="mt-3 text-sm text-slate-600 dark:text-slate-400">{channel?.description}</p>
      </section>

      {/* Empty Channel State */}
      {!activeRelease && (
        <div class="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b131e] p-10 text-center">
          <div class="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
            <Terminal class="h-6 w-6" />
          </div>
          <h2 class="mt-4 text-lg font-bold text-slate-900 dark:text-white">
            No pre-release builds active right now
          </h2>
          <p class="mx-auto mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400">
            All current releases are published on the Stable channel. Switch back to Stable to grab v{manifest.latestStable}, or build directly from source.
          </p>
          <div class="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setChannelId('stable')}
              class="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition-colors cursor-pointer"
            >
              Switch to Stable (v{manifest.latestStable})
            </button>
            <a
              href="/docs/developer/building/"
              class="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-400/60 transition-colors"
            >
              Build from source
              <ArrowUpRight class="h-4 w-4" />
            </a>
          </div>
        </div>
      )}

      {/* Active Release Card */}
      {activeRelease && activeArtifact && (
        <>
          <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Release Metadata & Version Switcher */}
            <div class="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-teal-500/35 bg-gradient-to-br from-white via-teal-50/40 to-slate-50 dark:from-[#0b131e] dark:via-[#0b131e] dark:to-[#0d2229] p-6 sm:p-8 shadow-sm">
              <div>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${channelBadgeClass(channel.id)}`}>
                    v{activeRelease.version}
                    {activeRelease.isoBuild ? ` (ISO ${activeRelease.isoBuild})` : ''} · {activeRelease.codename}
                  </span>
                  <span class="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Released {activeRelease.releaseDate}
                  </span>
                </div>

                <h2 class="mt-5 font-mono text-lg sm:text-2xl font-bold break-all text-slate-900 dark:text-white">
                  {activeArtifact.filename}
                </h2>
                <p class="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {activeArtifact.archLabel} · Debian 13 (Trixie) · KDE Plasma 6 · Linux 7.3.4
                </p>

                <dl class="mt-5 grid grid-cols-3 gap-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-[#060a10]/70 p-4">
                  <div>
                    <dt class="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Size</dt>
                    <dd class="mt-1 text-sm font-bold font-mono text-slate-900 dark:text-white">{activeArtifact.size}</dd>
                  </div>
                  <div>
                    <dt class="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Format</dt>
                    <dd class="mt-1 text-sm font-bold text-slate-900 dark:text-white">{activeArtifact.format}</dd>
                  </div>
                  <div>
                    <dt class="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">License</dt>
                    <dd class="mt-1 text-sm font-bold font-mono text-teal-600 dark:text-teal-400">GPL-3.0</dd>
                  </div>
                </dl>

                {/* Step 1: Download All 3 Release Assets */}
                <div class="mt-6 space-y-2.5">
                  <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    1. Download all 3 files into the same folder
                  </p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">
                    Because the ISO exceeds GitHub&apos;s 2 GiB single-asset limit, it is split into two parts plus a SHA-256 checksum file.
                  </p>

                  <div class="space-y-2 pt-1">
                    {activeArtifact.parts.map((part, idx) => (
                      <a
                        key={part.name}
                        href={part.url}
                        class="flex items-center justify-between gap-3 rounded-xl border border-teal-500/30 bg-teal-600 hover:bg-teal-700 text-white px-4 py-3 text-sm font-semibold transition-colors shadow-xs"
                      >
                        <span class="flex items-center gap-2 min-w-0">
                          <Download class="h-4 w-4 shrink-0" />
                          <span class="font-mono text-xs sm:text-sm truncate">{part.name}</span>
                        </span>
                        <span class="shrink-0 font-mono text-xs bg-white/15 rounded-md px-2 py-0.5">
                          Part {idx + 1} · {part.size}
                        </span>
                      </a>
                    ))}

                    <a
                      href={activeArtifact.checksumUrl}
                      class="flex items-center justify-between gap-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#060a10] hover:border-teal-400/60 text-slate-800 dark:text-slate-200 px-4 py-2.5 text-sm font-medium transition-colors"
                    >
                      <span class="flex items-center gap-2 min-w-0">
                        <ShieldCheck class="h-4 w-4 shrink-0 text-teal-500" />
                        <span class="font-mono text-xs sm:text-sm truncate">{activeArtifact.filename}.sha256</span>
                      </span>
                      <span class="shrink-0 font-mono text-xs text-slate-500 dark:text-slate-400">Checksum</span>
                    </a>
                  </div>
                </div>
              </div>

              <div class="mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <a
                  href={activeRelease.releaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                >
                  Open GitHub Release v{activeRelease.version}
                  <ExternalLink class="h-3.5 w-3.5" />
                </a>
                <a
                  href={activeRelease.notesUrl}
                  class="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400"
                >
                  Full changelog notes →
                </a>
              </div>
            </div>

            {/* Release Highlights */}
            <div class="lg:col-span-5 flex flex-col justify-between gap-6">
              <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b131e] p-6 space-y-4">
                <div class="flex items-center justify-between gap-2">
                  <h3 class="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                    <Info class="h-4 w-4 text-teal-500" />
                    What&apos;s New in v{activeRelease.version}
                  </h3>
                </div>
                <ul class="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                  {activeRelease.highlights.map((note) => (
                    <li key={note} class="flex items-start gap-2.5">
                      <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" aria-hidden="true" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div class="rounded-2xl border border-amber-500/30 bg-amber-500/8 p-5 space-y-2 text-sm text-amber-950 dark:text-amber-100">
                <p class="font-bold">Before booting on real hardware</p>
                <p class="text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
                  Disable <strong>Secure Boot</strong> in UEFI/BIOS settings when booting the live USB, and ensure at least <strong>20 GB</strong> free disk space (<strong>23 GB</strong> free when dual-booting alongside Windows).
                </p>
              </div>
            </div>
          </div>

          {/* Step 2: Reassemble & Verify */}
          <section
            aria-label="Reassemble and verify ISO integrity"
            class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b131e] p-6 sm:p-8 space-y-5"
          >
            <div class="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 class="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                  <ShieldCheck class="h-5 w-5 text-teal-500" />
                  2. Reassemble &amp; Verify SHA-256
                </h2>
                <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Join <code class="font-mono">part.aa</code> + <code class="font-mono">part.ab</code> into <code class="font-mono">{activeArtifact.filename}</code> and confirm the SHA-256 matches before flashing.
                </p>
              </div>
              <a
                href="/docs/installation/usb-flashing/"
                class="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
              >
                Full guide
                <ArrowUpRight class="h-3.5 w-3.5" />
              </a>
            </div>

            <CopyBlock label="Expected Combined ISO SHA-256" code={activeArtifact.sha256} wrap />

            <div>
              <div class="mb-2.5 flex flex-wrap items-center gap-2" role="tablist" aria-label="Operating system reassembly commands">
                {(
                  [
                    { id: 'unix', label: 'Linux / macOS' },
                    { id: 'cmd', label: 'Windows (CMD)' },
                    { id: 'powershell', label: 'Windows (PowerShell)' },
                  ] as const
                ).map((os) => (
                  <button
                    key={os.id}
                    type="button"
                    role="tab"
                    aria-selected={joinOs === os.id}
                    onClick={() => setJoinOs(os.id)}
                    class={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      joinOs === os.id
                        ? 'bg-slate-900 text-white dark:bg-teal-400 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {os.label}
                  </button>
                ))}
              </div>
              <CopyBlock code={joinCommand} wrap />
            </div>
          </section>

          {/* Step 3: USB Flashing Quick-Start */}
          <section class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b131e] p-6 sm:p-8">
            <div class="flex items-center justify-between gap-3">
              <h2 class="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                <Usb class="h-5 w-5 text-teal-500" />
                3. Flash to USB Drive
              </h2>
              <a href="/docs/installation/usb-flashing/" class="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline">
                Detailed flashing steps →
              </a>
            </div>
            <div class="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="USB flashing tools">
              {(
                [
                  { id: 'rufus', label: 'Rufus (Recommended)' },
                  { id: 'etcher', label: 'balenaEtcher' },
                  { id: 'ventoy', label: 'Ventoy' },
                  { id: 'dd', label: 'dd (CLI)' },
                ] as const
              ).map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  role="tab"
                  aria-selected={flashTool === tool.id}
                  onClick={() => setFlashTool(tool.id)}
                  class={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    flashTool === tool.id
                      ? 'bg-teal-500/12 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300 border border-teal-500/30'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tool.label}
                </button>
              ))}
            </div>
            <div class="mt-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed space-y-3">
              {flashTool === 'rufus' && (
                <p>
                  Open <strong>Rufus</strong> on Windows, select your USB device (4 GB+) and <code class="font-mono text-slate-900 dark:text-slate-200">{activeArtifact.filename}</code>, click <strong>START</strong>, and choose <strong>Write in DD Image mode</strong> when prompted.
                </p>
              )}
              {flashTool === 'etcher' && (
                <p>
                  Launch <strong>balenaEtcher</strong> on Windows, macOS, or Linux, click <em>Flash from file</em>, select <code class="font-mono text-slate-900 dark:text-slate-200">{activeArtifact.filename}</code>, choose your USB drive, and flash.
                </p>
              )}
              {flashTool === 'ventoy' && (
                <p>
                  Install <strong>Ventoy</strong> onto your USB drive once, then copy <code class="font-mono text-slate-900 dark:text-slate-200">{activeArtifact.filename}</code> directly onto the drive&apos;s data partition.
                </p>
              )}
              {flashTool === 'dd' && (
                <CopyBlock
                  compact
                  label="Replace /dev/sdX carefully"
                  code={`sudo dd bs=4M if=${activeArtifact.filename} of=/dev/sdX status=progress oflag=sync`}
                />
              )}
            </div>
          </section>
        </>
      )}

      {/* Full Release History Table */}
      <section class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b131e] overflow-hidden">
        <div class="border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <h2 class="text-base font-bold text-slate-900 dark:text-white">All FeatherOS Releases ({allStable.length})</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Click any version to load its download parts and SHA-256 checksum above.
          </p>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th class="px-6 py-3 font-semibold">Release</th>
                <th class="px-6 py-3 font-semibold">ISO</th>
                <th class="px-6 py-3 font-semibold">Size</th>
                <th class="px-6 py-3 font-semibold">Date</th>
                <th class="px-6 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
              {allStable.map((rel) => {
                const art = rel.artifacts[0];
                const isSelected = activeRelease?.version === rel.version;
                return (
                  <tr
                    key={rel.version}
                    class={isSelected ? 'bg-teal-500/8 dark:bg-teal-400/10' : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'}
                  >
                    <td class="px-6 py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setChannelId('stable');
                          setSelectedVersion(rel.version);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        class="font-mono font-semibold text-teal-700 dark:text-teal-300 hover:underline cursor-pointer"
                      >
                        v{rel.version}
                      </button>
                      <span class="ml-2 text-xs text-slate-500 dark:text-slate-400">{rel.codename}</span>
                    </td>
                    <td class="px-6 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {art?.filename}
                    </td>
                    <td class="px-6 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {art?.size}
                    </td>
                    <td class="px-6 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {rel.releaseDate}
                    </td>
                    <td class="px-6 py-3.5 text-right whitespace-nowrap space-x-3">
                      <a
                        href={rel.releaseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline"
                      >
                        GitHub
                        <ExternalLink class="h-3 w-3" />
                      </a>
                      <a
                        href={rel.notesUrl}
                        class="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:underline"
                      >
                        Notes
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
