import React, { useEffect, useState } from 'react';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';

const SINGLE_FRAME_HTML = `<!doctype html>
<html>
<body style="font-family:system-ui,sans-serif;padding:16px;margin:0;background:#f8fafc;">
  <h3 style="margin:0 0 8px 0;font-size:15px;color:#0f172a;">Single Iframe Form</h3>
  <form id="iframe-form" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
    <input id="iframe-name" data-testid="iframe-input-name" type="text" placeholder="Enter tester name" style="padding:6px 10px;border:1px solid #cbd5e1;border-radius:6px;" />
    <select id="iframe-role" data-testid="iframe-select-role" style="padding:6px 10px;border:1px solid #cbd5e1;border-radius:6px;">
      <option value="QA">QA Engineer</option>
      <option value="SDET">SDET Automation</option>
      <option value="Lead">QA Lead</option>
    </select>
    <button id="iframe-submit" data-testid="iframe-btn-submit" type="submit" style="padding:6px 12px;border:none;border-radius:6px;background:#2563eb;color:#fff;font-weight:600;cursor:pointer;">Submit Inside Frame</button>
  </form>
  <p id="iframe-output" data-testid="iframe-output" style="margin-top:10px;font-size:13px;color:#334155;">Awaiting frame form submission...</p>
  <script>
    document.getElementById('iframe-form').addEventListener('submit', function(e) {
      e.preventDefault();
      var name = document.getElementById('iframe-name').value || 'Anonymous';
      var role = document.getElementById('iframe-role').value;
      var msg = 'Submitted inside single iframe: ' + name + ' (' + role + ')';
      document.getElementById('iframe-output').textContent = msg;
      window.parent.postMessage({ source: 'single-frame', message: msg }, '*');
    });
  </script>
</body>
</html>`;

const NESTED_INNER_HTML = `<!doctype html>
<html>
<body style="font-family:system-ui,sans-serif;padding:12px;margin:0;background:#eef2ff;">
  <p style="margin:0 0 8px 0;font-size:13px;font-weight:700;color:#312e81;">Inner Child Frame (Level 2)</p>
  <button id="nested-btn" data-testid="nested-frame-btn" type="button" style="padding:6px 12px;border:none;border-radius:6px;background:#4f46e5;color:#fff;font-weight:600;cursor:pointer;">Click Nested Frame Button</button>
  <span id="nested-status" data-testid="nested-frame-status" style="margin-left:10px;font-size:12px;color:#3730a3;">Not clicked</span>
  <script>
    document.getElementById('nested-btn').addEventListener('click', function() {
      document.getElementById('nested-status').textContent = 'Clicked inside nested frame!';
      window.top.postMessage({ source: 'nested-frame', message: 'Nested Level-2 button clicked' }, '*');
    });
  </script>
</body>
</html>`;

const NESTED_OUTER_HTML = `<!doctype html>
<html>
<body style="font-family:system-ui,sans-serif;padding:14px;margin:0;background:#f1f5f9;">
  <h4 style="margin:0 0 8px 0;font-size:14px;color:#0f172a;">Outer Parent Frame (Level 1)</h4>
  <iframe title="Inner Child Frame" data-testid="inner-child-iframe" style="width:100%;height:96px;border:2px solid #818cf8;border-radius:8px;background:#fff;" srcdoc="${NESTED_INNER_HTML.replace(/"/g, '&quot;')}"></iframe>
</body>
</html>`;

const TABLE_FRAME_HTML = `<!doctype html>
<html>
<body style="font-family:system-ui,sans-serif;padding:12px;margin:0;background:#fff;">
  <h4 style="margin:0 0 8px 0;font-size:14px;color:#0f172a;">Iframe Table Data</h4>
  <table style="width:100%;border-collapse:collapse;font-size:12px;">
    <thead>
      <tr style="background:#f8fafc;text-align:left;">
        <th style="padding:6px;border:1px solid #e2e8f0;">Suite</th>
        <th style="padding:6px;border:1px solid #e2e8f0;">Tests</th>
        <th style="padding:6px;border:1px solid #e2e8f0;">Action</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="padding:6px;border:1px solid #e2e8f0;">Smoke</td>
        <td style="padding:6px;border:1px solid #e2e8f0;">24</td>
        <td style="padding:6px;border:1px solid #e2e8f0;"><button data-testid="frame-table-run-smoke" onclick="document.getElementById('tbl-msg').textContent='Triggered Smoke Suite';window.parent.postMessage({source:'table-frame',message:'Triggered Smoke Suite'},'*')" style="padding:4px 8px;border:none;border-radius:4px;background:#059669;color:#fff;cursor:pointer;">Run</button></td>
      </tr>
      <tr>
        <td style="padding:6px;border:1px solid #e2e8f0;">Regression</td>
        <td style="padding:6px;border:1px solid #e2e8f0;">112</td>
        <td style="padding:6px;border:1px solid #e2e8f0;"><button data-testid="frame-table-run-regression" onclick="document.getElementById('tbl-msg').textContent='Triggered Regression Suite';window.parent.postMessage({source:'table-frame',message:'Triggered Regression Suite'},'*')" style="padding:4px 8px;border:none;border-radius:4px;background:#0284c7;color:#fff;cursor:pointer;">Run</button></td>
      </tr>
    </tbody>
  </table>
  <p id="tbl-msg" data-testid="frame-table-msg" style="margin:8px 0 0 0;font-size:12px;color:#0f766e;"></p>
</body>
</html>`;

export const ElementsFramesPage: React.FC = () => {
  const [frameKey, setFrameKey] = useState(0);
  const [parentLog, setParentLog] = useState<string[]>([]);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data && typeof e.data === 'object' && e.data.message) {
        setParentLog((prev) => [`[${e.data.source}] ${e.data.message}`, ...prev].slice(0, 6));
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const handleReset = () => {
    setFrameKey((k) => k + 1);
    setParentLog([]);
  };

  return (
    <ElementPracticeShell
      slug="elements-frames"
      title="Frames & Nested Iframes"
      description="Practice Playwright page.frameLocator() for single iframes, chained frameLocator().frameLocator() for nested iframes, and sibling frames containing forms, buttons, and tables."
      instructions={[
        'Target the single iframe via page.frameLocator("[data-testid=\'iframe-single\']").getByTestId("iframe-input-name").',
        'Chain two frameLocator calls to click the button inside Level 2 of the nested iframe.',
        'Interact with table row buttons inside the Sibling Table Iframe and verify parent postMessage logs.'
      ]}
      expectedBehavior="Interactions inside each iframe update inner frame text and forward events to the parent log panel."
      onReset={handleReset}
    >
      <div className="space-y-6" key={frameKey}>
        <div>
          <h3 className="mb-2 text-sm font-bold text-slate-900">1. Single Iframe (Form + Select + Submit)</h3>
          <iframe
            title="Single Practice Iframe"
            data-testid="iframe-single"
            srcDoc={SINGLE_FRAME_HTML}
            className="h-36 w-full rounded-xl border border-slate-300 bg-white"
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-bold text-slate-900">2. Nested Iframe (Outer → Inner)</h3>
            <iframe
              title="Outer Nested Practice Iframe"
              data-testid="iframe-nested-outer"
              srcDoc={NESTED_OUTER_HTML}
              className="h-44 w-full rounded-xl border border-slate-300 bg-white"
            />
          </div>

          <div>
            <h3 className="mb-2 text-sm font-bold text-slate-900">3. Sibling Iframe (Interactive Table)</h3>
            <iframe
              title="Table Practice Iframe"
              data-testid="iframe-table"
              srcDoc={TABLE_FRAME_HTML}
              className="h-44 w-full rounded-xl border border-slate-300 bg-white"
            />
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-4">
          <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
            Parent Window Message Bus (from iframes)
          </h4>
          {parentLog.length === 0 ? (
            <p data-testid="frame-parent-empty" className="mt-1 text-xs text-slate-500">
              No iframe actions recorded yet.
            </p>
          ) : (
            <ul data-testid="frame-parent-log" className="mt-2 space-y-1 text-xs text-slate-800">
              {parentLog.map((entry, idx) => (
                <li key={idx} className="font-mono">
                  {entry}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ElementPracticeShell>
  );
};

