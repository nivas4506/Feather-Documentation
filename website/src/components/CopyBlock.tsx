import { useState } from 'preact/hooks';
import { Check, Copy } from 'lucide-preact';

interface CopyBlockProps {
  code: string;
  label?: string;
  wrap?: boolean;
  compact?: boolean;
}

export default function CopyBlock({
  code,
  label,
  wrap = false,
  compact = false,
}: CopyBlockProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  }

  return (
    <div class="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-950 text-slate-100 overflow-hidden shadow-sm">
      {label && (
        <div class="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3.5 py-2">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {label}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            class="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-sky-500/60 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            aria-label={label ? `Copy ${label}` : 'Copy to clipboard'}
          >
            {copied ? (
              <>
                <Check class="h-3.5 w-3.5 text-emerald-400" />
                <span class="text-emerald-300">Copied!</span>
              </>
            ) : (
              <>
                <Copy class="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}
      <div class={`flex items-start justify-between gap-3 ${compact ? 'px-3 py-2.5' : 'px-4 py-3.5'}`}>
        <code
          class={`font-mono text-xs sm:text-[13px] leading-relaxed text-sky-100 select-all ${
            wrap ? 'break-all whitespace-pre-wrap' : 'overflow-x-auto whitespace-pre'
          }`}
        >
          {code}
        </code>
        {!label && (
          <button
            type="button"
            onClick={handleCopy}
            class="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            aria-label="Copy to clipboard"
          >
            {copied ? (
              <>
                <Check class="h-3.5 w-3.5 text-emerald-400" />
                <span class="text-emerald-300">Copied!</span>
              </>
            ) : (
              <>
                <Copy class="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        )}
      </div>
      <span class="sr-only" aria-live="polite">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </div>
  );
}
