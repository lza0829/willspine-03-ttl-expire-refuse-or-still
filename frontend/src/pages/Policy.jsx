import React, { useEffect, useState } from "react";
import { api } from "../api";
import { formatResult } from "../format";

export default function Policy() {
  const [pol, setPol] = useState(null);
  const [ttl, setTtl] = useState(30);
  const [mode, setMode] = useState("在线即失资");
  const [auto, setAuto] = useState("是");
  const [voidR, setVoidR] = useState("否");
  const [freeze, setFreeze] = useState("否");
  const [msg, setMsg] = useState("");
  const load = async () => {
    const p = await api.policy();
    setPol(p);
    setTtl(p.ttl_sec);
    setMode(p.online_disqual || "在线即失资");
    setAuto(p.auto_fire);
    setVoidR(p.void_on_reconnect);
    setFreeze(p.freeze);
  };
  useEffect(() => { load().catch(console.error); }, []);
  const saveTtl = async () => {
    setMsg(formatResult(await api.setPolicy({ TTL秒: ttl })));
    await load();
  };
  const saveMode = async () => {
    setMsg(formatResult(await api.setPolicy({ 在线失资: mode })));
    await load();
  };
  const saveFlags = async () => {
    setMsg(formatResult(await api.setPolicy({ 自动投递: auto, 重连作废: voidR, 冻结: freeze })));
    await load();
  };
  return (
    <div>
      <h1>规钉页</h1>
      <p className="lead">存活秒、在线失资口径、投递开关分卡保存：保存秒数只写秒数，保存口径只写口径，互不偷改。半投途会把当时快照钉住。</p>

      <div className="panel" style={{ marginBottom: 12 }}>
        <h2>存活秒</h2>
        <p className="lead">遗言附着后允许存活的秒数，龄超此值即超龄。未保存就离开，秒数退回提交前。</p>
        <div className="row">
          <label>TTL秒<input type="number" value={ttl} onChange={(e) => setTtl(+e.target.value || 0)} /></label>
          <button onClick={saveTtl}>保存秒数</button>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 12 }}>
        <h2>在线失资口径</h2>
        <p className="lead">超龄成立后、异常还没打之前，在线遗言还算不算可触发；异常之后冲投落不落成功收条。自动投递、冻结、存活秒数字框都冒充不了这一档。</p>
        <div className="row">
          <label>在线失资
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="在线即失资">在线即失资（超龄即不可触发，异常后冲投拒）</option>
              <option value="断开才裁决">断开才裁决（在线仍可触发，异常后冲投可成）</option>
            </select>
          </label>
          <button onClick={saveMode}>保存口径</button>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 12 }}>
        <h2>投递与冻结</h2>
        <div className="row">
          <label>自动投递
            <select value={auto} onChange={(e) => setAuto(e.target.value)}>
              <option value="是">是</option><option value="否">否</option>
            </select>
          </label>
          <label>重连作废
            <select value={voidR} onChange={(e) => setVoidR(e.target.value)}>
              <option value="否">否</option><option value="是">是</option>
            </select>
          </label>
          <label>冻结
            <select value={freeze} onChange={(e) => setFreeze(e.target.value)}>
              <option value="否">否</option><option value="是">是</option>
            </select>
          </label>
          <button onClick={saveFlags}>保存开关</button>
          <button className="secondary" onClick={load}>刷新</button>
        </div>
      </div>

      {pol && (
        <div className="kpi">
          <div className="cell"><div className="n">{pol.ttl_sec}</div><div className="l">TTL秒</div></div>
          <div className="cell"><div className="n" style={{ fontSize: 18 }}>{pol.online_disqual}</div><div className="l">在线失资</div></div>
          <div className="cell"><div className="n">{pol.auto_fire}</div><div className="l">自动投递</div></div>
          <div className="cell"><div className="n">{pol.void_on_reconnect}</div><div className="l">重连作废</div></div>
          <div className="cell"><div className="n">{pol.freeze}</div><div className="l">冻结</div></div>
        </div>
      )}
      {msg && <div className="msg">{msg}</div>}
    </div>
  );
}
