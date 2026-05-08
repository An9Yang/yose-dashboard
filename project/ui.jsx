/* === Shared UI primitives === */

const Card = ({ title, sub, actions, children, className = "", style }) => (
  <div className={"card " + className} style={style}>
    {(title || actions) && (
      <div className="card-head">
        <div>
          {title && <h3 className="card-title">{title}</h3>}
          {sub && <p className="card-sub">{sub}</p>}
        </div>
        {actions && <div className="card-actions">{actions}</div>}
      </div>
    )}
    {children}
  </div>
);

const Segmented = ({ options, value, onChange, mono = true }) => (
  <div className="seg">
    {options.map(o => (
      <button key={o.value ?? o} className={(value === (o.value ?? o)) ? "on" : ""}
              onClick={() => onChange(o.value ?? o)}
              style={mono ? {} : { fontFamily: "var(--font-sans)" }}>
        {o.label ?? o}
      </button>
    ))}
  </div>
);

const Delta = ({ value, suffix = "%", invert = false }) => {
  const cls = value > 0 ? (invert ? "down" : "up") : value < 0 ? (invert ? "up" : "down") : "flat";
  const sign = value > 0 ? "+" : "";
  const arrow = value > 0 ? "▲" : value < 0 ? "▼" : "·";
  return <span className={"delta " + cls}>{arrow} {sign}{value.toFixed(1)}{suffix}</span>;
};

const KPI = ({ label, value, sub, delta, spark, sparkColor, suffix }) => (
  <div className="kpi">
    {spark && <Sparkline data={spark} color={sparkColor || "var(--blue)"} />}
    <div className="kpi-label">{label}</div>
    <div className="kpi-value">{value}{suffix && <span style={{fontSize:14,color:"var(--fg-3)",marginLeft:3}}>{suffix}</span>}</div>
    <div className="kpi-foot">
      {delta !== undefined && <Delta value={delta} />}
      {sub && <span style={{ color: "var(--fg-3)" }}>{sub}</span>}
    </div>
  </div>
);

const Legend = ({ items }) => (
  <div className="legend">
    {items.map((it, i) => (
      <span key={i} className="li">
        <span className="swatch" style={{ background: it.color }}></span>
        {it.name}
        {it.value !== undefined && <span className="num" style={{color:"var(--fg-3)"}}>· {it.value}</span>}
      </span>
    ))}
  </div>
);

// Granularity options used app-wide
const GRANULARITIES = [
  { value: "1h", label: "小时" },
  { value: "1d", label: "日" },
  { value: "3d", label: "3日" },
  { value: "7d", label: "7日" },
  { value: "1mo", label: "月" },
  { value: "custom", label: "自定义" },
];

const granLabel = (g) => GRANULARITIES.find(x => x.value === g)?.label ?? g;

// generate date labels (last N days)
const dayLabel = (offsetFromEnd, total = 60) => {
  const d = new Date(2026, 4, 8); // May 8, 2026
  d.setDate(d.getDate() - (total - 1 - offsetFromEnd));
  return `${d.getMonth() + 1}/${d.getDate()}`;
};

const hourLabel = (h) => h.toString().padStart(2, "0") + ":00";

window.Card = Card;
window.Segmented = Segmented;
window.Delta = Delta;
window.KPI = KPI;
window.Legend = Legend;
window.GRANULARITIES = GRANULARITIES;
window.granLabel = granLabel;
window.dayLabel = dayLabel;
window.hourLabel = hourLabel;
