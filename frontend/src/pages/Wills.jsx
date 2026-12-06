import React, { useEffect, useState } from "react";
import { api } from "../api";

export default function Wills() {
  const [did, setDid] = useState(1);
  const [q, setQ] = useState("");
  const [list, setList] = useState([]);
  const load = async () => setList((await api.wills(did)).列表 || []);
  useEffect(() => { load().catch(console.error); }, [did]);
  const kw = q.trim().toLowerCase();
  const shown = !kw
    ? list
    : list.filter((w) =>
        [w.topic, w.payload, String(w.id), String(w.session_id)]
          .filter(Boolean)
          .some((s) => String(s).toLowerCase().includes(kw))
      );
  return (
    <div>
      <h1>遗言格</h1>
      <p className="lead">已登记遗言主题、载荷与附着状态。触发旁读按规钉在线失资口径当场裁决：在线即失资档下超龄成立即不可触发，断开才裁决档下在线仍可触发。</p>
      <div className="row">
        <label>端ID<input type="number" value={did} onChange={(e) => setDid(+e.target.value || 1)} /></label>
        <label>检索<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="主题 / 载荷 / 编号" /></label>
        <button className="secondary" onClick={load}>刷新</button>
      </div>
      <div className="panel">
        <table>
          <thead><tr><th>ID</th><th>会话</th><th>主题</th><th>载荷</th><th>QoS</th><th>状态</th><th>龄(秒)</th><th>超龄</th><th>触发旁读</th><th>时间</th></tr></thead>
          <tbody>
            {shown.map((w) => (
              <tr key={w.id}>
                <td>{w.id}</td><td>{w.session_id}</td><td>{w.topic}</td>
                <td>{w.payload}</td><td>{w.qos}</td><td>{w.state}</td>
                <td>{w.age_sec}</td><td>{w.over_age ? "是" : "否"}</td>
                <td>{w.trigger_read}</td><td>{w.at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
