/* === Reusable SVG chart components for Yose Dashboard === */

const fmt = (n, opts = {}) => {
  if (n === null || n === undefined) return "—";
  const abs = Math.abs(n);
  if (opts.pct) return n.toFixed(opts.d ?? 1) + "%";
  if (opts.money) return "$" + (abs >= 1e6 ? (n/1e6).toFixed(1)+"M" : abs >= 1e3 ? (n/1e3).toFixed(1)+"k" : n.toFixed(0));
  if (abs >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (abs >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (abs >= 1e3) return (n / 1e3).toFixed(abs >= 1e4 ? 1 : 2) + "k";
  if (abs >= 100) return Math.round(n).toString();
  return n.toFixed(opts.d ?? 0);
};

// Round a max value up to a "nice" number for clean axis ticks
const niceMax = (v) => {
  if (v <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / exp;
  let nf;
  if (f <= 1)      nf = 1;
  else if (f <= 2) nf = 2;
  else if (f <= 2.5) nf = 2.5;
  else if (f <= 5) nf = 5;
  else             nf = 10;
  return nf * exp;
};

// Tooltip singleton
const useTooltip = () => {
  const [tip, setTip] = React.useState(null);
  const node = (
    <div className={"tooltip" + (tip ? " show" : "")}
         style={tip ? { left: tip.x, top: tip.y } : {}}>
      {tip?.content}
    </div>
  );
  return { tip, setTip, node };
};

// === Sparkline ===
function Sparkline({ data, color = "var(--blue)", w = 60, h = 22, fill = true }) {
  if (!data?.length) return null;
  const min = Math.min(...data), max = Math.max(...data);
  const span = max - min || 1;
  const dx = w / (data.length - 1);
  const pts = data.map((v, i) => [i * dx, h - 2 - ((v - min) / span) * (h - 4)]);
  const d = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const a = `${d} L${w} ${h} L0 ${h} Z`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="kpi-spark">
      {fill && <path d={a} fill={color} fillOpacity="0.08" />}
      <path d={d} stroke={color} strokeWidth="1.5" fill="none" />
    </svg>
  );
}

// === Line / Area chart ===
function LineChart({ series, height = 220, yFmt = fmt, xLabels, showGrid = true, smooth = true, areaOpacity = 0.10, tooltip }) {
  const W = 720, H = height;
  const PAD = { l: 44, r: 14, t: 14, b: 28 };
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const all = series.flatMap(s => s.data);
  const min = 0;
  const max = niceMax(Math.max(...all) * 1.05);
  const n = series[0].data.length;
  const dx = iw / (n - 1);
  const x = i => PAD.l + i * dx;
  const y = v => PAD.t + ih - ((v - min) / (max - min)) * ih;

  const pathFor = (data) => {
    if (!smooth) return data.map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v)).join(" ");
    let d = `M ${x(0)} ${y(data[0])}`;
    for (let i = 1; i < data.length; i++) {
      const x0 = x(i - 1), y0 = y(data[i - 1]);
      const x1 = x(i),     y1 = y(data[i]);
      const cx = (x0 + x1) / 2;
      d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
    }
    return d;
  };
  const areaFor = (data) => `${pathFor(data)} L ${x(n-1)} ${PAD.t + ih} L ${x(0)} ${PAD.t + ih} Z`;

  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => min + (max - min) * (i / ticks));

  const [hover, setHover] = React.useState(null);

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    // Convert DOM px to SVG viewBox coords (chart uses preserveAspectRatio="none")
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.max(0, Math.min(n - 1, Math.round((px - PAD.l) / dx)));
    setHover(i);
    if (tooltip) {
      tooltip.setTip({
        x: e.clientX,
        y: e.clientY,
        content: (
          <>
            <div style={{ marginBottom: 4, color: "oklch(0.78 0.005 250)" }}>
              {xLabels?.[i] ?? `t=${i}`}
            </div>
            {series.map((s, k) => (
              <div className="row" key={k}>
                <span className="swatch" style={{ background: s.color }}></span>
                <span className="lbl">{s.name}</span>
                <span style={{ marginLeft: 12 }}>{yFmt(s.data[i])}</span>
              </div>
            ))}
          </>
        ),
      });
    }
  };
  const onLeave = () => { setHover(null); tooltip?.setTip(null); };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="none"
         onMouseMove={onMove} onMouseLeave={onLeave}
         style={{ display: "block" }}>
      {showGrid && yTicks.map((t, i) => (
        <g key={i}>
          <line className="grid-line" x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} />
          <text className="axis-text" x={PAD.l - 8} y={y(t) + 3} textAnchor="end">{yFmt(t)}</text>
        </g>
      ))}
      {xLabels && xLabels.map((lbl, i) => {
        if (i % Math.ceil(n / 8) !== 0) return null;
        return <text key={i} className="axis-text" x={x(i)} y={H - PAD.b + 16} textAnchor="middle">{lbl}</text>;
      })}
      {series.map((s, k) => (
        <g key={k}>
          {s.area !== false && <path d={areaFor(s.data)} fill={s.color} fillOpacity={areaOpacity} />}
          <path d={pathFor(s.data)} stroke={s.color} strokeWidth="1.75" fill="none" strokeLinecap="round" />
        </g>
      ))}
      {hover !== null && (
        <g>
          <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={PAD.t + ih} stroke="var(--fg-4)" strokeDasharray="3 3" />
          {series.map((s, k) => (
            <circle key={k} cx={x(hover)} cy={y(s.data[hover])} r="3.5" fill="white" stroke={s.color} strokeWidth="2" />
          ))}
        </g>
      )}
    </svg>
  );
}

// === Bar chart (vertical or horizontal) ===
function BarChart({ data, height = 220, color = "var(--blue)", horizontal = false, showLabels = true, fmt: fn = fmt, valFmt }) {
  const W = horizontal ? 520 : 720;
  const H = height;
  const PAD = horizontal ? { l: 130, r: 50, t: 8, b: 14 } : { l: 44, r: 14, t: 14, b: 28 };
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const max = niceMax(Math.max(...data.map(d => d.value)) * 1.05);
  if (horizontal) {
    const bh = ih / data.length;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block" }}>
        {data.map((d, i) => {
          const yp = PAD.t + i * bh + bh * 0.18;
          const bw = (d.value / max) * iw;
          const c = d.color || color;
          return (
            <g key={i}>
              <text className="axis-text" x={PAD.l - 10} y={yp + bh * 0.4} textAnchor="end" fill="var(--fg-2)" style={{fontSize:"11px",fontFamily:"var(--font-sans)"}}>
                {d.name}
              </text>
              <rect x={PAD.l} y={yp} width={bw} height={bh * 0.64} fill={c} rx="3" />
              <text className="axis-text" x={PAD.l + bw + 6} y={yp + bh * 0.4 + 3} fill="var(--fg-2)">
                {valFmt ? valFmt(d.value) : fn(d.value)}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }
  const bw = iw / data.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block" }}>
      {[0,0.25,0.5,0.75,1].map(t => {
        const v = max * (1 - t);
        return <g key={t}>
          <line className="grid-line" x1={PAD.l} x2={W-PAD.r} y1={PAD.t + ih * t} y2={PAD.t + ih * t} />
          <text className="axis-text" x={PAD.l - 8} y={PAD.t + ih * t + 3} textAnchor="end">{fn(v)}</text>
        </g>;
      })}
      {data.map((d, i) => {
        const xp = PAD.l + i * bw + bw * 0.18;
        const bbw = bw * 0.64;
        const bhp = (d.value / max) * ih;
        const yp = PAD.t + ih - bhp;
        const c = d.color || color;
        return <g key={i}>
          <rect x={xp} y={yp} width={bbw} height={bhp} fill={c} rx="3" />
          {showLabels && <text className="axis-text" x={xp + bbw/2} y={H - PAD.b + 14} textAnchor="middle">{d.name}</text>}
        </g>;
      })}
    </svg>
  );
}

// === Donut ===
function Donut({ data, size = 180, thickness = 22, centerLabel, centerValue }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const cx = size / 2, cy = size / 2;
  const r = size / 2 - 4;
  const ri = r - thickness;
  let acc = 0;
  const palette = ["var(--c1)","var(--c2)","var(--c3)","var(--c4)","var(--c5)","var(--c6)"];
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
      {data.map((d, i) => {
        const frac = d.value / total;
        const a0 = acc * Math.PI * 2 - Math.PI / 2;
        const a1 = (acc + frac) * Math.PI * 2 - Math.PI / 2;
        acc += frac;
        const large = frac > 0.5 ? 1 : 0;
        const x0 = cx + Math.cos(a0) * r, y0 = cy + Math.sin(a0) * r;
        const x1 = cx + Math.cos(a1) * r, y1 = cy + Math.sin(a1) * r;
        const x2 = cx + Math.cos(a1) * ri, y2 = cy + Math.sin(a1) * ri;
        const x3 = cx + Math.cos(a0) * ri, y3 = cy + Math.sin(a0) * ri;
        const c = d.color || palette[i % palette.length];
        return (
          <path key={i}
                d={`M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} L ${x2} ${y2} A ${ri} ${ri} 0 ${large} 0 ${x3} ${y3} Z`}
                fill={c} stroke="white" strokeWidth="1.5" />
        );
      })}
      {centerValue && <text x={cx} y={cy - 2} textAnchor="middle" style={{fontFamily:"var(--font-mono)",fontSize:"22px",fill:"var(--fg)",letterSpacing:"-0.02em"}}>{centerValue}</text>}
      {centerLabel && <text x={cx} y={cy + 14} textAnchor="middle" style={{fontFamily:"var(--font-sans)",fontSize:"10px",fill:"var(--fg-3)",textTransform:"uppercase",letterSpacing:"0.06em"}}>{centerLabel}</text>}
    </svg>
  );
}

// === Heatmap ===
function Heatmap({ rows, cols, values, getValue, colorFor, cellH = 28, labelW = 120, valueFmt = v => v, onCell }) {
  const W = labelW + cols.length * 70 + 30;
  const H = 28 + rows.length * cellH;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block" }}>
      {cols.map((c, i) => (
        <text key={i} className="axis-text" x={labelW + i * 70 + 35} y={18} textAnchor="middle">{c}</text>
      ))}
      {rows.map((row, r) => (
        <g key={r}>
          <text className="axis-text" x={labelW - 8} y={28 + r * cellH + cellH * 0.6} textAnchor="end" style={{fontFamily:"var(--font-sans)",fontSize:"11px",fill:"var(--fg-2)"}}>
            {row.label}
          </text>
          {cols.map((c, i) => {
            const v = getValue(r, i);
            const fill = v == null ? "var(--bg-2)" : colorFor(v);
            const txt = v == null ? "—" : valueFmt(v);
            return (
              <g key={i}>
                <rect x={labelW + i * 70 + 4} y={28 + r * cellH + 2} width="62" height={cellH - 4}
                      fill={fill} rx="4" stroke="white" strokeWidth="1" />
                <text x={labelW + i * 70 + 35} y={28 + r * cellH + cellH * 0.6}
                      textAnchor="middle"
                      style={{fontFamily:"var(--font-mono)",fontSize:"11px",fill: v == null ? "var(--fg-4)" : (v > 50 ? "white" : "var(--fg)")}}>
                  {txt}
                </text>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

// === Funnel ===
function Funnel({ steps, color = "var(--blue)" }) {
  const max = steps[0].value;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {steps.map((s, i) => {
        const pct = s.value / max;
        const conv = i === 0 ? 100 : (s.value / steps[i - 1].value) * 100;
        return (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "160px 1fr 100px 80px", alignItems: "center", gap: 12, padding: "8px 0" }}>
            <div style={{ fontSize: 12, color: "var(--fg-2)" }}>{s.label}</div>
            <div style={{ height: 26, background: "var(--bg-2)", borderRadius: 4, position: "relative", overflow: "hidden" }}>
              <div style={{
                position: "absolute", inset: 0,
                width: (pct * 100) + "%",
                background: `linear-gradient(90deg, ${color}, ${color === "var(--blue)" ? "oklch(0.55 0.18 250 / 0.7)" : color})`,
                opacity: 0.85,
                borderRadius: 4,
                display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 10,
                color: "white", fontSize: 11, fontFamily: "var(--font-mono)",
              }}>
                {pct >= 0.18 && fmt(s.value)}
              </div>
              {pct < 0.18 && (
                <div style={{ position: "absolute", left: pct * 100 + "%", top: 0, bottom: 0, display: "flex", alignItems: "center", paddingLeft: 8, fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--fg-2)" }}>
                  {fmt(s.value)}
                </div>
              )}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-2)" }}>
              {(pct * 100).toFixed(1)}% <span style={{color:"var(--fg-4)"}}>/ 总</span>
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: i === 0 ? "var(--fg-4)" : conv >= 70 ? "var(--green)" : conv >= 30 ? "var(--amber)" : "var(--red)" }}>
              {i === 0 ? "—" : (conv.toFixed(1) + "% ↓")}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// === Stacked Area === (for skill trend)
function StackedArea({ data, keys, colors, height = 220, xKey = "w", yMax = 100, yFmt = v => v + "%" }) {
  const W = 720, H = height;
  const PAD = { l: 44, r: 14, t: 14, b: 28 };
  const iw = W - PAD.l - PAD.r, ih = H - PAD.t - PAD.b;
  const n = data.length;
  const dx = iw / (n - 1);
  const x = i => PAD.l + i * dx;
  const y = v => PAD.t + ih - (v / yMax) * ih;

  // build cumulative
  const cum = data.map(d => {
    let acc = 0;
    return keys.map(k => { acc += d[k]; return acc; });
  });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block" }}>
      {[0, 0.25, 0.5, 0.75, 1].map(t => (
        <g key={t}>
          <line className="grid-line" x1={PAD.l} x2={W - PAD.r} y1={PAD.t + ih * t} y2={PAD.t + ih * t} />
          <text className="axis-text" x={PAD.l - 8} y={PAD.t + ih * t + 3} textAnchor="end">{yFmt(yMax * (1 - t))}</text>
        </g>
      ))}
      {keys.map((k, ki) => {
        const top = cum.map(c => c[ki]);
        const bot = ki === 0 ? data.map(() => 0) : cum.map(c => c[ki - 1]);
        const d = top.map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v)).join(" ")
                + " " + bot.map((v, i) => "L" + x(n - 1 - i) + " " + y(bot[n - 1 - i])).join(" ") + " Z";
        return <path key={k} d={d} fill={colors[ki]} opacity="0.85" />;
      })}
      {data.map((d, i) => i % 2 === 0 && (
        <text key={i} className="axis-text" x={x(i)} y={H - PAD.b + 16} textAnchor="middle">{d[xKey]}</text>
      ))}
    </svg>
  );
}

window.fmt = fmt;
window.niceMax = niceMax;
window.useTooltip = useTooltip;
window.Sparkline = Sparkline;
window.LineChart = LineChart;
window.BarChart = BarChart;
window.Donut = Donut;
window.Heatmap = Heatmap;
window.Funnel = Funnel;
window.StackedArea = StackedArea;
