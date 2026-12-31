import { useId, useRef, useState } from 'react';
import type { Project } from '../context/ProjectContext';
import type { Graph } from '../context/projectAdapter';
import { Download } from 'lucide-react';

function save(name: string, content: string, type: string) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([content], { type }));
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
const short = (s: string, max: number) => (s.length > max ? s.slice(0, max - 1) + '…' : s);
function Diagram({ graph }: { graph: Graph }) {
  const svg = useRef<SVGSVGElement>(null);
  const marker = 'arrow' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const [selected, select] = useState('');
  const [zoom, setZoom] = useState(1);
  const rows = Array.from({ length: 1 + Math.max(...graph.nodes.map((n) => n.level)) }, (_, i) =>
    graph.nodes.filter((n) => n.level === i),
  );
  const columns = Math.max(...rows.map((r) => r.length));
  const wide = graph.title === 'Components';
  const width = wide ? 820 : Math.max(520, columns * 244 + 70);
  const height = wide ? columns * 108 + 40 : rows.length * 147;
  const pos = new Map<string, { x: number; y: number }>();
  rows.forEach((row, i) =>
    row.forEach((n, j) =>
      pos.set(
        n.id,
        wide
          ? { x: 145 + i * 265, y: height / 2 + (j - (row.length - 1) / 2) * 108 }
          : { x: width / 2 + (j - (row.length - 1) / 2) * 244, y: 74 + i * 147 },
      ),
    ),
  );
  const node = graph.nodes.find((n) => n.id === selected);
  const links = graph.edges.filter((e) => !node || e.from === selected || e.to === selected);
  const name = (id: string) => graph.nodes.find((n) => n.id === id)?.label;
  function download() {
    if (!svg.current) return;
    const copy = svg.current.cloneNode(true) as SVGSVGElement;
    copy.setAttribute('width', String(width));
    copy.setAttribute('height', String(height));
    copy.removeAttribute('style');
    save(
      graph.title.toLowerCase().replaceAll(' ', '-') + '.svg',
      new XMLSerializer().serializeToString(copy),
      'image/svg+xml',
    );
  }
  return (
    <>
      <div className="flex flex-wrap justify-between items-center gap-3 text-xs print:hidden">
        <span>Select a node to trace its connections.</span>
        <div className="flex items-center gap-4">
          <button aria-label="Zoom out" onClick={() => setZoom(Math.max(0.6, zoom - 0.2))}>
            −
          </button>
          <button
            aria-label="Reset diagram"
            onClick={() => {
              setZoom(1);
              select('');
            }}
          >
            {Math.round(zoom * 100)}%
          </button>
          <button aria-label="Zoom in" onClick={() => setZoom(Math.min(2, zoom + 0.2))}>
            +
          </button>
          <button onClick={download} className="inline-flex gap-2 text-emerald-300">
            <Download size={15} />
            Save SVG
          </button>
        </div>
      </div>
      <div className="overflow-auto rounded-xl max-h-[620px] print:max-h-none print:overflow-visible bg-[#05120f]">
        <svg
          ref={svg}
          aria-label={graph.title + ' diagram'}
          role="group"
          viewBox={'0 0 ' + width + ' ' + height}
          style={{ width: zoom * 100 + '%', minWidth: Math.max(460, width * 0.83) * zoom, height: 'auto' }}
          xmlns="http://www.w3.org/2000/svg"
          fontFamily="Arial, sans-serif"
        >
          <rect width={width} height={height} fill="#05120f" />
          {graph.title==='Entity relationships'&&<text x={width/2} y={22} textAnchor="middle" fill="#99dcca" fontSize="13">Each arrow connects one parent to many records</text>}
          <defs>
            <marker id={marker} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path fill="#52ceaa" d="M0 0 L7 3.5 L0 7Z" />
            </marker>
          </defs>
          {graph.edges.map((e, i) => {
            const a = pos.get(e.from)!,
              b = pos.get(e.to)!;
            const x = (a.x + b.x) / 2,
              y = (a.y + b.y) / 2;
            const detour = !wide && b.y - a.y > 150;
            const path = wide
              ? 'M' +
                (a.x + 109) +
                ' ' +
                a.y +
                ' C' +
                x +
                ' ' +
                a.y +
                ' ' +
                x +
                ' ' +
                b.y +
                ' ' +
                (b.x - 110) +
                ' ' +
                b.y
              : detour
                ? 'M' +
                  a.x +
                  ' ' +
                  (a.y + 36) +
                  ' V' +
                  (a.y + 52) +
                  ' H20 V' +
                  (b.y - 52) +
                  ' H' +
                  b.x +
                  ' V' +
                  (b.y - 38)
                : 'M' +
                  a.x +
                  ' ' +
                  (a.y + 36) +
                  ' C' +
                  a.x +
                  ' ' +
                  y +
                  ' ' +
                  b.x +
                  ' ' +
                  y +
                  ' ' +
                  b.x +
                  ' ' +
                  (b.y - 38);
            return (
              <g key={i} opacity={links.includes(e) ? 1 : 0.12}>
                <path
                  d={path}
                  fill="none"
                  stroke="#52ceaa"
                  strokeWidth="1.7"
                  markerEnd={'url(#' + marker + ')'}
                />
                {!wide && !detour && rows.every((r) => r.length === 1) && (
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fill="#b7e5d7"
                    stroke="#05120f"
                    strokeWidth="7"
                    paintOrder="stroke"
                  >
                    {short(e.label, 48)}
                  </text>
                )}
              </g>
            );
          })}
          {graph.nodes.map((n) => {
            const { x, y } = pos.get(n.id)!;
            const active = n.id === selected;
            const toggle = () => select(active ? '' : n.id);
            return (
              <g
                key={n.id}
                transform={'translate(' + x + ' ' + y + ')'}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                aria-label={n.label}
                onClick={toggle}
                onKeyDown={(e) => {
                  if (['Enter', ' '].includes(e.key)) {
                    e.preventDefault();
                    toggle();
                  }
                }}
                style={{ cursor: 'pointer' }}
              >
                <title>{n.label + ' · ' + n.detail}</title>
                <rect
                  x="-109"
                  y="-36"
                  width="218"
                  height="72"
                  rx="12"
                  fill={active ? '#126047' : '#102923'}
                  stroke={active ? '#a7f3d0' : '#287d68'}
                  strokeWidth={active ? 2 : 1}
                />
                <text y="-5" textAnchor="middle" fill="#e7fff8" fontSize="15" fontWeight="bold">
                  {short(n.label, 22)}
                </text>
                <text y="17" textAnchor="middle" fill="#99dcca" fontSize="12">
                  {short(n.detail, 28)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {node && (
        <p className="text-emerald-200">
          {node.label} · {node.detail}
        </p>
      )}
      <div className="grid sm:grid-cols-2 gap-2 text-xs leading-5">
        {links.map((e) => (
          <p key={e.from + '-' + e.to}>
            {name(e.from)} → {name(e.to)} · {e.label}
          </p>
        ))}
      </div>
    </>
  );
}
export function Blueprint({ project }: { project: Project }) {
  const design = project.snapshot.architecture.design;
  const [choice, setChoice] = useState(0);
  if (!design)
    return (
      <p className="text-sm text-slate-400">
        Edit and save requirements to generate diagrams for this older analysis.
      </p>
    );
  const graph = design.diagrams[choice] || design.diagrams[0];
  return (
    <section className="glass-panel p-5 rounded-2xl text-sm text-slate-300 space-y-4 min-w-0">
      <div className="flex flex-wrap justify-between gap-3">
        <h2 className="font-bold text-lg">{design.openapi ? 'Architecture diagrams' : 'Workflow diagram'}</h2>
        {design.openapi && (
          <button
            className="text-emerald-300 text-xs print:hidden"
            onClick={() => save('openapi.json', JSON.stringify(design.openapi, null, 2), 'application/json')}
          >
            Download OpenAPI
          </button>
        )}
      </div>
      {design.openapi && (
        <p className="text-xs text-slate-400">
          Proposed contracts only. Review fields, access rules and deletion policies before implementation.
        </p>
      )}
      {design.diagrams.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {design.diagrams.map((g, i) => (
            <button
              key={g.title}
              aria-pressed={graph === g}
              onClick={() => setChoice(i)}
              className={
                'text-xs px-3 py-2 rounded-lg ' +
                (graph === g ? 'bg-emerald-300 text-slate-950' : 'bg-white/5')
              }
            >
              {g.title}
            </button>
          ))}
        </div>
      )}
      <Diagram key={project.id + graph.title} graph={graph} />
    </section>
  );
}
