import React, { useState } from 'react';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';

export const ElementsMousePage: React.FC = () => {
  const [hovered, setHovered] = useState(false);
  const [dblCount, setDblCount] = useState(0);
  const [contextOpen, setContextOpen] = useState(false);
  const [contextAction, setContextAction] = useState('None');
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [sliderVal, setSliderVal] = useState(40);
  const [sourceItems, setSourceItems] = useState(['Playwright Locator', 'Page Object', 'API Fixture']);
  const [targetItems, setTargetItems] = useState<string[]>([]);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  const handleReset = () => {
    setHovered(false);
    setDblCount(0);
    setContextOpen(false);
    setContextAction('None');
    setCoords({ x: 0, y: 0 });
    setSliderVal(40);
    setSourceItems(['Playwright Locator', 'Page Object', 'API Fixture']);
    setTargetItems([]);
    setDraggedItem(null);
  };

  const moveItem = (item: string, toTarget: boolean) => {
    if (toTarget) {
      setSourceItems((prev) => prev.filter((x) => x !== item));
      setTargetItems((prev) => (prev.includes(item) ? prev : [...prev, item]));
    } else {
      setTargetItems((prev) => prev.filter((x) => x !== item));
      setSourceItems((prev) => (prev.includes(item) ? prev : [...prev, item]));
    }
  };

  return (
    <ElementPracticeShell
      slug="elements-mouse"
      title="Mouse Actions & Drag-and-Drop"
      description="Practice Playwright hover(), dblclick(), click({ button: 'right' }), dragTo(), mouse.move(x, y), and range slider manipulation."
      instructions={[
        'Hover over the Hover Reveal Card using locator.hover() to expose the hidden child badge.',
        'Right-click the context box with click({ button: "right" }) and select an option from the custom menu.',
        'Drag any badge from Source Zone to Drop Target Zone with await source.dragTo(target).'
      ]}
      expectedBehavior="Each mouse gesture updates its live feedback counter, coordinates, or container items cleanly."
      onReset={handleReset}
    >
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {/* Hover */}
          <div
            data-testid="mouse-hover-card"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-brand-400 hover:bg-brand-50"
          >
            <p className="text-sm font-bold text-slate-900">1. Hover Reveal Zone</p>
            <p className="mt-1 text-xs text-slate-600">Move pointer here to reveal secret token.</p>
            {hovered && (
              <p
                data-testid="mouse-hover-secret"
                className="mt-3 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Hovered! Secret: RBG-HOVER-OK
              </p>
            )}
          </div>

          {/* Double Click */}
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-sm font-bold text-slate-900">2. Double Click Box</p>
            <button
              type="button"
              data-testid="mouse-dblclick-btn"
              onDoubleClick={() => setDblCount((c) => c + 1)}
              className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Double-Click Me
            </button>
            <p className="mt-2 text-xs text-slate-600">
              Double-click count:{' '}
              <span data-testid="mouse-dblclick-count" className="font-bold text-slate-900">
                {dblCount}
              </span>
            </p>
          </div>

          {/* Right-Click Context Menu */}
          <div className="relative rounded-xl border border-slate-200 p-4">
            <p className="text-sm font-bold text-slate-900">3. Right-Click Context Menu</p>
            <div
              data-testid="mouse-context-zone"
              onContextMenu={(e) => {
                e.preventDefault();
                setContextOpen(true);
              }}
              className="mt-2 cursor-context-menu rounded-lg border border-dashed border-amber-400 bg-amber-50 p-3 text-center text-xs font-semibold text-amber-900"
            >
              Right-click inside this box
            </div>
            {contextOpen && (
              <div
                data-testid="mouse-context-menu"
                className="mt-2 flex gap-2 rounded-lg border border-slate-200 bg-white p-2 shadow-lg"
              >
                {['Inspect', 'Duplicate', 'Archive'].map((action) => (
                  <button
                    key={action}
                    type="button"
                    data-testid={`context-item-${action.toLowerCase()}`}
                    onClick={() => {
                      setContextAction(action);
                      setContextOpen(false);
                    }}
                    className="rounded px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {action}
                  </button>
                ))}
              </div>
            )}
            <p className="mt-2 text-xs text-slate-600">
              Last Context Action: <strong data-testid="mouse-context-result">{contextAction}</strong>
            </p>
          </div>
        </div>

        {/* Cross-Container Drag & Drop */}
        <div className="rounded-xl border border-slate-200 p-4">
          <h3 className="text-sm font-bold text-slate-900">4. Cross-Container Drag & Drop</h3>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <div
              data-testid="drag-source-zone"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedItem) moveItem(draggedItem, false);
                setDraggedItem(null);
              }}
              className="min-h-28 rounded-xl border border-slate-300 bg-slate-50 p-3"
            >
              <p className="mb-2 text-xs font-bold uppercase text-slate-500">Available Backlog</p>
              <div className="flex flex-wrap gap-2">
                {sourceItems.map((item) => (
                  <div
                    key={item}
                    draggable
                    data-testid={`drag-item-${item.toLowerCase().replace(/\s+/g, '-')}`}
                    onDragStart={() => setDraggedItem(item)}
                    className="cursor-grab rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div
              data-testid="drag-target-zone"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedItem) moveItem(draggedItem, true);
                setDraggedItem(null);
              }}
              className="min-h-28 rounded-xl border-2 border-dashed border-emerald-400 bg-emerald-50/50 p-3"
            >
              <p className="mb-2 text-xs font-bold uppercase text-emerald-700">Automated Sprint Queue</p>
              {targetItems.length === 0 ? (
                <p className="text-xs text-emerald-700/70">Drop items here...</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {targetItems.map((item) => (
                    <div
                      key={item}
                      draggable
                      data-testid={`dropped-item-${item.toLowerCase().replace(/\s+/g, '-')}`}
                      onDragStart={() => setDraggedItem(item)}
                      className="cursor-grab rounded-lg border border-emerald-300 bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-900"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Coordinate Pad & Range Slider */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900">5. Mouse Coordinate Pad</h3>
            <div
              data-testid="mouse-coordinate-pad"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setCoords({
                  x: Math.round(e.clientX - rect.left),
                  y: Math.round(e.clientY - rect.top)
                });
              }}
              className="mt-2 flex h-24 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-xs text-slate-600"
            >
              Move mouse inside pad
            </div>
            <p data-testid="mouse-coords" className="mt-2 font-mono text-xs text-slate-700">
              X: {coords.x}, Y: {coords.y}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <label htmlFor="mouse-slider" className="block text-sm font-bold text-slate-900">
              6. Range Slider Control
            </label>
            <input
              id="mouse-slider"
              type="range"
              min={0}
              max={100}
              value={sliderVal}
              data-testid="mouse-slider"
              onChange={(e) => setSliderVal(Number(e.target.value))}
              className="mt-4 w-full accent-brand-600"
            />
            <p className="mt-2 text-xs text-slate-600">
              Slider Value:{' '}
              <span data-testid="mouse-slider-value" className="font-bold text-slate-900">
                {sliderVal}%
              </span>
            </p>
          </div>
        </div>
      </div>
    </ElementPracticeShell>
  );
};

