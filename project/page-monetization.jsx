/* === Page 4: 商业化 (Monetization) === */

function PageMonetization({ gran, setGran, tooltip }) {
  const D = window.Data;
  const xLabels = Array.from({ length: 60 }, (_, i) => dayLabel(i, 60));
  const sum = a => a.reduce((s, v) => s + v, 0);
  const last = a => a[a.length - 1];

  const totalPay = Math.round(sum(D.firstPay));
  const totalSign = sum(D.signups);
  const overallRate = (totalPay / totalSign) * 100;
  const arpu = (totalPay * 19.4) / totalSign;
  const refundRate = 4.2;
  const chargebackRate = 0.31;

  const heatColor = (v) => {
    if (v == null) return "var(--bg-2)";
    const t = Math.min(1, v / 80);
    const L = 0.96 - t * 0.42;
    const C = 0.04 + t * 0.14;
    return `oklch(${L.toFixed(3)} ${C.toFixed(3)} 250)`;
  };

  return (
    <div className="page" data-screen-label="04 商业化">
      <div className="page-head">
        <h2 className="page-title">商业化 · Monetization</h2>
        <p className="page-sub">付费转化、复购与续费、退款与拒付的全链路分析。</p>
      </div>

      <div className="grid cols-5" style={{ marginBottom: 14 }}>
        <KPI label="付费总单量"     value={fmt(totalPay)}        delta={5.6} spark={D.firstPay.slice(-30)} />
        <KPI label="付费转化率"      value={overallRate.toFixed(2)} suffix="%" delta={0.4} spark={D.firstPay.slice(-30)} sparkColor="var(--green)" />
        <KPI label="ARPU"           value={"$" + arpu.toFixed(2)} delta={1.8} sub="per signup" />
        <KPI label="退款率"          value={refundRate.toFixed(1)} suffix="%" delta={-0.3} sparkColor="var(--red)" />
        <KPI label="拒付率"          value={chargebackRate.toFixed(2)} suffix="%" delta={0.02} sub="Chargeback" />
      </div>

      {/* Pay trend */}
      <Card title="4.1 付费转化曲线"
            sub="首次付费量 + 整体转化率 (近 60 日)"
            actions={<Segmented options={GRANULARITIES.slice(1, 5)} value={gran} onChange={setGran} />}
            style={{ marginBottom: 14 }}>
        <Legend items={[
          { name: "首次付费量", color: "var(--green)" },
          { name: "Pro 升级量", color: "var(--violet)" }
        ]} />
        <LineChart series={[
          { name: "首次付费", data: D.firstPay, color: "var(--green)" },
          { name: "Pro 升级", data: D.proPay,  color: "var(--violet)" },
        ]} xLabels={xLabels} tooltip={tooltip} height={220} />
      </Card>

      {/* Platform comparison */}
      <div className="grid cols-2" style={{ marginBottom: 14 }}>
        <Card title="不同端付费率对比" sub="Web · iOS · Android">
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginTop: 4 }}>
            {D.paymentByPlatform.map((p, i) => {
              const max = Math.max(...D.paymentByPlatform.map(x => x.rate));
              const c = ["var(--c1)","var(--c2)","var(--c3)"][i];
              return (
                <div key={i}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                    <span style={{ color: "var(--fg-2)" }}>{p.platform} <span style={{ color: "var(--fg-4)", marginLeft: 6, fontFamily: "var(--font-mono)", fontSize: 10 }}>{fmt(p.users)} 用户</span></span>
                    <span><span className="num" style={{ color: "var(--fg)" }}>{p.rate.toFixed(1)}%</span> <span style={{ color: "var(--fg-3)", fontSize: 10 }}>· ARPU ${p.arpu.toFixed(1)}</span></span>
                  </div>
                  <div style={{ height: 10, background: "var(--bg-2)", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ width: (p.rate / max * 100) + "%", height: "100%", background: c, opacity: 0.9, borderRadius: 4 }}></div>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 12, fontSize: 11, color: "var(--fg-3)", padding: "8px 10px", background: "var(--panel-2)", borderRadius: 6 }}>
            观察：iOS 端付费率与 ARPU 均最高，但用户量仅 Web 的 36%；Android 端付费率最低，需要排查支付链路体验。
          </div>
        </Card>

        <Card title="4.2 升降级比例 · Upsell / Downsell"
              sub="本月 · 已订阅用户的状态变化">
          <div style={{ position: "relative", padding: "20px 0 8px" }}>
            <div style={{ display: "flex", height: 36, borderRadius: 6, overflow: "hidden", border: "1px solid var(--hairline)" }}>
              {[
                { key: "upgrade",   label: "升级",       value: D.upDownsell.upgrade,   color: "var(--green)" },
                { key: "stay",      label: "续订（同档）", value: D.upDownsell.stay,      color: "var(--blue)" },
                { key: "downgrade", label: "降级",       value: D.upDownsell.downgrade, color: "var(--amber)" },
                { key: "cancel",    label: "取消",       value: D.upDownsell.cancel,    color: "var(--red)" },
              ].map(s => (
                <div key={s.key} style={{
                  flex: s.value, background: s.color, opacity: 0.85,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "white", fontFamily: "var(--font-mono)", fontSize: 11,
                }}>
                  {s.value >= 5 ? s.value.toFixed(1) + "%" : ""}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontSize: 11 }}>
              {[
                { label: "升级",       value: D.upDownsell.upgrade,   color: "var(--green)" },
                { label: "续订",       value: D.upDownsell.stay,      color: "var(--blue)" },
                { label: "降级",       value: D.upDownsell.downgrade, color: "var(--amber)" },
                { label: "取消",       value: D.upDownsell.cancel,    color: "var(--red)" },
              ].map((s, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--fg-2)" }}>
                    <span className="swatch" style={{ width: 8, height: 8, borderRadius: 2, background: s.color }}></span>
                    {s.label}
                  </span>
                  <span className="num" style={{ color: "var(--fg)", fontSize: 14 }}>{s.value.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 18, fontSize: 11, color: "var(--fg-3)", borderTop: "1px solid var(--hairline)", paddingTop: 10, display: "flex", gap: 10 }}>
            <span>月卡续订率 <span className="num" style={{ color: "var(--fg)" }}>72.4%</span></span>
            <span>·</span>
            <span>年卡续订率 <span className="num" style={{ color: "var(--fg)" }}>84.1%</span></span>
            <span>·</span>
            <span>升级 ARPU 增益 <span className="num" style={{ color: "var(--green)" }}>+$8.20</span></span>
          </div>
        </Card>
      </div>

      {/* Renewal cohort */}
      <Card title="4.2 复购同期群分析 · Cohort"
            sub="按订阅起始月份 · M1 / M3 / M6 续订率"
            style={{ marginBottom: 14 }}>
        <Heatmap rows={D.renewByCohort.map(r => ({ label: r.cohort }))}
                 cols={["M1", "M3", "M6"]}
                 getValue={(r, i) => [D.renewByCohort[r].m1, D.renewByCohort[r].m3, D.renewByCohort[r].m6][i]}
                 colorFor={heatColor}
                 cellH={28}
                 valueFmt={v => v.toFixed(0) + "%"}
                 labelW={120} />
      </Card>

      {/* Refund */}
      <div className="grid cols-2">
        <Card title="4.3 退款理由分布" sub="近 30 天 · 退款单 318 笔">
          <BarChart data={D.refundReasons.map((d, i) => ({
            ...d, color: ["var(--c5)","var(--c4)","var(--c1)","var(--c3)","var(--c2)","var(--c6)"][i]
          }))} horizontal height={220} valFmt={v => v.toFixed(1) + "%"} />
        </Card>

        <Card title="退款周期分布" sub="从付费 → 退款的时间间隔">
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10, marginTop: 4 }}>
            {D.refundWindow.map((w, i) => {
              const max = Math.max(...D.refundWindow.map(x => x.value));
              const c = i < 2 ? "var(--red)" : i < 4 ? "var(--amber)" : "var(--blue)";
              return (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "70px 1fr 60px", gap: 10, alignItems: "center" }}>
                  <span className="num" style={{ fontSize: 11, color: "var(--fg-2)" }}>{w.range}</span>
                  <div style={{ height: 18, background: "var(--bg-2)", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ width: (w.value / max * 100) + "%", height: "100%", background: c, opacity: 0.85, borderRadius: 3 }}></div>
                  </div>
                  <span className="num" style={{ fontSize: 11, color: "var(--fg)", textAlign: "right" }}>{w.value.toFixed(1)}%</span>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 16, padding: "10px 12px", background: "var(--red-soft)", borderRadius: 6, fontSize: 11, color: "var(--fg-2)", lineHeight: 1.6 }}>
            <strong style={{ color: "var(--red)" }}>风险信号</strong>：65.8% 的退款发生在付费后 24h 内，提示付费墙体验或预期管理存在落差。
            建议：在付费弹窗中加入「7 天免费试用」选项，预计降低 24h 内退款率 ~40%。
          </div>
        </Card>
      </div>
    </div>
  );
}

window.PageMonetization = PageMonetization;
