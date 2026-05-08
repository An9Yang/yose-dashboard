/* === Page 5: 用户 AI 使用能力 (Skill Level) === */

function PageSkill({ tooltip }) {
  const D = window.Data;
  const total = 142800;

  const lvlMeta = {
    LOW:  { color: "var(--low)",  name: "LOW",  cn: "新手",   score: "0 分" },
    MED:  { color: "var(--med)",  name: "MED",  cn: "进阶",   score: "1 分" },
    HIGH: { color: "var(--high)", name: "HIGH", cn: "专家",   score: "2 分" },
  };

  const dims = ["意图表达", "问题定位", "迭代策略", "合作姿态"];

  // Sankey nodes
  const leftNodes = [
    { id: "LOW",  label: "LOW",  color: "var(--low)",  total: 38.4 + 4.4 }, // sum from skillFlow
    { id: "MED",  label: "MED",  color: "var(--med)",  total: 41.6 },
    { id: "HIGH", label: "HIGH", color: "var(--high)", total: 21.2 },
  ];
  // Recompute totals from flow
  const sumFrom = (id) => D.skillFlow.filter(f => f.from === id).reduce((s, f) => s + f.value, 0);
  const sumTo   = (id) => D.skillFlow.filter(f => f.to === id).reduce((s, f) => s + f.value, 0);
  const lN = ["LOW","MED","HIGH"].map(id => ({ id, label: id, color: lvlMeta[id].color, total: sumFrom(id) }));
  const rN = ["LOW","MED","HIGH"].map(id => ({ id, label: id, color: lvlMeta[id].color, total: sumTo(id) }));

  // Migration aggregates
  const upgrades = D.skillFlow.filter(f =>
    (f.from === "LOW" && f.to !== "LOW") ||
    (f.from === "MED" && f.to === "HIGH")
  ).reduce((s, f) => s + f.value, 0);
  const downgrades = D.skillFlow.filter(f =>
    (f.from === "HIGH" && f.to !== "HIGH") ||
    (f.from === "MED" && f.to === "LOW")
  ).reduce((s, f) => s + f.value, 0);
  const stable = D.skillFlow.filter(f => f.from === f.to).reduce((s, f) => s + f.value, 0);

  return (
    <div className="page" data-screen-label="05 AI 使用能力">
      <div className="page-head">
        <h2 className="page-title">用户 AI 使用能力 · Skill Level</h2>
        <p className="page-sub">基于「意图表达 · 问题定位 · 迭代策略 · 合作姿态」四维行为评分，将用户分为 LOW / MED / HIGH 三档。</p>
      </div>

      {/* Hero KPIs */}
      <div className="grid cols-3" style={{ marginBottom: 14 }}>
        {["LOW","MED","HIGH"].map(lvl => {
          const m = lvlMeta[lvl];
          const pct = D.skillDist[lvl];
          const k = D.skillKpi[lvl];
          return (
            <div key={lvl} className="card" style={{ padding: 16, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: m.color }}></div>
              <div style={{ paddingLeft: 8 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 8 }}>
                  <span className={"lvl " + lvl.toLowerCase()}>{m.name}</span>
                  <span style={{ fontSize: 13, color: "var(--fg-2)" }}>{m.cn}</span>
                  <span style={{ fontSize: 11, color: "var(--fg-4)", marginLeft: "auto", fontFamily: "var(--font-mono)" }}>{m.score}</span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                  <span className="num" style={{ fontSize: 32, letterSpacing: "-0.02em" }}>{pct.toFixed(1)}%</span>
                  <span style={{ fontSize: 11, color: "var(--fg-3)" }}>· {fmt(Math.round(total * pct / 100))} 用户</span>
                </div>
                <div style={{ display: "flex", gap: 14, marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--hairline)" }}>
                  <div>
                    <div style={{ fontSize: 10, color: "var(--fg-3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>DAU/总</div>
                    <div className="num" style={{ fontSize: 14 }}>{(k.dau * 100).toFixed(0)}%</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: "var(--fg-3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>付费率</div>
                    <div className="num" style={{ fontSize: 14, color: lvl === "HIGH" ? "var(--green)" : "var(--fg)" }}>{k.payRate.toFixed(1)}%</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: "var(--fg-3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>ARPU</div>
                    <div className="num" style={{ fontSize: 14, color: lvl === "HIGH" ? "var(--green)" : "var(--fg)" }}>${k.arpu.toFixed(1)}</div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Radar */}
      <div className="grid cols-2" style={{ marginBottom: 14 }}>
        <Card title="5.2 四维能力雷达图"
              sub="0=Low, 1=Medium, 2=High · 三档用户的行为画像对比">
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
            <Radar
              axes={dims}
              series={[
                { name: "LOW",  values: D.skillRadar.LOW,  color: "var(--low)" },
                { name: "MED",  values: D.skillRadar.MED,  color: "var(--med)" },
                { name: "HIGH", values: D.skillRadar.HIGH, color: "var(--high)" },
              ]}
              size={340}
            />
          </div>
          <Legend items={[
            { name: "LOW · 新手",   color: "var(--low)" },
            { name: "MED · 进阶",   color: "var(--med)" },
            { name: "HIGH · 专家",  color: "var(--high)" },
          ]} />
        </Card>

        <Card title="评分维度参考表" sub="每一维度按 0/1/2 评分，四维相加后映射到三档">
          <table className="table" style={{ tableLayout: "fixed" }}>
            <thead>
              <tr>
                <th style={{ width: "20%" }}>维度</th>
                <th style={{ width: "27%" }}><span className="lvl low">LOW · 0</span></th>
                <th style={{ width: "27%" }}><span className="lvl med">MED · 1</span></th>
                <th style={{ width: "26%" }}><span className="lvl high">HIGH · 2</span></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>意图表达</td>
                <td>表述模糊、缺关键信息、多次追问</td>
                <td>单词指令、形容模糊、需澄清</td>
                <td>清晰完整、上下文充分、AI 一次理解</td>
              </tr>
              <tr>
                <td>问题定位</td>
                <td>问题模糊或归因错误</td>
                <td>能识别有问题、初步定位</td>
                <td>准确指出具体问题与根本原因</td>
              </tr>
              <tr>
                <td>迭代策略</td>
                <td>无策略、频繁切换、反复发同一指令</td>
                <td>尝试微调、感知细节方向</td>
                <td>思路清晰、能预判方向、善用多轮</td>
              </tr>
              <tr>
                <td>合作姿态</td>
                <td>怀疑、抱怨、指责 AI</td>
                <td>承认局限、愿意改进</td>
                <td>视 AI 为协作对象、主动反馈</td>
              </tr>
            </tbody>
          </table>
        </Card>
      </div>

      {/* Sankey */}
      <Card title="5.3 用户等级迁移 · Sankey"
            sub="上月（左）→ 本月（右）的等级流转 · 数值为占总用户百分比"
            actions={
              <div style={{ display: "flex", gap: 14, fontSize: 11 }}>
                <span><span className="num" style={{ color: "var(--green)" }}>↑ {upgrades.toFixed(1)}%</span> <span style={{ color: "var(--fg-3)" }}>升级</span></span>
                <span><span className="num" style={{ color: "var(--fg)" }}>= {stable.toFixed(1)}%</span> <span style={{ color: "var(--fg-3)" }}>稳定</span></span>
                <span><span className="num" style={{ color: "var(--red)" }}>↓ {downgrades.toFixed(1)}%</span> <span style={{ color: "var(--fg-3)" }}>降级</span></span>
              </div>
            }
            style={{ marginBottom: 14 }}>
        <Sankey
          leftLabel="2026-04 等级"
          rightLabel="2026-05 等级"
          leftNodes={lN}
          rightNodes={rN}
          flows={D.skillFlow}
          height={300}
          width={780}
        />
        <div style={{ marginTop: 14, padding: "10px 12px", background: "var(--panel-2)", borderRadius: 6, fontSize: 11, color: "var(--fg-2)", lineHeight: 1.7 }}>
          关键流向：<span className="num" style={{ color: "var(--green)" }}>LOW → MED 11.6%</span>（最大升级渠道），
          <span className="num" style={{ color: "var(--green)", marginLeft: 6 }}>MED → HIGH 7.0%</span>。
          逆向：<span className="num" style={{ color: "var(--red)" }}>HIGH → MED 4.8%</span>，建议追踪降级原因（产品体验 / 任务复杂度变化）。
        </div>
      </Card>

      {/* Trend */}
      <Card title="等级分布趋势 · 12 周"
            sub="HIGH 占比稳步上升 · 体现产品教育与用户成长">
        <Legend items={[
          { name: "LOW",  color: "var(--low)" },
          { name: "MED",  color: "var(--med)" },
          { name: "HIGH", color: "var(--high)" },
        ]} />
        <StackedArea
          data={D.skillTrend}
          keys={["LOW", "MED", "HIGH"]}
          colors={["var(--low)", "var(--med)", "var(--high)"]}
          height={220}
          yMax={100}
        />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--hairline)" }}>
          {["LOW","MED","HIGH"].map(lvl => {
            const t0 = D.skillTrend[0][lvl];
            const t1 = D.skillTrend[D.skillTrend.length - 1][lvl];
            const delta = t1 - t0;
            return (
              <div key={lvl} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className={"lvl " + lvl.toLowerCase()}>{lvl}</span>
                <span className="num" style={{ fontSize: 14 }}>{t1.toFixed(1)}%</span>
                <Delta value={delta} />
                <span style={{ fontSize: 10, color: "var(--fg-3)" }}>vs 12 周前</span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

window.PageSkill = PageSkill;
