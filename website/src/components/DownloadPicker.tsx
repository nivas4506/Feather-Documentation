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

const JOIN_OS_TABS: readonly { id: JoinOS; label: string }[] = [
  { id: 'unix', label: 'Linux / macOS' },
  { id: 'cmd', label: 'Windows (CMD)' },
  { id: 'powershell', label: 'Windows (PowerShell)' },
];

const FLASH_TOOL_TABS: readonly { id: FlashTool; label: string }[] = [
  { id: 'rufus', label: 'Rufus (Recommended)' },
  { id: 'etcher', label: 'balenaEtcher' },
  { id: 'ventoy', label: 'Ventoy' },
  { id: 'dd', label: 'dd (CLI)' },
];

function channelBadgeClass(id: string): string {
  if (id === 'stable') {
    return 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30';
  }
  return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
}

function getJoinCommand(artifact: Artifact, os: JoinOS): string {
  const partNames = artifact.parts.map((p) => p.name).join(' + ');
  switch (os) {
    case 'cmd':
      return `copy /b ${partNames} ${artifact.filename}\ncertutil -hashfile ${artifact.filename} SHA256`;
    case 'powershell':
      return `cmd /c "copy /b ${partNames} ${artifact.filename}"\n(Get-FileHash .\\${artifact.filename} -Algorithm SHA256).Hash.ToLower() -eq "${artifact.sha256}"`;
    case 'unix':
      return `cat ${artifact.filename}.part.* > ${artifact.filename}\nsha256sum -c ${artifact.filename}.sha256`;
  }
}

interface ChannelSelectorProps {
  channels: Channel[];
  channelId: string;
  description?: string;
  onSelect: (id: string) => void;
}

function ChannelSelector({
  channels,
  channelId,
  description,
  onSelect,
}: Readonly<ChannelSelectorProps>) {
  return (
    <section aria-label="Release channel selector">
      <div class="flex flex-wrap items-center gap-3">
        {channels.map((ch) => {
          const isActive = ch.id === channelId;
          const firstRelease = ch.releases[0];
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onSelect(ch.id)}
              aria-pressed={isActive}
              class={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 ${
                isActive
                  ? 'border-violet-500 bg-violet-500/10 text-violet-700 dark:border-violet-400 dark:bg-violet-400/15 dark:text-violet-200 shadow-xs'
                  : 'border-violet-200 dark:border-white/15 bg-white dark:bg-[#1a073a] text-[#524769] dark:text-[#e4dcf2] hover:border-violet-200 dark:hover:border-white/15'
              }`}
            >
              <span>{ch.label}</span>
              <span class={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${channelBadgeClass(ch.id)}`}>
                {firstRelease ? `v${firstRelease.version}` : 'None active'}
              </span>
            </button>
          );
        })}
      </div>
      {description && (
        <p class="mt-3 text-sm text-[#524769] dark:text-[#bdb8c5]">{description}</p>
      )}
    </section>
  );
}

interface EmptyChannelStateProps {
  latestStable: string;
  onSwitchStable: () => void;
}

function EmptyChannelState({
  latestStable,
  onSwitchStable,
}: Readonly<EmptyChannelStateProps>) {
  return (
    <div class="rounded-2xl border border-dashed border-violet-200 dark:border-white/15 bg-white dark:bg-[#1a073a] p-10 text-center">
      <div class="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 dark:bg-white/10 text-[#6a5c85] dark:text-[#bdb8c5]">
        <Terminal class="h-6 w-6" />
      </div>
      <h2 class="mt-4 text-lg font-bold text-[#13002f] dark:text-white">
        No pre-release builds active right now
      </h2>
      <p class="mx-auto mt-2 max-w-lg text-sm text-[#524769] dark:text-[#bdb8c5]">
        All current releases are published on the Stable channel. Switch back to Stable to grab v{latestStable}, or build directly from source.
      </p>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onSwitchStable}
          class="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 transition-colors cursor-pointer"
        >
          Switch to Stable (v{latestStable})
        </button>
        <a
          href="/docs/developer/building/"
          class="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 dark:border-white/15 px-4 py-2 text-sm font-semibold text-[#3b2d57] dark:text-[#e4dcf2] hover:border-violet-400/60 transition-colors"
        >
          Build from source
          <ArrowUpRight class="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}

interface ActiveReleaseOverviewProps {
  channel: Channel;
  release: Release;
  artifact: Artifact;
}

function ActiveReleaseOverview({
  channel,
  release,
  artifact,
}: Readonly<ActiveReleaseOverviewProps>) {
  const isoSuffix = release.isoBuild ? ` (ISO ${release.isoBuild})` : '';
  return (
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div class="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-violet-500/30 bg-linear-to-br from-white via-violet-50/40 to-violet-50 dark:from-[#1a073a] dark:via-[#1a073a] dark:to-[#25134d] p-6 sm:p-8 shadow-sm">
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${channelBadgeClass(channel.id)}`}>
              v{release.version}{isoSuffix} · {release.codename}
            </span>
            <span class="text-xs font-mono text-[#6a5c85] dark:text-[#bdb8c5]">
              Released {release.releaseDate}
            </span>
          </div>

          <h2 class="mt-5 font-mono text-lg sm:text-2xl font-bold break-all text-[#13002f] dark:text-white">
            {artifact.filename}
          </h2>
          <p class="mt-1.5 text-sm text-[#524769] dark:text-[#bdb8c5]">
            {artifact.archLabel} · Debian 13 (Trixie) · KDE Plasma 6 · Linux 7.3.4
          </p>

          <dl class="mt-5 grid grid-cols-3 gap-4 rounded-xl border border-violet-200/80 dark:border-white/10 bg-white/80 dark:bg-[#13002f]/70 p-4">
            <div>
              <dt class="text-[11px] uppercase tracking-wider text-[#6a5c85] dark:text-[#bdb8c5]">Total Size</dt>
              <dd class="mt-1 text-sm font-bold font-mono text-[#13002f] dark:text-white">{artifact.size}</dd>
            </div>
            <div>
              <dt class="text-[11px] uppercase tracking-wider text-[#6a5c85] dark:text-[#bdb8c5]">Format</dt>
              <dd class="mt-1 text-sm font-bold text-[#13002f] dark:text-white">{artifact.format}</dd>
            </div>
            <div>
              <dt class="text-[11px] uppercase tracking-wider text-[#6a5c85] dark:text-[#bdb8c5]">License</dt>
              <dd class="mt-1 text-sm font-bold font-mono text-violet-600 dark:text-violet-400">GPL-3.0</dd>
            </div>
          </dl>

          <div class="mt-6 space-y-2.5">
            <p class="text-xs font-semibold uppercase tracking-wider text-[#6a5c85] dark:text-[#bdb8c5]">
              1. Download all 3 files into the same folder
            </p>
            <p class="text-xs text-[#6a5c85] dark:text-[#bdb8c5]">
              Because the ISO exceeds GitHub&apos;s 2 GiB single-asset limit, it is split into two parts plus a SHA-256 checksum file.
            </p>

            <div class="space-y-2 pt-1">
              {artifact.parts.map((part, idx) => (
                <a
                  key={part.name}
                  href={part.url}
                  class="flex items-center justify-between gap-3 rounded-xl border border-violet-500/30 bg-violet-600 hover:bg-violet-700 text-white px-4 py-3 text-sm font-semibold transition-colors shadow-xs"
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
                href={artifact.checksumUrl}
                class="flex items-center justify-between gap-3 rounded-xl border border-violet-200 dark:border-white/15 bg-white dark:bg-[#13002f] hover:border-violet-400/60 text-[#25134d] dark:text-[#e4dcf2] px-4 py-2.5 text-sm font-medium transition-colors"
              >
                <span class="flex items-center gap-2 min-w-0">
                  <ShieldCheck class="h-4 w-4 shrink-0 text-violet-500" />
                  <span class="font-mono text-xs sm:text-sm truncate">{artifact.filename}.sha256</span>
                </span>
                <span class="shrink-0 font-mono text-xs text-[#6a5c85] dark:text-[#bdb8c5]">Checksum</span>
              </a>
            </div>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-violet-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
          <a
            href={release.releaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 font-semibold text-violet-700 dark:text-violet-400 hover:underline"
          >
            Open GitHub Release v{release.version}
            <ExternalLink class="h-3.5 w-3.5" />
          </a>
          <a
            href={release.notesUrl}
            class="inline-flex items-center gap-1 font-semibold text-[#524769] dark:text-[#e4dcf2] hover:text-violet-600 dark:hover:text-violet-400"
          >
            Full changelog notes →
          </a>
        </div>
      </div>

      <div class="lg:col-span-5 flex flex-col justify-between gap-6">
        <div class="rounded-2xl border border-violet-200 dark:border-white/10 bg-white dark:bg-[#1a073a] p-6 space-y-4">
          <h3 class="flex items-center gap-2 text-base font-bold text-[#13002f] dark:text-white">
            <Info class="h-4 w-4 text-violet-500" />
            What&apos;s New in v{release.version}
          </h3>
          <ul class="space-y-2.5 text-sm text-[#524769] dark:text-[#e4dcf2]">
            {release.highlights.map((note) => (
              <li key={note} class="flex items-start gap-2.5">
                <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" aria-hidden="true" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>

        <div class="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 space-y-2 text-sm text-amber-950 dark:text-amber-100">
          <p class="font-bold">Before booting on real hardware</p>
          <p class="text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
            Disable <strong>Secure Boot</strong> in UEFI/BIOS settings when booting the live USB, and ensure at least <strong>20 GB</strong> free disk space (<strong>23 GB</strong> free when dual-booting alongside Windows).
          </p>
        </div>
      </div>
    </div>
  );
}

interface VerifySectionProps {
  artifact: Artifact;
  joinOs: JoinOS;
  onSelectOs: (os: JoinOS) => void;
}

function VerifySection({ artifact, joinOs, onSelectOs }: Readonly<VerifySectionProps>) {
  const joinCommand = getJoinCommand(artifact, joinOs);
  return (
    <section
      aria-label="Reassemble and verify ISO integrity"
      class="rounded-2xl border border-violet-200 dark:border-white/10 bg-white dark:bg-[#1a073a] p-6 sm:p-8 space-y-5"
    >
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 class="flex items-center gap-2 text-lg font-bold text-[#13002f] dark:text-white">
            <ShieldCheck class="h-5 w-5 text-violet-500" />
            2. Reassemble &amp; Verify SHA-256
          </h2>
          <p class="mt-1 text-sm text-[#524769] dark:text-[#bdb8c5]">
            Join <code class="font-mono">part.aa</code> + <code class="font-mono">part.ab</code> into <code class="font-mono">{artifact.filename}</code> and confirm the SHA-256 matches before flashing.
          </p>
        </div>
        <a
          href="/docs/installation/usb-flashing/"
          class="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline inline-flex items-center gap-1"
        >
          Full guide
          <ArrowUpRight class="h-3.5 w-3.5" />
        </a>
      </div>

      <CopyBlock label="Expected Combined ISO SHA-256" code={artifact.sha256} wrap />

      <div>
        <div class="mb-2.5 flex flex-wrap items-center gap-2" role="tablist" aria-label="Operating system reassembly commands">
          {JOIN_OS_TABS.map((os) => (
            <button
              key={os.id}
              id={`join-tab-${os.id}`}
              type="button"
              role="tab"
              aria-selected={joinOs === os.id}
              aria-controls="join-panel"
              onClick={() => onSelectOs(os.id)}
              class={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                joinOs === os.id
                  ? 'bg-[#13002f] text-white dark:bg-violet-400 dark:text-[#13002f]'
                  : 'bg-violet-100 text-[#524769] hover:bg-violet-100 dark:bg-white/10 dark:text-[#e4dcf2] dark:hover:bg-white/15'
              }`}
            >
              {os.label}
            </button>
          ))}
        </div>
        <div id="join-panel" role="tabpanel" aria-labelledby={`join-tab-${joinOs}`}>
          <CopyBlock code={joinCommand} wrap />
        </div>
      </div>
    </section>
  );
}

interface FlashToolContentProps {
  tool: FlashTool;
  filename: string;
}

function FlashToolContent({ tool, filename }: Readonly<FlashToolContentProps>) {
  switch (tool) {
    case 'rufus':
      return (
        <p>
          Open <strong>Rufus</strong> on Windows, select your USB device (4 GB+) and <code class="font-mono text-[#13002f] dark:text-[#e4dcf2]">{filename}</code>, click <strong>START</strong>, and choose <strong>Write in DD Image mode</strong> when prompted.
        </p>
      );
    case 'etcher':
      return (
        <p>
          Launch <strong>balenaEtcher</strong> on Windows, macOS, or Linux, click <em>Flash from file</em>, select <code class="font-mono text-[#13002f] dark:text-[#e4dcf2]">{filename}</code>, choose your USB drive, and flash.
        </p>
      );
    case 'ventoy':
      return (
        <p>
          Install <strong>Ventoy</strong> onto your USB drive once, then copy <code class="font-mono text-[#13002f] dark:text-[#e4dcf2]">{filename}</code> directly onto the drive&apos;s data partition.
        </p>
      );
    case 'dd':
      return (
        <CopyBlock
          compact
          label="Replace /dev/sdX carefully"
          code={`sudo dd bs=4M if=${filename} of=/dev/sdX status=progress oflag=sync`}
        />
      );
  }
}

interface FlashSectionProps {
  filename: string;
  flashTool: FlashTool;
  onSelectTool: (tool: FlashTool) => void;
}

function FlashSection({
  filename,
  flashTool,
  onSelectTool,
}: Readonly<FlashSectionProps>) {
  return (
    <section class="rounded-2xl border border-violet-200 dark:border-white/10 bg-white dark:bg-[#1a073a] p-6 sm:p-8">
      <div class="flex items-center justify-between gap-3">
        <h2 class="flex items-center gap-2 text-lg font-bold text-[#13002f] dark:text-white">
          <Usb class="h-5 w-5 text-violet-500" />
          3. Flash to USB Drive
        </h2>
        <a href="/docs/installation/usb-flashing/" class="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline">
          Detailed flashing steps →
        </a>
      </div>
      <div class="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="USB flashing tools">
        {FLASH_TOOL_TABS.map((tool) => (
          <button
            key={tool.id}
            id={`flash-tab-${tool.id}`}
            type="button"
            role="tab"
            aria-selected={flashTool === tool.id}
            aria-controls="flash-panel"
            onClick={() => onSelectTool(tool.id)}
            class={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              flashTool === tool.id
                ? 'bg-violet-500/10 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300 border border-violet-500/30'
                : 'border border-violet-200 dark:border-white/15 text-[#524769] dark:text-[#e4dcf2]'
            }`}
          >
            {tool.label}
          </button>
        ))}
      </div>
      <div
        id="flash-panel"
        role="tabpanel"
        aria-labelledby={`flash-tab-${flashTool}`}
        class="mt-4 text-sm text-[#524769] dark:text-[#bdb8c5] leading-relaxed space-y-3"
      >
        <FlashToolContent tool={flashTool} filename={filename} />
      </div>
    </section>
  );
}

interface ReleaseArchiveTableProps {
  releases: Release[];
  activeVersion?: string;
  onSelectVersion: (version: string) => void;
}

function ReleaseArchiveTable({
  releases,
  activeVersion,
  onSelectVersion,
}: Readonly<ReleaseArchiveTableProps>) {
  return (
    <section class="rounded-2xl border border-violet-200 dark:border-white/10 bg-white dark:bg-[#1a073a] overflow-hidden">
      <div class="border-b border-violet-200 dark:border-white/10 px-6 py-4">
        <h2 class="text-base font-bold text-[#13002f] dark:text-white">
          All FeatherOS Releases ({releases.length})
        </h2>
        <p class="text-xs text-[#6a5c85] dark:text-[#bdb8c5] mt-0.5">
          Click any version to load its download parts and SHA-256 checksum above.
        </p>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-violet-200 dark:border-white/10 bg-violet-50 dark:bg-[#13002f]/60 text-xs uppercase tracking-wider text-[#6a5c85] dark:text-[#bdb8c5]">
            <tr>
              <th class="px-6 py-3 font-semibold">Release</th>
              <th class="px-6 py-3 font-semibold">ISO</th>
              <th class="px-6 py-3 font-semibold">Size</th>
              <th class="px-6 py-3 font-semibold">Date</th>
              <th class="px-6 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-violet-200 dark:divide-white/10">
            {releases.map((rel) => {
              const art = rel.artifacts[0];
              const isSelected = activeVersion === rel.version;
              return (
                <tr
                  key={rel.version}
                  class={isSelected ? 'bg-violet-500/10 dark:bg-violet-400/10' : 'hover:bg-violet-50/70 dark:hover:bg-white/10'}
                >
                  <td class="px-6 py-3.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectVersion(rel.version)}
                      class="font-mono font-semibold text-violet-700 dark:text-violet-300 hover:underline cursor-pointer"
                    >
                      v{rel.version}
                    </button>
                    <span class="ml-2 text-xs text-[#6a5c85] dark:text-[#bdb8c5]">{rel.codename}</span>
                  </td>
                  <td class="px-6 py-3.5 font-mono text-xs text-[#524769] dark:text-[#e4dcf2]">
                    {art?.filename}
                  </td>
                  <td class="px-6 py-3.5 font-mono text-xs text-[#524769] dark:text-[#e4dcf2]">
                    {art?.size}
                  </td>
                  <td class="px-6 py-3.5 font-mono text-xs text-[#6a5c85] dark:text-[#bdb8c5]">
                    {rel.releaseDate}
                  </td>
                  <td class="px-6 py-3.5 text-right whitespace-nowrap space-x-3">
                    <a
                      href={rel.releaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                    >
                      GitHub
                      <ExternalLink class="h-3 w-3" />
                    </a>
                    <a
                      href={rel.notesUrl}
                      class="inline-flex items-center gap-1 text-xs font-semibold text-[#524769] dark:text-[#e4dcf2] hover:underline"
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
  );
}

export default function DownloadPicker({ manifest }: Readonly<DownloadPickerProps>) {
  const [channelId, setChannelId] = useState(manifest.channels[0]?.id ?? 'stable');
  const [selectedVersion, setSelectedVersion] = useState(manifest.latestStable);
  const [joinOs, setJoinOs] = useState<JoinOS>('unix');
  const [flashTool, setFlashTool] = useState<FlashTool>('rufus');

  const channel = manifest.channels.find((c) => c.id === channelId) ?? manifest.channels[0];
  const activeRelease: Release | undefined =
    channel?.releases.find((r) => r.version === selectedVersion) ?? channel?.releases[0];
  const activeArtifact: Artifact | undefined = activeRelease?.artifacts[0];
  const allStable = manifest.channels.find((c) => c.id === 'stable')?.releases ?? [];

  function handleSelectVersion(version: string) {
    setChannelId('stable');
    setSelectedVersion(version);
    globalThis.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div class="space-y-10">
      <ChannelSelector
        channels={manifest.channels}
        channelId={channelId}
        description={channel?.description}
        onSelect={setChannelId}
      />

      {!activeRelease && (
        <EmptyChannelState
          latestStable={manifest.latestStable}
          onSwitchStable={() => setChannelId('stable')}
        />
      )}

      {channel && activeRelease && activeArtifact && (
        <>
          <ActiveReleaseOverview
            channel={channel}
            release={activeRelease}
            artifact={activeArtifact}
          />
          <VerifySection
            artifact={activeArtifact}
            joinOs={joinOs}
            onSelectOs={setJoinOs}
          />
          <FlashSection
            filename={activeArtifact.filename}
            flashTool={flashTool}
            onSelectTool={setFlashTool}
          />
        </>
      )}

      <ReleaseArchiveTable
        releases={allStable}
        activeVersion={activeRelease?.version}
        onSelectVersion={handleSelectVersion}
      />
    </div>
  );
}
