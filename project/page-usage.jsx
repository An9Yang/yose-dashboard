/* === Page 3: 内容消耗 (Usage & Cost) === */

function PageUsage({ gran, setGran, tooltip }) {
  const D = window.Data;
  const xLabels = Array.from({ length: 60 }, (_, i) => dayLabel(i, 60));
  const sum = a => a.reduce((s, v) => s + v, 0);
  const last = a => a[a.length - 1];

  const totalMsg = sum(D.messages);
  const totalTok = sum(D.tokens);
  const totalCost = sum(D.cost);
  const avgCostPerMsg = totalCost / totalMsg;

  const palette = ["var(--c1)","var(--c2)","var(--c3)","var(--c4)","var(--c5)","var(--c6)"];

  return (
    <div className="page" data-screen-label="03 内容消耗">
      <div className="page-head">
        <h2 className="page-title">内容消耗 · Usage & Cost</h2>
        <p className="page-sub">对话量、Token 消耗、各模型成本占比、功能使用率分析。</p>
      </div>

      <div className="grid cols-4" style={{ marginBottom: 14 }}>
        <KPI label="新增 Messages"  value={fmt(Math.round(last(D.messages)))} sub="今日" delta={2.4} spark={D.messages.slice(-30)} />
        <KPI label="新增 Tokens"     value={fmt(Math.round(last(D.tokens)))}   sub="今日" delta={3.1} spark={D.tokens.slice(-30)} sparkColor="var(--violet)" />
        <KPI label="累计 Cost (60d)" value={"$" + fmt(Math.round(totalCost))}  delta={1.4} spark={D.cost.slice(-30)} sparkColor="var(--amber)" />
        <KPI label="$/Message"        value={"¢" + (avgCostPerMsg * 100).toFixed(2)} delta={-1.8} sub="单消息成本" />
      </div>

      <div className="grid cols-2" style={{ marginBottom: 14 }}>
        <Card title="3.1 新增 Chat Messages"
              sub="支持小时 / 日 / 自定义粒度"
              actions={<Segmented options={GRANULARITIES.slice(0, 5)} value={gran} onChange={setGran} />}>
          <LineChart series={[{ name: "Messages", data: D.messages, color: "var(--blue)" }]}
                     xLabels={xLabels} tooltip={tooltip} height={220} />
        </Card>
        <Card title="3.1 新增 Token 消耗"
              sub="所有模型合计 · prompt + completion">
          <LineChart series={[{ name: "Tokens", data: D.tokens, color: "var(--violet)" }]}
                     xLabels={xLabels} tooltip={tooltip} height={220} />
        </Card>
      </div>

      {/* Models */}
      <div className="grid cols-3" style={{ marginBottom: 14 }}>
        <Card title="3.2 各模型 Token 占比"
              sub="近 7 日 · 总 Token 12.4B"
              className="span-1">
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Donut data={D.models.map(m => ({ name: m.name, value: m.tokens, color: m.color }))}
                   size={170} thickness={22}
                   centerValue="12.4B" centerLabel="Tokens / 7d" />
          </div>
        </Card>

        <Card title="各模型 Cost 分布" sub="近 7 日 · 总 $34.2k" className="span-2">
          <BarChart data={D.models.map(m => ({ name: m.name, value: m.cost, color: m.color }))}
                    horizontal height={210}
                    valFmt={v => v.toFixed(1) + "%"} />
        </Card>
      </div>

      <Card title="模型矩阵" sub="按周对比 · Token / Cost / 平均延迟 / 错误率"
            style={{ marginBottom: 14 }}>
        <table className="table">
          <thead>
            <tr>
              <th>模型</th>
              <th className="num">Tokens (7d)</th>
              <th className="num">Token 占比</th>
              <th className="num">Cost (7d)</th>
              <th className="num">Cost 占比</th>
              <th className="num">$/1M Tok</th>
              <th className="num">P50 延迟</th>
              <th className="num">错误率</th>
            </tr>
          </thead>
          <tbody>
            {D.models.map((m, i) => {
              const tokens = m.tokens / 100 * 12.4e9;
              const cost = m.cost / 100 * 34200;
              const perM = (cost / (tokens / 1e6));
              return (
                <tr key={i}>
                  <td>
                    <span className="chip" style={{ background: "transparent", border: "none", padding: 0, color: "var(--fg)" }}>
                      <span className="swatch" style={{ background: m.color }}></span>
                      {m.name}
                    </span>
                  </td>
                  <td className="num">{fmt(tokens)}</td>
                  <td className="num">{m.tokens.toFixed(1)}%</td>
                  <td className="num">${fmt(Math.round(cost))}</td>
                  <td className="num">{m.cost.toFixed(1)}%</td>
                  <td className="num">${perM.toFixed(2)}</td>
                  <td className="num">{(0.6 + i * 0.18).toFixed(2)}s</td>
                  <td className="num">{(0.18 + i * 0.04).toFixed(2)}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {/* Feature usage */}
      <Card title="3.3 功能使用率"
            sub="MAU = 142,800 · 功能模块按用户渗透率排序">
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
          {D.features.map((f, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "180px 1fr 100px 70px", gap: 12, alignItems: "center" }}>
              <div style={{ fontSize: 13, color: "var(--fg-2)" }}>{f.name}</div>
              <div style={{ position: "relative", height: 22, background: "var(--bg-2)", borderRadius: 4, overflow: "hidden" }}>
                <div style={{
                  position: "absolute", left: 0, top: 0, bottom: 0,
                  width: f.rate + "%",
                  background: palette[i % palette.length],
                  borderRadius: 4, opacity: 0.85,
                }}></div>
                <span style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", fontSize: 10, color: "var(--fg-3)", fontFamily: "var(--font-mono)" }}>
                  {fmt(f.users)} / {fmt(f.total)}
                </span>
              </div>
              <span className="num" style={{ color: "var(--fg)" }}>{f.rate.toFixed(1)}%</span>
              <Delta value={(i % 3 === 0) ? -0.4 : (i * 0.7 - 1.2)} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

window.PageUsage = PageUsage;
