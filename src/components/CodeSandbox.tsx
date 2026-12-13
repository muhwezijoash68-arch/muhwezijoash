import { useEffect, useMemo, useState } from 'react';
import { Play, RotateCcw, Copy, Check, Terminal, Monitor, Tablet, Smartphone } from 'lucide-react';
import { PlaygroundPayload } from '../types';
import { useAcademy } from '../context/AcademyContext';

interface ConsoleEntry {
  id: string;
  level: 'log' | 'warn' | 'error';
  text: string;
  time: string;
}

interface CodeSandboxProps {
  initialCode: PlaygroundPayload;
  resetCode?: PlaygroundPayload;
  compact?: boolean;
  headerTitle?: string;
  onOpenFull?: (currentCode: PlaygroundPayload) => void;
}

function buildSrcDoc(code: PlaygroundPayload, runId: number): string {
  const safeCss = code.css.replace(/<\/style/gi, '<\\/style');
  const safeJs = code.js.replace(/<\/script/gi, '<\\/script');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>${safeCss}</style>
</head>
<body>
  ${code.html}
  <script>
    (function() {
      var rid = ${runId};
      function send(level, args) {
        try {
          var text = Array.prototype.slice.call(args).map(function(item) {
            if (typeof item === 'object' && item !== null) {
              try { return JSON.stringify(item); } catch (e) { return String(item); }
            }
            return String(item);
          }).join(' ');
          window.parent.postMessage({ source: 'joat-wix-sandbox', runId: rid, level: level, text: text }, '*');
        } catch (err) {}
      }
      console.log = function() { send('log', arguments); };
      console.warn = function() { send('warn', arguments); };
      console.error = function() { send('error', arguments); };
      window.addEventListener('error', function(e) {
        send('error', [e.message || 'Runtime error']);
      });
    })();
  </script>
  <script>
    try {
      ${safeJs}
    } catch (err) {
      console.error(err && err.message ? err.message : String(err));
    }
  </script>
</body>
</html>`;
}

export function CodeSandbox({
  initialCode,
  resetCode,
  compact = false,
  headerTitle,
  onOpenFull,
}: CodeSandboxProps) {
  const { showToast } = useAcademy();
  const [code, setCode] = useState<PlaygroundPayload>(initialCode);
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js'>('js');
  const [autoRun, setAutoRun] = useState(true);
  const [runCounter, setRunCounter] = useState(1);
  const [committedCode, setCommittedCode] = useState<PlaygroundPayload>(initialCode);
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const [copied, setCopied] = useState(false);
  const [viewportWidth, setViewportWidth] = useState<'full' | 'tablet' | 'mobile'>('full');

  useEffect(() => {
    setCode(initialCode);
    setCommittedCode(initialCode);
    setLogs([]);
    setRunCounter((n) => n + 1);
  }, [initialCode]);

  useEffect(() => {
    if (!autoRun) return;
    const timer = window.setTimeout(() => {
      setLogs([]);
      setCommittedCode(code);
      setRunCounter((n) => n + 1);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [code, autoRun]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || data.source !== 'joat-wix-sandbox') return;
      const now = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setLogs((prev) => [
        ...prev.slice(-49),
        {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          level: data.level === 'warn' || data.level === 'error' ? data.level : 'log',
          text: String(data.text || ''),
          time: now,
        },
      ]);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const srcDoc = useMemo(() => buildSrcDoc(committedCode, runCounter), [committedCode, runCounter]);

  const handleManualRun = () => {
    setLogs([]);
    setCommittedCode(code);
    setRunCounter((n) => n + 1);
  };

  const handleReset = () => {
    const target = resetCode || initialCode;
    setCode(target);
    setCommittedCode(target);
    setLogs([]);
    setRunCounter((n) => n + 1);
    showToast('Code reset', 'Restored starter template.', 'info');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code[activeTab]);
      setCopied(true);
      showToast('Copied code', `${activeTab.toUpperCase()} copied to clipboard.`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      showToast('Copy unavailable', 'Select and copy the editor text manually.', 'error');
    }
  };

  const updateBuffer = (value: string) => {
    setCode((prev) => ({ ...prev, [activeTab]: value }));
  };

  const previewFrameWidth =
    viewportWidth === 'mobile' ? 'max-w-[375px]' : viewportWidth === 'tablet' ? 'max-w-[768px]' : 'w-full';

  return (
    <div className="rounded-xl border border-[#222935] bg-[#11151B] overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222935] bg-[#0D1016] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {headerTitle && (
            <span className="text-sm font-semibold text-[#F1F5F9] mr-2">{headerTitle}</span>
          )}
          <div className="inline-flex items-center rounded-lg border border-[#222935] bg-[#090B0E] p-0.5">
            {(
              [
                { id: 'html', label: 'HTML' },
                { id: 'css', label: 'CSS' },
                { id: 'js', label: 'JavaScript' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-mono font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#E5A93B] text-[#090B0E]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!compact && (
            <div className="hidden sm:inline-flex items-center rounded-lg border border-[#222935] bg-[#090B0E] p-0.5 mr-1">
              <button
                type="button"
                title="Desktop preview"
                onClick={() => setViewportWidth('full')}
                className={`rounded-md p-1.5 cursor-pointer ${
                  viewportWidth === 'full' ? 'bg-[#171C24] text-[#E5A93B]' : 'text-[#94A3B8]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Tablet preview"
                onClick={() => setViewportWidth('tablet')}
                className={`rounded-md p-1.5 cursor-pointer ${
                  viewportWidth === 'tablet' ? 'bg-[#171C24] text-[#E5A93B]' : 'text-[#94A3B8]'
                }`}
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Mobile preview"
                onClick={() => setViewportWidth('mobile')}
                className={`rounded-md p-1.5 cursor-pointer ${
                  viewportWidth === 'mobile' ? 'bg-[#171C24] text-[#E5A93B]' : 'text-[#94A3B8]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <label className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] cursor-pointer px-2">
            <input
              type="checkbox"
              checked={autoRun}
              onChange={(e) => setAutoRun(e.target.checked)}
              className="accent-[#E5A93B]"
            />
            Auto-run
          </label>

          <button
            type="button"
            onClick={handleManualRun}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5A93B] px-3 py-1.5 text-xs font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Run
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#222935] bg-[#171C24] px-3 py-1.5 text-xs font-medium text-[#F1F5F9] hover:border-[#333E50] cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#22A06B]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#222935] bg-[#171C24] px-3 py-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          {onOpenFull && (
            <button
              type="button"
              onClick={() => onOpenFull(code)}
              className="rounded-lg border border-[#E5A93B]/50 px-3 py-1.5 text-xs font-medium text-[#E5A93B] hover:bg-[#E5A93B]/10 cursor-pointer whitespace-nowrap shrink-0"
            >
              Open Full Playground
            </button>
          )}
        </div>
      </div>

      {/* Split Editor & Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#222935]">
        {/* Code Editor Pane */}
        <div className="flex flex-col bg-[#090B0E]">
          <div className="flex items-center justify-between px-4 py-2 border-b border-[#222935] text-xs text-[#64748B]">
            <span className="font-mono">{activeTab.toUpperCase()} Editor</span>
            <span className="font-mono tabular-nums">{code[activeTab].split('\n').length} lines</span>
          </div>
          <textarea
            aria-label={`${activeTab.toUpperCase()} source code`}
            spellCheck={false}
            value={code[activeTab]}
            onChange={(e) => updateBuffer(e.target.value)}
            className={`code-editor w-full flex-1 resize-none bg-[#090B0E] p-4 text-[13px] leading-relaxed text-[#E2E8F0] focus:outline-none ${
              compact ? 'min-h-[260px]' : 'min-h-[380px]'
            }`}
          />
        </div>

        {/* Live Output & Console */}
        <div className="flex flex-col bg-[#0B0E13]">
          <div className="flex items-center justify-between px-4 py-2 border-b border-[#222935] text-xs text-[#64748B]">
            <span>Live Output</span>
            <span className="font-mono">{viewportWidth === 'full' ? 'Responsive' : viewportWidth}</span>
          </div>

          <div className="flex-1 flex justify-center bg-[#07090C] p-2">
            <iframe
              key={runCounter}
              title="Live code preview"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              className={`${previewFrameWidth} w-full ${
                compact ? 'min-h-[200px]' : 'min-h-[290px]'
              } rounded-md border border-[#1E2530] bg-[#090B0E]`}
            />
          </div>

          {/* Console Log Drawer */}
          <div className="border-t border-[#222935] bg-[#090B0E]">
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#181D27] text-xs text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Terminal className="w-3.5 h-3.5 text-[#E5A93B]" />
                Console (<span className="font-mono tabular-nums">{logs.length}</span>)
              </span>
              {logs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setLogs([])}
                  className="text-xs text-[#64748B] hover:text-[#F1F5F9] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="max-h-32 overflow-y-auto px-4 py-2 space-y-1 font-mono text-xs">
              {logs.length === 0 ? (
                <p className="text-[#64748B] py-1">No console messages yet.</p>
              ) : (
                logs.map((entry) => (
                  <div
                    key={entry.id}
                    className={`flex items-start gap-2 py-0.5 ${
                      entry.level === 'error'
                        ? 'text-[#E05252]'
                        : entry.level === 'warn'
                        ? 'text-[#E5A93B]'
                        : 'text-[#CBD5E1]'
                    }`}
                  >
                    <span className="text-[#64748B] shrink-0 tabular-nums">{entry.time}</span>
                    <span className="uppercase text-[10px] font-semibold shrink-0 mt-0.5">
                      {entry.level}
                    </span>
                    <span className="break-all">{entry.text}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
