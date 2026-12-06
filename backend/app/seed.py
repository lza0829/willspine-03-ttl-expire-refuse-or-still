from __future__ import annotations
from datetime import datetime, timedelta, timezone
from app.db import db, init_schema


def now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _ts(dt: datetime) -> str:
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


# 超龄夹具：附着时间拨到两小时前，配合短存活秒，产品一开机就能旁读出超龄成立。
# w-age-short 钉在边端甲（试验对象），age-old 钉在边端乙（隔离对照，谁也不许改写）。
AGE_FIXTURES = [
    ("cli-age-short", 1, "edge/jia/w-age-short", "age-short"),
    ("cli-yi-age", 2, "edge/yi/age-old", "age-old"),
]


def _insert_age_fixture(conn, client_id: str, device_id: int, topic: str, payload: str, at: str) -> None:
    cur = conn.execute(
        "INSERT INTO sessions(device_id, client_id, state, attached_will_id, opened_at) VALUES (?,?,?,?,?)",
        (device_id, client_id, "在线", None, at),
    )
    sid = cur.lastrowid
    cur = conn.execute(
        "INSERT INTO wills(device_id, session_id, topic, payload, qos, retain, state, at) VALUES (?,?,?,?,?,?,?,?)",
        (device_id, sid, topic, payload, 1, "否", "已附着", at),
    )
    wid = cur.lastrowid
    conn.execute("UPDATE sessions SET attached_will_id=? WHERE id=?", (wid, sid))


def ensure_age_fixtures(conn) -> None:
    """老库补钉超龄夹具；已存在就跳过，绝不动已有行。"""
    old = _ts(datetime.now(timezone.utc) - timedelta(hours=2))
    for client_id, device_id, topic, payload in AGE_FIXTURES:
        hit = conn.execute("SELECT 1 AS x FROM wills WHERE topic=?", (topic,)).fetchone()
        if hit:
            continue
        _insert_age_fixture(conn, client_id, device_id, topic, payload, old)


def seed_if_empty() -> None:
    with db() as conn:
        init_schema(conn)
        n = conn.execute("SELECT COUNT(*) AS c FROM devices").fetchone()["c"]
        if n:
            ensure_age_fixtures(conn)
            return
        t = now()
        conn.executemany(
            "INSERT INTO devices(id, name, site, active) VALUES (?,?,?,?)",
            [
                (1, "边端甲", "仓东", "是"),
                (2, "边端乙", "仓西", "是"),
                (3, "边端丙", "仓北", "是"),
            ],
        )
        conn.execute(
            "INSERT INTO policy(id, ttl_sec, auto_fire, void_on_reconnect, freeze, online_disqual) VALUES (1, 30, '是', '否', '否', '在线即失资')"
        )
        conn.execute(
            "INSERT INTO sessions(id, device_id, client_id, state, attached_will_id, opened_at) VALUES (1, 1, 'cli-jia-01', '在线', NULL, ?)",
            (t,),
        )
        conn.execute(
            "INSERT INTO sessions(id, device_id, client_id, state, attached_will_id, opened_at) VALUES (2, 2, 'cli-yi-01', '在线', NULL, ?)",
            (t,),
        )
        conn.execute(
            "INSERT INTO wills(id, device_id, session_id, topic, payload, qos, retain, state, at) VALUES (1, 1, 1, 'edge/jia/lwt', 'offline-jia', 1, '否', '已附着', ?)",
            (t,),
        )
        conn.execute("UPDATE sessions SET attached_will_id=1 WHERE id=1")
        old = _ts(datetime.now(timezone.utc) - timedelta(hours=2))
        for client_id, device_id, topic, payload in AGE_FIXTURES:
            _insert_age_fixture(conn, client_id, device_id, topic, payload, old)
        conn.execute(
            "INSERT INTO verify_proj(id, device_id, kind, projection, at) VALUES (1, 1, '会话册', '甲在线且遗言已附着', ?)",
            (t,),
        )
        conn.execute(
            "INSERT INTO events(device_id, kind, detail, at) VALUES (1, '种子', '会话甲附着遗言格1;超龄夹具w-age-short/age-old已钉', ?)",
            (t,),
        )
