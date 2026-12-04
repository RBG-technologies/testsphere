import React, { useEffect, useRef, useState } from 'react';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';

export const ElementsAdvancedPage: React.FC = () => {
  const shadowHostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [shadowOutput, setShadowOutput] = useState('Not triggered yet');
  const [editableText, setEditableText] = useState('Click here and edit inline rich text...');
  const [showHidden, setShowHidden] = useState(false);
  const [progress, setProgress] = useState(35);
  const [colorHex, setColorHex] = useState('#2563eb');
  const [svgNodeSelected, setSvgNodeSelected] = useState('None');
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [lazyLoaded, setLazyLoaded] = useState(false);
  const [feedCount, setFeedCount] = useState(5);
  const [canvasClicks, setCanvasClicks] = useState(0);

  // Attach open Shadow DOM inside container
  useEffect(() => {
    const host = shadowHostRef.current;
    if (!host) return;
    const shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>
        .box { padding: 12px; border: 1px solid #cbd5e1; border-radius: 10px; background: #f8fafc; font-family: system-ui, sans-serif; }
        .row { display: flex; gap: 8px; margin-top: 8px; }
        input { padding: 6px 10px; border: 1px solid #94a3b8; border-radius: 6px; font-size: 13px; }
        button { padding: 6px 12px; border: none; border-radius: 6px; background: #0f172a; color: #fff; font-weight: 600; cursor: pointer; }
      </style>
      <div class="box">
        <div style="font-size:13px;font-weight:700;color:#0f172a;">Open Shadow DOM Widget</div>
        <div class="row">
          <input id="shadow-input" data-testid="shadow-input" placeholder="Shadow DOM input..." />
          <button id="shadow-btn" data-testid="shadow-btn" type="button">Commit Shadow</button>
        </div>
        <p id="shadow-internal-status" style="font-size:12px;color:#475569;margin:8px 0 0 0;">Waiting inside ShadowRoot...</p>
      </div>
    `;
    const btn = shadow.getElementById('shadow-btn');
    const inp = shadow.getElementById('shadow-input') as HTMLInputElement | null;
    const internalStatus = shadow.getElementById('shadow-internal-status');
    const onClick = () => {
      const val = inp?.value || 'DefaultShadow';
      if (internalStatus) internalStatus.textContent = `Shadow committed: ${val}`;
      setShadowOutput(`Shadow DOM value: ${val}`);
    };
    btn?.addEventListener('click', onClick);
    return () => btn?.removeEventListener('click', onClick);
  }, []);

  const drawPointOnCanvas = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ctx.fillStyle = colorHex;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    setCanvasClicks((c) => c + 1);
  };

  const handleReset = () => {
    setShadowOutput('Not triggered yet');
    setEditableText('Click here and edit inline rich text...');
    setShowHidden(false);
    setProgress(35);
    setColorHex('#2563eb');
    setSvgNodeSelected('None');
    setTooltipVisible(false);
    setLazyLoaded(false);
    setFeedCount(5);
    setCanvasClicks(0);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <ElementPracticeShell
      slug="elements-advanced"
      title="Advanced HTML Elements (Shadow DOM, Canvas, SVG, Lazy)"
      description="Practice Playwright Shadow DOM piercing, contenteditable divs, tooltips, hidden DOM visibility, progress bars, color pickers, Canvas coordinates, SVG vectors, infinite scroll, and lazy loading."
      instructions={[
        'Playwright automatically pierces open Shadow DOM: await page.getByTestId("shadow-input").fill("hello").',
        'Edit the contenteditable block via fill() or pressSequentially() and assert its textContent().',
        'Click the interactive SVG circles or HTML5 Canvas to draw and assert feedback badges.'
      ]}
      expectedBehavior="Shadow DOM commits update both shadow status and parent badge; SVG, Canvas, Progress, Color, Lazy load, and Scroll work deterministically."
      onReset={handleReset}
    >
      <div className="space-y-6">
        {/* Shadow DOM */}
        <div>
          <div ref={shadowHostRef} data-testid="shadow-host" />
          <p className="mt-2 text-xs text-slate-600">
            Parent Shadow Listener: <strong data-testid="shadow-parent-output">{shadowOutput}</strong>
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Contenteditable */}
          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900">1. ContentEditable Region</h3>
            <div
              contentEditable
              suppressContentEditableWarning
              data-testid="contenteditable-box"
              onInput={(e) => setEditableText(e.currentTarget.textContent || '')}
              className="mt-2 min-h-16 rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
            >
              {editableText}
            </div>
          </div>

          {/* Tooltip & Hidden Toggle */}
          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900">2. Tooltip & Hidden DOM Elements</h3>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <div className="relative">
                <button
                  type="button"
                  data-testid="tooltip-trigger"
                  onMouseEnter={() => setTooltipVisible(true)}
                  onMouseLeave={() => setTooltipVisible(false)}
                  onFocus={() => setTooltipVisible(true)}
                  onBlur={() => setTooltipVisible(false)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Hover/Focus Tooltip
                </button>
                {tooltipVisible && (
                  <div
                    role="tooltip"
                    data-testid="tooltip-popup"
                    className="absolute left-0 top-9 z-10 w-48 rounded-lg bg-slate-900 px-3 py-1.5 text-xs text-white shadow-lg"
                  >
                    Tooltip hint: QA ID = #RBG-900
                  </div>
                )}
              </div>
              <button
                type="button"
                data-testid="toggle-hidden-btn"
                onClick={() => setShowHidden((v) => !v)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
              >
                {showHidden ? 'Hide Element' : 'Reveal Hidden Element'}
              </button>
            </div>
            <p
              data-testid="hidden-secret-element"
              style={{ display: showHidden ? 'block' : 'none' }}
              className="mt-2 rounded bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800"
            >
              Now Visible! Secret Badge Unlocked
            </p>
          </div>
        </div>

        {/* Progress, Color Picker, SVG, Canvas */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900">3. Progress Bar & Color Picker</h3>
            <progress
              max={100}
              value={progress}
              data-testid="html-progress"
              className="mt-2 h-3 w-full overflow-hidden rounded"
            />
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                data-testid="progress-inc-btn"
                onClick={() => setProgress((p) => Math.min(100, p + 15))}
                className="rounded bg-brand-600 px-2.5 py-1 text-xs font-semibold text-white"
              >
                +15%
              </button>
              <span data-testid="progress-label" className="text-xs font-bold text-slate-700">
                {progress}%
              </span>
              <input
                type="color"
                value={colorHex}
                data-testid="color-picker"
                onChange={(e) => setColorHex(e.target.value)}
                aria-label="Pick canvas color"
                className="ml-auto h-8 w-12 cursor-pointer rounded border border-slate-300"
              />
              <span data-testid="color-hex" className="font-mono text-xs text-slate-600">
                {colorHex}
              </span>
            </div>

            <div className="mt-4">
              <p className="text-xs font-bold text-slate-800">4. Interactive SVG Vector Nodes</p>
              <svg
                width="260"
                height="64"
                data-testid="interactive-svg"
                className="mt-1 rounded-lg border border-slate-200 bg-slate-50"
              >
                <circle
                  cx="45"
                  cy="32"
                  r="18"
                  fill="#2563eb"
                  data-testid="svg-node-blue"
                  onClick={() => setSvgNodeSelected('Blue Node')}
                  style={{ cursor: 'pointer' }}
                />
                <rect
                  x="105"
                  y="14"
                  width="36"
                  height="36"
                  rx="6"
                  fill="#059669"
                  data-testid="svg-node-green"
                  onClick={() => setSvgNodeSelected('Green Square')}
                  style={{ cursor: 'pointer' }}
                />
                <polygon
                  points="200,12 224,52 176,52"
                  fill="#d97706"
                  data-testid="svg-node-amber"
                  onClick={() => setSvgNodeSelected('Amber Triangle')}
                  style={{ cursor: 'pointer' }}
                />
              </svg>
              <p className="mt-1 text-xs text-slate-600">
                Selected SVG Shape: <strong data-testid="svg-selected">{svgNodeSelected}</strong>
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900">5. HTML5 Canvas Drawing</h3>
            <canvas
              ref={canvasRef}
              width={320}
              height={120}
              data-testid="practice-canvas"
              onClick={drawPointOnCanvas}
              className="mt-2 w-full cursor-crosshair rounded-lg border border-slate-300 bg-white"
            />
            <p className="mt-2 text-xs text-slate-600">
              Canvas Click Points Drawn: <strong data-testid="canvas-clicks">{canvasClicks}</strong>
            </p>
          </div>
        </div>

        {/* Infinite Scroll & Lazy Load */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900">6. Scroll Container (Append on Bottom)</h3>
            <div
              data-testid="infinite-scroll-box"
              onScroll={(e) => {
                const el = e.currentTarget;
                if (el.scrollTop + el.clientHeight >= el.scrollHeight - 6) {
                  setFeedCount((c) => Math.min(25, c + 5));
                }
              }}
              className="mt-2 h-32 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-2"
            >
              {Array.from({ length: feedCount }).map((_, idx) => (
                <div
                  key={idx}
                  data-testid={`scroll-item-${idx + 1}`}
                  className="rounded bg-white px-2.5 py-1.5 text-xs text-slate-700 shadow-sm"
                >
                  Log Entry #{idx + 1} — Verified trace
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-600">
              Loaded Rows: <strong data-testid="scroll-count">{feedCount}</strong> (scroll bottom to load more)
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900">7. Lazy Loaded Widget</h3>
            <button
              type="button"
              data-testid="trigger-lazy-load"
              onClick={() => setTimeout(() => setLazyLoaded(true), 450)}
              className="mt-2 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Trigger Lazy Component (450ms)
            </button>
            {lazyLoaded ? (
              <div
                data-testid="lazy-loaded-panel"
                className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800"
              >
                Lazy chunk hydrated and ready!
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500">Component not hydrated yet.</p>
            )}
          </div>
        </div>
      </div>
    </ElementPracticeShell>
  );
};

