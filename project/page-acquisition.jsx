/* === Page 1: 用户获取 (Acquisition) === */

function PageAcquisition({ gran, setGran, tooltip }) {
  const D = window.Data;
  const xLabels = Array.from({ length: 60 }, (_, i) => dayLabel(i, 60));
  const hourXLabels = Array.from({ length: 24 }, (_, i) => hourLabel(i));

  const last = arr => arr[arr.length - 1];
  const sum  = arr => arr.reduce((s, v) => s + v, 0);
  const totalSignups = Math.round(sum(D.signups));
  const totalPV = Math.round(sum(D.pv));
  const totalUV = Math.round(sum(D.uv));
  const signupRate = (sum(D.signups) / sum(D.uv)) * 100;
  const proRatio = (sum(D.proPay) / sum(D.signups)) * 100;
  const firstPayRate = (sum(D.firstPay) / sum(D.signups)) * 100;

  const funnel = [
    { label: "网页访问 UV",         value: totalUV },
    { label: "完成注册",             value: totalSignups },
    { label: "首次对话",             value: Math.round(sum(D.firstChat)) },
    { label: "触达 Free 上限",       value: Math.round(sum(D.freeTrialHit)) },
    { label: "首次付费",             value: Math.round(sum(D.firstPay)) },
    { label: "Pro 升级",            value: Math.round(sum(D.proPay)) },
  ];

  const [hourMode, setHourMode] = React.useState(false);

  return (
    <div className="page" data-screen-label="01 用户获取">
      <div className="page-head">
        <h2 className="page-title">用户获取 · Acquisition</h2>
        <p className="page-sub">从访问 → 注册 → 激活 → 付费的完整漏斗，以及新用户来源、身份与 A/B 实验。</p>
      </div>

      {/* KPI row */}
      <div className="grid cols-5" style={{ marginBottom: 14 }}>
        <KPI label="PV / UV"         value={fmt(totalPV)} sub={`UV ${fmt(totalUV)}`} delta={4.2} spark={D.pv.slice(-30)} />
        <KPI label="注册量"           value={fmt(totalSignups)} delta={6.8} spark={D.signups.slice(-30)} />
        <KPI label="注册率"           value={signupRate.toFixed(2)} suffix="%" delta={0.4} spark={D.signups.slice(-30)} sparkColor="var(--green)" />
        <KPI label="付费转化率"        value={firstPayRate.toFixed(2)} suffix="%" delta={1.1} spark={D.firstPay.slice(-30)} sparkColor="var(--green)" />
        <KPI label="Pro 占比"         value={proRatio.toFixed(2)} suffix="%" delta={0.3} spark={D.proPay.slice(-30)} sparkColor="var(--violet)" />
      </div>

      {/* Funnel */}
      <Card title="1.1 流量漏斗总览"
            sub={`周期：最近 ${gran === "1h" ? "24 小时" : gran === "1d" ? "1 天" : gran === "7d" ? "7 天" : gran === "1mo" ? "30 天" : "60 天"} · 漏斗各层级独立支持时间粒度切换`}
            actions={<Segmented options={GRANULARITIES.slice(1, 5)} value={gran} onChange={setGran} />}
            style={{ marginBottom: 14 }}>
        <Funnel steps={funnel} />
        <div style={{ display: "flex", gap: 12, fontSize: 11, color: "var(--fg-3)", marginTop: 16, paddingTop: 12, borderTop: "1px solid var(--hairline)" }}>
          <span>整体激活率 <span className="num" style={{ color: "var(--fg)" }}>{((funnel[2].value / funnel[0].value) * 100).toFixed(1)}%</span></span>
          <span>·</span>
          <span>付费转化率 <span className="num" style={{ color: "var(--fg)" }}>{firstPayRate.toFixed(2)}%</span></span>
          <span>·</span>
          <span>Pro 升级率 <span className="num" style={{ color: "var(--fg)" }}>{((funnel[5].value / funnel[4].value) * 100).toFixed(1)}%</span></span>
        </div>
      </Card>

      {/* New user trend */}
      <div className="grid cols-3" style={{ marginBottom: 14 }}>
        <Card title="1.2 新增用户量"
              sub={hourMode ? "今日 24h 分布（小时级）" : "近 60 天每日新增 + 累计"}
              className="span-2"
              actions={
                <Segmented options={[{value:"day",label:"日"},{value:"hour",label:"小时"}]}
                           value={hourMode ? "hour" : "day"}
                           onChange={v => setHourMode(v === "hour")} />
              }>
          <div style={{ display: "flex", gap: 16, marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 10, color: "var(--fg-3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>今日新增</div>
              <div className="num" style={{ fontSize: 22, letterSpacing: "-0.02em" }}>{fmt(Math.round(last(D.signups)))}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: "var(--fg-3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>近 3 日</div>
              <div className="num" style={{ fontSize: 22, letterSpacing: "-0.02em" }}>{fmt(Math.round(sum(D.signups.slice(-3))))}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: "var(--fg-3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>近 7 日</div>
              <div className="num" style={{ fontSize: 22, letterSpacing: "-0.02em" }}>{fmt(Math.round(sum(D.signups.slice(-7))))}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: "var(--fg-3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>近 30 日</div>
              <div className="num" style={{ fontSize: 22, letterSpacing: "-0.02em" }}>{fmt(Math.round(sum(D.signups.slice(-30))))}</div>
            </div>
          </div>
          {hourMode ? (
            <LineChart series={[{ name: "Signups (h)", data: D.hourlySignup, color: "var(--blue)" }]}
                       xLabels={hourXLabels} tooltip={tooltip} height={220} />
          ) : (
            <LineChart series={[{ name: "新增", data: D.signups, color: "var(--blue)" }]}
                       xLabels={xLabels} tooltip={tooltip} height={220} />
          )}
        </Card>

        <Card title="1.3 新用户来源" sub="问卷采集（隐蔽入口 · 填写得奖励）">
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Donut data={D.sources} size={160} thickness={20} centerValue={fmt(totalSignups)} centerLabel="新用户" />
          </div>
          <div style={{ marginTop: 10 }}>
            {D.sources.map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", fontSize: 12 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color }}></span>
                <span style={{ flex: 1, color: "var(--fg-2)" }}>{s.name}</span>
                <span className="num" style={{ color: "var(--fg)" }}>{s.value.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Identities + AB test */}
      <div className="grid cols-2" style={{ marginBottom: 14 }}>
        <Card title="1.3 新用户身份与目的" sub="自报告 · 多选合并">
          <BarChart data={D.identities.map((d, i) => ({ ...d, color: ["var(--c1)","var(--c2)","var(--c3)","var(--c4)","var(--c5)","var(--c6)"][i] }))}
                    horizontal height={220} valFmt={v => v.toFixed(1) + "%"} />
        </Card>

        <Card title="A/B 实验 · 问卷入口对付费的影响"
              sub="测试是否提供问卷入口、以及是否附带奖励，对付费率与 ARPU 的影响"
              actions={<span className="chip"><span className="swatch" style={{ background: "var(--green)" }}></span>Running · D14</span>}>
          <table className="table">
            <thead>
              <tr>
                <th>变体</th>
                <th className="num">用户数</th>
                <th className="num">付费率</th>
                <th className="num">ARPU</th>
                <th className="num">D7 留存</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {D.abTest.map((t, i) => (
                <tr key={i}>
                  <td>{t.variant}</td>
                  <td className="num">{fmt(t.users)}</td>
                  <td className="num"><span style={{ color: i === 1 ? "var(--green)" : "var(--fg)" }}>{t.payRate.toFixed(1)}%</span></td>
                  <td className="num">${t.arpu.toFixed(1)}</td>
                  <td className="num">{t.d7Ret.toFixed(1)}%</td>
                  <td>
                    {i === 1
                      ? <span className="chip" style={{ background: "var(--green-soft)", color: "var(--green)", borderColor: "transparent" }}>Winner · p &lt; 0.01</span>
                      : <span className="chip">control</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: 12, fontSize: 11, color: "var(--fg-3)", padding: "8px 10px", background: "var(--panel-2)", borderRadius: 6 }}>
            观察：B 变体（问卷+奖励）付费率高于对照组 2.2pp，ARPU +$2.4；C 变体（仅问卷、无奖励）付费率仍高于对照组 0.7pp，表明问卷入口本身（带来的参与感与个性化预期）对付费有正向影响。
          </div>
        </Card>
      </div>
    </div>
  );
}

window.PageAcquisition = PageAcquisition;
