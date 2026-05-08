/* === Page 2: 活跃 & 留存 === */

function PageRetention({ gran, setGran, tooltip }) {
  const D = window.Data;
  const xLabels = Array.from({ length: 60 }, (_, i) => dayLabel(i, 60));
  const hourXLabels = Array.from({ length: 24 }, (_, i) => hourLabel(i));

  const last = arr => arr[arr.length - 1];
  const todayDAU = Math.round(last(D.dau));
  const todayMAU = Math.round(last(D.mau));
  const stickiness = (todayDAU / todayMAU) * 100;

  const cohortColor = (v) => {
    if (v == null) return "var(--bg-2)";
    const t = Math.min(1, v / 80);
    // gradient blue: oklch lightness from 0.96 → 0.45
    const L = 0.96 - t * 0.45;
    const C = 0.04 + t * 0.14;
    return `oklch(${L.toFixed(3)} ${C.toFixed(3)} 250)`;
  };

  const heatColor = (v) => {
    if (v == null) return "var(--bg-2)";
    const t = Math.min(1, v / 45);
    const L = 0.96 - t * 0.42;
    const C = 0.04 + t * 0.14;
    return `oklch(${L.toFixed(3)} ${C.toFixed(3)} 250)`;
  };

  // build retention trend by point
  const retentionTrend = ["D1", "D3", "D7", "D14", "D30"].map((p, pi) => ({
    name: p,
    color: ["var(--c1)","var(--c2)","var(--c3)","var(--c4)","var(--c5)"][pi],
    data: D.cohort.map(c => c.values[pi]).filter(v => v != null),
  }));
  const retentionXLabels = D.cohort.map(c => c.cohort.replace("2026-", ""));

  const [hourMode, setHourMode] = React.useState(true);

  return (
    <div className="page" data-screen-label="02 活跃留存">
      <div className="page-head">
        <h2 className="page-title">活跃 & 留存 · Engagement & Retention</h2>
        <p className="page-sub">DAU / MAU 总览、Cohort 留存矩阵、新用户行为路径与典型付费用户旅程。</p>
      </div>

      <div className="grid cols-4" style={{ marginBottom: 14 }}>
        <KPI label="DAU"        value={fmt(todayDAU)}     delta={3.2} spark={D.dau.slice(-30)} />
        <KPI label="MAU"        value={fmt(todayMAU)}     delta={1.8} spark={D.mau.slice(-30)} sparkColor="var(--violet)" />
        <KPI label="DAU / MAU"  value={stickiness.toFixed(1)} suffix="%" delta={0.6} sub="粘性指数" />
        <KPI label="平均会话时长" value="14:38"             suffix="" delta={2.1} sub="min:sec / 用户 · 日" />
      </div>

      {/* DAU + MAU trend */}
      <Card title="2.1 活跃曲线"
            sub="DAU + MAU 同图对比 · 支持小时级下钻"
            actions={
              <Segmented options={[{value:"hour",label:"小时"},{value:"day",label:"日"}]}
                         value={hourMode ? "hour" : "day"}
                         onChange={v => setHourMode(v === "hour")} />
            }
            style={{ marginBottom: 14 }}>
        {hourMode ? (
          <>
            <div style={{ fontSize: 11, color: "var(--fg-3)", marginBottom: 6 }}>
              今日 24 小时活跃用户分布 · <span className="num" style={{color:"var(--fg)"}}>峰值 14:00 · {fmt(Math.max(...D.hourlyDAU))}</span>
            </div>
            <LineChart series={[{ name: "DAU (h)", data: D.hourlyDAU, color: "var(--blue)" }]}
                       xLabels={hourXLabels} tooltip={tooltip} height={240} />
          </>
        ) : (
          <>
            <Legend items={[{name:"DAU",color:"var(--blue)"},{name:"MAU (右轴)",color:"var(--violet)"}]} />
            <LineChart series={[
                { name: "DAU", data: D.dau, color: "var(--blue)" },
                { name: "MAU", data: D.mau.map(v => v / 8), color: "var(--violet)" }, // scaled for shared axis
              ]}
              xLabels={xLabels} tooltip={tooltip} height={240} />
          </>
        )}
      </Card>

      {/* Cohort matrix */}
      <Card title="2.2 留存率 · Cohort 矩阵"
            sub="按注册周横向对比 · D1 / D3 / D7 / D14 / D30"
            actions={<span className="chip">8 weeks</span>}
            style={{ marginBottom: 14 }}>
        <Heatmap rows={D.cohort.map(c => ({ label: `${c.cohort} · ${fmt(c.size)}` }))}
                 cols={["D1", "D3", "D7", "D14", "D30"]}
                 getValue={(r, i) => D.cohort[r].values[i]}
                 colorFor={cohortColor}
                 cellH={30}
                 valueFmt={v => v.toFixed(1) + "%"}
                 labelW={170} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--hairline)", fontSize: 11, color: "var(--fg-3)" }}>
          <span>· 后两周 cohort 数据未到期，标记为「—」</span>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            低
            <span style={{ display: "flex", gap: 1 }}>
              {[10, 25, 40, 55, 70, 85].map(v => <span key={v} style={{ width: 18, height: 8, background: cohortColor(v) }}></span>)}
            </span>
            高
          </span>
        </div>
      </Card>

      {/* Retention trend by point */}
      <Card title="留存趋势（按观察点）"
            sub="不同 cohort 在 D1 / D3 / D7 / D14 / D30 的横向走势"
            style={{ marginBottom: 14 }}>
        <Legend items={retentionTrend.map(s => ({ name: s.name, color: s.color }))} />
        <LineChart series={retentionTrend} xLabels={retentionXLabels} tooltip={tooltip} height={200} yFmt={v => v.toFixed(0) + "%"} />
      </Card>

      {/* New user behavior heatmap */}
      <Card title="2.3 新用户行为 · 前 3 对话窗口 × 前 5 轮"
            sub="使用场景占比（%）· 用于识别核心诉求与首次体验路径"
            style={{ marginBottom: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "70px repeat(6, 1fr)", gap: 4, marginTop: 4 }}>
          <div></div>
          {D.newUserBehavior.scenarios.map((s, i) => (
            <div key={i} style={{ fontSize: 10, color: "var(--fg-3)", textAlign: "center", padding: "4px 2px", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              {s}
            </div>
          ))}
          {[1,2,3].map(w => (
            <React.Fragment key={w}>
              {[1,2,3,4,5].map(t => {
                const row = D.newUserBehavior.matrix.find(m => m.window === w && m.turn === t);
                return (
                  <React.Fragment key={`${w}-${t}`}>
                    <div style={{ fontSize: 11, color: "var(--fg-2)", padding: "8px 4px", display: "flex", alignItems: "center" }}>
                      <span className="num" style={{ color: "var(--fg-3)" }}>W{w}·T{t}</span>
                    </div>
                    {row.values.map((v, vi) => (
                      <div key={vi} style={{
                        background: heatColor(v),
                        color: v > 25 ? "white" : "var(--fg)",
                        textAlign: "center",
                        padding: "8px 4px",
                        borderRadius: 4,
                        fontFamily: "var(--font-mono)",
                        fontSize: 11,
                      }}>{v.toFixed(1)}</div>
                    ))}
                  </React.Fragment>
                );
              })}
              {w !== 3 && <div style={{ gridColumn: "1 / -1", height: 4 }}></div>}
            </React.Fragment>
          ))}
        </div>
        <div style={{ marginTop: 12, fontSize: 11, color: "var(--fg-3)", padding: "8px 10px", background: "var(--panel-2)", borderRadius: 6 }}>
          观察：W1 用户高度集中在「代码生成 / 调试」场景（&gt;40%），到 W3 时分布趋于均匀，「数据分析」「翻译」涨幅最大。
        </div>
      </Card>

      {/* Payer journey */}
      <Card title="付费用户行为时间轴"
            sub="单个 Pro 用户从访问 → 触达付费墙 → 首次付费 → 高频对话窗口的全链路"
            actions={<button className="btn">切换用户 →</button>}>
        <div style={{ position: "relative", paddingLeft: 18, marginTop: 8 }}>
          <div style={{ position: "absolute", left: 6, top: 6, bottom: 6, width: 1, background: "var(--border)" }}></div>
          {D.payerJourney.map((j, i) => {
            const isPay = j.evt.includes("付费") && !j.evt.includes("付费后");
            const isPaywall = j.evt.includes("付费墙") || j.evt.includes("Free");
            return (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "120px 16px 1fr 180px", gap: 12, padding: "9px 0", borderBottom: i < D.payerJourney.length - 1 ? "1px dashed var(--hairline)" : "none", alignItems: "center" }}>
                <div className="num" style={{ fontSize: 11, color: "var(--fg-3)" }}>{j.t}</div>
                <div style={{ position: "relative" }}>
                  <span style={{
                    position: "absolute", left: -18, top: "50%", transform: "translateY(-50%)",
                    width: 11, height: 11, borderRadius: "50%",
                    background: isPay ? "var(--green)" : isPaywall ? "var(--amber)" : "var(--blue)",
                    border: "2px solid var(--bg)",
                    boxShadow: "0 0 0 1px var(--border)",
                  }}></span>
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "var(--fg)" }}>{j.evt}</div>
                  <div style={{ fontSize: 11, color: "var(--fg-3)", marginTop: 1 }}>{j.desc}</div>
                </div>
                <div>
                  {j.scene && <span className="chip"><span className="swatch" style={{ background: "var(--violet)" }}></span>{j.scene}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

window.PageRetention = PageRetention;
