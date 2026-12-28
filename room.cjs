const { WebSocketServer } = require("ws"),
  fs = require("fs"),
  path = require("path");
const file = path.join(require("os").homedir(), ".sahin3-scores.json");
let scores = {},
  id = 0;
try {
  scores = JSON.parse(fs.readFileSync(file));
} catch {}
let wss = new WebSocketServer({
  port: Number(process.env.PORT || 8090),
  maxPayload: 1024,
});
wss.on("connection", (s) => {
  s.id = ++id;
  function broadcast(data) {
    if (!s.room) return;
    for (let p of wss.clients)
      if (
        p !== s &&
        p.room === s.room &&
        p.readyState === 1 &&
        p.bufferedAmount < 6000
      )
        p.send(JSON.stringify(data));
  }
  s.on("message", (buf) => {
    try {
      let a = JSON.parse(buf),
        now = Date.now();
      if (
        a.join &&
        !s.room &&
        Number.isInteger(a.map) &&
        a.map >= 0 &&
        a.map <= 5 &&
        Number.isInteger(a.mode) &&
        a.mode >= 0 &&
        a.mode <= 8
      ) {
        s.room = [String(a.join).slice(0, 24), a.mode, a.map].join(":");
        s.map = a.map;
        s.mode = a.mode;
        s.observe = !!a.observer;
        s.name = String(a.name).slice(0, 24);
        s.start = now;
        s.send(JSON.stringify({ list: scores[s.map] || [] }));
        return;
      }
      if (!s.room || s.observe) return;
      if (
        Array.isArray(a.pos) &&
        a.pos.length === 7 &&
        a.pos.every((n) => Number.isFinite(n) && Math.abs(n) < 500) &&
        !(now - s.last < 60)
      ) {
        s.last = now;
        broadcast({ id: s.id, pos: a.pos });
      }
      if (
        s.mode === 5 &&
        !s.won &&
        Number.isFinite(a.win) &&
        a.win > 2 &&
        a.win * 1000 < now - s.start + 1000
      ) {
        s.won = true;
        let list = scores[s.map] || [];
        list.push({ name: s.name, time: +a.win.toFixed(2) });
        scores[s.map] = list.sort((x, y) => x.time - y.time).slice(0, 10);
        fs.writeFileSync(file, JSON.stringify(scores[s.map] ? scores : {}));
        s.send(JSON.stringify({ list: scores[s.map] }));
      }
    } catch {}
  });
  s.on("close", () => broadcast({ left: s.id }));
});
