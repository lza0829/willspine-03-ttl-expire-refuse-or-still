import React, { useState } from "react";
import { api } from "../api";
import { formatResult } from "../format";

export default function Offline() {
  const [sid, setSid] = useState(1);
  const [abn, setAbn] = useState("是");
  const [confirming, setConfirming] = useState(false);
  const [msg, setMsg] = useState("");
  const ask = () => setConfirming(true);
  const cancel = () => setConfirming(false);
  const go = async () => {
    setMsg(formatResult(await api.offline({ 会话ID: sid, 异常: abn === "是" })));
    setConfirming(false);
  };
  return (
    <div>
      <h1>离线槌</h1>
      <p className="lead">标记会话离线。异常断开先按规钉在线失资口径裁决：超龄失资的遗言不进投递廊；其余在规钉允许自动投递时推进投递廊。确认框未提交就取消，不落任何写。</p>
      <div className="row">
        <label>会话ID<input type="number" value={sid} onChange={(e) => setSid(+e.target.value || 1)} /></label>
        <label>异常断开
          <select value={abn} onChange={(e) => setAbn(e.target.value)}>
            <option value="是">是</option>
            <option value="否">否（主动卸线）</option>
          </select>
        </label>
        <button onClick={ask}>打离线</button>
      </div>
      {confirming && (
        <div className="panel" style={{ marginTop: 12 }}>
          <p>确认对会话 {sid} 打{abn === "是" ? "异常断开" : "主动卸线"}？点「确认打离线」才落锤；取消或离开不写任何东西。</p>
          <div className="row">
            <button onClick={go}>确认打离线</button>
            <button className="secondary" onClick={cancel}>取消</button>
          </div>
        </div>
      )}
      {msg && <div className="msg">{msg}</div>}
    </div>
  );
}
