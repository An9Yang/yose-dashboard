/* === Main app shell === */

const NAV = [
  { id: "acquisition", num: "01", name: "用户获取",    en: "Acquisition" },
  { id: "retention",   num: "02", name: "活跃 & 留存", en: "Engagement & Retention" },
  { id: "usage",       num: "03", name: "内容消耗",    en: "Usage & Cost" },
  { id: "monetize",    num: "04", name: "商业化",      en: "Monetization" },
  { id: "skill",       num: "05", name: "AI 使用能力", en: "Skill Level" },
];

const DEFAULT_TWEAKS = /*EDITMODE-BEGIN*/{
  "accent": "#5B7CFA",
  "density": "comfortable",
  "showDemoFlag": true,
  "fontStack": "geist"
}/*EDITMODE-END*/;

const ACCENT_OPTIONS = [
  { hue: 250, hex: "#5B7CFA" },
  { hue: 160, hex: "#3FB28A" },
  { hue: 295, hex: "#9D6FE0" },
  { hue: 60,  hex: "#D9A23A" },
];

function Sidebar({ active, onNav }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">Y</div>
        <div className="brand-name">Yose</div>
        <div className="brand-sub">v0.4</div>
      </div>
      <div className="nav-section">看板</div>
      {NAV.map(n => (
        <div key={n.id} className={"nav-item" + (active === n.id ? " active" : "")}
             onClick={() => onNav(n.id)}>
          <span className="ix">{n.num}</span>
          <span>{n.name}</span>
          <span className="pip">{n.en.split(" ")[0].slice(0, 3).toUpperCase()}</span>
        </div>
      ))}

      <div className="nav-section">数据源</div>
      <div className="nav-item">
        <span className="ix">·</span>
        <span style={{ fontSize: 12 }}>事件流</span>
        <span className="pip">live</span>
      </div>
      <div className="nav-item">
        <span className="ix">·</span>
        <span style={{ fontSize: 12 }}>数仓 / DWH</span>
        <span className="pip">5min</span>
      </div>

      <div className="sidebar-foot">
        <span className="dot"></span>
        实时同步 · 12s 前
      </div>
    </aside>
  );
}

function TopBar({ active, gran, setGran, onTweaksToggle }) {
  const cur = NAV.find(n => n.id === active);
  return (
    <div className="topbar">
      <div className="crumb">
        <span>Yose</span>
        <span className="sep">/</span>
        <span>看板</span>
        <span className="sep">/</span>
        <span style={{ color: "var(--fg)", fontWeight: 500 }}>{cur?.name}</span>
      </div>
      <div className="spacer"></div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 11, color: "var(--fg-3)" }}>时间粒度</span>
        <Segmented options={GRANULARITIES} value={gran} onChange={setGran} />
      </div>
      <button className="btn">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        近 30 天
      </button>
      <button className="btn">↓ 导出</button>
    </div>
  );
}

function App() {
  const [active, setActive] = React.useState("acquisition");
  const [gran, setGran] = React.useState("1d");
  const tooltip = useTooltip();

  // Tweaks integration
  const tweaksHook = window.useTweaks ? window.useTweaks(DEFAULT_TWEAKS) : [DEFAULT_TWEAKS, () => {}];
  const t = tweaksHook[0];
  const setTweak = tweaksHook[1];

  // apply accent CSS variable globally
  React.useEffect(() => {
    const opt = ACCENT_OPTIONS.find(o => o.hex === t.accent) || ACCENT_OPTIONS[0];
    const h = opt.hue;
    document.documentElement.style.setProperty("--blue", `oklch(0.58 0.18 ${h})`);
    document.documentElement.style.setProperty("--blue-soft", `oklch(0.94 0.04 ${h})`);
    document.documentElement.style.setProperty("--c1", `oklch(0.58 0.18 ${h})`);
  }, [t.accent]);

  React.useEffect(() => {
    const fonts = {
      geist:  "Geist, Söhne, -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
      jakarta: "'Plus Jakarta Sans', system-ui, sans-serif",
      ibm:    "'IBM Plex Sans', system-ui, sans-serif",
    };
    document.documentElement.style.setProperty("--font-sans", fonts[t.fontStack] || fonts.geist);
  }, [t.fontStack]);

  // density
  React.useEffect(() => {
    document.documentElement.style.setProperty("--card-pad", t.density === "compact" ? "12px" : "16px");
  }, [t.density]);

  const renderPage = () => {
    switch (active) {
      case "acquisition": return <PageAcquisition gran={gran} setGran={setGran} tooltip={tooltip} />;
      case "retention":   return <PageRetention   gran={gran} setGran={setGran} tooltip={tooltip} />;
      case "usage":       return <PageUsage       gran={gran} setGran={setGran} tooltip={tooltip} />;
      case "monetize":    return <PageMonetization gran={gran} setGran={setGran} tooltip={tooltip} />;
      case "skill":       return <PageSkill       tooltip={tooltip} />;
      default:            return null;
    }
  };

  return (
    <>
      <div className="app">
        <Sidebar active={active} onNav={setActive} />
        <main>
          <TopBar active={active} gran={gran} setGran={setGran} />
          {renderPage()}
        </main>
      </div>

      {tooltip.node}
      {t.showDemoFlag && <div className="demo-flag">demo data · seed 20260508</div>}

      {window.TweaksPanel && (
        <window.TweaksPanel title="Tweaks">
          <window.TweakSection label="主题">
            <window.TweakColor
              label="强调色"
              value={t.accent}
              options={ACCENT_OPTIONS.map(o => o.hex)}
              onChange={v => setTweak("accent", v)} />
            <window.TweakRadio
              label="字体"
              value={t.fontStack}
              options={[
                { value: "geist",   label: "Geist" },
                { value: "jakarta", label: "Jakarta" },
                { value: "ibm",     label: "IBM Plex" },
              ]}
              onChange={v => setTweak("fontStack", v)} />
            <window.TweakRadio
              label="密度"
              value={t.density}
              options={[
                { value: "compact",     label: "紧凑" },
                { value: "comfortable", label: "宽松" },
              ]}
              onChange={v => setTweak("density", v)} />
          </window.TweakSection>
          <window.TweakSection label="显示">
            <window.TweakToggle label="Demo 数据标记" value={t.showDemoFlag} onChange={v => setTweak("showDemoFlag", v)} />
          </window.TweakSection>
          <window.TweakSection label="跳转看板">
            <window.TweakButton label="01 用户获取"      onClick={() => setActive("acquisition")} />
            <window.TweakButton label="02 活跃 & 留存"    onClick={() => setActive("retention")} />
            <window.TweakButton label="03 内容消耗"       onClick={() => setActive("usage")} />
            <window.TweakButton label="04 商业化"           onClick={() => setActive("monetize")} />
            <window.TweakButton label="05 AI 使用能力"    onClick={() => setActive("skill")} />
          </window.TweakSection>
        </window.TweaksPanel>
      )}
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
