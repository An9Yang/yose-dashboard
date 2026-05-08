/* === Specialty charts: Radar (4-axis skill) + Sankey (skill migration) === */

// === Radar ===
function Radar({ axes, series, size = 320, max = 2 }) {
  const cx = size / 2, cy = size / 2;
  const r = size / 2 - 36;
  const N = axes.length;
  const angle = (i) => -Math.PI / 2 + (i / N) * Math.PI * 2;
  const point = (i, v) => [
    cx + Math.cos(angle(i)) * (r * v / max),
    cy + Math.sin(angle(i)) * (r * v / max),
  ];

  const grid = [0.5, 1, 1.5, 2];

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ display: "block" }}>
      {/* concentric polygons */}
      {grid.map((g, gi) => {
        const pts = axes.map((_, i) => {
          const [px, py] = point(i, g);
          return px.toFixed(1) + "," + py.toFixed(1);
        }).join(" ");
        return <polygon key={gi} points={pts} fill="none"
                        stroke="var(--hairline)" strokeWidth="1"
                        strokeDasharray={g === max ? "0" : "2 3"} />;
      })}
      {/* spokes */}
      {axes.map((_, i) => {
        const [px, py] = point(i, max);
        return <line key={i} x1={cx} y1={cy} x2={px} y2={py} stroke="var(--hairline)" strokeWidth="1" />;
      })}
      {/* series polygons */}
      {series.map((s, si) => {
        const pts = axes.map((a, i) => {
          const v = s.values[a] ?? 0;
          const [px, py] = point(i, v);
          return px.toFixed(1) + "," + py.toFixed(1);
        });
        return (
          <g key={si}>
            <polygon points={pts.join(" ")}
                     fill={s.color} fillOpacity="0.14"
                     stroke={s.color} strokeWidth="1.6" strokeLinejoin="round" />
            {pts.map((p, i) => {
              const [x, y] = p.split(",").map(Number);
              return <circle key={i} cx={x} cy={y} r="2.6" fill="white" stroke={s.color} strokeWidth="1.6" />;
            })}
          </g>
        );
      })}
      {/* axis labels */}
      {axes.map((a, i) => {
        const [px, py] = point(i, max + 0.25);
        return (
          <text key={i} x={px} y={py + 4} textAnchor="middle"
                style={{ fontSize: "11px", fill: "var(--fg-2)", fontFamily: "var(--font-sans)" }}>
            {a}
          </text>
        );
      })}
      {/* level labels */}
      {grid.map((g, gi) => {
        const [, py] = point(0, g);
        return (
          <text key={gi} x={cx + 4} y={py - 2}
                style={{ fontSize: "9px", fill: "var(--fg-4)", fontFamily: "var(--font-mono)" }}>
            {g.toFixed(1)}
          </text>
        );
      })}
    </svg>
  );
}

// === Sankey (2-column) ===
function Sankey({ leftLabel, rightLabel, leftNodes, rightNodes, flows, height = 320, width = 680 }) {
  // leftNodes: [{ id, label, color, total }]
  // flows: [{ from, to, value }]
  const PAD = { l: 100, r: 100, t: 22, b: 22 };
  const ih = height - PAD.t - PAD.b;
  const nodeW = 14;
  const gap = 14;

  // compute node heights based on totals
  const lTotal = leftNodes.reduce((s, n) => s + n.total, 0);
  const rTotal = rightNodes.reduce((s, n) => s + n.total, 0);
  const total = Math.max(lTotal, rTotal);
  const usableH = ih - gap * (Math.max(leftNodes.length, rightNodes.length) - 1);

  const lNodes = (() => {
    let y = PAD.t;
    return leftNodes.map(n => {
      const h = (n.total / total) * usableH;
      const node = { ...n, x: PAD.l - nodeW, y, h };
      y += h + gap;
      return node;
    });
  })();
  const rNodes = (() => {
    let y = PAD.t;
    return rightNodes.map(n => {
      const h = (n.total / total) * usableH;
      const node = { ...n, x: width - PAD.r, y, h };
      y += h + gap;
      return node;
    });
  })();

  // flows: track offset within each node
  const lOffset = {}, rOffset = {};
  lNodes.forEach(n => lOffset[n.id] = 0);
  rNodes.forEach(n => rOffset[n.id] = 0);

  const flowPaths = flows.map(f => {
    const src = lNodes.find(n => n.id === f.from);
    const dst = rNodes.find(n => n.id === f.to);
    if (!src || !dst) return null;
    const sh = (f.value / src.total) * src.h;
    const dh = (f.value / dst.total) * dst.h;
    const sy0 = src.y + lOffset[src.id]; lOffset[src.id] += sh;
    const dy0 = dst.y + rOffset[dst.id]; rOffset[dst.id] += dh;
    const x0 = src.x + nodeW;
    const x1 = dst.x;
    const cx0 = x0 + (x1 - x0) * 0.5;
    const cx1 = x1 - (x1 - x0) * 0.5;
    const sy1 = sy0 + sh;
    const dy1 = dy0 + dh;

    const d =
      `M ${x0} ${sy0}
       C ${cx0} ${sy0}, ${cx1} ${dy0}, ${x1} ${dy0}
       L ${x1} ${dy1}
       C ${cx1} ${dy1}, ${cx0} ${sy1}, ${x0} ${sy1} Z`;
    return { ...f, d, src, dst, sy0, dy0, sh, dh };
  }).filter(Boolean);

  const [hover, setHover] = React.useState(null);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" style={{ display: "block" }}>
      {/* col labels */}
      <text x={PAD.l - nodeW - 8} y={14} textAnchor="end"
            style={{fontSize:"10px",fill:"var(--fg-3)",textTransform:"uppercase",letterSpacing:"0.06em"}}>
        {leftLabel}
      </text>
      <text x={width - PAD.r + nodeW + 8} y={14}
            style={{fontSize:"10px",fill:"var(--fg-3)",textTransform:"uppercase",letterSpacing:"0.06em"}}>
        {rightLabel}
      </text>

      {/* flows */}
      {flowPaths.map((f, i) => (
        <path key={i} d={f.d}
              fill={f.from === f.to ? f.src.color : "var(--fg-4)"}
              fillOpacity={hover === i ? 0.5 : (f.from === f.to ? 0.25 : 0.14)}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ cursor: "pointer", transition: "fill-opacity 0.12s" }} />
      ))}

      {/* nodes */}
      {[...lNodes, ...rNodes].map((n, i) => (
        <g key={i}>
          <rect x={n.x} y={n.y} width={nodeW} height={n.h} fill={n.color} rx="2" />
        </g>
      ))}

      {/* labels */}
      {lNodes.map((n, i) => (
        <g key={"l"+i}>
          <text x={n.x - 8} y={n.y + n.h / 2 - 4} textAnchor="end"
                style={{fontSize:"11px",fontFamily:"var(--font-mono)",fill:n.color,fontWeight:600}}>
            {n.label}
          </text>
          <text x={n.x - 8} y={n.y + n.h / 2 + 10} textAnchor="end"
                style={{fontSize:"10px",fontFamily:"var(--font-mono)",fill:"var(--fg-3)"}}>
            {n.total.toFixed(1)}%
          </text>
        </g>
      ))}
      {rNodes.map((n, i) => (
        <g key={"r"+i}>
          <text x={n.x + nodeW + 8} y={n.y + n.h / 2 - 4}
                style={{fontSize:"11px",fontFamily:"var(--font-mono)",fill:n.color,fontWeight:600}}>
            {n.label}
          </text>
          <text x={n.x + nodeW + 8} y={n.y + n.h / 2 + 10}
                style={{fontSize:"10px",fontFamily:"var(--font-mono)",fill:"var(--fg-3)"}}>
            {n.total.toFixed(1)}%
          </text>
        </g>
      ))}

      {/* hovered flow tooltip */}
      {hover !== null && (() => {
        const f = flowPaths[hover];
        const my = (f.sy0 + f.sh / 2 + f.dy0 + f.dh / 2) / 2;
        const mx = (f.src.x + nodeW + f.dst.x) / 2;
        return (
          <g>
            <rect x={mx - 60} y={my - 18} width="120" height="32" rx="4"
                  fill="oklch(0.18 0.01 250)" />
            <text x={mx} y={my - 5} textAnchor="middle"
                  style={{fontSize:"10px",fill:"white",fontFamily:"var(--font-mono)"}}>
              {f.from} → {f.to}
            </text>
            <text x={mx} y={my + 8} textAnchor="middle"
                  style={{fontSize:"11px",fill:"white",fontFamily:"var(--font-mono)",fontWeight:600}}>
              {f.value.toFixed(1)}%
            </text>
          </g>
        );
      })()}
    </svg>
  );
}

window.Radar = Radar;
window.Sankey = Sankey;
